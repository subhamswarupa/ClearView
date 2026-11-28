"""Shared helpers and fixtures for the Phase 2 API tests.

All data below is clearly labelled test data created inside the isolated
``clearview_test`` database; nothing here represents a real supplier or
business.
"""

from __future__ import annotations

from fastapi.testclient import TestClient


def create_workspace(client: TestClient, name: str = "Test Workspace Alpha") -> dict:
    response = client.post(
        "/api/v1/workspaces",
        json={"name": name, "industry": "Polymer Extrusion"},
    )
    assert response.status_code == 201, response.text
    return response.json()["data"]


def onboarding_payload(name: str = "Test Workspace Alpha") -> dict:
    """Payload shaped exactly like the five-step frontend wizard."""
    return {
        "workspace": {"name": name, "industry": "Polymer Extrusion"},
        "business_profile": {
            "contact_person_name": "Test Contact",
            "business_name": name,
            "business_type": "Discrete Manufacturing & Polymer Extrusion",
            "manufacturing_sector": "Polymer Extrusion",
            "manufacturing_category": "Rigid Polymer Pipes",
            "manufacturing_subtype": "High-Density Polyethylene",
            "company_size": "Medium",
            "business_location": "Test Industrial Estate, Test City",
            "website": "https://example.test",
            "products_manufactured": "Test conduit, test spools",
            "manufacturing_facilities": 2,
            "production_lines": 3,
            "number_of_suppliers": 6,
            "major_raw_materials": "HDPE resin, PP copolymer",
            "manufacturing_process": "Twin-screw extrusion",
        },
    }


def create_onboarding(client: TestClient, name: str = "Test Workspace Alpha") -> dict:
    response = client.post("/api/v1/onboarding", json=onboarding_payload(name))
    assert response.status_code == 201, response.text
    return response.json()["data"]


def supplier_payload(code: str = "SUP-TEST-01", name: str = "Test Supplier One") -> dict:
    return {
        "supplier_code": code,
        "supplier_name": name,
        "supplier_type": "distributor",
        "contact_person": "Test Contact",
        "email": "orders@supplier.test",
        "phone": "+91-0000000000",
        "address": "1 Test Supply Road",
        "city": "Test City",
        "state": "Test State",
        "country": "Testland",
        "website": "https://supplier.test",
        "payment_terms": "Net 30",
        "lead_time_days": 7,
        "status": "active",
        "notes": "Test record only",
    }


def material_payload(code: str = "MAT-TEST-01", name: str = "Test Resin") -> dict:
    return {
        "material_code": code,
        "material_name": name,
        "category": "Thermoplastics",
        "unit": "kg",
        "description": "Test material record",
        "specifications": {"grade": "test-grade", "density_g_cm3": 0.95},
    }
