"""The focused feed: at most five dated, business-relevant updates.

An article earns a place only when ClearView can point at a record of this
business: a material it buys, a supplier that sits in a place the article names,
the factory's own city or state, or policy for the sector it manufactures in.
Everything else stays in the collected archive and out of this list - the feed is
never padded to reach five.

Publication time must come from the source. An article whose date cannot be
verified is never shown here, and no date is inferred from the time ClearView
happened to fetch it. Older articles are only used when there are too few newer
ones, in the order 24 hours, 48 hours, 7 days.
"""
from __future__ import annotations

import re
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from ... import models as m
from .. import engine
from .. import twin as tw
from . import bridge, classify

MAX_ITEMS = 5
WINDOWS_HOURS = (24, 48, 24 * 7)
# A source that publishes a date a couple of hours ahead is tolerated; anything
# further in the future is a bad timestamp, not news.
FUTURE_SKEW = timedelta(hours=2)
# Headlines with no business category carry no connection to look at.
EXCLUDED_CATEGORIES = {"general"}

TIER_RANK = {"relevant": 0, "potentially_relevant": 1, "general_industry": 2}
TIER_LABELS = {
    "relevant": "Relevant",
    "potentially_relevant": "Potentially relevant",
    "general_industry": "General industry information",
}

# Policy that addresses the manufacturing base as a whole. It names no material
# of this business, so it is only ever 'general industry information'.
MSME_TERMS = (
    "msme", "msmes", "micro small and medium", "small and medium enterprises",
    "manufacturing sector", "manufacturers", "manufacturing units", "factory",
    "industrial sector", "industrial production",
)

# Words that carry no meaning for deciding whether two headlines describe the
# same event. Numbers are kept: 3% and 5% are different stories.
_STOP = {
    "the", "and", "for", "with", "from", "that", "this", "these", "those", "after", "amid",
    "over", "into", "onto", "will", "has", "have", "had", "are", "was", "were", "its", "his",
    "her", "their", "says", "said", "new", "now", "top", "why", "how", "what", "when", "who",
    "all", "not", "but", "you", "your", "our", "more", "than", "then", "also", "been", "being",
    "about", "against", "between", "during", "under", "above", "below", "near", "out", "off",
    "per", "via", "may", "can", "could", "would", "should", "one", "two", "three", "india",
    "indian", "today", "week", "year", "report", "reports", "update", "updates",
}


def _aware(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    return dt.astimezone(timezone.utc) if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _text(article) -> str:
    return " " + re.sub(r"[^a-z0-9\u0900-\u097f ]+", " ",
                        f"{article.title} {article.summary or ''}".lower()) + " "


def _sector(f: dict) -> str:
    return str(f.get("subtype") or "").replace("_", " ")


def _place_label(f: dict) -> str:
    loc = f.get("location") or {}
    return ", ".join([p for p in (loc.get("city"), loc.get("state")) if p])


def profile(t: tw.Twin, f: dict) -> dict:
    """What the feed is filtered against, shown so the owner can check it."""
    return {
        "materials": [mat.name for mat in t.materials.values()][:8],
        "materials_count": len(t.materials),
        "suppliers_count": len(t.suppliers),
        "location": _place_label(f),
        "sector": _sector(f),
    }


def connection(article, t: tw.Twin, f: dict, rel: dict) -> dict:
    """The one record that ties this article to the business, as plain fields."""
    reasons = rel.get("reasons") or []
    sector, place = _sector(f), _place_label(f)
    for r in reasons:
        if r.get("code") == "supplier_in_area":
            mats = [t.materials[c].name for c in sorted(t.supplier_materials(r["supplier"]))
                    if c in t.materials]
            return {"code": "supplier", "supplier": r.get("name"), "place": r.get("place"),
                    "materials": mats[:3], "materials_text": ", ".join(mats[:3]), "sector": sector}
    for r in reasons:
        if r.get("code") in ("material_in_article", "uses_material"):
            mats = list(rel.get("materials_named") or [])
            return {"code": "material", "supplier": None, "place": None, "materials": mats[:3],
                    "materials_text": ", ".join(mats[:3]), "sector": sector}
    for r in reasons:
        if r.get("code") == "your_location":
            return {"code": "location", "supplier": None, "place": place, "materials": [],
                    "materials_text": "", "sector": sector}
    if not reasons:
        # No named material, supplier or place: policy for manufacturers as a group.
        return {"code": "business", "supplier": None, "place": place, "materials": [],
                "materials_text": "", "sector": sector}
    return {"code": "sector", "supplier": None, "place": place, "materials": [],
            "materials_text": "", "sector": sector}


def _msme_policy(article, f: dict) -> bool:
    """A credit or policy story addressed to MSMEs and manufacturers.

    Only for a business that is itself a manufacturer, and never for a generic
    economy headline that happens to sit in the same feed.
    """
    if article.category not in ("policy", "trade", "economy"):
        return False
    if str(f.get("sector") or "").lower() != "manufacturing":
        return False
    text = _text(article)
    return any(f" {w} " in text for w in MSME_TERMS)


def grade(article, t: tw.Twin, f: dict) -> dict | None:
    """Business relevance for one article, or None when it does not belong here.

    'Relevant' needs a verified link (a supplier in a named place, the factory's
    own area during a disruption). 'Potentially relevant' is a material the
    business buys or its own location named. 'General industry' is policy for its
    manufacturing sector - still its business, but with no operational link.
    """
    if t.empty or article.published_at is None:
        return None
    if article.category in EXCLUDED_CATEGORIES:
        return None
    rel = bridge.relevance(article, t, f)
    if rel["status"] == "affects":
        tier = "relevant"
    elif rel["status"] == "notice":
        codes = {r.get("code") for r in rel.get("reasons", [])}
        operational = codes & {"supplier_in_area", "your_location", "material_in_article", "uses_material"}
        tier = "potentially_relevant" if operational else "general_industry"
    elif _msme_policy(article, f):
        tier = "general_industry"
    else:
        return None
    return {"article": article, "tier": tier, "relevance": rel,
            "connection": connection(article, t, f, rel)}


# --- Duplicate reports of one event ---------------------------------------------------

def _signature(title: str) -> set[str]:
    words = re.findall(r"[a-z0-9\u0900-\u097f]+", (title or "").lower())
    # Numbers stay, whatever their length: '3%' and '5%' are different stories.
    return {w for w in words if w not in _STOP and (len(w) >= 3 or w.isdigit())}


def _same_event(a: set[str], b: set[str]) -> bool:
    """Near-identical headlines: most of the shorter one is in the other.

    A high containment ratio (not plain similarity) keeps 'prices rise' and
    'prices fall' apart, because only half of either headline is shared.
    """
    if len(a) < 3 or len(b) < 3:
        return False
    shared = len(a & b)
    return shared >= 3 and shared / min(len(a), len(b)) >= 0.8


def _dedupe(graded: list[dict]) -> tuple[list[dict], int]:
    """One position per event: strongest link first, then newest."""
    ordered = sorted(graded, key=lambda g: (TIER_RANK[g["tier"]], -g["published"].timestamp()))
    groups: list[dict] = []
    merged = 0
    for g in ordered:
        sig = _signature(g["article"].title)
        for grp in groups:
            if _same_event(sig, grp["signature"]):
                grp["merged"] += 1
                merged += 1
                break
        else:
            groups.append({"signature": sig, "item": g, "merged": 0})
    return [grp["item"] for grp in groups], merged


# --- Selection -------------------------------------------------------------------------

def _impact(db: Session, graded: dict, t: tw.Twin, f: dict) -> dict | None:
    """Computed exposure, only where the article itself supports it.

    The existing bridge can only express a delay, taken from the supplier's own
    quoted lead time. That follows from a disruption story, so a price or policy
    article never gets a delay impact attached to it.
    """
    article = graded["article"]
    if graded["tier"] != "relevant" or article.category not in bridge.DISRUPTIVE:
        return None
    try:
        data = bridge.impact(db, article, t, f)
    except Exception:  # noqa: BLE001 - a missing price must not break the feed
        return None
    if not data:
        return None
    analysis = data["analysis"]["analysis"]
    return {
        "material": analysis.get("material_name"),
        "delay_days": data["assumption"]["delay_days"],
        "stockout_date": analysis.get("stockout_date"),
        "shortfall_days": analysis.get("shortfall_days"),
        "order_value_exposed": analysis.get("order_value_exposed"),
        "options": len(data["analysis"].get("options") or []),
    }


def latest(db: Session, limit: int = MAX_ITEMS) -> dict:
    """The newest dated articles that are genuinely connected to this business."""
    now = datetime.now(timezone.utc)
    t = tw.load(db)
    f = engine.facts(db)
    rows = list(db.scalars(select(m.NewsArticle).where(m.NewsArticle.origin == "external")))
    considered = {
        "collected": len(rows), "no_publication_time": 0, "future_dated": 0,
        "older_than_seven_days": 0, "not_business_relevant": 0, "duplicate_reports_merged": 0,
    }

    graded: list[dict] = []
    horizon = now - timedelta(hours=WINDOWS_HOURS[-1])
    for a in rows:
        published = _aware(a.published_at)
        if published is None:
            considered["no_publication_time"] += 1
            continue
        if published > now + FUTURE_SKEW:
            considered["future_dated"] += 1
            continue
        if published < horizon:
            considered["older_than_seven_days"] += 1
            continue
        g = grade(a, t, f)
        if g is None:
            considered["not_business_relevant"] += 1
            continue
        g["published"] = published
        graded.append(g)

    unique, merged = _dedupe(graded)
    considered["duplicate_reports_merged"] = merged

    window, chosen = WINDOWS_HOURS[-1], []
    for hours in WINDOWS_HOURS:
        since = now - timedelta(hours=hours)
        inside = sorted((g for g in unique if g["published"] >= since),
                        key=lambda g: (g["published"], g["article"].id), reverse=True)
        if len(inside) >= limit or hours == WINDOWS_HOURS[-1]:
            window, chosen = hours, inside[:limit]
            break

    items = []
    for g in chosen:
        a = g["article"]
        items.append({
            "id": a.id, "uid": a.uid, "title": a.title, "url": a.url,
            "source": {"id": a.source_id, "name": a.source_name,
                       "official": bool(a.official), "kind": a.source_kind},
            "published_at": g["published"].isoformat(),
            "category": a.category,
            "category_label": classify.CATEGORY_LABELS.get(a.category, a.category),
            "status": g["tier"], "status_label": TIER_LABELS[g["tier"]],
            "why": g["connection"],
            "impact": _impact(db, g, t, f),
        })
    return {
        "items": items,
        "count": len(items),
        "max": limit,
        "window_hours": window,
        "window_expanded": window > WINDOWS_HOURS[0],
        "considered": considered,
        "profile": profile(t, f),
    }
