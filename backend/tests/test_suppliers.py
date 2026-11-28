"""Supplier CRUD, validation and scoping tests."""

from __future__ import annotations

from tests.helpers import create_workspace, supplier_payload


def _supplier_url(workspace_id: str, supplier_id: str | None = None) -> str:
    base = f"/api/v1/workspaces/{workspace_id}/suppliers"
    return f"{base}/{supplier_id}" if supplier_id else base


def test_create_supplier(client):
    workspace = create_workspace(client)
    response = client.post(_supplier_url(workspace["id"]), json=supplier_payload())
    assert response.status_code == 201, response.text
    data = response.json()["data"]
    assert data["supplier_code"] == "SUP-TEST-01"
    assert data["workspace_id"] == workspace["id"]
    assert data["status"] == "active"
    assert data["lead_time_days"] == 7


def test_list_suppliers(client):
    workspace = create_workspace(client)
    client.post(_supplier_url(workspace["id"]), json=supplier_payload())
    client.post(
        _supplier_url(workspace["id"]),
        json=supplier_payload(code="SUP-TEST-02", name="Test Supplier Two"),
    )
    response = client.get(_supplier_url(workspace["id"]))
    assert response.status_code == 200
    body = response.json()
    assert body["meta"]["total"] == 2
    assert len(body["data"]) == 2


def test_list_suppliers_pagination_and_filters(client):
    workspace = create_workspace(client)
    for index in range(3):
        client.post(
            _supplier_url(workspace["id"]),
            json=supplier_payload(code=f"SUP-P-{index}", name=f"Paged Supplier {index}"),
        )
    client.post(
        _supplier_url(workspace["id"]),
        json=supplier_payload(code="SUP-INACTIVE", name="Inactive Supplier"),
    )
    inactive = client.get(_supplier_url(workspace["id"]), params={"search": "Inactive"})
    supplier_id = inactive.json()["data"][0]["id"]
    client.put(
        _supplier_url(workspace["id"], supplier_id),
        json={"status": "inactive"},
    )

    page = client.get(_supplier_url(workspace["id"]), params={"page": 1, "page_size": 2})
    assert page.json()["meta"] == {"total": 4, "page": 1, "page_size": 2, "pages": 2}

    filtered = client.get(_supplier_url(workspace["id"]), params={"status": "inactive"})
    assert filtered.json()["meta"]["total"] == 1

    searched = client.get(_supplier_url(workspace["id"]), params={"search": "Paged Supplier 1"})
    assert searched.json()["meta"]["total"] == 1


def test_get_supplier(client):
    workspace = create_workspace(client)
    created = client.post(
        _supplier_url(workspace["id"]), json=supplier_payload()
    ).json()["data"]
    response = client.get(_supplier_url(workspace["id"], created["id"]))
    assert response.status_code == 200
    assert response.json()["data"]["supplier_name"] == "Test Supplier One"


def test_get_missing_supplier(client):
    workspace = create_workspace(client)
    response = client.get(
        _supplier_url(workspace["id"], "00000000-0000-0000-0000-000000000000")
    )
    assert response.status_code == 404


def test_update_supplier(client):
    workspace = create_workspace(client)
    created = client.post(
        _supplier_url(workspace["id"]), json=supplier_payload()
    ).json()["data"]
    response = client.put(
        _supplier_url(workspace["id"], created["id"]),
        json={"supplier_name": "Renamed Supplier", "lead_time_days": 14},
    )
    assert response.status_code == 200, response.text
    data = response.json()["data"]
    assert data["supplier_name"] == "Renamed Supplier"
    assert data["lead_time_days"] == 14
    assert data["supplier_code"] == "SUP-TEST-01"


def test_delete_supplier(client):
    workspace = create_workspace(client)
    created = client.post(
        _supplier_url(workspace["id"]), json=supplier_payload()
    ).json()["data"]
    response = client.delete(_supplier_url(workspace["id"], created["id"]))
    assert response.status_code == 204
    assert client.get(_supplier_url(workspace["id"], created["id"])).status_code == 404


def test_duplicate_supplier_code_rejected(client):
    workspace = create_workspace(client)
    assert client.post(_supplier_url(workspace["id"]), json=supplier_payload()).status_code == 201
    response = client.post(_supplier_url(workspace["id"]), json=supplier_payload())
    assert response.status_code == 409
    assert response.json()["code"] == "conflict"


def test_same_supplier_code_allowed_in_other_workspace(client):
    first = create_workspace(client, "Workspace One")
    second = create_workspace(client, "Workspace Two")
    assert client.post(_supplier_url(first["id"]), json=supplier_payload()).status_code == 201
    assert client.post(_supplier_url(second["id"]), json=supplier_payload()).status_code == 201


def test_invalid_supplier_email_rejected(client):
    workspace = create_workspace(client)
    payload = supplier_payload()
    payload["email"] = "not-an-email"
    response = client.post(_supplier_url(workspace["id"]), json=payload)
    assert response.status_code == 422


def test_invalid_supplier_lead_time_rejected(client):
    workspace = create_workspace(client)
    payload = supplier_payload()
    payload["lead_time_days"] = -3
    response = client.post(_supplier_url(workspace["id"]), json=payload)
    assert response.status_code == 422


def test_invalid_supplier_status_rejected(client):
    workspace = create_workspace(client)
    payload = supplier_payload()
    payload["status"] = "archived"
    response = client.post(_supplier_url(workspace["id"]), json=payload)
    assert response.status_code == 422


def test_supplier_in_missing_workspace(client):
    payload = supplier_payload()
    response = client.post(
        "/api/v1/workspaces/00000000-0000-0000-0000-000000000000/suppliers",
        json=payload,
    )
    assert response.status_code == 404


def test_supplier_isolated_between_workspaces(client):
    first = create_workspace(client, "Workspace One")
    second = create_workspace(client, "Workspace Two")
    created = client.post(
        _supplier_url(first["id"]), json=supplier_payload()
    ).json()["data"]
    response = client.get(_supplier_url(second["id"], created["id"]))
    assert response.status_code == 404
    assert client.get(_supplier_url(second["id"])).json()["meta"]["total"] == 0
