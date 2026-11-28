# ClearView — Frontend Integration Guide

How the existing Vite + React frontend talks to the ClearView API. No dashboard
or Assistant redesign is implied here — this only documents the HTTP contract.

---

## Base URL

The API is served by Uvicorn (default `http://127.0.0.1:8000`) under the
prefix `/api/v1`. In development, point the frontend at:

```
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Read it in code so it is configurable per environment:

```ts
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";
const url = (path: string) => `${API_BASE}${path}`;
```

Do not hard-code `localhost` in components. The API base URL is the only thing
that changes between local, preview and deployed builds.

---

## CORS

The backend allows these origins by default (configurable via `CORS_ORIGINS`):

```
http://localhost:5173
http://127.0.0.1:5173
http://localhost:5199
http://127.0.0.1:5199
```

If your dev server runs on another port, add that origin to `CORS_ORIGINS` in
`backend/.env` (comma-separated) and restart the API.

---

## Envelopes

Every successful response is wrapped in `data`; every error is a flat object.

**Success**

```json
{ "data": { "id": "…", "business_name": "…" } }
```

**Error**

```json
{ "code": "not_found", "message": "business profile not found", "details": null }
```

Always read `response.ok` first. On failure, read `code` / `message` from the
body — do **not** assume a `detail` field (that only appears on FastAPI's
built-in 422 validation errors).

---

## Endpoints

### `GET /health`

Readiness probe. Always returns `200`.

```json
{ "status": "ok", "database": true }
```

`status` is `"degraded"` and `database` is `false` if PostgreSQL is unreachable.

### `GET /api/v1/business-profile`

- `200` → `{ "data": BusinessProfile }`
- `404` → `{ "code": "not_found", … }` when no profile exists yet

### `POST /api/v1/business-profile`

Create the single profile.

Request body (`Content-Type: application/json`):

```json
{
  "contact_person_name": "Jane Doe",
  "business_name": "Northgate Ceramics",
  "products_manufactured": "tableware, tiles",
  "manufacturing_sector": "household goods",
  "business_location": "12 Industrial Way, Leicester",
  "major_raw_materials": "clay, feldspar, quartz",
  "number_of_suppliers": 14,
  "biggest_operational_challenge": "supply-chain lead times"
}
```

- `201` → `{ "data": BusinessProfile }`
- `422` → FastAPI validation error (`detail` array) — e.g. missing required field
- `409` → `{ "code": "conflict", "message": "business profile already exists" }`

Only `contact_person_name` and `business_name` are required; everything else is
optional.

### `PUT /api/v1/business-profile`

Partial update — send only the fields that changed. Same body shape as `POST`,
all fields optional.

- `200` → `{ "data": BusinessProfile }`
- `404` → no profile to update
- `422` → invalid field values

### `BusinessProfile` shape

```json
{
  "id": "9ccf08fa-13a0-41ef-b5bd-f5dd952b34ed",
  "contact_person_name": "Jane Doe",
  "business_name": "Northgate Ceramics",
  "products_manufactured": "tableware, tiles",
  "manufacturing_sector": "household goods",
  "business_location": "12 Industrial Way, Leicester",
  "major_raw_materials": "clay, feldspar, quartz",
  "number_of_suppliers": 14,
  "biggest_operational_challenge": "supply-chain lead times",
  "created_at": "2026-11-27T19:20:41.303414+00:00",
  "updated_at": "2026-11-27T19:20:41.523386+00:00"
}
```

---

## Example client

```ts
type ApiError = { code: string; message: string; details?: unknown };

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = (body ?? {}) as ApiError;
    throw new Error(err.message ?? `Request failed (${res.status})`);
  }
  return (body as { data: T }).data;
}

export const getBusinessProfile = () =>
  apiFetch<BusinessProfile>("/api/v1/business-profile");

export const createBusinessProfile = (input: BusinessProfileInput) =>
  apiFetch<BusinessProfile>("/api/v1/business-profile", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const updateBusinessProfile = (input: Partial<BusinessProfileInput>) =>
  apiFetch<BusinessProfile>("/api/v1/business-profile", {
    method: "PUT",
    body: JSON.stringify(input),
  });
```

On first load, `GET` returning `404` is expected until the user completes
onboarding — treat it as "no profile yet", not as an error banner.

---

## Error-handling matrix

| Status | Meaning                          | Suggested UI                         |
| ------ | -------------------------------- | ------------------------------------ |
| 404    | No profile yet                   | Show onboarding form                 |
| 409    | Profile already exists           | Refresh via `GET`                    |
| 422    | Invalid input                    | Show field-level messages            |
| 503    | Database unavailable             | "Service temporarily unavailable", retry |
| 5xx    | Unexpected                       | Generic error, log `code`            |

---

## Notes

- The API is JSON only; no file uploads and no auth today.
- `number_of_suppliers` is a non-negative integer or `null`.
- Timestamps are ISO-8601 UTC strings; format them in the UI as needed.
- Do not send `id`, `created_at` or `updated_at` — they are server-managed.

---

# Phase 2 — Onboarding, workspaces, suppliers and materials

## What the frontend calls

The five-step wizard (`src/components/Onboarding/OnboardingFlow.tsx`) keeps its
layout, branding and step indicators. Only **Step 5 → “Create My Workspace”** now
persists data:

1. Validate the collected fields (business name is required).
2. `POST /api/v1/onboarding` with the workspace and business profile.
3. Wait for `201`; on any error, stay on the review step and show the backend
   `message`.
4. Store the returned workspace id in `localStorage` under
   `clearview_workspace_id` (`setActiveWorkspaceId`).
5. Call `onComplete(profile)`, which opens the existing dashboard.

`src/App.tsx` restores business information from PostgreSQL on load when a
workspace id is present (`onboardingApi.get`), and falls back to the local copy
if the backend is unreachable.

## API service layer

| File | Responsibility |
| --- | --- |
| `src/services/apiClient.ts` | Base URL (`VITE_API_BASE_URL`), JSON fetch, `ApiError` with `status`/`code` |
| `src/services/workspaceApi.ts` | Workspace CRUD, profile CRUD, active workspace id helpers |
| `src/services/onboardingApi.ts` | `POST /onboarding`, `GET/PUT /workspaces/{id}/onboarding` |
| `src/services/supplierApi.ts` | Supplier CRUD, list filters/pagination, supplier materials |
| `src/services/materialApi.ts` | Material CRUD, list filters/pagination, material suppliers, link CRUD |
| `src/services/types.ts` | DTO types mirroring backend schemas |

Configure the backend origin once:

```bash
# .env (frontend root, git-ignored)
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Never hardcode `localhost` in a component.

## Onboarding request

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
    "products_manufactured": "Test conduit",
    "manufacturing_facilities": 2,
    "production_lines": 3,
    "number_of_suppliers": 6,
    "major_raw_materials": "HDPE resin",
    "manufacturing_process": "Twin-screw extrusion"
  }
}
```

Field mapping from the wizard state:

| Wizard state | API field |
| --- | --- |
| `businessName` | `workspace.name` + `business_profile.business_name` |
| `manufacturingCategory` | `workspace.industry` + `business_profile.manufacturing_sector` / `manufacturing_category` |
| `businessType` | `business_profile.business_type` |
| `manufacturingSubtype` | `business_profile.manufacturing_subtype` |
| `businessSize` | `business_profile.company_size` |
| `businessLocation` | `business_profile.business_location` |
| `website` | `business_profile.website` (must be `http(s)://`) |
| `productsManufactured` | `business_profile.products_manufactured` |
| `numFacilities` | `business_profile.manufacturing_facilities` |
| `numProductionLines` | `business_profile.production_lines` |
| `numSuppliers` | `business_profile.number_of_suppliers` |
| `majorRawMaterials` | `business_profile.major_raw_materials` |
| `manufacturingProcess` | `business_profile.manufacturing_process` |

## Dataset upload boundary (Step 4)

The upload UI is preserved but ingestion is **not implemented** in Phase 2:

- Accepted files continue to be parsed in the browser for preview and column
  mapping only.
- Staged datasets are labelled **Pending Ingestion**; the UI states that nothing
  is written to PostgreSQL.
- No `"Imported & Stored"` status is produced, and staged files are not pushed
  into the dashboard's stored supplier/material/warehouse records.
- Member 5's future ingestion API should take a multipart file plus
  `workspace_id`, return a job/row mapping, and only then may the UI show
  `Imported & Stored`.

## Workspace id handling

- `workspace_id` is the only value kept in the browser
  (`clearview_workspace_id`); it is an identifier, not a cache of the data.
- PostgreSQL is the source of truth. Never treat `localStorage` as the database.
- When adding supplier/material screens, read the id with
  `getActiveWorkspaceId()` and refuse to call the API when it is missing.

## Supplier / material calls

```ts
import { supplierApi } from './services/supplierApi';
import { materialApi, supplierMaterialApi } from './services/materialApi';

const workspaceId = getActiveWorkspaceId();
if (!workspaceId) throw new Error('No active workspace');

await supplierApi.create(workspaceId, {
  supplier_code: 'SUP-TEST-01',
  supplier_name: 'Test Supplier One',
  status: 'active',
});

const page = await supplierApi.list(workspaceId, { status: 'active', page: 1, page_size: 20 });
// page.data -> SupplierDto[], page.meta -> { total, page, page_size, pages }

const materials = await materialApi.list(workspaceId, { search: 'resin' });

await supplierMaterialApi.create(workspaceId, {
  supplier_id: supplier.id,
  material_id: material.id,
  purchase_price: 12.5,
  minimum_order_quantity: 100,
  lead_time_days: 5,
});
```

## Error and loading states

- Show a disabled button + spinner while a mutation is in flight
  (`isSubmitting` in the wizard).
- Never navigate to the dashboard before the API confirms persistence.
- `ApiError.status`: `404` “not found in this workspace”, `409` duplicate code,
  `422` show field messages from `details.errors`, `503` “service temporarily
  unavailable, retry”.
- Treat `GET …/onboarding` `404` as “no saved profile yet”, not a crash.

## Still not available

- Authentication, multi-tenancy and per-user isolation.
- Excel/CSV ingestion, inventory, BOM, production and analytics APIs.
