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
