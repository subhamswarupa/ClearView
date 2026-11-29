"""Tests for continuous market & news intelligence.

External responses are mocked here so the suite is repeatable and offline.
Real source connectivity is verified separately against the live endpoints.
"""
from __future__ import annotations

import asyncio
import io
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone

import pytest

from app.db import SessionLocal
from app.services import engine, twin as tw
from app.services.intel import bridge, classify, feed as intel_feed, runner, sources, store


# --- Helpers ---------------------------------------------------------------------------

@pytest.fixture(autouse=True)
def _schema():
    """These tests use the database directly, so the tables must exist."""
    from app.db import init_db
    from app.models import CommodityPrice, NewsArticle, NewsSource

    init_db()
    db = SessionLocal()
    try:
        for model in (NewsArticle, NewsSource, CommodityPrice):
            db.query(model).delete()
        db.commit()
    finally:
        db.close()
    yield


def _spec(source_id: str = "pib") -> sources.SourceSpec:
    return sources.spec(source_id)


def _raw(title: str, url: str, *, summary: str | None = None, published: datetime | None = None,
         source_id: str = "pib", kind: str = "rss") -> sources.RawArticle:
    return sources.RawArticle(source_id=source_id, source_name="Test Source", source_kind=kind,
                              official=True, url=url, title=title, summary=summary,
                              published_at=published, language=None, meta={})


@dataclass
class FakeArticle:
    """The attributes the matching bridge reads from a stored article."""
    uid: str
    title: str
    summary: str | None
    category: str
    commodities: list
    locations: list = field(default_factory=list)
    source_name: str = "Test Source"
    url: str = "https://example.com/a"
    published_at: datetime | None = None
    first_seen_at: datetime | None = None
    origin: str = "external"


RSS_XML = b"""<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0"><channel><title>PIB</title>
<item><title><![CDATA[MSME scheme expanded for plastic units]]></title>
  <link>https://pib.gov.in/a</link>
  <description><![CDATA[<p>The <b>Ministry of MSME</b> extended the scheme.</p>]]></description>
  <pubDate>Mon, 24 Nov 2026 09:30:00 +0530</pubDate></item>
<item><title>Steel imports fall</title><link>https://pib.gov.in/b?utm_source=rss</link></item>
</channel></rss>"""

ATOM_XML = b"""<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>RBI</title>
<entry><title>Policy repo rate unchanged</title><link href="https://rbi.org.in/x"/>
<summary>Monetary policy statement.</summary><updated>2026-11-20T06:00:00Z</updated></entry>
</feed>"""

GDELT_JSON = b"""{"articles":[
 {"url":"https://economictimes.indiatimes.com/steel","title":"Steel prices rise in India",
  "seendate":"20261124T013000Z","domain":"economictimes.indiatimes.com","language":"English",
  "sourcecountry":"India"},
 {"url":"https://example.cn/news","title":"Supply chain report","seendate":"20261123T100000Z",
  "domain":"example.cn","language":"Chinese","sourcecountry":"China"}]}"""


# --- Parsing ---------------------------------------------------------------------------

def test_parse_rss_handles_missing_pubdate_and_html():
    items = sources.parse_feed(RSS_XML, _spec())
    assert len(items) == 2
    first, second = items
    assert first.title == "MSME scheme expanded for plastic units"
    assert "<p>" not in (first.summary or "")
    assert "Ministry of MSME" in first.summary
    assert first.published_at == datetime(2026, 11, 24, 4, 0, tzinfo=timezone.utc)
    # A missing publication timestamp stays missing; it is never invented.
    assert second.published_at is None
    assert second.url.endswith("?utm_source=rss")  # original URL is preserved for the link


def test_parse_atom_feed():
    items = sources.parse_feed(ATOM_XML, _spec("rbi_press"))
    assert len(items) == 1
    assert items[0].url == "https://rbi.org.in/x"
    assert items[0].published_at == datetime(2026, 11, 20, 6, 0, tzinfo=timezone.utc)


def test_malformed_feed_is_reported_not_swallowed():
    with pytest.raises(sources.SourceError):
        sources.parse_feed(b"<rss><channel><item>", _spec())


def test_parse_gdelt_articles_and_seendate():
    items = sources.parse_gdelt(GDELT_JSON, _spec("gdelt"))
    assert len(items) == 2
    assert items[0].source_name == "economictimes.indiatimes.com"
    assert items[0].published_at == datetime(2026, 11, 24, 1, 30, tzinfo=timezone.utc)
    assert items[0].meta["published_basis"] == "gdelt_seendate"


def test_gdelt_refusal_text_is_an_error_not_an_empty_feed():
    with pytest.raises(sources.SourceError, match="GDELT refused"):
        sources.parse_gdelt("Please limit requests to one every 5 seconds", _spec("gdelt"))


def test_pink_sheet_parsing_keeps_monthly_periods():
    """The real workbook lists commodities across columns and months down column A."""
    from openpyxl import Workbook

    wb = Workbook()
    ws = wb.active
    ws.title = "Monthly Prices"
    ws.append(["World Bank Commodity Price Data"])
    ws.append(["monthly prices in nominal US dollars"])
    ws.append([])
    ws.append([None, "Aluminum", "Copper", "Rubber, TSR20 **"])
    ws.append([None, "($/mt)", "($/mt)", "($/kg)"])
    ws.append(["2026M01", 2400.0, 9000.0, 1.5])
    ws.append(["2026M02", 2450.0, 9100.0, 1.6])
    buf = io.BytesIO()
    wb.save(buf)

    rows = sources.parse_pink_sheet(buf.getvalue())
    alu = [r for r in rows if r["series_code"] == "ALUMINIUM"]
    assert [r["period"] for r in alu] == ["2026-01", "2026-02"]
    assert alu[-1]["value"] == 2450.0
    assert alu[0]["unit"] == "($/mt)"
    assert {r["series_code"] for r in rows} == {"ALUMINIUM", "COPPER", "RUBBER"}


def test_classification_is_deterministic_and_keeps_evidence():
    out = classify.classify("Cyclone warning for Odisha coast as heavy rain hits ports",
                            "Container cargo movement delayed at Paradip port.")
    assert out["category"] == "weather"
    assert "cyclone" in out["topics"]
    assert "FREIGHT" in out["commodities"] or "odisha" in out["locations"]


# --- Dedupe and persistence -------------------------------------------------------------

def test_canonical_url_ignores_tracking_and_scheme():
    a = sources.canonical_url("https://www.Example.com/news/item/?utm_source=rss&id=7")
    b = sources.canonical_url("http://example.com/news/item?id=7")
    assert a == b == "example.com/news/item?id=7"


def test_duplicate_prevention_and_separate_timestamps():
    db = SessionLocal()
    try:
        store.upsert_articles(db, _spec(), [])
        published = datetime(2026, 11, 20, 6, 0, tzinfo=timezone.utc)
        first = _raw("Steel prices rise in India", "https://example.com/steel?utm_medium=rss",
                     published=published)
        assert store.upsert_articles(db, _spec(), [first]) == (1, 0)
        row = db.query(__import__("app.models", fromlist=["NewsArticle"]).NewsArticle).one()
        first_seen = row.first_seen_at

        # Same article again, different tracking parameters and no date: duplicate.
        again = _raw("Steel prices rise in India", "https://example.com/steel")
        assert store.upsert_articles(db, _spec(), [again]) == (0, 1)

        db.refresh(row)
        assert row.published_at is not None              # kept, not overwritten
        assert row.first_seen_at == first_seen           # first seen never moves
        assert row.last_fetched_at >= first_seen         # last fetched does
    finally:
        db.close()


def test_record_run_reports_failure_then_recovery():
    db = SessionLocal()
    try:
        spec = _spec("pib")
        store.ensure_sources(db)
        failed = store.record_run(db, spec, ok=False, error="HTTP 503")
        assert failed.status == "unavailable" and failed.last_error == "HTTP 503"
        assert failed.last_success_at is None            # not healthy because it runs

        ok = store.record_run(db, spec, ok=True, new=3, duplicates=4, fetched=7)
        assert ok.status == "connected"
        assert ok.last_error == ""
        assert ok.consecutive_failures == 0
        assert ok.articles_collected == 3 and ok.duplicates_skipped == 4
        assert ok.last_success_at is not None
    finally:
        db.close()


def test_scheduled_run_persists_articles(monkeypatch):
    monkeypatch.setattr(sources, "collect", lambda spec, **kw: sources.FetchResult(
        articles=[_raw("MSME credit scheme for packaging units", "https://pib.gov.in/msme-1"),
                  _raw("Steel imports fall on duty change", "https://pib.gov.in/steel-1")],
        raw_count=2))

    result = runner.Ingestor()._run_sync(_spec("pib"))
    assert result["status"] == "ok" and result["new"] == 2

    db = SessionLocal()
    try:
        rows = list(db.query(__import__("app.models", fromlist=["NewsArticle"]).NewsArticle))
        assert {r.source_id for r in rows} == {"pib"}
        assert all(r.origin == "external" for r in rows)
        assert all(r.category for r in rows)
        assert all(r.url and r.source_name for r in rows)   # attribution is stored
        assert all(r.first_seen_at and r.last_fetched_at for r in rows)
        status = db.query(__import__("app.models", fromlist=["NewsSource"]).NewsSource).filter_by(source_id="pib").one()
        assert status.status == "connected" and status.articles_collected == 2
    finally:
        db.close()


def test_source_failure_keeps_previous_articles(monkeypatch):
    def boom(spec, **kw):
        raise sources.SourceError("connection reset")

    monkeypatch.setattr(sources, "collect", boom)
    ingestor = runner.Ingestor()
    result = ingestor._run_sync(_spec("pib"))
    assert result["status"] == "unavailable" and "connection reset" in result["error"]
    assert ingestor._next_delay(_spec("pib")) >= _spec("pib").interval  # backs off


def test_backoff_grows_and_is_capped():
    ingestor = runner.Ingestor()
    spec = _spec("gdelt")
    assert ingestor._next_delay(spec) == spec.interval
    ingestor._failures[spec.id] = 1
    assert ingestor._next_delay(spec) == spec.interval * 2
    ingestor._failures[spec.id] = 20
    assert ingestor._next_delay(spec) == runner.MAX_BACKOFF


def test_scheduled_runs_for_one_source_never_overlap(monkeypatch):
    calls = {"n": 0}

    def slow(spec):
        calls["n"] += 1
        import time
        time.sleep(0.2)
        return {"source_id": spec.id, "status": "ok", "new": 0, "duplicates": 0}

    ingestor = runner.Ingestor()
    monkeypatch.setattr(ingestor, "_run_sync", slow)

    async def go():
        return await asyncio.gather(ingestor.run_source("pib"), ingestor.run_source("pib"))

    first, second = asyncio.run(go())
    assert calls["n"] == 1
    assert sorted([first["status"], second["status"]]) == ["ok", "skipped"]


def test_runner_disabled_does_not_start_tasks(monkeypatch):
    ingestor = runner.Ingestor()
    ingestor.enabled = False
    asyncio.run(ingestor.start())
    assert ingestor._tasks == []


# --- Business matching -------------------------------------------------------------------

@pytest.fixture()
def business(demo):
    db = SessionLocal()
    try:
        yield tw.load(db), engine.facts(db)
    finally:
        db.close()


def test_weather_in_a_supplier_city_is_a_verified_business_link(business):
    t, f = business
    article = FakeArticle(uid="u1", category="weather", commodities=[],
                          title="Cyclone warning for Odisha coast: Bhubaneswar and Cuttack on alert",
                          summary="Heavy rain expected; port and road movement may be hit.")
    rel = bridge.relevance(article, t, f)
    assert rel["status"] == "affects"
    assert rel["suppliers"], "a supplier in the named city must be linked"
    assert any(r["code"] == "supplier_in_area" for r in rel["reasons"])


def test_same_industry_without_a_relationship_is_only_intelligence(business):
    t, f = business
    article = FakeArticle(uid="u2", category="commodities", commodities=["STEEL"],
                          title="Steel prices rise across India as mills raise rates",
                          summary="Steel producers report higher realisations this quarter.")
    rel = bridge.relevance(article, t, f)
    assert rel["status"] != "affects"
    assert rel["suppliers"] == []
    assert bridge.impact(SessionLocal(), article, t, f) is None


def test_supplier_is_never_marked_affected_from_a_different_place(business):
    t, f = business
    article = FakeArticle(uid="u3", category="logistics", commodities=["STEEL"],
                          title="Container congestion at Chennai port delays steel cargo",
                          summary="Chennai port reports a four-day backlog.")
    text = f"{article.title} {article.summary}".lower()
    rel = bridge.relevance(article, t, f)
    # Any supplier named must actually be in a place the article names.
    for sup in rel["suppliers_named"]:
        assert (sup["city"] or "").lower() in text or (sup["state"] or "").lower() in text


def test_verified_link_produces_impact_with_assumption_and_options(business):
    t, f = business
    article = FakeArticle(uid="u4", category="weather", commodities=[],
                          title="Cyclone alert in Bhubaneswar, Odisha: factories told to prepare",
                          summary="District administration warns of heavy rain and power cuts.")
    db = SessionLocal()
    try:
        data = bridge.impact(db, article, t, f)
        assert data is not None
        analysis = data["analysis"]
        assert analysis["analysis"]["material_name"]
        assert data["assumption"]["basis"] == "supplier's own quoted lead time"
        assert analysis["options"], "existing options engine must run for a verified link"
        row = bridge.store_impact(db, article, data)
        assert row.scenario is True and row.alert is False
        assert row.key.startswith(f"news:{article.uid}:")
    finally:
        db.close()


# --- Privacy -----------------------------------------------------------------------------

def test_collection_sends_no_business_records(monkeypatch, demo):
    monkeypatch.setattr(sources, "GDELT_PACE_SECONDS", 0)
    seen: list[tuple[str, dict]] = []

    class Resp:
        status_code = 200
        content = GDELT_JSON + b""
        text = GDELT_JSON.decode()

        def json(self):
            import json as j
            return j.loads(self.text)

    def fake_get(url, params=None, **kw):
        seen.append((url, params or {}))
        return Resp()

    monkeypatch.setattr(sources, "http_get", fake_get)
    db = SessionLocal()
    try:
        t = tw.load(db)
        private = {s.name for s in t.suppliers.values()} | {o.customer for o in t.orders.values()}
    finally:
        db.close()

    for spec in sources.registry():
        if spec.kind == "dataset":
            continue
        try:
            sources.collect(spec)
        except Exception:  # noqa: BLE001 - parsing a fake body may fail; the request is what matters
            pass

    assert seen, "the adapter must make a public request"
    for url, params in seen:
        blob = url + " " + " ".join(f"{k}={v}" for k, v in params.items())
        for name in private:
            assert name not in blob
    # GDELT queries are fixed topic strings.
    gdelt = [p for u, p in seen if "gdelt" in u]
    assert gdelt and all("query" in p for p in gdelt)


# --- API ---------------------------------------------------------------------------------

def _seed(count: int = 2):
    db = SessionLocal()
    try:
        store.ensure_sources(db)
        raws = [
            _raw("Steel prices rise in India", "https://example.com/steel",
                 published=datetime.now(timezone.utc) - timedelta(hours=2)),
            _raw("MSME scheme for packaging units", "https://pib.gov.in/msme"),
        ][:count]
        store.upsert_articles(db, _spec("gdelt" if count > 1 else "pib"), raws)
    finally:
        db.close()


def test_news_api_returns_attributed_items_with_relevance(demo):
    _seed()
    r = demo.get("/api/news")
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["items"]
    item = body["items"][0]
    for key in ("title", "url", "published_at", "first_seen_at", "category_label", "is_new", "origin"):
        assert key in item
    assert item["source"]["name"] and item["origin"] == "external"
    assert item["relevance"]["status"] in ("affects", "notice", "no_link")
    assert isinstance(body["categories"], list) and len(body["categories"]) == len(classify.CATEGORY_LABELS)
    assert "feed" in body and "scheduler" in body["feed"]


def test_news_api_filters_by_category(demo):
    _seed()
    r = demo.get("/api/news?category=commodities")
    assert r.status_code == 200
    assert all(i["category"] == "commodities" for i in r.json()["items"])


def test_news_sources_endpoint_reports_health(demo):
    r = demo.get("/api/news/sources")
    assert r.status_code == 200
    body = r.json()
    ids = {s["id"] for s in body["sources"]}
    assert {"gdelt", "pib", "rbi_press", "worldbank_pink_sheet"} <= ids
    for s in body["sources"]:
        assert s["status"] in ("connected", "degraded", "unavailable", "unknown")
        assert "last_attempt_at" in s and "articles_collected" in s


def test_news_detail_reports_impact_only_for_a_real_link(demo):
    _seed()
    db = SessionLocal()
    try:
        from app.models import NewsArticle
        linked = NewsArticle(uid="link-1", title_hash="h1", source_id="gdelt", source_name="Test",
                             source_kind="gdelt", official=False, url="https://example.com/cyc",
                             canonical_url="example.com/cyc",
                             title="Cyclone alert in Bhubaneswar, Odisha as heavy rain hits",
                             summary="Power cuts expected.", language="en", category="weather",
                             topics=["cyclone"], locations=["bhubaneswar"], commodities=[],
                             origin="external", meta={})
        db.add(linked)
        db.commit()
        article_id = linked.id
    finally:
        db.close()

    r = demo.get(f"/api/news/{article_id}")
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["article"]["relevance"]["status"] == "affects"
    assert body["impact"] is not None
    assert body["impact"]["options"]
    assert body["impact"]["assumption"]["delay_days"] >= 0
    assert body["impact"]["source_article"]["url"].startswith("https://example.com")


def test_commodities_endpoint_labels_monthly_reference_prices(demo):
    db = SessionLocal()
    try:
        from app.models import CommodityPrice
        now = datetime.now(timezone.utc)
        for period, value in (("2026-09", 100.0), ("2026-10", 110.0)):
            db.add(CommodityPrice(series_code="STEEL", series_name="Steel (HRB)", unit="($/mt)",
                                  currency="USD", period=period, value=value, fetched_at=now,
                                  source_url="https://worldbank.org/pink"))
        db.commit()
    finally:
        db.close()
    r = demo.get("/api/news/commodities")
    assert r.status_code == 200
    body = r.json()
    assert body["price_kind"] == "monthly_reference"
    assert "not live market prices" in body["note"]
    steel = next(s for s in body["series"] if s["code"] == "STEEL")
    assert steel["latest_period"] == "2026-10"
    assert steel["change_pct"] == 10.0
    assert len(steel["history"]) == 2


# --- The latest five relevant updates ----------------------------------------------------

def _store_article(db, title: str, *, hours_ago: float = 1.0, url: str | None = None,
                   category: str = "commodities", summary: str | None = None,
                   commodities: list | None = None, source_name: str = "Test Source",
                   published: bool = True):
    """A stored external article with a controlled publication time."""
    from app.models import NewsArticle

    now = datetime.now(timezone.utc)
    key = uuid.uuid4().hex
    row = NewsArticle(
        uid=key, title_hash=key, source_id="pib", source_name=source_name, source_kind="rss",
        official=True, url=url or f"https://example.com/{key}", canonical_url=f"example.com/{key}",
        title=title, summary=summary, language="en", category=category, topics=[], locations=[],
        commodities=commodities or [],
        published_at=(now - timedelta(hours=hours_ago)) if published else None,
        first_seen_at=now, last_fetched_at=now, origin="external", meta={})
    db.add(row)
    db.commit()
    return row


def test_latest_feed_keeps_only_the_five_newest_relevant_updates(demo):
    db = SessionLocal()
    try:
        relevant = [
            "HDPE resin prices rise in the Surat market",
            "LDPE film grade shortage hits converters",
            "PP homopolymer supply tightens for moulders",
            "Masterbatch prices climb on titanium dioxide cost",
            "Printing ink rates increase for flexo printers",
            "Lamination adhesive shortage delays pouch lines",
        ]
        for i, title in enumerate(relevant):
            _store_article(db, title, hours_ago=1 + i, commodities=["HDPE"])
        # Unrelated and clearly outside the business.
        _store_article(db, "Parliament adjourned amid noisy protests", hours_ago=0.5,
                       category="general")
        _store_article(db, "India win the cricket series at home", hours_ago=0.4,
                       category="general")
        # Relevant, but far too old to sit in the latest-five feed.
        _store_article(db, "HDPE resin prices fall in the Surat market", hours_ago=24 * 10,
                       commodities=["HDPE"])
    finally:
        db.close()

    r = demo.get("/api/news/latest")
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["max"] == 5
    assert body["count"] == 5
    titles = [i["title"] for i in body["items"]]
    assert titles == relevant[:5]
    assert body["items"][0]["published_at"] >= body["items"][-1]["published_at"]
    assert not any("Parliament" in t or "cricket" in t for t in titles)
    assert not any("fall" in t for t in titles)
    assert body["considered"]["older_than_seven_days"] >= 1
    assert body["considered"]["not_business_relevant"] >= 2
    assert body["window_hours"] == 24
    assert body["feed"]["last_success_at"] is not None or body["feed"]["stale"] is True
    # Source health stays a separate panel on the page, so the endpoint carries it.
    assert {s["id"] for s in body["sources"]} >= {"gdelt", "pib", "rbi_press"}
    assert body["profile"]["materials"] and body["profile"]["sector"]


def test_latest_feed_leaves_the_list_short_instead_of_padding_it(demo):
    db = SessionLocal()
    try:
        _store_article(db, "HDPE resin prices rise in the Surat market", hours_ago=30,
                       commodities=["HDPE"])
        _store_article(db, "Masterbatch prices climb on titanium dioxide cost", hours_ago=40,
                       commodities=["HDPE"])
        _store_article(db, "PP homopolymer supply tightens for moulders", hours_ago=24 * 5,
                       commodities=["HDPE"])
        _store_article(db, "LDPE film grade shortage hits converters", hours_ago=24 * 9,
                       commodities=["HDPE"])
    finally:
        db.close()

    body = demo.get("/api/news/latest").json()
    # Two qualify inside 48 hours, a third only inside the 7-day window.
    assert body["count"] == 3
    assert body["window_hours"] == 168
    assert body["window_expanded"] is True
    assert all(i["published_at"] for i in body["items"])


def test_latest_feed_hides_articles_without_a_verified_publication_time(demo):
    db = SessionLocal()
    try:
        _store_article(db, "HDPE resin prices rise in the Surat market", hours_ago=2,
                       commodities=["HDPE"])
        _store_article(db, "PP homopolymer supply tightens for moulders", published=False,
                       commodities=["HDPE"])
    finally:
        db.close()

    body = demo.get("/api/news/latest").json()
    assert body["count"] == 1
    assert [i["title"] for i in body["items"]] == ["HDPE resin prices rise in the Surat market"]
    assert body["considered"]["no_publication_time"] == 1


def test_latest_feed_gives_repeated_reports_one_position(demo):
    db = SessionLocal()
    try:
        _store_article(db, "HDPE prices rise 4% as converters restock", hours_ago=1,
                       commodities=["HDPE"], source_name="Publisher A",
                       url="https://a.example.com/story")
        _store_article(db, "HDPE prices rise 4% as converters restock inventory", hours_ago=1.2,
                       commodities=["HDPE"], source_name="Publisher B",
                       url="https://b.example.com/story")
        _store_article(db, "PP homopolymer supply tightens for moulders", hours_ago=3,
                       commodities=["HDPE"])
    finally:
        db.close()

    body = demo.get("/api/news/latest").json()
    assert body["count"] == 2
    assert body["considered"]["duplicate_reports_merged"] == 1
    assert sum(1 for i in body["items"] if i["title"].startswith("HDPE prices rise 4%")) == 1


def test_latest_feed_labels_the_strength_of_each_connection(demo):
    db = SessionLocal()
    try:
        _store_article(db, "Cyclone warning for Bhubaneswar as heavy rain hits Odisha", hours_ago=1,
                       category="weather")
        # No supplier place named, so this is the material link alone.
        _store_article(db, "HDPE resin prices rise across India", hours_ago=2,
                       commodities=["HDPE"])
        _store_article(db, "MSME scheme expanded for plastic packaging units", hours_ago=3,
                       category="policy")
        # Same industry, but no supplier, material or place of this business.
        _store_article(db, "Container congestion at Chennai port delays steel cargo", hours_ago=4,
                       category="logistics", commodities=["STEEL"])
    finally:
        db.close()

    body = demo.get("/api/news/latest").json()
    by_code = {i["why"]["code"]: i for i in body["items"]}
    assert body["count"] == 3
    assert by_code["supplier"]["status"] == "relevant"
    assert by_code["supplier"]["why"]["supplier"]
    assert by_code["supplier"]["why"]["place"]
    assert by_code["material"]["status"] == "potentially_relevant"
    assert "HDPE" in by_code["material"]["why"]["materials_text"]
    assert by_code["sector"]["status"] == "general_industry"
    assert not any("Chennai" in i["title"] for i in body["items"])


def test_latest_feed_includes_msme_policy_but_not_a_generic_economy_story(demo):
    db = SessionLocal()
    try:
        _store_article(db, "SBI plans to raise MSME loan limit to 50 crore", hours_ago=2,
                       category="policy")
        _store_article(db, "Rupee weakens against the dollar", hours_ago=1, category="economy")
    finally:
        db.close()

    body = demo.get("/api/news/latest").json()
    assert body["count"] == 1
    item = body["items"][0]
    assert item["status"] == "general_industry"
    assert item["why"]["code"] == "business"
    assert "Rupee" not in item["title"]


def test_latest_feed_updates_when_a_new_relevant_article_arrives(demo):
    db = SessionLocal()
    try:
        _store_article(db, "HDPE resin prices rise in the Surat market", hours_ago=5,
                       commodities=["HDPE"])
    finally:
        db.close()
    assert demo.get("/api/news/latest").json()["count"] == 1

    db = SessionLocal()
    try:
        _store_article(db, "LDPE film grade shortage hits converters", hours_ago=0.5,
                       commodities=["HDPE"])
    finally:
        db.close()
    body = demo.get("/api/news/latest").json()
    assert body["count"] == 2
    assert body["items"][0]["title"] == "LDPE film grade shortage hits converters"


def test_latest_feed_never_computes_a_delay_from_a_price_story(demo):
    db = SessionLocal()
    try:
        _store_article(db, "HDPE resin prices rise in the Surat market", hours_ago=1,
                       commodities=["HDPE"])
    finally:
        db.close()
    items = demo.get("/api/news/latest").json()["items"]
    assert items[0]["impact"] is None


def test_latest_feed_shows_one_when_only_one_qualifies(demo):
    db = SessionLocal()
    try:
        _store_article(db, "HDPE resin prices rise in the Surat market", hours_ago=1,
                       commodities=["HDPE"])
    finally:
        db.close()
    body = demo.get("/api/news/latest").json()
    assert body["count"] == 1
    assert body["items"][0]["status"] in ("relevant", "potentially_relevant")


def test_latest_feed_never_returns_more_than_five(demo):
    titles = [
        "HDPE resin prices rise in Surat", "LDPE film grade shortage hits converters",
        "PP homopolymer supply tightens", "Masterbatch prices climb again",
        "Printing ink rates increase", "Lamination adhesive shortage delays pouch lines",
        "HDPE demand weakens for converters", "PP cap makers report slower orders",
        "Ink suppliers raise prices for flexo",
    ]
    db = SessionLocal()
    try:
        for i, title in enumerate(titles):
            _store_article(db, title, hours_ago=1 + i, commodities=["HDPE"])
    finally:
        db.close()
    body = demo.get("/api/news/latest")
    assert body.status_code == 200
    # The limit itself is capped, so the API can never be asked for a longer list.
    assert body.json()["count"] == 5
    assert demo.get("/api/news/latest?limit=50").status_code == 422


def test_news_endpoints_require_sign_in(client):
    assert client.get("/api/news").status_code == 401
    assert client.get("/api/news/latest").status_code == 401
    assert client.get("/api/news/sources").status_code == 401
    assert client.post("/api/news/refresh").status_code == 401
