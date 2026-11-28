"""Onboarding tests: atomic workspace + profile creation."""

from __future__ import annotations

from sqlalchemy import func, select

from app.models.business import BusinessProfile
from app.models.workspace import Workspace
from tests.helpers import onboarding_payload


def test_complete_onboarding(client):
    response = client.post("/api/v1/onboarding", json=onboarding_payload())
    assert response.status_code == 201, response.text
    data = response.json()["data"]
    assert data["workspace"]["name"] == "Test Workspace Alpha"
    assert data["business_profile"]["workspace_id"] == data["workspace"]["id"]
    assert data["business_profile"]["business_type"] == (
        "Discrete Manufacturing & Polymer Extrusion"
    )
    assert data["business_profile"]["manufacturing_facilities"] == 2
    assert data["business_profile"]["production_lines"] == 3


def test_onboarding_persists_in_postgres(client, session):
    client.post("/api/v1/onboarding", json=onboarding_payload())
    session.rollback()
    assert session.scalar(select(func.count()).select_from(Workspace)) == 1
    assert session.scalar(select(func.count()).select_from(BusinessProfile)) == 1
    profile = session.scalar(select(BusinessProfile))
    assert profile is not None
    assert profile.major_raw_materials == "HDPE resin, PP copolymer"


def test_onboarding_derives_workspace_when_omitted(client):
    payload = onboarding_payload("Derived Workspace")
    payload.pop("workspace")
    response = client.post("/api/v1/onboarding", json=payload)
    assert response.status_code == 201, response.text
    data = response.json()["data"]
    assert data["workspace"]["name"] == "Derived Workspace"
    assert data["workspace"]["industry"] == "Polymer Extrusion"


def test_onboarding_invalid_request_rejected(client):
    payload = onboarding_payload()
    payload["business_profile"].pop("business_name")
    response = client.post("/api/v1/onboarding", json=payload)
    assert response.status_code == 422
    assert response.json()["code"] == "validation_error"


def test_onboarding_duplicate_workspace_rejected(client, session):
    assert client.post("/api/v1/onboarding", json=onboarding_payload()).status_code == 201
    response = client.post("/api/v1/onboarding", json=onboarding_payload())
    assert response.status_code == 409
    session.rollback()
    assert session.scalar(select(func.count()).select_from(Workspace)) == 1
    assert session.scalar(select(func.count()).select_from(BusinessProfile)) == 1


def test_onboarding_rolls_back_when_profile_creation_fails(client, session, monkeypatch):
    """A failure after the workspace insert must leave no workspace behind."""
    from app.repositories.business_repository import BusinessProfileRepository

    def _boom(self, session, payload):
        raise RuntimeError("simulated profile failure")

    monkeypatch.setattr(BusinessProfileRepository, "create", _boom)

    response = client.post("/api/v1/onboarding", json=onboarding_payload())
    assert response.status_code == 500

    session.rollback()
    assert session.scalar(select(func.count()).select_from(Workspace)) == 0
    assert session.scalar(select(func.count()).select_from(BusinessProfile)) == 0


def test_get_saved_onboarding(client):
    created = client.post("/api/v1/onboarding", json=onboarding_payload()).json()["data"]
    response = client.get(f"/api/v1/workspaces/{created['workspace']['id']}/onboarding")
    assert response.status_code == 200, response.text
    data = response.json()["data"]
    assert data["business_profile"]["business_name"] == "Test Workspace Alpha"
    assert data["supplier_count"] == 0
    assert data["material_count"] == 0


def test_get_onboarding_not_found(client):
    workspace = client.post(
        "/api/v1/workspaces",
        json={"name": "Profileless Workspace", "industry": "Testing"},
    ).json()["data"]
    response = client.get(f"/api/v1/workspaces/{workspace['id']}/onboarding")
    assert response.status_code == 404


def test_update_saved_onboarding(client):
    created = client.post("/api/v1/onboarding", json=onboarding_payload()).json()["data"]
    workspace_id = created["workspace"]["id"]
    payload = onboarding_payload("Test Workspace Alpha")
    payload["business_profile"]["number_of_suppliers"] = 9
    payload["business_profile"]["business_location"] = "Updated Test Estate"
    payload["workspace"]["industry"] = "Updated Industry"

    response = client.put(f"/api/v1/workspaces/{workspace_id}/onboarding", json=payload)
    assert response.status_code == 200, response.text
    data = response.json()["data"]
    assert data["business_profile"]["number_of_suppliers"] == 9
    assert data["business_profile"]["business_location"] == "Updated Test Estate"
    assert data["workspace"]["industry"] == "Updated Industry"

    fetched = client.get(f"/api/v1/workspaces/{workspace_id}/onboarding").json()["data"]
    assert fetched["business_profile"]["number_of_suppliers"] == 9
