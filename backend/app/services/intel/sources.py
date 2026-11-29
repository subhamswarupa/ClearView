"""Adapters for the public external sources ClearView reads.

Only public, non-personal requests are made. Queries are fixed strings about
Indian industry; no supplier, order, stock or customer detail is ever sent.

Sources
-------
* GDELT DOC 2.0 API  - article discovery (15 minute polling)
* PIB RSS            - Press Information Bureau (official, 30 minutes)
* RBI RSS            - Reserve Bank of India press releases (official, 30 minutes)
* World Bank Pink Sheet - monthly commodity reference prices (daily check)

MSME, DGFT and Department of Commerce publish no RSS/API endpoint at the time
of writing (their pages are HTML only), so they are not registered as feeds.
"""
from __future__ import annotations

import hashlib
import re
import time
import unicodedata
from dataclasses import dataclass, field
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from urllib.parse import parse_qsl, urlencode, urlsplit

import httpx

from ...config import settings

GDELT_URL = "https://api.gdeltproject.org/api/v2/doc/doc"
PIB_URL = "https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1"
RBI_PRESS_URL = "https://rbi.org.in/pressreleases_rss.xml"
RBI_NOTIFICATIONS_URL = "https://rbi.org.in/notifications_rss.xml"
PINK_SHEET_URL = ("https://thedocs.worldbank.org/en/doc/5d903e848db1d1b83e0ec8f744e55570-0350012021/"
                  "related/CMO-Historical-Data-Monthly.xlsx")

# GDELT allows one request every five seconds; these are spaced below in code.
GDELT_QUERIES = [
    '(manufacturing OR MSME OR "industrial production" OR factory) sourcecountry:IN sourcelang:english',
    '(steel OR aluminium OR "raw material" OR commodity OR polymer OR resin) sourcecountry:IN sourcelang:english',
    '("supply chain" OR logistics OR port OR freight OR shipping OR container) sourcecountry:IN sourcelang:english',
    '(export OR import OR DGFT OR "customs duty" OR "commerce ministry") sourcecountry:IN sourcelang:english',
    '(energy OR diesel OR LPG OR coal OR "power outage" OR "natural gas") sourcecountry:IN sourcelang:english',
]
GDELT_PACE_SECONDS = 6.0


class SourceError(RuntimeError):
    """A source could not be read. The message is safe to show to the owner."""


@dataclass
class RawArticle:
    source_id: str
    source_name: str
    source_kind: str
    official: bool
    url: str
    title: str
    summary: str | None = None
    published_at: datetime | None = None
    language: str | None = None
    meta: dict = field(default_factory=dict)


@dataclass(frozen=True)
class SourceSpec:
    id: str
    label: str
    kind: str            # gdelt | rss | dataset
    url: str
    interval: int
    official: bool = False
    note: str = ""


@dataclass
class FetchResult:
    articles: list[RawArticle] = field(default_factory=list)
    commodities: list[dict] = field(default_factory=list)
    raw_count: int = 0
    note: str = ""


def registry() -> list[SourceSpec]:
    """Configured sources with their real polling intervals (seconds)."""
    s = settings
    return [
        SourceSpec("gdelt", "GDELT 2.0 (news discovery)", "gdelt", GDELT_URL,
                   s.news_gdelt_interval, False, "Public DOC 2.0 API, 1 request / 5 seconds"),
        SourceSpec("pib", "Press Information Bureau (PIB)", "rss", PIB_URL,
                   s.news_rss_interval, True, "Official PIB press release RSS"),
        SourceSpec("rbi_press", "Reserve Bank of India (press releases)", "rss", RBI_PRESS_URL,
                   s.news_rss_interval, True, "Official RBI press release RSS"),
        SourceSpec("rbi_notifications", "Reserve Bank of India (notifications)", "rss", RBI_NOTIFICATIONS_URL,
                   s.news_rss_interval, True, "Official RBI notification RSS"),
        SourceSpec("worldbank_pink_sheet", "World Bank Pink Sheet (monthly reference)", "dataset", PINK_SHEET_URL,
                   s.news_dataset_interval, False, "Monthly commodity prices, not live market prices"),
    ]


def spec(source_id: str) -> SourceSpec | None:
    return next((s for s in registry() if s.id == source_id), None)


# --- Small helpers --------------------------------------------------------------------

_TAG_RE = re.compile(r"<[^>]+>")


def strip_html(text: str | None) -> str:
    if not text:
        return ""
    return re.sub(r"\s+", " ", unescape(_TAG_RE.sub(" ", text))).strip()


def canonical_url(url: str) -> str:
    """Fingerprint form: host + path + meaningful query, tracking removed."""
    raw = (url or "").strip()
    if not raw:
        return ""
    if "://" not in raw:
        raw = "https://" + raw
    p = urlsplit(raw)
    host = p.netloc.lower()
    if host.startswith("www."):
        host = host[4:]
    drop = {"fbclid", "gclid", "mc_cid", "mc_eid", "igshid", "ref_src"}
    query = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True)
             if not k.lower().startswith("utm_") and k.lower() not in drop]
    path = p.path.rstrip("/") or "/"
    return f"{host}{path}" + (f"?{urlencode(query)}" if query else "")


def title_fingerprint(title: str) -> str:
    norm = unicodedata.normalize("NFKC", strip_html(title)).lower()
    norm = re.sub(r"[^a-z0-9\u0900-\u097f ]+", " ", norm)
    norm = re.sub(r"\s+", " ", norm).strip()
    return hashlib.sha1(norm.encode("utf-8")).hexdigest()


def uid_for(url: str, title: str) -> str:
    key = canonical_url(url)
    basis = f"url:{key}" if key else f"title:{title_fingerprint(title)}"
    return hashlib.sha1(basis.encode("utf-8")).hexdigest()


def to_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def parse_published(text: str | None) -> datetime | None:
    """RSS/Atom dates, tolerating missing or malformed values."""
    if not text:
        return None
    raw = strip_html(text)
    try:
        return to_utc(parsedate_to_datetime(raw))
    except (TypeError, ValueError):
        pass
    for fmt in ("%Y-%m-%dT%H:%M:%S%z", "%Y-%m-%dT%H:%M:%SZ", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d"):
        try:
            return to_utc(datetime.strptime(raw, fmt))
        except ValueError:
            continue
    try:
        return to_utc(datetime.fromisoformat(raw.replace("Z", "+00:00")))
    except ValueError:
        return None


def _client() -> httpx.Client:
    return httpx.Client(
        timeout=settings.news_http_timeout,
        follow_redirects=True,
        headers={
            "User-Agent": settings.news_user_agent,
            "Accept": "application/json, application/xml, text/xml, */*",
        },
    )


def http_get(url: str, params: dict | None = None, *, attempts: int | None = None,
             sleep=time.sleep) -> httpx.Response:
    """GET with bounded retries and exponential backoff (honours Retry-After)."""
    attempts = max(1, attempts if attempts is not None else settings.news_http_retries)
    last: Exception | None = None
    for attempt in range(attempts):
        try:
            with _client() as client:
                r = client.get(url, params=params)
            if r.status_code == 429:
                retry_after = r.headers.get("Retry-After")
                wait = float(retry_after) if (retry_after or "").strip().isdigit() else 5.0
                last = SourceError(f"rate limited by the source (HTTP 429)")
                sleep(min(max(wait, 5.0), 30.0))
                continue
            if r.status_code >= 500:
                last = SourceError(f"source error HTTP {r.status_code}")
                sleep(2 ** attempt)
                continue
            if r.status_code >= 400:
                raise SourceError(f"source returned HTTP {r.status_code}")
            return r
        except httpx.HTTPError as exc:  # timeouts, DNS, TLS, connection resets
            last = exc
            sleep(2 ** attempt)
    raise SourceError(str(last or "source could not be reached")[:300])


# --- GDELT ----------------------------------------------------------------------------

def parse_gdelt(payload: str | bytes, spec_: SourceSpec) -> list[RawArticle]:
    """Parse a GDELT DOC 2.0 ArtList response. Raises SourceError on a refusal."""
    import json

    if isinstance(payload, bytes):
        payload = payload.decode("utf-8", "replace")
    text = payload.strip()
    if not text:
        return []
    if not text.startswith("{"):
        # GDELT answers plain text for rate limits and malformed queries.
        raise SourceError(f"GDELT refused the query: {text[:200]}")
    try:
        data = json.loads(text)
    except ValueError as exc:
        raise SourceError(f"GDELT sent malformed JSON: {exc}") from exc
    out: list[RawArticle] = []
    for a in data.get("articles", []) or []:
        url = (a.get("url") or "").strip()
        title = strip_html(a.get("title"))
        if not title and not url:
            continue
        lang = (a.get("language") or "").strip() or None
        seen = a.get("seendate") or ""
        published = None
        for fmt in ("%Y%m%dT%H%M%SZ", "%Y%m%dT%H%M%S"):
            try:
                published = to_utc(datetime.strptime(seen, fmt))
                break
            except ValueError:
                continue
        out.append(RawArticle(
            source_id=spec_.id, source_name=(a.get("domain") or "GDELT").strip(),
            source_kind="gdelt", official=False, url=url, title=title or url,
            summary=strip_html(a.get("socialimage")) if a.get("socialimage") else None,
            published_at=published, language=lang,
            meta={"domain": a.get("domain"), "sourcecountry": a.get("sourcecountry"),
                  "published_basis": "gdelt_seendate" if published else None},
        ))
    return out


def fetch_gdelt(spec_: SourceSpec, *, sleep=time.sleep) -> FetchResult:
    res = FetchResult()
    for i, query in enumerate(GDELT_QUERIES):
        try:
            # No automatic retry: GDELT asks for one request every 5 seconds, so a
            # refusal is respected and the job waits for its next scheduled run.
            r = http_get(GDELT_URL, {
                "query": query, "mode": "ArtList", "format": "json",
                "maxrecords": 75, "timespan": "3d", "sort": "datedesc",
            }, attempts=1, sleep=sleep)
            res.articles.extend(parse_gdelt(r.text, spec_))
        except SourceError as exc:
            if not res.articles:
                raise
            res.note = f"stopped after {i} queries: {exc}"[:200]
            break
        if i < len(GDELT_QUERIES) - 1:
            sleep(GDELT_PACE_SECONDS)  # stay under 1 request / 5 seconds
    seen: set[str] = set()
    unique: list[RawArticle] = []
    for a in res.articles:
        key = uid_for(a.url, a.title)
        if key in seen:
            continue
        seen.add(key)
        unique.append(a)
    res.articles = unique[: settings.news_max_items]
    return res


# --- RSS / Atom -----------------------------------------------------------------------

def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].lower()


def _first(elem, *names: str) -> str | None:
    for child in elem:
        if _local(child.tag) in names:
            text = "".join(child.itertext()).strip()
            if text:
                return text
    return None


def parse_feed(payload: bytes | str, spec_: SourceSpec) -> list[RawArticle]:
    """Parse RSS 2.0 or Atom. Malformed XML raises SourceError."""
    import xml.etree.ElementTree as ET

    if isinstance(payload, str):
        payload = re.sub(r"^\s*<\?xml[^>]*\?>", "", payload.lstrip("\ufeff \t\r\n"))
        data = payload.encode("utf-8")
    else:
        data = payload
    try:
        root = ET.fromstring(data)
    except ET.ParseError as exc:
        raise SourceError(f"feed is not valid XML: {exc}") from exc

    out: list[RawArticle] = []
    for elem in root.iter():
        if _local(elem.tag) not in ("item", "entry"):
            continue
        title = strip_html(_first(elem, "title"))
        link = _first(elem, "link")
        if not link:
            for child in elem:
                if _local(child.tag) == "link" and child.get("href"):
                    link = child.get("href")
                    break
        if not link:
            link = _first(elem, "guid", "id") or ""
        link = (link or "").strip()
        summary = strip_html(_first(elem, "description", "summary", "content", "encoded"))
        published = None
        for key in ("pubdate", "published", "updated", "date", "issued", "modified"):
            published = parse_published(_first(elem, key))
            if published:
                break
        if not title and not link:
            continue
        out.append(RawArticle(
            source_id=spec_.id, source_name=spec_.label, source_kind="rss",
            official=spec_.official, url=link, title=title or link,
            summary=summary[:1200] or None, published_at=published, language=None,
            meta={"feed": spec_.url, "published_basis": "feed_pubdate" if published else None},
        ))
    return out[: settings.news_max_items]


def fetch_rss(spec_: SourceSpec, *, sleep=time.sleep) -> FetchResult:
    r = http_get(spec_.url, sleep=sleep)
    articles = parse_feed(r.content, spec_)
    return FetchResult(articles=articles, raw_count=len(articles))


# --- World Bank Pink Sheet -------------------------------------------------------------

# Pink Sheet column labels (as printed in 'Monthly Prices') -> ClearView code.
# Steel and polymer resins are not published in this dataset, so ClearView does
# not pretend to track them here.
PINK_SHEET_SERIES: dict[str, tuple[str, str]] = {
    "crude oil, average": ("CRUDE", "Crude oil (average)"),
    "coal, australian": ("COAL", "Coal (Australian)"),
    "natural gas, us": ("NATGAS", "Natural gas (US)"),
    "aluminum": ("ALUMINIUM", "Aluminium"),
    "copper": ("COPPER", "Copper"),
    "zinc": ("ZINC", "Zinc"),
    "iron ore, cfr spot": ("IRON_ORE", "Iron ore (cfr spot)"),
    "cotton, a index": ("COTTON", "Cotton (A Index)"),
    "rubber, tsr20": ("RUBBER", "Rubber (TSR20)"),
    "urea": ("UREA", "Urea"),
    "phosphate rock": ("PHOSPHATE", "Phosphate rock"),
    "dap": ("DAP", "DAP fertiliser"),
    "palm oil": ("PALM_OIL", "Palm oil"),
}

_MONTH_RE = re.compile(r"^(\d{4})M(\d{2})$")


def _label_key(value: str) -> str:
    """Normalise a Pink Sheet label: 'Rubber, TSR20 **' -> 'rubber, tsr20'."""
    return re.sub(r"\s+", " ", str(value).replace("*", " ")) .strip(" ,\t\n").lower()


def parse_pink_sheet(data: bytes, *, months: int = 24) -> list[dict]:
    """Read the 'Monthly Prices' sheet (commodities across columns).

    Values are monthly reference prices published by the World Bank. They are
    never labelled as live market prices.
    """
    import io

    from openpyxl import load_workbook

    try:
        wb = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    except Exception as exc:  # noqa: BLE001 - any openpyxl failure is "unreadable dataset"
        raise SourceError(f"dataset is not a readable workbook: {exc}") from exc

    sheet = next((n for n in wb.sheetnames if n.lower().startswith("monthly prices")), wb.sheetnames[0])
    rows = list(wb[sheet].iter_rows(values_only=True))
    wb.close()

    # The header row is the one that names the commodities we track.
    header_i, best = None, 0
    for i, row in enumerate(rows[:20]):
        hits = sum(1 for c in row if isinstance(c, str) and _label_key(c) in PINK_SHEET_SERIES)
        if hits > best:
            header_i, best = i, hits
    if header_i is None or best < 2:
        raise SourceError("dataset has no recognised monthly price columns")

    names = rows[header_i]
    units = rows[header_i + 1] if header_i + 1 < len(rows) else ()
    columns: dict[int, tuple[str, str, str | None]] = {}
    for idx, name in enumerate(names):
        if not isinstance(name, str):
            continue
        key = _label_key(name)
        if key in PINK_SHEET_SERIES:
            code, display = PINK_SHEET_SERIES[key]
            unit = units[idx] if idx < len(units) and isinstance(units[idx], str) else None
            columns[idx] = (code, display, unit.strip() if unit else None)

    series: dict[str, list[dict]] = {}
    for row in rows[header_i + 2:]:
        if not row:
            continue
        label = row[0]
        period = None
        if isinstance(label, datetime):
            period = f"{label.year}-{label.month:02d}"
        elif isinstance(label, str) and _MONTH_RE.match(label.strip()):
            m = _MONTH_RE.match(label.strip())
            period = f"{m.group(1)}-{m.group(2)}"
        if period is None:
            continue
        for idx, (code, display, unit) in columns.items():
            if idx >= len(row):
                continue
            value = row[idx]
            if isinstance(value, bool) or not isinstance(value, (int, float)):
                continue
            series.setdefault(code, []).append({
                "series_code": code, "series_name": display, "unit": unit,
                "currency": "USD" if unit and "$" in unit else None,
                "period": period, "value": round(float(value), 4),
            })

    out: list[dict] = []
    for code, points in series.items():
        points.sort(key=lambda p: p["period"])
        out.extend(points[-months:])
    if not out:
        raise SourceError("dataset parsed but no known commodity rows were found")
    return out


def fetch_pink_sheet(spec_: SourceSpec, *, sleep=time.sleep) -> FetchResult:
    r = http_get(spec_.url, sleep=sleep)
    rows = parse_pink_sheet(r.content)
    for row in rows:
        row["source_url"] = spec_.url
    return FetchResult(commodities=rows, raw_count=len(rows))


# --- Entry point ------------------------------------------------------------------------

def collect(spec_: SourceSpec, *, sleep=time.sleep) -> FetchResult:
    if spec_.kind == "gdelt":
        return fetch_gdelt(spec_, sleep=sleep)
    if spec_.kind == "rss":
        return fetch_rss(spec_, sleep=sleep)
    if spec_.kind == "dataset":
        return fetch_pink_sheet(spec_, sleep=sleep)
    raise SourceError(f"unknown source kind '{spec_.kind}'")
