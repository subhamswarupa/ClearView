"""Workspace and workspace-scoped business profile tests."""

from __future__ import annotations

from tests.helpers import create_workspace, supplier_payload


def test_create_workspace(client):
    response = client.post(
        "/api/v1/workspaces",
        json={"name": "Test Workspace Alpha", "industry": "Polymer Extrusion"},
    )
    assert response.status_code == 201, response.text
    data = response.json()["data"]
    assert data["name"] == "Test Workspace Alpha"
    assert data["industry"] == "Polymer Extrusion"
    assert data["id"]
    assert data["created_at"] and data["updated_at"]


def test_create_workspace_invalid_input(client):
    response = client.post("/api/v1/workspaces", json={"name": " ", "industry": ""})
    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "validation_error"
    assert body["message"] == "request validation failed"


def test_create_workspace_duplicate_name(client):
    create_workspace(client)
    response = client.post(
        "/api/v1/workspaces",
        json={"name": "Test Workspace Alpha", "industry": "Other Industry"},
    )
    assert response.status_code == 409
    assert response.json()["code"] == "conflict"


def test_get_workspace(client):
    workspace = create_workspace(client)
    response = client.get(f"/api/v1/workspaces/{workspace['id']}")
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["id"] == workspace["id"]
    assert data["business_profile"] is None
    assert data["supplier_count"] == 0


def test_get_missing_workspace(client):
    response = client.get("/api/v1/workspaces/00000000-0000-0000-0000-000000000000")
    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


def test_invalid_workspace_id(client):
    response = client.get("/api/v1/workspaces/not-a-uuid")
    assert response.status_code == 422


def test_workspace_profile_create_and_retrieve(client):
    workspace = create_workspace(client)
    url = f"/api/v1/workspaces/{workspace['id']}/business-profile"
    response = client.post(
        url,
        json={
            "contact_person_name": "Test Contact",
            "business_name": "Test Workspace Alpha",
            "business_type": "Discrete Manufacturing",
            "manufacturing_sector": "Polymer Extrusion",
        },
    )
    assert response.status_code == 201, response.text
    profile = response.json()["data"]
    assert profile["workspace_id"] == workspace["id"]

    fetched = client.get(url)
    assert fetched.status_code == 200
    assert fetched.json()["data"]["business_name"] == "Test Workspace Alpha"

    detail = client.get(f"/api/v1/workspaces/{workspace['id']}").json()["data"]
    assert detail["business_profile"]["id"] == profile["id"]


def test_workspace_profile_duplicate_prevented(client):
    workspace = create_workspace(client)
    url = f"/api/v1/workspaces/{workspace['id']}/business-profile"
    payload = {
        "contact_person_name": "Test Contact",
        "business_name": "Test Workspace Alpha",
    }
    assert client.post(url, json=payload).status_code == 201
    response = client.post(url, json=payload)
    assert response.status_code == 409


def test_workspace_profile_update(client):
    workspace = create_workspace(client)
    url = f"/api/v1/workspaces/{workspace['id']}/business-profile"
    client.post(
        url,
        json={"contact_person_name": "Test Contact", "business_name": "Old Name"},
    )
    response = client.put(url, json={"business_name": "New Name", "production_lines": 4})
    assert response.status_code == 200, response.text
    data = response.json()["data"]
    assert data["business_name"] == "New Name"
    assert data["production_lines"] == 4
    assert data["contact_person_name"] == "Test Contact"


def test_workspace_profile_missing(client):
    workspace = create_workspace(client)
    response = client.get(f"/api/v1/workspaces/{workspace['id']}/business-profile")
    assert response.status_code == 404


def test_workspace_profile_requires_contact_person(client):
    workspace = create_workspace(client)
    response = client.post(
        f"/api/v1/workspaces/{workspace['id']}/business-profile",
        json={"business_name": "No Contact"},
    )
    assert response.status_code == 422


def test_workspace_profile_invalid_website(client):
    workspace = create_workspace(client)
    response = client.post(
        f"/api/v1/workspaces/{workspace['id']}/business-profile",
        json={
            "contact_person_name": "Test Contact",
            "business_name": "Website Test",
            "website": "not-a-url",
        },
    )
    assert response.status_code == 422


def test_workspace_profile_delete(client):
    workspace = create_workspace(client)
    url = f"/api/v1/workspaces/{workspace['id']}/business-profile"
    client.post(
        url,
        json={"contact_person_name": "Test Contact", "business_name": "Delete Me"},
    )
    response = client.delete(url)
    assert response.status_code == 204
    assert client.get(url).status_code == 404


def test_workspace_profile_delete_blocked_by_supplier(client):
    workspace = create_workspace(client)
    url = f"/api/v1/workspaces/{workspace['id']}/business-profile"
    client.post(
        url,
        json={"contact_person_name": "Test Contact", "business_name": "Has Supplier"},
    )
    created = client.post(
        f"/api/v1/workspaces/{workspace['id']}/suppliers", json=supplier_payload()
    )
    assert created.status_code == 201, created.text

    response = client.delete(url)
    assert response.status_code == 409
    assert "suppliers" in response.json()["message"]
