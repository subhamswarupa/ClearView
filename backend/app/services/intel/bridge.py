"""Connect an external article to this business - locally, with evidence.

The rules here are deliberately narrow. An article only becomes a *business
impact* when ClearView can point at a real record: a supplier whose own city or
state is named, and a material that supplier actually sells to this business.
An article that merely mentions the same industry stays general intelligence.

Nothing leaves the computer: the article is public, the matching uses the
owner's own records and the existing engine.
"""
from __future__ import annotations

import re
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from ... import models as m
from ...config import today as today_fn
from .. import engine
from .. import twin as tw
from ..vocab import SECTORS, canonical_material, norm_place

# Categories that describe a disruption, so a place match is operationally meaningful.
DISRUPTIVE = {"weather", "logistics", "supplier_risk"}

CATEGORY_EVENT_TYPE = {
    "weather": "weather", "policy": "policy", "trade": "policy", "economy": "policy",
    "logistics": "supply", "supplier_risk": "supply", "energy": "supply",
}


def _text(article) -> str:
    return " " + re.sub(r"[^a-z0-9\u0900-\u097f ]+", " ",
                        f"{article.title} {article.summary or ''}".lower()) + " "


def material_links(article, t: tw.Twin) -> list[str]:
    """Materials this business actually buys that the article is about."""
    text = _text(article)
    codes = {str(c).upper() for c in (article.commodities or [])}
    hits: list[str] = []
    for code, mat in t.materials.items():
        canon = (mat.canonical or canonical_material(mat.name) or "").upper()
        if canon and canon in codes:
            hits.append(code)
            continue
        if canon in ("HDPE", "LDPE") and "POLYMER" in codes:
            hits.append(code)
            continue
        # The material's own name written out in the article, e.g. 'HDPE granules'.
        name = (mat.name or "").lower().strip()
        if len(name) >= 4 and f" {name} " in text:
            hits.append(code)
    return sorted(set(hits))


def supplier_links(article, t: tw.Twin) -> list[tuple[str, str]]:
    """Suppliers whose own city or state is named in the article."""
    text = _text(article)
    out = []
    for code, sup in t.suppliers.items():
        tokens = {tok for tok in (norm_place(sup.city) | norm_place(sup.state)) if len(tok) > 3}
        found = {tok for tok in tokens if f" {tok} " in text}
        if found:
            out.append((code, ", ".join(sorted(found))))
    return out


def _lead_days(t: tw.Twin, scode: str) -> float:
    """The supplier's own quoted lead time - the only delay number we may use."""
    quoted = [q.lead_time_days for (q, s, _) in t.quotes if s == scode and q.lead_time_days]
    sup = t.suppliers.get(scode)
    if quoted:
        return max(quoted)
    return float(sup.lead_time_days or 0) if sup else 0.0


def _owner_places(t: tw.Twin, f: dict, text: str) -> set[str]:
    loc = f.get("location") or {}
    tokens = {tok for tok in (norm_place(loc.get("city")) | norm_place(loc.get("state"))) if len(tok) > 3}
    return {tok for tok in tokens if f" {tok} " in text}


def build_event(article, t: tw.Twin, f: dict) -> dict:
    """Turn an article into the event shape the existing engine understands."""
    text = _text(article)
    mats = material_links(article, t)
    linked: list[tuple[str, str, set[str]]] = []
    for code, place in supplier_links(article, t):
        smats = t.supplier_materials(code)
        # A place match is only operational if the article is about a disruption
        # or the supplier actually sells a material the article names.
        if article.category in DISRUPTIVE or (smats & set(mats)):
            linked.append((code, place, smats))

    geo = {p.strip() for _, place, _ in linked for p in place.split(",") if p.strip()}
    geo |= _owner_places(t, f, text)

    # The engine compares these against the sector vocabulary, so emit the words
    # that actually appeared, not the internal key (which never intersects).
    sectors: list[str] = []
    sub = f.get("subtype")
    if sub:
        words = [w.lower() for w in SECTORS.get(sub, [])] + [str(sub).replace("_", " ")]
        sectors = [w for w in dict.fromkeys(words) if f" {w} " in text]

    effect = None
    delays = {code: _lead_days(t, code) for code, _, _ in linked}
    usable = {c: d for c, d in delays.items() if d > 0}
    if usable:
        effect = {
            "kind": "logistics_delay",
            "max_days": max(usable.values()),
            "assumed": True,
            "basis": "supplier's own quoted lead time",
            "suppliers": sorted(usable),
        }

    return {
        "event_id": f"news:{article.uid}",
        "event_type": CATEGORY_EVENT_TYPE.get(article.category, "market"),
        "title": article.title,
        "summary": (article.summary or "")[:400] or None,
        "event_date": (article.published_at.date().isoformat()
                       if getattr(article, "published_at", None) else None),
        "geography": sorted(geo),
        "affected_materials": mats,
        "sectors": sectors,
        "category": article.category,
        "expected_effect": effect,
        "verification_status": "reported",
        "confidence": {"verification": "single_source", "effect": "assumption" if effect else "none"},
        "sources": [{"name": article.source_name, "url": article.url,
                     "published_at": article.published_at.isoformat() if article.published_at else None,
                     "retrieved_at": article.first_seen_at.isoformat() if article.first_seen_at else None}],
        "synthetic": article.origin == "synthetic_demo",
        "routable": True,
    }


def relevance(article, t: tw.Twin, f: dict) -> dict:
    """Does this article touch the business, and on what evidence?"""
    if t.empty:
        return {"status": "no_link", "reasons": [], "materials": [], "suppliers": [],
                "materials_named": [], "suppliers_named": [], "no_business": True}
    event = build_event(article, t, f)
    res = engine.match_item(event, t, f)
    mats = sorted(set(res.get("materials", [])))
    sups = list(dict.fromkeys(res.get("suppliers", [])))
    out = {
        "status": res["status"],
        "reasons": list(res.get("reasons", [])),
        "materials": mats,
        "suppliers": sups,
        "materials_named": [t.materials[c].name for c in mats if c in t.materials],
        "suppliers_named": [{"code": c, "name": t.suppliers[c].name, "city": t.suppliers[c].city,
                             "state": t.suppliers[c].state} for c in sups if c in t.suppliers],
        "event_type": event["event_type"],
        "no_business": False,
        "locations_matched": event["geography"],
    }
    # Material-only link: your business buys it, but no supplier or place is tied
    # to you by this article. That is industry intelligence, not an alert.
    if out["status"] == "no_link":
        named = material_links(article, t)
        if named:
            out["status"] = "notice"
            out["materials"] = named
            out["materials_named"] = [t.materials[c].name for c in named]
            out["reasons"].append({
                "code": "material_in_article",
                "materials": out["materials_named"],
                "note": "your business buys this material, but this article names no supplier or place linked to you",
            })
    return out


def _pick(rel: dict, t: tw.Twin) -> list[str]:
    return [c for c in rel["materials"] if c in t.materials]


def impact(db: Session, article, t: tw.Twin | None = None, f: dict | None = None) -> dict | None:
    """Full impact for an article that has a verified business relationship.

    Returns None when no relationship is established: no invented exposure.
    """
    t = t or tw.load(db)
    f = f or engine.facts(db)
    if t.empty:
        return None
    rel = relevance(article, t, f)
    if rel["status"] != "affects":
        return None
    codes = _pick(rel, t)
    if not codes:
        return None
    event = build_event(article, t, f)
    if not event.get("expected_effect"):
        return None  # no delay number we can justify, so no computed impact
    today = today_fn()
    # The material the article names comes first, then the supplier's other materials.
    codes = rel["materials"][:1] + [c for c in codes if c not in rel["materials"][:1]]
    results = []
    for mcode in codes[:3]:
        data = engine.analyse(db, t, mcode, today, events=[event],
                             affected_suppliers=set(rel["suppliers"]))
        data["matches"] = [rel]
        data["assumption"] = {
            "delay_days": event["expected_effect"]["max_days"],
            "basis": event["expected_effect"]["basis"],
            "note": ("The delay is an assumption taken from the supplier's own quoted lead time; "
                     "the article does not state how long a disruption will last."),
        }
        data["source_article"] = {
            "id": getattr(article, "id", None), "title": article.title, "url": article.url,
            "source_name": article.source_name,
            "published_at": article.published_at.isoformat() if article.published_at else None,
            "first_seen_at": article.first_seen_at.isoformat() if article.first_seen_at else None,
        }
        results.append((mcode, data))
    first = results[0][1] if results else None
    if first is None:
        return None
    return {"primary_material": results[0][0], "analysis": first,
            "assumption": first["assumption"], "source_article": first["source_article"],
            "all": [{"material_code": c, "analysis": d} for c, d in results],
            "relevance": rel}


def store_impact(db: Session, article, data: dict) -> m.Impact:
    """Keep the scenario impact so the existing Impact page and decisions work on it."""
    now = datetime.now(timezone.utc)
    key = f"news:{article.uid}:{data['primary_material']}"
    row = db.scalar(select(m.Impact).where(m.Impact.key == key))
    payload = data["analysis"]
    if row is None:
        row = m.Impact(key=key, material_code=data["primary_material"],
                       event_ids=[f"news:{article.uid}"], alert=False, status="active",
                       data=payload, feed_version=None, scenario=True)
        db.add(row)
    else:
        row.data = payload
        row.material_code = data["primary_material"]
        row.scenario = True
        row.updated_at = now
        if row.status == "resolved":
            row.status = "active"
    db.commit()
    db.refresh(row)
    return row


def resolve_impacts_for(db: Session, uid: str) -> int:
    """A stale article no longer supports an active scenario impact."""
    n = 0
    for row in db.scalars(select(m.Impact).where(m.Impact.key.like(f"news:{uid}:%"))):
        if row.status == "active":
            row.status = "resolved"
            n += 1
    db.commit()
    return n
