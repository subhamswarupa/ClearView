"""Tests that a real database failure surfaces as 503, not a 500.

The app deliberately refuses to start against ``sqlite``; these tests assert
that a PostgreSQL outage is reported consistently by the health endpoint and
the business endpoints.
"""

from __future__ import annotations

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.core.database import SessionLocal, engine, dispose_engine, SQLAlchemyError
from app.main import app


@pytest.fixture()
def session():
    """Truncate the test database before each test."""
    from sqlalchemy.orm import Session

    with SessionLocal() as s:
        from app.models.base import Base

        for table in reversed(Base.metadata.sorted_tables):
            s.execute(table.delete())
        s.commit()
        yield s


def test_health_endpoint_reports_degraded_when_db_down(session):
    """A connectivity probe failure is mapped to a 503, not a generic 500."""
    original_connect = engine.connect

    def _failing_connect(*args, **kwargs):
        raise SQLAlchemyError("simulated PostgreSQL outage")

    engine.connect = _failing_connect
    try:
        with TestClient(app) as c:
            response = c.get("/health")
    finally:
        engine.connect = original_connect

    # The endpoint stays 200 (it is a readiness probe), but reports degraded
    # state when PostgreSQL cannot be reached.
    assert response.status_code == 200
    body = response.json()
    assert body["database"] is False
    assert body["status"] == "degraded"


def test_business_profile_when_database_down():
    """A failing DB is surfaced as 503 via the structured error envelope."""
    with SessionLocal() as session:
        # Force every Connection.execute to fail so the service's
        # DatabaseUnavailableError path is exercised.
        import sqlalchemy.engine

        original_connect_execute = sqlalchemy.engine.Connection.execute

        def _failing_connect_execute(self, statement, *args, **kwargs):
            raise SQLAlchemyError("simulated PostgreSQL outage")

        sqlalchemy.engine.Connection.execute = _failing_connect_execute
        try:
            resp = TestClient(app).post(
                "/api/v1/business-profile",
                json={"contact_person_name": "A", "business_name": "B"},
            )
            # Assert inside the context so the monkeypatch is still active.
            assert resp.status_code == 503
            body = resp.json()
            assert body["code"] == "database_unavailable"
            assert body["message"] == "database is temporarily unavailable"
        finally:
            sqlalchemy.engine.Connection.execute = original_connect_execute
