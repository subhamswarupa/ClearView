"""Tests for the health endpoint and database connectivity."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.core.database import engine, check_database_connection, SQLAlchemyError
from app.main import app


@pytest.fixture()
def client():
    """Provide the FastAPI test client for every health test."""
    with TestClient(app) as c:
        yield c


def test_health_endpoint_returns_ok(client):
    """The readiness probe reports a healthy process and a reachable DB."""
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"] is True


def test_health_endpoint_when_database_down():
    """A lost connection is reported without raising an exception."""
    # The probe runs a real query; force a connection error to simulate loss.
    original_connect = engine.connect

    def _failing_connect(*args, **kwargs):
        raise SQLAlchemyError("simulated connectivity loss")

    engine.connect = _failing_connect
    try:
        from app.core.database import database_is_available

        assert database_is_available() is False
    finally:
        engine.connect = original_connect


def test_database_connectivity_check():
    """A plain connectivity probe executes against PostgreSQL."""
    check_database_connection()
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
