"""Tests for business profile CRUD endpoints.

The test database is migrated to ``head`` by ``conftest`` and truncated between
tests, so every test sees a clean table.
"""

from __future__ import annotations

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.models.business import BusinessProfile
from app.main import app


@pytest.fixture()
def client(session):
    """Provide the FastAPI test client with a truncated database."""
    with TestClient(app) as c:
        yield c

profile_payload = {
    "contact_person_name": "Jane Doe",
    "business_name": "Northgate Ceramics",
    "products_manufactured": "tableware, tiles",
    "manufacturing_sector": "household goods",
    "business_location": "12 Industrial Way, Leicester",
    "major_raw_materials": "clay, feldspar, quartz",
    "number_of_suppliers": 14,
    "biggest_operational_challenge": "supply-chain lead times",
}


def _get_profile() -> BusinessProfile:
    with app.test_client() as c:
        response = c.get("/api/v1/business-profile")
        assert response.status_code == 200, response.text
        return response.json()["data"]


def test_health_endpoint_returns_ok(client):
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["database"] is True


def test_create_profile(client):
    response = client.post("/api/v1/business-profile", json=profile_payload)
    assert response.status_code == 201
    data = response.json()["data"]
    assert data["contact_person_name"] == profile_payload["contact_person_name"]
    assert data["business_name"] == profile_payload["business_name"]
    assert data["products_manufactured"] == profile_payload["products_manufactured"]


def test_create_profile_invalid_request(client):
    response = client.post(
        "/api/v1/business-profile", json={"business_name": "No contact"}
    )
    assert response.status_code == 422


def test_create_profile_when_exists_conflict(client):
    # Seed a profile in the (shared) database so the create call conflicts.
    client.post("/api/v1/business-profile", json=profile_payload)
    response = client.post("/api/v1/business-profile", json=profile_payload)
    assert response.status_code == 409


def test_retrieve_profile(client):
    client.post("/api/v1/business-profile", json=profile_payload)
    response = client.get("/api/v1/business-profile")
    assert response.status_code == 200
    data = response.json()["data"]
    for key in profile_payload:
        assert data[key] == profile_payload[key]


def test_retrieve_profile_not_found(client):
    response = client.get("/api/v1/business-profile")
    assert response.status_code == 404


def test_update_profile(client):
    client.post("/api/v1/business-profile", json=profile_payload)
    payload = {"business_name": "Northgate Fine Ceramics"}
    response = client.put("/api/v1/business-profile", json=payload)
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["business_name"] == "Northgate Fine Ceramics"
    assert data["contact_person_name"] == profile_payload["contact_person_name"]


def test_update_profile_not_found(client):
    response = client.put("/api/v1/business-profile", json={"business_name": "X"})
    assert response.status_code == 404
