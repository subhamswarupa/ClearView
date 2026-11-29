"""Continuous ingestion while ClearView is running.

One asyncio task per source, each with its own interval and one lock, so a
scheduled run can never overlap itself (or a manual refresh) for the same
source. Failures back off exponentially and never stop the schedule: the last
good articles stay in the database and keep being served.
"""
from __future__ import annotations

import asyncio
import logging
import time
from datetime import datetime, timezone

from ...config import settings
from ...db import SessionLocal
from . import sources, store

log = logging.getLogger("clearview.intel")

MAX_BACKOFF = 6 * 60 * 60  # never wait longer than six hours


class Ingestor:
    def __init__(self) -> None:
        self._locks: dict[str, asyncio.Lock] = {}
        self._tasks: list[asyncio.Task] = []
        self._stop = asyncio.Event()
        self._failures: dict[str, int] = {}
        self._running: set[str] = set()
        self.started_at: datetime | None = None
        self.enabled = settings.news_enabled

    # --- one attempt ---------------------------------------------------------------
    def _run_sync(self, spec: sources.SourceSpec) -> dict:
        db = SessionLocal()
        started = time.monotonic()
        try:
            store.ensure_sources(db)
            try:
                result = sources.collect(spec)
            except sources.SourceError as exc:
                store.record_run(db, spec, ok=False, error=str(exc))
                self._failures[spec.id] = self._failures.get(spec.id, 0) + 1
                return {"source_id": spec.id, "status": "unavailable", "error": str(exc)[:300],
                        "new": 0, "duplicates": 0, "duration_ms": int((time.monotonic() - started) * 1000)}
            except Exception as exc:  # noqa: BLE001 - never let one source break the schedule
                log.exception("ingest failed for %s", spec.id)
                store.record_run(db, spec, ok=False, error=f"{type(exc).__name__}: {exc}")
                self._failures[spec.id] = self._failures.get(spec.id, 0) + 1
                return {"source_id": spec.id, "status": "unavailable", "error": str(exc)[:300],
                        "new": 0, "duplicates": 0, "duration_ms": int((time.monotonic() - started) * 1000)}

            new, duplicates = store.upsert_articles(db, spec, result.articles)
            written = store.save_commodities(db, result.commodities) if result.commodities else 0
            store.record_run(db, spec, ok=True, new=new, duplicates=duplicates,
                             fetched=result.raw_count, commodities=written)
            store.purge(db, settings.news_keep_days)
            self._failures[spec.id] = 0
            return {"source_id": spec.id, "status": "ok", "new": new, "duplicates": duplicates,
                    "fetched": result.raw_count, "commodities": written,
                    "duration_ms": int((time.monotonic() - started) * 1000)}
        finally:
            db.close()

    async def run_source(self, source_id: str) -> dict:
        spec = sources.spec(source_id)
        if spec is None:
            return {"source_id": source_id, "status": "unknown_source"}
        lock = self._locks.setdefault(spec.id, asyncio.Lock())
        if lock.locked():
            return {"source_id": spec.id, "status": "skipped", "reason": "already_running"}
        async with lock:
            self._running.add(spec.id)
            try:
                return await asyncio.to_thread(self._run_sync, spec)
            finally:
                self._running.discard(spec.id)

    async def run_all(self) -> list[dict]:
        specs = sources.registry()
        return list(await asyncio.gather(*(self.run_source(s.id) for s in specs)))

    def status(self) -> dict:
        return {
            "enabled": self.enabled,
            "running_sources": sorted(self._running),
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "intervals": {s.id: s.interval for s in sources.registry()},
            "failures": dict(self._failures),
        }

    # --- schedule ------------------------------------------------------------------
    def _next_delay(self, spec: sources.SourceSpec) -> float:
        failures = self._failures.get(spec.id, 0)
        if failures <= 0:
            return float(spec.interval)
        return float(min(spec.interval * (2 ** min(failures, 6)), MAX_BACKOFF))

    async def _loop(self, spec: sources.SourceSpec, first_delay: float) -> None:
        try:
            await asyncio.wait_for(self._stop.wait(), timeout=first_delay)
            return  # stopped before the first run
        except asyncio.TimeoutError:
            pass
        while not self._stop.is_set():
            try:
                await self.run_source(spec.id)
            except asyncio.CancelledError:
                raise
            except Exception:  # noqa: BLE001 - the schedule must survive anything
                log.exception("scheduled ingest crashed for %s", spec.id)
            delay = self._next_delay(spec)
            try:
                await asyncio.wait_for(self._stop.wait(), timeout=delay)
            except asyncio.TimeoutError:
                continue
            return

    async def start(self) -> None:
        if not self.enabled or self._tasks:
            return
        db = SessionLocal()
        try:
            store.ensure_sources(db)
        finally:
            db.close()
        self.started_at = datetime.now(timezone.utc)
        first = 0.0 if settings.news_on_start else None
        for i, spec in enumerate(sources.registry()):
            delay = (first + i * 2.0) if first is not None else float(spec.interval)
            self._tasks.append(asyncio.create_task(self._loop(spec, delay), name=f"intel:{spec.id}"))
        log.info("news ingestion scheduled for %d sources", len(self._tasks))

    async def stop(self) -> None:
        self._stop.set()
        for t in self._tasks:
            t.cancel()
        for t in self._tasks:
            try:
                await t
            except (asyncio.CancelledError, Exception):  # noqa: BLE001
                pass
        self._tasks = []


ingestor = Ingestor()
