# ClearView — API Endpoints (Phase 2)

Base URL: `http://127.0.0.1:8000`
API prefix: `/api/v1`
Interactive reference: **`/docs`** (Swagger UI) and `/api/v1/openapi.json`.

All examples below use clearly labelled **test data**. No real supplier,
material or business information is included.

Response envelopes:

- Success: `{ "data": ... }`; lists add `"meta": { total, page, page_size, pages }`.
- Error: `{ "code", "message", "details" }` (flat — also for validation errors).

Common status codes: `200` read/update, `201` create, `204` delete, `400/422`
invalid request, `404` missing or not in this workspace, `409` duplicate,
`503` database unavailable.

---

## Health

### `GET /health`

Process and PostgreSQL readiness. Returns `200` even when the database is down,
with `"database": false` and `"status": "degraded"`.

```json
{ "status": "ok", "database": true }
```

---

## Workspaces

### `POST /api/v1/workspaces`

Creates a workspace. `name` is unique (2–200 chars, trimmed); `industry` is
required. Unknown fields are rejected.

```json
{ "name": "Test Workspace Alpha", "industry": "Polymer Extrusion" }
```

`201`:

```json
{
  "data": {
    "id": "7e1c9d2a-1111-4a2b-9c3d-000000000001",
    "name": "Test Workspace Alpha",
    "industry": "Polymer Extrusion",
    "created_at": "2026-11-28T10:00:00+00:00",
    "updated_at": "2026-11-28T10:00:00+00:00"
  }
}
```

Errors: `409` name already exists, `422` invalid payload.

### `GET /api/v1/workspaces/{workspace_id}`

Returns the workspace, its business profile (or `null`) and dependent counts.

```json
{
  "data": {
    "id": "…",
    "name": "Test Workspace Alpha",
    "industry": "Polymer Extrusion",
    "created_at": "…",
    "updated_at": "…",
    "business_profile": { "…": "BusinessProfile, see below" },
    "supplier_count": 1,
    "material_count": 1
  }
}
```

Errors: `404` unknown workspace, `422` malformed UUID.

### Workspace business profile

| Method   | Path                                                  | Purpose            |
| -------- | ----------------------------------------------------- | ------------------ |
| `GET`    | `/api/v1/workspaces/{workspace_id}/business-profile`   | Read profile       |
| `POST`   | `/api/v1/workspaces/{workspace_id}/business-profile`   | Create profile     |
| `PUT`    | `/api/v1/workspaces/{workspace_id}/business-profile`   | Partial update     |
| `DELETE` | `/api/v1/workspaces/{workspace_id}/business-profile`   | Delete profile     |

`POST` requires `contact_person_name` (Phase 1 contract) and `business_name`;
everything else is optional. `PUT` accepts any subset; unset fields are left
untouched.

`DELETE` returns `204`, but only while the workspace has **no suppliers and no
materials**; otherwise `409`. This keeps a workspace from being left in a
half-onboarded state. Deleting the profile does not delete the workspace.

Errors: `404` workspace/profile missing, `409` profile already exists or
dependants exist, `422` invalid values (e.g. `website` must start with
`http://` or `https://`).

---

## Onboarding

### `POST /api/v1/onboarding`

Creates the workspace **and** its business profile in a single transaction.
Nothing is committed unless both inserts succeed.

Request (the wizard's payload shape):

```json
{
  "workspace": { "name": "Test Workspace Alpha", "industry": "Polymer Extrusion" },
  "business_profile": {
    "business_name": "Test Workspace Alpha",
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
    "manufacturing_process": "Twin-screw extrusion"
  }
}
```

- `workspace` is optional; when omitted, the name and industry are derived from
  the profile (`business_name`, then `manufacturing_sector` /
  `manufacturing_category` / `business_type`).
- `business_profile.business_name` and `business_type` are required here.
- Extra fields are rejected (`422`).

`201`:

```json
{
  "data": {
    "workspace": { "id": "…", "name": "…", "industry": "…", "created_at": "…", "updated_at": "…" },
    "business_profile": { "id": "…", "workspace_id": "…", "business_name": "…" }
  }
}
```

Errors: `409` workspace name taken (nothing is written), `422` invalid payload.

### `GET /api/v1/workspaces/{workspace_id}/onboarding`

Returns the saved workspace and profile plus `supplier_count` / `material_count`.
`404` when the workspace or its profile does not exist.

### `PUT /api/v1/workspaces/{workspace_id}/onboarding`

Partial update of the saved onboarding information. Both `workspace` and
`business_profile` objects are optional; each replaces the provided fields.

---

## Suppliers

All routes are scoped to a workspace. A supplier id from another workspace
returns `404`, never another workspace's row.

| Method   | Path                                                             | Purpose             |
| -------- | ---------------------------------------------------------------- | ------------------- |
| `POST`   | `/api/v1/workspaces/{workspace_id}/suppliers`                     | Create supplier     |
| `GET`    | `/api/v1/workspaces/{workspace_id}/suppliers`                     | List suppliers      |
| `GET`    | `/api/v1/workspaces/{workspace_id}/suppliers/{supplier_id}`        | Read supplier       |
| `PUT`    | `/api/v1/workspaces/{workspace_id}/suppliers/{supplier_id}`        | Partial update      |
| `DELETE` | `/api/v1/workspaces/{workspace_id}/suppliers/{supplier_id}`        | Delete supplier     |

Create payload:

```json
{
  "supplier_code": "SUP-TEST-01",
  "supplier_name": "Test Supplier One",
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
  "notes": "Test record only"
}
```

Validation: `supplier_code` ≤ 64 chars; `supplier_name` 2–200; `email` must be a
valid address; `website` must start with `http(s)://`; `lead_time_days` 0–3650;
`status` is `active` or `inactive`. Unknown fields are rejected.

List query parameters:

| Parameter   | Type   | Notes                                         |
| ----------- | ------ | --------------------------------------------- |
| `status`    | string | `active` or `inactive`                        |
| `search`    | string | case-insensitive match on code **or** name    |
| `page`      | int    | default 1                                     |
| `page_size` | int    | default 20, max 100                           |

`GET …/suppliers` → `200` with `data: Supplier[]` and `meta`.

Errors: `404` workspace/supplier missing, `409` duplicate `supplier_code` in the
workspace, `503` database unavailable.

Deleting a supplier also removes its supplier–material links (`ON DELETE
CASCADE`). Materials are unaffected.

---

## Raw materials

| Method   | Path                                                            | Purpose          |
| -------- | --------------------------------------------------------------- | ---------------- |
| `POST`   | `/api/v1/workspaces/{workspace_id}/materials`                    | Create material  |
| `GET`    | `/api/v1/workspaces/{workspace_id}/materials`                    | List materials   |
| `GET`    | `/api/v1/workspaces/{workspace_id}/materials/{material_id}`       | Read material    |
| `PUT`    | `/api/v1/workspaces/{workspace_id}/materials/{material_id}`       | Partial update   |
| `DELETE` | `/api/v1/workspaces/{workspace_id}/materials/{material_id}`       | Delete material  |

Create payload:

```json
{
  "material_code": "MAT-TEST-01",
  "material_name": "Test Resin",
  "category": "Thermoplastics",
  "unit": "kg",
  "description": "Test material record",
  "specifications": { "grade": "test-grade", "density_g_cm3": 0.95 }
}
```

Validation: `material_code` ≤ 64 (unique per workspace); `material_name` 2–200;
`category` and `unit` must be non-empty (free text, not a fixed enum);
`specifications` is any JSON object. Unknown fields are rejected.

List query parameters: `category` (exact match), `search` (code or name),
`page`, `page_size`.

Errors: `404` workspace/material missing, `409` duplicate material code.

Deleting a material removes its supplier links; inventory/BOM rows must not
exist yet (Member 3's future tables should use `RESTRICT`).

---

## Supplier–material links

| Method   | Path                                                                       | Purpose                       |
| -------- | -------------------------------------------------------------------------- | ----------------------------- |
| `POST`   | `/api/v1/workspaces/{workspace_id}/supplier-materials`                      | Link supplier ↔ material      |
| `GET`    | `/api/v1/workspaces/{workspace_id}/supplier-materials`                      | List links (filters below)    |
| `GET`    | `/api/v1/workspaces/{workspace_id}/suppliers/{supplier_id}/materials`        | Materials of one supplier     |
| `GET`    | `/api/v1/workspaces/{workspace_id}/materials/{material_id}/suppliers`        | Suppliers of one material     |
| `PUT`    | `/api/v1/workspaces/{workspace_id}/supplier-materials/{association_id}`      | Update supplier-specific terms |
| `DELETE` | `/api/v1/workspaces/{workspace_id}/supplier-materials/{association_id}`      | Remove link                   |

Create payload:

```json
{
  "supplier_id": "…uuid…",
  "material_id": "…uuid…",
  "supplier_material_code": "SUP-MAT-TEST-01",
  "purchase_price": 12.5,
  "minimum_order_quantity": 100,
  "lead_time_days": 5
}
```

Validation: `purchase_price ≥ 0`; `minimum_order_quantity > 0`;
`lead_time_days` 0–3650. Both records must belong to the workspace in the URL;
otherwise `404`. A duplicate link returns `409`.

`PUT` accepts only `supplier_material_code`, `purchase_price`,
`minimum_order_quantity` and `lead_time_days` — the linked records cannot be
re-pointed to another supplier/material.

List query parameters: `supplier_id`, `material_id`, `page`, `page_size`.

`GET …/suppliers/{id}/materials` returns material summaries
(`id`, `material_code`, `material_name`, `category`, `unit`).
`GET …/materials/{id}/suppliers` returns supplier summaries
(`id`, `supplier_code`, `supplier_name`, `status`).

---

## Business profile object (read shape)

```json
{
  "id": "…",
  "workspace_id": "…",
  "contact_person_name": "Test Contact",
  "business_name": "Test Workspace Alpha",
  "business_type": "Discrete Manufacturing & Polymer Extrusion",
  "manufacturing_sector": "Polymer Extrusion",
  "manufacturing_category": "Rigid Polymer Pipes",
  "manufacturing_subtype": "High-Density Polyethylene",
  "company_size": "Medium",
  "business_location": "Test Industrial Estate, Test City",
  "country": null,
  "state": null,
  "city": null,
  "website": "https://example.test",
  "annual_revenue": null,
  "products_manufactured": "Test conduit, test spools",
  "manufacturing_facilities": 2,
  "production_lines": 3,
  "number_of_suppliers": 6,
  "major_raw_materials": "HDPE resin, PP copolymer",
  "manufacturing_process": "Twin-screw extrusion",
  "biggest_operational_challenge": null,
  "created_at": "2026-11-28T10:00:00+00:00",
  "updated_at": "2026-11-28T10:00:00+00:00"
}
```

`business_name` is the canonical company name and `manufacturing_sector` the
canonical industry; the Phase 2 spec names (`company_name`, `industry`) map to
them rather than adding duplicate columns.

---

## Known limitations

- **No authentication or authorization.** Workspace-scoped URLs are an
  organisational boundary, not a security boundary. Anyone who can reach the API
  can read any workspace id they know.
- No endpoint to delete or rename a workspace (rename exists only through
  onboarding `PUT`); workspace deletion is blocked while dependants exist.
- Excel/CSV ingestion is **not implemented**. `POST /onboarding` does not accept
  files.
- No inventory, BOM, production, analytics or AI endpoints in this phase.
