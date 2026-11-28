"""Supplier–material relationship tests."""

from __future__ import annotations

from tests.helpers import create_workspace, material_payload, supplier_payload


def _setup(client, name: str = "Workspace One") -> tuple[dict, dict, dict]:
    workspace = create_workspace(client, name)
    supplier = client.post(
        f"/api/v1/workspaces/{workspace['id']}/suppliers", json=supplier_payload()
    ).json()["data"]
    material = client.post(
        f"/api/v1/workspaces/{workspace['id']}/materials", json=material_payload()
    ).json()["data"]
    return workspace, supplier, material


def _link_url(workspace_id: str, association_id: str | None = None) -> str:
    base = f"/api/v1/workspaces/{workspace_id}/supplier-materials"
    return f"{base}/{association_id}" if association_id else base


def _link_payload(supplier: dict, material: dict) -> dict:
    return {
        "supplier_id": supplier["id"],
        "material_id": material["id"],
        "supplier_material_code": "SUP-MAT-TEST-01",
        "purchase_price": 12.5,
        "minimum_order_quantity": 100,
        "lead_time_days": 5,
    }


def test_create_association(client):
    workspace, supplier, material = _setup(client)
    response = client.post(_link_url(workspace["id"]), json=_link_payload(supplier, material))
    assert response.status_code == 201, response.text
    data = response.json()["data"]
    assert data["supplier_id"] == supplier["id"]
    assert data["material_id"] == material["id"]
    assert data["purchase_price"] == 12.5
    assert data["minimum_order_quantity"] == 100


def test_materials_for_supplier(client):
    workspace, supplier, material = _setup(client)
    client.post(_link_url(workspace["id"]), json=_link_payload(supplier, material))
    response = client.get(
        f"/api/v1/workspaces/{workspace['id']}/suppliers/{supplier['id']}/materials"
    )
    assert response.status_code == 200
    data = response.json()["data"]
    assert [item["material_code"] for item in data] == ["MAT-TEST-01"]


def test_suppliers_for_material(client):
    workspace, supplier, material = _setup(client)
    client.post(_link_url(workspace["id"]), json=_link_payload(supplier, material))
    response = client.get(
        f"/api/v1/workspaces/{workspace['id']}/materials/{material['id']}/suppliers"
    )
    assert response.status_code == 200
    data = response.json()["data"]
    assert [item["supplier_code"] for item in data] == ["SUP-TEST-01"]


def test_update_association(client):
    workspace, supplier, material = _setup(client)
    created = client.post(
        _link_url(workspace["id"]), json=_link_payload(supplier, material)
    ).json()["data"]
    response = client.put(
        _link_url(workspace["id"], created["id"]),
        json={"purchase_price": 15.75, "lead_time_days": 9},
    )
    assert response.status_code == 200, response.text
    data = response.json()["data"]
    assert data["purchase_price"] == 15.75
    assert data["lead_time_days"] == 9
    assert data["supplier_material_code"] == "SUP-MAT-TEST-01"


def test_delete_association(client):
    workspace, supplier, material = _setup(client)
    created = client.post(
        _link_url(workspace["id"]), json=_link_payload(supplier, material)
    ).json()["data"]
    assert client.delete(_link_url(workspace["id"], created["id"])).status_code == 204
    listed = client.get(_link_url(workspace["id"])).json()
    assert listed["meta"]["total"] == 0


def test_duplicate_association_rejected(client):
    workspace, supplier, material = _setup(client)
    payload = _link_payload(supplier, material)
    assert client.post(_link_url(workspace["id"]), json=payload).status_code == 201
    response = client.post(_link_url(workspace["id"]), json=payload)
    assert response.status_code == 409
    assert response.json()["code"] == "conflict"


def test_cross_workspace_association_rejected(client):
    first, supplier, material = _setup(client, "Workspace One")
    second = create_workspace(client, "Workspace Two")
    # supplier and material belong to workspace one, URL names workspace two
    response = client.post(
        _link_url(second["id"]), json=_link_payload(supplier, material)
    )
    assert response.status_code == 404

    other_material = client.post(
        f"/api/v1/workspaces/{second['id']}/materials", json=material_payload(code="MAT-2")
    ).json()["data"]
    mixed = client.post(
        _link_url(second["id"]),
        json={"supplier_id": supplier["id"], "material_id": other_material["id"]},
    )
    assert mixed.status_code == 404


def test_association_with_missing_supplier_or_material(client):
    workspace, _supplier, material = _setup(client)
    response = client.post(
        _link_url(workspace["id"]),
        json={
            "supplier_id": "00000000-0000-0000-0000-000000000000",
            "material_id": material["id"],
        },
    )
    assert response.status_code == 404

    missing_material = client.post(
        _link_url(workspace["id"]),
        json={
            "supplier_id": "00000000-0000-0000-0000-000000000000",
            "material_id": "00000000-0000-0000-0000-000000000000",
        },
    )
    assert missing_material.status_code == 404


def test_invalid_association_numbers_rejected(client):
    workspace, supplier, material = _setup(client)
    payload = _link_payload(supplier, material)
    payload["purchase_price"] = -1
    assert client.post(_link_url(workspace["id"]), json=payload).status_code == 422

    payload = _link_payload(supplier, material)
    payload["minimum_order_quantity"] = 0
    assert client.post(_link_url(workspace["id"]), json=payload).status_code == 422

    payload = _link_payload(supplier, material)
    payload["lead_time_days"] = -2
    assert client.post(_link_url(workspace["id"]), json=payload).status_code == 422


def test_association_list_filters(client):
    workspace, supplier, material = _setup(client)
    client.post(_link_url(workspace["id"]), json=_link_payload(supplier, material))
    by_supplier = client.get(_link_url(workspace["id"]), params={"supplier_id": supplier["id"]})
    assert by_supplier.json()["meta"]["total"] == 1
    by_material = client.get(_link_url(workspace["id"]), params={"material_id": material["id"]})
    assert by_material.json()["meta"]["total"] == 1


def test_deleting_material_removes_association(client):
    workspace, supplier, material = _setup(client)
    client.post(_link_url(workspace["id"]), json=_link_payload(supplier, material))
    assert (
        client.delete(f"/api/v1/workspaces/{workspace['id']}/materials/{material['id']}").status_code
        == 204
    )
    assert client.get(_link_url(workspace["id"])).json()["meta"]["total"] == 0
