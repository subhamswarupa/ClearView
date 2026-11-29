"""Persistence for collected articles, source health and reference prices.

Deduplication happens here, before anything is written: an article is identified
by its canonical URL fingerprint, or by a title fingerprint when the source gives
no URL. Previously collected articles are only ever updated, never replaced.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from ... import models as m
from . import classify, sources

_GDELT_LANG = {"english": "en", "hindi": "hi"}


def _aware(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)


def ensure_sources(db: Session) -> dict[str, m.NewsSource]:
    """Create or refresh the row describing each configured source."""
    existing = {s.source_id: s for s in db.scalars(select(m.NewsSource))}
    for spec in sources.registry():
        row = existing.get(spec.id)
        if row is None:
            row = m.NewsSource(source_id=spec.id, label=spec.label, kind=spec.kind, url=spec.url,
                               official=spec.official, interval_seconds=spec.interval)
            db.add(row)
            existing[spec.id] = row
        else:
            row.label, row.kind, row.url = spec.label, spec.kind, spec.url
            row.official, row.interval_seconds = spec.official, spec.interval
    db.commit()
    return existing


def _wanted_language(raw: sources.RawArticle) -> bool:
    """GDELT labels languages by name; keep English and Hindi coverage only."""
    if raw.source_kind != "gdelt":
        return True
    lang = (raw.language or "").strip().lower()
    return lang in ("", "english", "hindi")


def upsert_articles(db: Session, spec: sources.SourceSpec, articles: list[sources.RawArticle]) -> tuple[int, int]:
    """Store new articles; skip and refresh duplicates. Returns (new, duplicates)."""
    if not articles:
        return 0, 0
    now = datetime.now(timezone.utc)
    prepared = []
    for raw in articles:
        if not _wanted_language(raw):
            continue
        uid = sources.uid_for(raw.url, raw.title)
        prepared.append((uid, raw))
    if not prepared:
        return 0, 0

    uids = [uid for uid, _ in prepared]
    by_uid = {a.uid: a for a in db.scalars(select(m.NewsArticle).where(m.NewsArticle.uid.in_(uids)))}
    titles = [sources.title_fingerprint(raw.title) for _, raw in prepared]
    by_title = {a.title_hash: a for a in db.scalars(
        select(m.NewsArticle).where(m.NewsArticle.title_hash.in_(titles)))} if titles else {}

    new = duplicates = 0
    for uid, raw in prepared:
        title_hash = sources.title_fingerprint(raw.title)
        existing = by_uid.get(uid) or by_title.get(title_hash)
        if existing is not None:
            duplicates += 1
            existing.last_fetched_at = now
            # Fill gaps only: never overwrite a timestamp or title we already hold.
            if existing.published_at is None and raw.published_at:
                existing.published_at = sources.to_utc(raw.published_at)
            if not existing.summary and raw.summary:
                existing.summary = raw.summary[:1200]
            if not existing.url and raw.url:
                existing.url = raw.url
            continue

        info = classify.classify(raw.title, raw.summary, _GDELT_LANG.get((raw.language or "").lower()))
        row = m.NewsArticle(
            uid=uid, title_hash=title_hash, source_id=spec.id, source_name=raw.source_name,
            source_kind=raw.source_kind, official=spec.official, url=raw.url,
            canonical_url=sources.canonical_url(raw.url), title=raw.title[:1000],
            summary=(raw.summary or None), language=info["language"], category=info["category"],
            topics=info["topics"], locations=info["locations"], commodities=info["commodities"],
            published_at=sources.to_utc(raw.published_at), first_seen_at=now, last_fetched_at=now,
            origin="external", meta=raw.meta or {},
        )
        db.add(row)
        by_uid[uid] = row
        by_title[title_hash] = row
        new += 1
    db.commit()
    return new, duplicates


def save_commodities(db: Session, rows: list[dict]) -> int:
    """Upsert monthly reference prices; a re-run never duplicates a month."""
    if not rows:
        return 0
    now = datetime.now(timezone.utc)
    written = 0
    for row in rows:
        existing = db.scalar(select(m.CommodityPrice).where(
            m.CommodityPrice.dataset == "worldbank_pink_sheet",
            m.CommodityPrice.series_code == row["series_code"],
            m.CommodityPrice.period == row["period"]).limit(1))
        if existing:
            existing.value = row["value"]
            existing.unit = row.get("unit")
            existing.fetched_at = now
            continue
        db.add(m.CommodityPrice(
            dataset="worldbank_pink_sheet", series_code=row["series_code"], series_name=row["series_name"],
            unit=row.get("unit"), currency=row.get("currency"), period=row["period"], value=row["value"],
            source_url=row.get("source_url", ""), fetched_at=now))
        written += 1
    db.commit()
    return written


def record_run(db: Session, spec: sources.SourceSpec, *, ok: bool, new: int = 0, duplicates: int = 0,
               fetched: int = 0, commodities: int = 0, error: str = "") -> m.NewsSource:
    """Write the outcome of one attempt. Health is recorded, never assumed."""
    ensure_sources(db)
    row = db.scalar(select(m.NewsSource).where(m.NewsSource.source_id == spec.id))
    now = datetime.now(timezone.utc)
    row.last_attempt_at = now
    if ok:
        row.status = "connected" if fetched > 0 else "degraded"
        row.last_success_at = now
        row.last_error = ""
        row.consecutive_failures = 0
        row.articles_collected = (row.articles_collected or 0) + new
        row.duplicates_skipped = (row.duplicates_skipped or 0) + duplicates
    else:
        row.status = "unavailable"
        row.last_error = (error or "unknown error")[:500]
        row.consecutive_failures = (row.consecutive_failures or 0) + 1
    row.last_run = {"ok": ok, "new": new, "duplicates": duplicates, "fetched": fetched,
                    "commodities": commodities, "at": now.isoformat(), "error": row.last_error}
    db.commit()
    return row


def purge(db: Session, keep_days: int) -> int:
    """Drop very old articles so the local database does not grow without bound."""
    if keep_days <= 0:
        return 0
    cutoff = datetime.now(timezone.utc) - timedelta(days=keep_days)
    rows = list(db.scalars(select(m.NewsArticle).where(m.NewsArticle.origin == "external")))
    stale = [a.uid for a in rows if (_aware(a.first_seen_at) or cutoff) < cutoff]
    if stale:
        db.execute(delete(m.NewsArticle).where(m.NewsArticle.uid.in_(stale)))
        db.commit()
    return len(stale)


def latest_success(db: Session) -> datetime | None:
    times = [t for t in (_aware(s.last_success_at) for s in db.scalars(select(m.NewsSource))) if t]
    return max(times) if times else None
