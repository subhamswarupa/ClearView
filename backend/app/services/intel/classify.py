"""Deterministic classification of a public article (no model, no invention).

Categories are chosen by counting keyword hits in the headline and summary.
Every article keeps the words that caused its category, so the UI can show why.
"""
from __future__ import annotations

import re

# Ordered: earlier categories win a tie.
CATEGORY_RULES: list[tuple[str, list[str]]] = [
    ("weather", ["cyclone", "flood", "flooding", "monsoon", "heavy rain", "heatwave", "heat wave", "drought",
                 "storm", "earthquake", "hailstorm", "imd", "weather warning", "red alert",
                 "चक्रवात", "बाढ़", "मानसून", "भारी बारिश", "सूखा", "तूफान"]),
    ("supplier_risk", ["strike", "shutdown", "shut down", "plant closure", "factory fire", "insolvency",
                       "bankruptcy", "layoff", "laid off", "labour unrest", "sick unit", "force majeure",
                       "production halt", "plant shut", "हड़ताल", "दिवालिया", "कारखाना बंद"]),
    ("logistics", ["supply chain", "logistics", "port", "shipping", "freight", "container", "cargo", "truckers",
                   "transport", "warehouse", "customs clearance", "congestion", "railway", "last mile",
                   "delivery delay", "detention", "आपूर्ति श्रृंखला", "बंदरगाह", "माल ढुलाई", "लॉजिस्टिक्स"]),
    ("energy", ["energy", "power cut", "power outage", "electricity", "diesel", "petrol", "fuel", "lpg", "cng",
                "crude oil", "natural gas", "coal", "blackout", "load shedding", "discom", "tariff order",
                "ऊर्जा", "बिजली", "डीजल", "पेट्रोल", "कोयला", "गैस"]),
    ("trade", ["export", "exports", "import", "imports", "dgft", "foreign trade", "trade deficit", "shipment",
               "quota", "sez", "bilateral trade", "wto", "anti-dumping", "customs duty",
               "निर्यात", "आयात", "विदेश व्यापार"]),
    ("policy", ["ministry", "government", "scheme", "notification", "policy", "subsidy", "incentive", "gst",
                "cabinet", "pib", "msme", "compliance", "regulation", "licence", "license", "ordinance",
                "credit guarantee", "public procurement", "सरकार", "मंत्रालय", "योजना", "अधिसूचना",
                "नीति", "सब्सिडी", "एमएसएमई"]),
    ("economy", ["rbi", "reserve bank", "inflation", "repo rate", "interest rate", "rupee", "credit", "bank",
                 "gdp", "wpi", "cpi", "fiscal", "monetary", "liquidity", "loan", "economy",
                 "आरबीआई", "महंगाई", "ब्याज दर", "रुपया", "बैंक", "अर्थव्यवस्था"]),
    ("commodities", ["steel", "aluminium", "aluminum", "copper", "zinc", "iron ore", "commodity", "commodities",
                     "raw material", "hdpe", "ldpe", "polyethylene", "polypropylene", "polymer", "resin",
                     "granules", "masterbatch", "cotton", "rubber", "urea", "price rise", "input cost",
                     "इस्पात", "एल्यूमिनियम", "कच्चा माल", "पॉलिमर", "कीमत"]),
    ("manufacturing", ["manufacturing", "factory", "plant", "production", "industrial", "output", "capacity",
                       "machinery", "auto component", "textile", "cement", "pharma", "foundry", "assembly line",
                       "order book", "capacity utilisation", "उत्पादन", "कारखाना", "औद्योगिक", "निर्माण"]),
]

CATEGORY_LABELS = {
    "manufacturing": "Manufacturing & Industry",
    "commodities": "Raw Materials & Commodities",
    "logistics": "Supply Chain & Logistics",
    "policy": "Government Policies & MSME Schemes",
    "economy": "Economy & Finance",
    "trade": "Imports & Exports",
    "energy": "Energy & Fuel",
    "weather": "Weather & Natural Disruptions",
    "supplier_risk": "Supplier & Market Risks",
    "general": "General Industry",
}

# Terms that map an article to a commodity code ClearView can reason about.
COMMODITY_TERMS: dict[str, list[str]] = {
    "HDPE": ["hdpe", "high density polyethylene", "high-density polyethylene"],
    "LDPE": ["ldpe", "low density polyethylene", "low-density polyethylene", "lldpe"],
    "PP": ["polypropylene", "pp homopolymer", "pp copolymer"],
    "PET": ["polyethylene terephthalate", "pet resin", "pet preform"],
    "POLYMER": ["polymer", "polyethylene", "polyolefin", "plastic granules", "resin", "virgin resin", "naphtha"],
    "MASTERBATCH": ["masterbatch", "master batch", "colour batch"],
    "INK": ["printing ink", "flexographic ink", "gravure ink"],
    "ADHESIVE": ["adhesive", "lamination glue", "solvent-based glue"],
    "STEEL": ["steel", "hr coil", "crc", "tmt bar", "stainless steel", "metal fasteners", "wire rod"],
    "ALUMINIUM": ["aluminium", "aluminum", "bauxite", "alumina"],
    "IRON_ORE": ["iron ore", "pellets"],
    "COPPER": ["copper", "cathode"],
    "ZINC": ["zinc"],
    "CRUDE": ["crude oil", "brent", "wti", "crude"],
    "DIESEL": ["diesel", "hsd"],
    "PETROL": ["petrol", "motor spirit", "gasoline"],
    "LPG": ["lpg", "liquefied petroleum"],
    "NATGAS": ["natural gas", "lng"],
    "COAL": ["coal", "coking coal", "thermal coal"],
    "COTTON": ["cotton"],
    "RUBBER": ["rubber", "tsr20"],
    "PAPER": ["paper", "kraft", "duplex board"],
    "UREA": ["urea", "fertiliser", "fertilizer"],
    "FREIGHT": ["freight rate", "ocean freight", "container rate"],
}

STATES = [
    "andhra pradesh", "arunachal pradesh", "assam", "bihar", "chhattisgarh", "goa", "gujarat", "haryana",
    "himachal pradesh", "jharkhand", "karnataka", "kerala", "madhya pradesh", "maharashtra", "manipur",
    "meghalaya", "mizoram", "nagaland", "odisha", "orissa", "punjab", "rajasthan", "sikkim", "tamil nadu",
    "telangana", "tripura", "uttar pradesh", "uttarakhand", "west bengal", "delhi", "jammu", "kashmir",
    "ladakh", "puducherry", "chandigarh",
]

# A few industrial clusters, so a headline can be tied to a place even when the
# state is not named. Not exhaustive: unknown places simply stay unmatched.
CITIES = [
    "mumbai", "pune", "nashik", "nagpur", "aurangabad", "ahmedabad", "surat", "vadodara", "rajkot", "jamnagar",
    "hazira", "vapi", "ankleshwar", "morbi", "bhubaneswar", "cuttack", "rourkela", "paradip", "sambalpur",
    "chennai", "coimbatore", "tiruppur", "hosur", "madurai", "bengaluru", "bangalore", "mysuru", "hubballi",
    "hyderabad", "warangal", "visakhapatnam", "vijayawada", "kolkata", "howrah", "durgapur", "asansol",
    "haldia", "ludhiana", "amritsar", "jalandhar", "chandigarh", "gurugram", "gurgaon", "faridabad",
    "manesar", "rewari", "noida", "ghaziabad", "kanpur", "lucknow", "agra", "jaipur", "bhiwadi", "jodhpur",
    "udaipur", "indore", "bhopal", "pithampur", "raipur", "bhilai", "bilaspur", "jamshedpur", "ranchi",
    "dhanbad", "bokaro", "patna", "muzaffarpur", "guwahati", "kochi", "thiruvananthapuram", "kollam",
    "palakkad", "dehradun", "haridwar", "solan", "baddi", "panaji", "vizag", "kandla", "mundra", "tuticorin",
    "kattupalli", "krishnapatnam", "nhava sheva", "jnpt", "ennore", "kamarajar",
]


def _norm(text: str) -> str:
    """Keep Latin and Devanagari letters so Hindi releases classify too."""
    return " " + re.sub(r"[^a-z0-9\u0900-\u097f ]+", " ", (text or "").lower()) + " "


def detect_language(text: str) -> str:
    """Devanagari share above 15% means the item is Hindi, not English."""
    if not text:
        return "en"
    dev = sum(1 for ch in text if "\u0900" <= ch <= "\u097f")
    letters = sum(1 for ch in text if ch.isalpha())
    return "hi" if letters and dev / letters >= 0.15 else "en"


def classify(title: str, summary: str | None = None, language: str | None = None) -> dict:
    """Return category, matched topics, commodity codes and known places."""
    blob = _norm(f"{title} {summary or ''}")
    language = language or detect_language(f"{title} {summary or ''}")

    scores: dict[str, int] = {}
    matched: dict[str, list[str]] = {}
    for cat, words in CATEGORY_RULES:
        hits = [w for w in words if f" {w} " in blob or blob.strip().startswith(w)]
        if hits:
            # A multi-word phrase is stronger evidence than a single word.
            scores[cat] = sum(2 if " " in w else 1 for w in hits)
            matched[cat] = hits
    topics: list[str] = []
    if scores:
        # Highest score wins; CATEGORY_RULES order breaks ties.
        best = max(scores, key=lambda c: (scores[c], -[r[0] for r in CATEGORY_RULES].index(c)))
        category = best
        for cat, _ in CATEGORY_RULES:
            topics.extend(matched.get(cat, []))
    else:
        category = "general"

    commodities: list[str] = []
    for code, terms in COMMODITY_TERMS.items():
        if any(f" {_norm(t).strip()} " in blob for t in terms):
            commodities.append(code)

    places = []
    for s in STATES:
        if f" {s} " in blob:
            places.append(s)
    for c in CITIES:
        if f" {c} " in blob:
            places.append(c)

    return {
        "category": category,
        "topics": list(dict.fromkeys(topics))[:12],
        "commodities": commodities,
        "locations": list(dict.fromkeys(places))[:10],
        "language": language,
    }
