# ClearView — Module Contracts

This document is the source of truth for **who owns which table**, the shape of
shared data, and the boundaries between modules so Members 2–5 can build in
parallel without architecture conflicts.

> Scope today: the backend exposes the business profile plus the Phase 2
> workspace, supplier, material and supplier–material modules. Sections marked
> *Reserved / planned* describe ownership conventions for modules that do **not**
> exist yet; do not assume they are implemented. When a module ships, update its
> section here in the same PR.

---

## 1. Ownership rules

1. **One table has exactly one owning module.** Only the owner writes to it.
   Other modules may read it via the owner's service or a read-only repository —
   never by importing the owner's ORM model for writes.
2. **The owner publishes the contract** (column names, types, relationships) in
   this file before or with the migration.
3. **Cross-module relationships** use foreign keys to a stable identifier
   (`workspaces.id`, `business_profiles.id`, `materials.id`), never to mutable
   business fields.
4. **No shared mutable singletons.** A module exposes a service; consumers call
   it.
5. **Never edit another module's migration.** Create a new migration for your
   change.

---

## 2. Shared root: the workspace

Phase 2 introduces `workspaces` as the parent scope for all business data. A
workspace owns exactly one business profile and many suppliers and materials.

### Table `workspaces` — owner: Backend foundation (Member 1)

| Column       | Type         | Null | Notes                    |
| ------------ | ------------ | ---- | ------------------------ |
| `id`         | UUID         | no   | primary key              |
| `name`       | varchar(200) | no   | unique, trimmed, 2–200   |
| `industry`   | varchar(200) | no   | required, trimmed        |
| `created_at` | timestamptz  | no   | default `now()`          |
| `updated_at` | timestamptz  | no   | default `now()`          |

- **One workspace has one business profile** (`business_profiles.workspace_id`
  is unique).
- `business_profiles`, `suppliers` and `materials` reference the workspace with
  `ON DELETE RESTRICT`: a workspace cannot be deleted while dependent
  manufacturing records exist.
- There is no HTTP endpoint to delete a workspace; the database constraint is
  the safety net.

### Table `business_profiles` — owner: Backend foundation (Member 1)

Phase 1 columns are unchanged. Phase 2 adds a nullable workspace link and the
onboarding fields the frontend already collects.

| Column                          | Type          | Null | Notes                          |
| ------------------------------- | ------------- | ---- | ------------------------------ |
| `id`                            | UUID          | no   | primary key                    |
| `workspace_id`                  | UUID          | yes  | unique FK → `workspaces.id`, `ON DELETE RESTRICT` |
| `contact_person_name`           | varchar(200)  | yes  | Phase 2 made this nullable so onboarding (which does not collect it) can create a profile; Phase 1 clients still send it |
| `business_name`                 | varchar(200)  | no   | canonical company name         |
| `products_manufactured`         | text          | yes  |                                |
| `manufacturing_sector`          | varchar(200)  | yes  | canonical industry value       |
| `business_location`             | varchar(200)  | yes  |                                |
| `major_raw_materials`           | text          | yes  |                                |
| `number_of_suppliers`           | integer ≥ 0   | yes  | reported count                 |
| `biggest_operational_challenge` | text          | yes  |                                |
| `business_type`                 | varchar(200)  | yes  | onboarding                     |
| `manufacturing_category`        | varchar(200)  | yes  | onboarding                     |
| `manufacturing_subtype`         | varchar(200)  | yes  | onboarding                     |
| `company_size`                  | varchar(50)   | yes  | `Small` / `Medium` / `Large` in the UI |
| `country`                       | varchar(100)  | yes  |                                |
| `state`                         | varchar(100)  | yes  |                                |
| `city`                          | varchar(100)  | yes  |                                |
| `website`                       | varchar(500)  | yes  | must be `http(s)://`           |
| `annual_revenue`                | numeric(18,2) | yes  | ≥ 0                            |
| `manufacturing_facilities`      | integer       | yes  | ≥ 0                            |
| `production_lines`              | integer       | yes  | ≥ 0                            |
| `manufacturing_process`         | text          | yes  |                                |
| `created_at` / `updated_at`     | timestamptz   | no   | default `now()`                |

**Field mapping (no duplicated columns).** The Phase 2 specification names some
fields differently from the Phase 1 columns. They are mapped, not duplicated:

| Spec / onboarding name | Stored column             |
| ---------------------- | ------------------------- |
| `company_name`         | `business_name`           |
| `industry`             | `manufacturing_sector`    |
| `contact_person_name`  | `contact_person_name`     |
| `business_location`    | `business_location`       |

`workspace_id` is nullable so Phase 1 standalone profiles (created before
workspaces existed) remain valid. All profiles created through onboarding or the
workspace-scoped endpoints have a workspace.

**API**

- `GET /api/v1/business-profile` → `{ "data": BusinessProfile }` or `404`
- `POST /api/v1/business-profile` → `201 { "data": ... }` (`409` if one exists)
- `PUT /api/v1/business-profile` → `200 { "data": ... }` (partial), `404` if none
- Workspace-scoped: `GET|POST|PUT|DELETE /api/v1/workspaces/{id}/business-profile`

The legacy single-profile endpoints remain for Phase 1 compatibility. They keep
their original single-tenant semantics; new code should use the workspace-scoped
routes.

---

## 3. Implemented modules

### Workspaces — owner: Backend foundation (Member 1)

- Owns: `workspaces`, `business_profiles`.
- Provides: `WorkspaceService`, `OnboardingService`.
- Routes: `/api/v1/workspaces`, `/api/v1/workspaces/{id}`, `/api/v1/onboarding`.

### Member 2 — Suppliers, raw materials and supplier links

- Owns: `suppliers`, `materials`, `supplier_materials`.
- Provides: `SupplierService`, `MaterialService`, `SupplierMaterialService`.
- Routes: `/api/v1/workspaces/{workspace_id}/suppliers`,
  `/api/v1/workspaces/{workspace_id}/materials`,
  `/api/v1/workspaces/{workspace_id}/supplier-materials`.

#### Table `suppliers`

| Column           | Type         | Null | Notes                                  |
| ---------------- | ------------ | ---- | -------------------------------------- |
| `id`             | UUID         | no   | primary key                            |
| `workspace_id`   | UUID         | no   | FK → `workspaces.id`, `ON DELETE RESTRICT` |
| `supplier_code`  | varchar(64)  | no   | unique **per workspace**               |
| `supplier_name`  | varchar(200) | no   | trimmed, 2–200                         |
| `supplier_type`  | varchar(100) | yes  |                                        |
| `contact_person` | varchar(200) | yes  |                                        |
| `email`          | varchar(320) | yes  | validated email format, lower-cased    |
| `phone`          | varchar(50)  | yes  |                                        |
| `address`        | text         | yes  |                                        |
| `city`           | varchar(100) | yes  |                                        |
| `state`          | varchar(100) | yes  |                                        |
| `country`        | varchar(100) | yes  |                                        |
| `website`        | varchar(500) | yes  | must be `http(s)://`                   |
| `payment_terms`  | varchar(100) | yes  |                                        |
| `lead_time_days` | integer      | yes  | ≥ 0 (check constraint)                 |
| `status`         | varchar(20)  | no   | `active` or `inactive` (check constraint), default `active` |
| `notes`          | text         | yes  |                                        |
| `created_at` / `updated_at` | timestamptz | no | default `now()`                    |

Indexes: `(workspace_id)`, `(workspace_id, status)`, `(workspace_id, supplier_name)`,
unique `(workspace_id, supplier_code)`.

#### Table `materials`

| Column            | Type         | Null | Notes                                   |
| ----------------- | ------------ | ---- | --------------------------------------- |
| `id`              | UUID         | no   | primary key                             |
| `workspace_id`    | UUID         | no   | FK → `workspaces.id`, `ON DELETE RESTRICT` |
| `material_code`   | varchar(64)  | no   | unique **per workspace**                |
| `material_name`   | varchar(200) | no   | trimmed, 2–200                          |
| `category`        | varchar(100) | no   | free text; not a fixed enum             |
| `unit`            | varchar(50)  | no   | free text (`kg`, `tonnes`, …)           |
| `description`     | text         | yes  |                                         |
| `specifications`  | jsonb        | yes  | structured manufacturing attributes     |
| `created_at` / `updated_at` | timestamptz | no | default `now()`                    |

Indexes: `(workspace_id)`, `(workspace_id, category)`, `(workspace_id, material_name)`,
unique `(workspace_id, material_code)`.

#### Table `supplier_materials`

| Column                    | Type          | Null | Notes                          |
| ------------------------- | ------------- | ---- | ------------------------------ |
| `id`                      | UUID          | no   | primary key                    |
| `supplier_id`             | UUID          | no   | FK → `suppliers.id`, `ON DELETE CASCADE` |
| `material_id`             | UUID          | no   | FK → `materials.id`, `ON DELETE CASCADE` |
| `supplier_material_code`  | varchar(64)   | yes  | supplier's own item code       |
| `purchase_price`          | numeric(14,2) | yes  | ≥ 0                            |
| `minimum_order_quantity`  | numeric(14,3) | yes  | > 0                            |
| `lead_time_days`          | integer       | yes  | ≥ 0                            |
| `created_at` / `updated_at` | timestamptz | no   | default `now()`                |

- Unique `(supplier_id, material_id)` prevents duplicate links.
- Index on `material_id` (the unique constraint already indexes the supplier
  side).
- Deleting a supplier or material removes its links (the association is not a
  manufacturing record in its own right). Workspaces and their profiles are
  **not** cascade-deleted.

---

## 4. Reserved modules and ownership

### Member 3 — Inventory / BOM *(reserved)*

- Owns: `inventory_items`, `bom_lines`, `stock_movements`.
- Reference Phase 2 by foreign key: `workspace_id → workspaces.id` **and**
  `material_id → materials.id` (or store `material_code` for imported rows and
  resolve it to `materials.id`).
- Suggested base route: `/api/v1/workspaces/{workspace_id}/inventory`.
- Do not add stock columns to `materials`; inventory quantities belong to your
  module.

### Member 4 — Production / Orders *(reserved)*

- Owns: `products`, `production_orders`, their BOM references.
- Reference `workspace_id`, `materials.id` and (once published) `bom_lines`.
- Suggested base route: `/api/v1/workspaces/{workspace_id}/production`.

### Member 5 — Excel / CSV ingestion *(reserved)*

- Owns: ingestion job/row tables plus the parsing pipeline.
- Maps imported rows to `workspace_id`, `supplier_id`, `material_id` using the
  codes that are unique per workspace (`supplier_code`, `material_code`).
- Contract for Phase 2: create records through `SupplierService` /
  `MaterialService` so validation, uniqueness and workspace rules are applied.
  Never write the tables directly from a parser.
- **Not implemented in Phase 2.** The onboarding upload step only stages files
  in the browser; it writes nothing to PostgreSQL.

### Analytics / dashboard *(reserved)*

- Owns no tables. Reads through the owning services/repositories.
- Use `GET /api/v1/workspaces/{id}` for counts, or query read-only projections.

---

## 5. Response contracts

All modules reuse the shared envelopes from `app/schemas/common.py`.

**Success**

```json
{ "data": <payload> }
```

**Paginated list**

```json
{ "data": [ ... ], "meta": { "total": 12, "page": 1, "page_size": 20, "pages": 1 } }
```

**Error** (flat, including Pydantic 422s)

```json
{ "code": "validation_error", "message": "request validation failed",
  "details": { "errors": [ { "loc": ["body", "supplier_name"], "msg": "…", "type": "…" } ] } }
```

**Error codes in use:** `not_found`, `conflict`, `validation_error`,
`database_unavailable`, `bad_request`, `method_not_allowed`, `http_error`,
`internal_error`.

New modules must use these codes rather than inventing per-module error shapes.

---

## 6. Adding fields to `business_profiles`

1. Open a PR against the **foundation** module (you do not edit it unilaterally).
2. Add a nullable column + Alembic migration (single shared history).
3. Update the table above.
4. Do not repurpose existing columns; add new ones.

---

## 7. Definition of done for a module

- [ ] Table(s) owned and listed here with full column contract.
- [ ] Alembic migration (reversible) on the shared history.
- [ ] Schemas, repository, service, endpoints following the layering rules.
- [ ] Router registered in `app/api/v1/router.py`.
- [ ] Workspace-scoped queries validate ownership; cross-workspace ids return 404.
- [ ] Tests: success, 422, 404, 409 (if applicable), 503 path.
- [ ] `README.md` / `FRONTEND_INTEGRATION.md` updated if the API is surfaced in
      the UI.
- [ ] No real credentials, real supplier data or fabricated records committed.
