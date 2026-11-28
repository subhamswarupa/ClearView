"""Raw material CRUD, validation and scoping tests."""

from __future__ import annotations

from tests.helpers import create_workspace, material_payload


def _material_url(workspace_id: str, material_id: str | None = None) -> str:
    base = f"/api/v1/workspaces/{workspace_id}/materials"
    return f"{base}/{material_id}" if material_id else base


def test_create_material(client):
    workspace = create_workspace(client)
    response = client.post(_material_url(workspace["id"]), json=material_payload())
    assert response.status_code == 201, response.text
    data = response.json()["data"]
    assert data["material_code"] == "MAT-TEST-01"
    assert data["workspace_id"] == workspace["id"]
    assert data["specifications"] == {"grade": "test-grade", "density_g_cm3": 0.95}


def test_list_materials(client):
    workspace = create_workspace(client)
    client.post(_material_url(workspace["id"]), json=material_payload())
    client.post(
        _material_url(workspace["id"]),
        json=material_payload(code="MAT-TEST-02", name="Test Additive"),
    )
    response = client.get(_material_url(workspace["id"]))
    assert response.status_code == 200
    body = response.json()
    assert body["meta"]["total"] == 2


def test_list_materials_filter_and_search(client):
    workspace = create_workspace(client)
    client.post(_material_url(workspace["id"]), json=material_payload())
    other = material_payload(code="MAT-ADD-01", name="Test Additive")
    other["category"] = "Additives"
    client.post(_material_url(workspace["id"]), json=other)

    by_category = client.get(_material_url(workspace["id"]), params={"category": "Additives"})
    assert by_category.json()["meta"]["total"] == 1

    by_search = client.get(_material_url(workspace["id"]), params={"search": "MAT-TEST"})
    assert by_search.json()["meta"]["total"] == 1


def test_get_material(client):
    workspace = create_workspace(client)
    created = client.post(
        _material_url(workspace["id"]), json=material_payload()
    ).json()["data"]
    response = client.get(_material_url(workspace["id"], created["id"]))
    assert response.status_code == 200
    assert response.json()["data"]["material_name"] == "Test Resin"


def test_get_missing_material(client):
    workspace = create_workspace(client)
    response = client.get(
        _material_url(workspace["id"], "00000000-0000-0000-0000-000000000000")
    )
    assert response.status_code == 404


def test_update_material(client):
    workspace = create_workspace(client)
    created = client.post(
        _material_url(workspace["id"]), json=material_payload()
    ).json()["data"]
    response = client.put(
        _material_url(workspace["id"], created["id"]),
        json={"material_name": "Renamed Resin", "unit": "tonnes"},
    )
    assert response.status_code == 200, response.text
    data = response.json()["data"]
    assert data["material_name"] == "Renamed Resin"
    assert data["unit"] == "tonnes"


def test_delete_material(client):
    workspace = create_workspace(client)
    created = client.post(
        _material_url(workspace["id"]), json=material_payload()
    ).json()["data"]
    assert client.delete(_material_url(workspace["id"], created["id"])).status_code == 204
    assert client.get(_material_url(workspace["id"], created["id"])).status_code == 404


def test_duplicate_material_code_rejected(client):
    workspace = create_workspace(client)
    assert client.post(_material_url(workspace["id"]), json=material_payload()).status_code == 201
    response = client.post(_material_url(workspace["id"]), json=material_payload())
    assert response.status_code == 409


def test_duplicate_material_code_allowed_across_workspaces(client):
    first = create_workspace(client, "Workspace One")
    second = create_workspace(client, "Workspace Two")
    assert client.post(_material_url(first["id"]), json=material_payload()).status_code == 201
    assert client.post(_material_url(second["id"]), json=material_payload()).status_code == 201


def test_invalid_material_data_rejected(client):
    workspace = create_workspace(client)
    payload = material_payload()
    payload["unit"] = "  "
    response = client.post(_material_url(workspace["id"]), json=payload)
    assert response.status_code == 422

    missing = material_payload()
    missing.pop("category")
    assert client.post(_material_url(workspace["id"]), json=missing).status_code == 422


def test_unexpected_material_field_rejected(client):
    workspace = create_workspace(client)
    payload = material_payload()
    payload["unexpected"] = "value"
    response = client.post(_material_url(workspace["id"]), json=payload)
    assert response.status_code == 422


def test_material_isolated_between_workspaces(client):
    first = create_workspace(client, "Workspace One")
    second = create_workspace(client, "Workspace Two")
    created = client.post(
        _material_url(first["id"]), json=material_payload()
    ).json()["data"]
    assert client.get(_material_url(second["id"], created["id"])).status_code == 404
