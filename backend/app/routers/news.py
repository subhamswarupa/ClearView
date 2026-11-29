"""News & Alerts API: collected external articles, source health, reference prices."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .. import auth, models as m
from ..config import today
from ..db import get_db
from ..services import engine
from ..services import twin as tw
from ..services.intel import bridge, classify, feed as focus, runner, store

router = APIRouter(prefix="/api")

# GDELT polls every 15 minutes and RSS every 30, so an hour of silence is stale.
STALE_AFTER_MINUTES = 90


def _aware(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)


def _iso(dt: datetime | None) -> str | None:
    aware = _aware(dt)
    return aware.isoformat() if aware else None


def _source_out(s: m.NewsSource) -> dict:
    return {
        "id": s.source_id, "label": s.label, "kind": s.kind, "url": s.url, "official": s.official,
        "status": s.status, "interval_seconds": s.interval_seconds,
        "last_success_at": _iso(s.last_success_at), "last_attempt_at": _iso(s.last_attempt_at),
        "articles_collected": s.articles_collected or 0, "duplicates_skipped": s.duplicates_skipped or 0,
        "consecutive_failures": s.consecutive_failures or 0, "last_error": s.last_error or "",
        "last_run": s.last_run or {},
    }


def _feed_state(db: Session) -> dict:
    rows = list(db.scalars(select(m.NewsSource)))
    last = store.latest_success(db)
    now = datetime.now(timezone.utc)
    ok = [s for s in rows if s.status == "connected"]
    stale = last is None or (now - last) > timedelta(minutes=STALE_AFTER_MINUTES)
    return {
        "last_success_at": _iso(last),
        "stale": stale,
        "stale_after_minutes": STALE_AFTER_MINUTES,
        "sources_connected": len(ok),
        "sources_total": len(rows),
        "scheduler": runner.ingestor.status(),
        "total_articles": db.scalar(select(func.count(m.NewsArticle.id))) or 0,
    }


def _impact_ids(db: Session) -> dict[str, int]:
    out: dict[str, int] = {}
    for row in db.scalars(select(m.Impact).where(m.Impact.key.like("news:%"))):
        if row.status == "resolved":
            continue
        parts = row.key.split(":")
        if len(parts) >= 2:
            out.setdefault(parts[1], row.id)
    return out


def _item(a: m.NewsArticle, rel: dict, impact_id: int | None, now: datetime) -> dict:
    seen = _aware(a.first_seen_at)
    return {
        "id": a.id, "uid": a.uid, "title": a.title, "summary": a.summary, "url": a.url,
        "source": {"id": a.source_id, "name": a.source_name, "official": bool(a.official), "kind": a.source_kind},
        "category": a.category, "category_label": classify.CATEGORY_LABELS.get(a.category, a.category),
        "topics": a.topics or [], "language": a.language, "origin": a.origin,
        "published_at": _iso(a.published_at), "first_seen_at": _iso(a.first_seen_at),
        "last_fetched_at": _iso(a.last_fetched_at),
        "has_published_at": a.published_at is not None,
        "is_new": bool(seen and (now - seen) <= timedelta(hours=24)),
        "relevance": rel, "impact_id": impact_id,
    }


@router.get("/news")
def list_news(category: str | None = None, source: str | None = None, q: str | None = None,
              relevant_only: bool = False, limit: int = Query(default=60, ge=1, le=200),
              admin=Depends(auth.require_admin), db: Session = Depends(get_db)):
    """Collected external articles, newest first, with local business relevance."""
    store.ensure_sources(db)
    now = datetime.now(timezone.utc)
    t = tw.load(db)
    f = engine.facts(db)
    ids = _impact_ids(db)

    base = select(m.NewsArticle).where(m.NewsArticle.origin == "external")
    if category:
        base = base.where(m.NewsArticle.category == category)
    if source:
        base = base.where(m.NewsArticle.source_id == source)
    if q:
        like = f"%{q.strip()}%"
        base = base.where(func.lower(m.NewsArticle.title).like(like.lower()))
    order = func.coalesce(m.NewsArticle.published_at, m.NewsArticle.first_seen_at).desc()
    rows = list(db.scalars(base.order_by(order, m.NewsArticle.id.desc()).limit(limit)))

    items = []
    for a in rows:
        rel = bridge.relevance(a, t, f)
        if relevant_only and rel["status"] == "no_link":
            continue
        items.append(_item(a, rel, ids.get(a.uid), now))

    counts = {row[0]: row[1] for row in db.execute(
        select(m.NewsArticle.category, func.count(m.NewsArticle.id))
        .where(m.NewsArticle.origin == "external").group_by(m.NewsArticle.category))}
    categories = [{"id": cid, "label": label, "count": counts.get(cid, 0)}
                  for cid, label in classify.CATEGORY_LABELS.items()]

    available = db.scalar(select(func.count(m.NewsArticle.id)).where(m.NewsArticle.origin == "external")) or 0
    return {
        "items": items,
        "total": len(items),
        "available": available,
        "categories": categories,
        "sources": [_source_out(s) for s in db.scalars(select(m.NewsSource))],
        "feed": _feed_state(db),
        "today": today().isoformat(),
    }


@router.get("/news/latest")
def latest_news(limit: int = Query(default=focus.MAX_ITEMS, ge=1, le=focus.MAX_ITEMS),
                admin=Depends(auth.require_admin), db: Session = Depends(get_db)):
    """The focused feed: at most five dated, business-relevant updates, newest first.

    Filtering and sorting happen here, not in the browser: the archive is kept,
    but only connected articles can appear, and the list is never padded.
    """
    store.ensure_sources(db)
    out = focus.latest(db, limit)
    ids = _impact_ids(db)
    for item in out["items"]:
        item["impact_id"] = ids.get(item["uid"])
    out["sources"] = [_source_out(s) for s in db.scalars(select(m.NewsSource))]
    out["feed"] = _feed_state(db)
    out["today"] = today().isoformat()
    return out


@router.get("/news/sources")
def news_sources(admin=Depends(auth.require_admin), db: Session = Depends(get_db)):
    """Health of every configured source. Running is not the same as healthy."""
    store.ensure_sources(db)
    return {"sources": [_source_out(s) for s in db.scalars(select(m.NewsSource))],
            "feed": _feed_state(db)}


@router.get("/news/commodities")
def commodities(admin=Depends(auth.require_admin), db: Session = Depends(get_db)):
    """World Bank Pink Sheet reference prices. Monthly values, never live prices."""
    rows = list(db.scalars(select(m.CommodityPrice).order_by(
        m.CommodityPrice.series_code, m.CommodityPrice.period)))
    by_series: dict[str, list[m.CommodityPrice]] = {}
    for r in rows:
        by_series.setdefault(r.series_code, []).append(r)
    series = []
    for code, points in sorted(by_series.items()):
        points.sort(key=lambda p: p.period)
        latest = points[-1]
        prev = points[-2] if len(points) > 1 else None
        change = None
        if prev and prev.value:
            change = round((latest.value - prev.value) / prev.value * 100, 1)
        series.append({
            "code": code, "name": latest.series_name, "unit": latest.unit, "currency": latest.currency,
            "latest_period": latest.period, "latest_value": latest.value,
            "previous_period": prev.period if prev else None, "previous_value": prev.value if prev else None,
            "change_pct": change,
            "history": [{"period": p.period, "value": p.value} for p in points[-12:]],
            "fetched_at": _iso(latest.fetched_at), "source_url": latest.source_url,
        })
    last = max((_aware(r.fetched_at) for r in rows), default=None)
    return {
        "dataset": "worldbank_pink_sheet",
        "price_kind": "monthly_reference",
        "note": ("These are monthly reference prices published by the World Bank Pink Sheet. "
                 "They are not live market prices and must not be read as today's price."),
        "fetched_at": _iso(last),
        "series": series,
    }


class RefreshIn(BaseModel):
    source_id: str | None = None


@router.post("/news/refresh")
async def refresh_news(body: RefreshIn | None = None, admin=Depends(auth.require_admin),
                       db: Session = Depends(get_db)):
    """Manual refresh. Runs the same jobs the scheduler runs (never overlapping)."""
    store.ensure_sources(db)
    if body and body.source_id:
        result = [await runner.ingestor.run_source(body.source_id)]
    else:
        result = await runner.ingestor.run_all()
    return {"results": result, "feed": _feed_state(db), "scheduler": runner.ingestor.status()}


@router.get("/news/{article_id}")
def get_article(article_id: int, analyse: bool = True, admin=Depends(auth.require_admin),
                db: Session = Depends(get_db)):
    """One article, its evidence and - only when a real link exists - its impact."""
    a = db.get(m.NewsArticle, article_id)
    if a is None:
        raise HTTPException(404, detail={"code": "not_found"})
    t = tw.load(db)
    f = engine.facts(db)
    rel = bridge.relevance(a, t, f)
    out = {"article": _item(a, rel, None, datetime.now(timezone.utc)), "impact": None}
    if not analyse or rel["status"] != "affects":
        return out
    data = bridge.impact(db, a, t, f)
    if data is None:
        out["impact_note"] = "no_delay_basis"
        return out
    row = bridge.store_impact(db, a, data)
    payload = data["analysis"]
    analysis = payload["analysis"]
    rec = next((o for o in payload.get("options", []) if o["key"] == payload.get("recommended")), None)
    out["article"]["impact_id"] = row.id
    out["impact"] = {
        "id": row.id, "material_code": row.material_code, "material_name": analysis["material_name"],
        "unit": analysis["unit"], "stock_cover_days": analysis["stock_cover_days"],
        "baseline_cover_days": payload.get("baseline", {}).get("stock_cover_days"),
        "stockout_date": analysis["stockout_date"], "shortfall_days": analysis["shortfall_days"],
        "order_value_exposed": analysis["order_value_exposed"],
        "extra_cost_buying_later": analysis["extra_cost_buying_later"],
        "thresholds_met": payload.get("thresholds_met", []),
        "assumption": data["assumption"],
        "recommended": rec and {"key": rec["key"], "type": rec["type"], "total_cost": rec["total_cost"],
                                "arrival_date": rec["arrival_date"], "avoids_stockout": rec["avoids_stockout"]},
        "options": [{"key": o["key"], "type": o["type"], "rank": o["rank"], "total_cost": o["total_cost"],
                     "extra_cost_vs_usual": o["extra_cost_vs_usual"], "avoids_stockout": o["avoids_stockout"],
                     "feasible": o["feasible"], "suppliers": [s["name"] for s in o.get("suppliers", [])]}
                    for o in payload.get("options", [])],
        "evidence": payload.get("evidence", {}),
        "source_article": data["source_article"],
        "primary_material": data["primary_material"],
    }
    return out
