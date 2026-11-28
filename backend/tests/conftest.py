"""Pytest fixtures: isolated test database and app lifecycle.

Environment variables win over ``.env`` in pydantic-settings, so setting
``DATABASE_URL`` to the isolated test database guarantees tests never touch
the development database.
"""

from __future__ import annotations

import os
import subprocess
import sys
from contextlib import contextmanager
from typing import Generator

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

# Point the app at the isolated test database before any app module imports.
os.environ["DATABASE_URL"] = os.environ.get(
    "DATABASE_URL", "postgresql+psycopg://clearview:clearview_dev_password@127.0.0.1:5432/clearview_test"
)

import app.models  # noqa: E402,F401  (registers every model on Base.metadata)
from app.core.database import SessionLocal, dispose_engine, engine  # noqa: E402
from app.models.base import Base  # noqa: E402


def _migrate_test_db() -> None:
    """Bring the test database to ``head`` using Alembic."""
    from app.core.config import get_settings

    _settings = get_settings()
    cmd = [
        sys.executable,
        "-m",
        "alembic",
        "--config",
        os.path.join(os.path.dirname(__file__), "..", "alembic.ini"),
        "--raiseerr",
        "upgrade",
        "head",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(
            "alembic upgrade head failed: " + proc.stderr + " " + proc.stdout
        )


def _truncate_all() -> None:
    """Remove every row between tests (idempotent, supports bulk deletes)."""
    with SessionLocal() as session:
        for table in reversed(Base.metadata.sorted_tables):
            session.execute(table.delete())
        session.commit()


@pytest.fixture(scope="session", autouse=True)
def _bootstrap_test_db() -> None:
    """Session-scoped: migrate, then discard rows between tests."""
    _migrate_test_db()
    yield
    _truncate_all()


@pytest.fixture()
def client(session):
    """Test client bound to a freshly truncated test database.

    ``raise_server_exceptions=False`` lets tests assert on 500 responses
    produced by unexpected server-side failures (for example rollback tests).
    """
    from fastapi.testclient import TestClient

    from app.main import app

    with TestClient(app, raise_server_exceptions=False) as c:
        yield c


@pytest.fixture(scope="function")
def session() -> Generator[Session, None, None]:
    """Function-scoped isolated session."""
    SessionLocal.configure(bind=engine)
    s = SessionLocal()
    try:
        _truncate_all()
        yield s
    finally:
        s.close()
        SessionLocal.configure(bind=engine)


@pytest.fixture(scope="session")
def app_engine():
    """Provide the real engine for scripted DB checks."""
    yield engine


@pytest.fixture(autouse=True)
def _dispose_after_tests():
    yield
    dispose_engine()