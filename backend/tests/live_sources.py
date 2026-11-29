"""Manual connectivity check for the external sources.

Not part of the automated suite (that one mocks the network so it is
repeatable). This script makes real requests and prints exactly what came back,
so a claim of "integrated" can be checked against a live response.

    docker compose run --rm api python tests/live_sources.py
"""
from __future__ import annotations

import json
import time

from app.services.intel import sources


def main() -> int:
    report = []
    for spec in sources.registry():
        started = time.time()
        entry = {"source_id": spec.id, "label": spec.label, "kind": spec.kind,
                 "official": spec.official, "url": spec.url, "interval_seconds": spec.interval}
        try:
            result = sources.collect(spec)
            entry.update({
                "ok": True,
                "articles": len(result.articles),
                "commodities": len(result.commodities),
                "seconds": round(time.time() - started, 1),
                "samples": [{"title": a.title[:110], "source": a.source_name,
                             "published_at": a.published_at.isoformat() if a.published_at else None,
                             "url": a.url[:120]}
                            for a in result.articles[:3]],
            })
            if result.commodities:
                entry["commodity_samples"] = result.commodities[:3]
        except sources.SourceError as exc:
            entry.update({"ok": False, "error": str(exc)[:300],
                          "seconds": round(time.time() - started, 1)})
        report.append(entry)
        time.sleep(1)

    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0 if any(e["ok"] for e in report) else 1


if __name__ == "__main__":
    raise SystemExit(main())
