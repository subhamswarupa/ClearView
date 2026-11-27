# ClearView — Module Contracts

This document is the source of truth for **who owns which table**, the shape of
shared data, and the boundaries between modules so Members 2–5 can build in
parallel without architecture conflicts.

> Scope today: the backend exposes only the **business profile**. Everything
> below marked *Reserved / planned* describes ownership conventions for future
> modules; those tables do **not** exist yet and must not be assumed to be
> implemented. When a module ships, update its section here in the same PR.

---

## 1. Ownership rules

1. **One table has exactly one owning module.** Only the owner writes to it.
   Other modules may read it via the owner's service or a read-only repository —
   never by importing the owner's ORM model for writes.
2. **The owner publishes the contract** (column names, types, relationships) in
   this file before or with the migration.
3. **Cross-module relationships** use foreign keys to a stable identifier
   (`business_profiles.id`), never to mutable business fields.
4. **No shared mutable singletons.** A module exposes a service; consumers call
   it.
5. **Never edit another module's migration.** Create a new migration for your
   change.

---

## 2. Shared root: the business profile

Because ClearView is a **single-tenant** application, there is exactly one
business profile. It is the anchor every other module associates with.

### Table `business_profiles` — owner: Backend foundation (Member 1)

| Column                           | Type                     | Null | Notes                          |
| -------------------------------- | ------------------------ | ---- | ------------------------------ |
| `id`                             | UUID                     | no   | primary key                    |
| `contact_person_name`            | varchar(200)             | no   |                                |
| `business_name`                  | varchar(200)             | no   |                                |
| `products_manufactured`          | text                     | yes  |                                |
| `manufacturing_sector`           | varchar(200)             | yes  |                                |
| `business_location`              | varchar(200)             | yes  |                                |
| `major_raw_materials`            | text                     | yes  |                                |
| `number_of_suppliers`            | integer ≥ 0              | yes  |                                |
| `biggest_operational_challenge`  | text                     | yes  |                                |
| `created_at`                     | timestamptz              | no   | default `now()`                |
| `updated_at`                     | timestamptz              | no   | default `now()`                |

**API**

- `GET /api/v1/business-profile` → `{ "data": BusinessProfile }` or `404`
- `POST /api/v1/business-profile` → `201 { "data": ... }` (`409` if one exists)
- `PUT /api/v1/business-profile` → `200 { "data": ... }` (partial), `404` if none

**Consumers (Members 2–5)** should associate their rows with the profile by
storing `business_profile_id UUID REFERENCES business_profiles(id) ON DELETE
CASCADE` (or omit the FK if the module is genuinely global — justify in the PR).

---

## 3. Reserved modules and ownership

The following modules are planned so names don't collide. **They are not
implemented yet** — this section reserves ownership and naming only. Update the
column contract when each ships.

### Member 2 — Suppliers *(reserved)*

- Owns: `suppliers`
- Suggested FK: `business_profile_id → business_profiles.id`
- Suggested columns: `id` (UUID), `name`, `contact_email`, `contact_person`,
  `lead_time_days` (int, nullable), `created_at`, `updated_at`
- Base route: `/api/v1/suppliers`

### Member 3 — Inventory / Stock *(reserved)*

- Owns: `inventory_items`, `stock_movements`
- Suggested FKs: `business_profile_id → business_profiles.id`;
  `stock_movements.inventory_item_id → inventory_items.id`
- Suggested columns for `inventory_items`: `id`, `sku`, `name`, `quantity`
  (int), `reorder_level` (int, nullable)
- Base route: `/api/v1/inventory`

### Member 4 — Dashboard / Analytics *(reserved)*

- Owns: **no tables**. It is a read-only consumer that aggregates data via the
  owning services (suppliers, inventory, business profile).
- Must not query other modules' tables directly in a way that bypasses their
  contract; read through their repositories or service methods.
- Base route: `/api/v1/dashboard`

### Member 5 — Assistant / Reporting *(reserved)*

- Owns: `assistant_messages` (optional, if persistence is wanted)
- Must not fabricate supplier/inventory data; any derived numbers must trace to
  stored rows.
- Base route: `/api/v1/assistant`

> If your module needs a different table or relationship than above, update this
> section **first** so the others can see it.

---

## 4. Response contracts

All modules reuse the shared envelopes from `app/schemas/common.py`.

**Success**

```json
{ "data": <payload> }
```

**Error**

```json
{ "code": "not_found", "message": "…", "details": null }
```

**Error codes in use:** `not_found`, `conflict`, `validation_error`,
`database_unavailable`, `internal_error`.

New modules must use these codes rather than inventing per-module error shapes.

---

## 5. Adding fields to `business_profiles`

If a downstream module needs more data on the profile:

1. Open a PR against the **foundation** module (you do not edit it unilaterally).
2. Add a nullable column + Alembic migration.
3. Update the table above.
4. Do not repurpose existing columns; add new ones.

---

## 6. Definition of done for a module

- [ ] Table(s) owned and listed here with full column contract.
- [ ] Alembic migration (reversible).
- [ ] Schemas, repository, service, endpoints following the layering rules.
- [ ] Router registered in `app/api/v1/router.py`.
- [ ] Tests: success, 422, 404, 409 (if applicable), 503 path.
- [ ] `README.md` / `FRONTEND_INTEGRATION.md` updated if the API is surfaced in
      the UI.
- [ ] No real credentials committed.
