# ClearView Backend

The ClearView API is a **modular monolith** built with Python 3.12, FastAPI,
PostgreSQL 16, SQLAlchemy 2.x, Pydantic v2 and Alembic. It serves the business
profile that the rest of the ClearView application is built around, and it is
the foundation that the other team members extend with their own modules.

> ClearView is currently a **single-tenant local application**. There is no
> authentication and no multi-tenancy. The business profile table holds at most
> one row. Do not assume per-user or per-organisation isolation.

---

## Stack

| Concern        | Choice                                   |
| -------------- | ---------------------------------------- |
| Language       | Python 3.12                              |
| Web framework  | FastAPI                                  |
| Database       | PostgreSQL 16 (never SQLite)             |
| ORM            | SQLAlchemy 2.x (declarative, typed)      |
| Migrations     | Alembic                                  |
| Validation     | Pydantic v2 / pydantic-settings          |
| Tests          | Pytest + FastAPI TestClient (httpx)      |
| ASGI server    | Uvicorn                                  |

---

## Quick start

```bash
cd backend

# 1. Create and activate a virtual environment
python -m venv .venv
source .venv/Scripts/activate        # Git Bash on Windows
# source .venv/bin/activate          # macOS / Linux

# 2. Install dependencies
pip install -r requirements-dev.txt

# 3. Start PostgreSQL (Docker example) and create both databases
docker run -d --name clearview-postgres \
  -e POSTGRES_USER=clearview \
  -e POSTGRES_PASSWORD=clearview_dev_password \
  -e POSTGRES_DB=clearview_dev \
  -p 5432:5432 postgres:16-alpine
docker exec clearview-postgres psql -U clearview -d clearview_dev -c "CREATE DATABASE clearview_test;"

# 4. Configure the environment
cp .env.example .env
# edit .env and set DATABASE_URL (see below)

# 5. Apply migrations
python -m alembic upgrade head

# 6. Run the API
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Then open:

- API docs (Swagger UI): <http://127.0.0.1:8000/docs>
- Health probe: <http://127.0.0.1:8000/health>

---

## Configuration

Configuration is read from environment variables, optionally seeded from
`backend/.env` (which is git-ignored). **Environment variables take priority
over `.env`.** A real credential is never committed.

| Variable                   | Default (example)          | Notes                                   |
| -------------------------- | -------------------------- | --------------------------------------- |
| `DATABASE_URL`             | *(required)*               | Must be `postgresql+psycopg://…`. SQLite is rejected at startup. |
| `APP_NAME`                 | `ClearView API`            |                                         |
| `APP_VERSION`              | `0.1.0`                    |                                         |
| `ENVIRONMENT`              | `development`              | `development` / `test` / `production`   |
| `DOCS_ENABLED`             | `true`                     | Toggles `/docs`                          |
| `CORS_ORIGINS`             | Vite dev origins           | Comma-separated list of origins          |
| `LOG_LEVEL`                | `INFO`                     |                                         |
| `DATABASE_ECHO`            | `false`                    |                                         |
| `DATABASE_POOL_SIZE`       | `5`                        |                                         |
| `DATABASE_MAX_OVERFLOW`    | `10`                       |                                         |
| `DATABASE_CONNECT_TIMEOUT` | `5`                        | seconds                                  |

Example `.env`:

```dotenv
DATABASE_URL=postgresql+psycopg://clearview:change_me@127.0.0.1:5432/clearview_dev
```

The settings model explicitly refuses any `sqlite` URL so a developer can never
silently run the API on SQLite.

---

## Project layout

```
backend/
├── alembic/
│   ├── env.py                      # Alembic environment (reads DATABASE_URL)
│   ├── script.py.mako              # migration template
│   └── versions/
│       └── 354efa1920bc_create_business_profiles_table.py
├── alembic.ini
├── app/
│   ├── main.py                     # FastAPI app, CORS, exception handlers
│   ├── api/
│   │   └── v1/
│   │       ├── router.py           # aggregates versioned routers
│   │       └── endpoints/
│   │           ├── health.py
│   │           └── business_profile.py
│   ├── core/
│   │   ├── config.py               # pydantic-settings
│   │   ├── database.py             # engine, sessions, connectivity probe
│   │   ├── exceptions.py           # AppError and subclasses
│   │   ├── exception_handlers.py   # JSON error envelope
│   │   └── logging.py
│   ├── models/
│   │   ├── base.py                 # declarative Base + UUID/timestamp mixins
│   │   └── business.py             # BusinessProfile
│   ├── schemas/
│   │   ├── common.py               # success/error envelopes
│   │   └── business.py             # create/update/read schemas
│   ├── repositories/
│   │   └── business_repository.py
│   ├── services/
│   │   └── business_service.py
│   └── dependencies/
│       └── services.py
├── tests/
│   ├── conftest.py                 # isolated clearview_test database
│   ├── test_health.py
│   ├── test_business_profile.py
│   └── test_database_failure.py
├── .env.example
├── .gitignore
├── requirements.txt
├── requirements-dev.txt
├── README.md                       # this file
├── DEVELOPMENT_GUIDELINES.md
├── MODULE_CONTRACTS.md
└── FRONTEND_INTEGRATION.md
```

Entry point: `app.main:app`.

---

## API

Base path: `/api/v1`. All responses use a consistent JSON envelope.

**Success**

```json
{ "data": { ... } }
```

**Error**

```json
{ "code": "not_found", "message": "business profile not found", "details": null }
```

### Endpoints

| Method | Path                          | Success | Errors                        |
| ------ | ----------------------------- | ------- | ----------------------------- |
| GET    | `/health`                     | 200     | —                             |
| POST   | `/api/v1/business-profile`    | 201     | 422 invalid, 409 already exists, 503 DB down |
| GET    | `/api/v1/business-profile`    | 200     | 404 none, 503 DB down         |
| PUT    | `/api/v1/business-profile`    | 200     | 404 none, 422 invalid body    |

`/health` returns `{"status": "ok", "database": true}` — it stays **200** even
when degraded (`{"status": "degraded", "database": false}`) so probes can read
the body.

### Business profile fields

| Field                            | Type    | Required on create |
| -------------------------------- | ------- | ------------------ |
| `contact_person_name`            | string  | yes                |
| `business_name`                  | string  | yes                |
| `products_manufactured`          | string  | no                 |
| `manufacturing_sector`           | string  | no                 |
| `business_location`              | string  | no                 |
| `major_raw_materials`            | string  | no                 |
| `number_of_suppliers`            | integer ≥ 0 | no             |
| `biggest_operational_challenge`  | string  | no                 |
| `id`                             | uuid    | server-generated   |
| `created_at` / `updated_at`      | ISO-8601 | server-generated  |

`PUT` performs a partial update: only the fields you send are changed.

See [FRONTEND_INTEGRATION.md](FRONTEND_INTEGRATION.md) for request/response
examples.

---

## Migrations

```bash
cd backend
python -m alembic upgrade head          # apply all migrations
python -m alembic downgrade -1          # roll back one
python -m alembic revision -m "message"  # create an empty revision
python -m alembic current               # show current revision
```

The database URL comes from `DATABASE_URL` (via `app.core.config`), so the same
`alembic.ini` works for dev and test.

> When autogenerating, always review the produced file. Autogenerate reads the
> models through `target_metadata` in `alembic/env.py`.

---

## Tests

```bash
cd backend
python -m pytest tests -q
```

Tests run against an **isolated `clearview_test` database**. The test
`conftest.py` sets `DATABASE_URL` to the test database *before* importing any
application module, applies migrations to `head`, and truncates every table
between tests. They never touch the development database.

Current coverage (13 tests):

- health endpoint healthy and degraded
- PostgreSQL connectivity probe
- create / retrieve / update profile
- invalid request → 422
- duplicate create → 409
- missing profile → 404
- database failure → 503 `database_unavailable`

---

## Correctness notes

- Every service method owns its transaction boundary (commit / rollback). The
  FastAPI session dependency **never** commits.
- All timestamps are timezone-aware (`TIMESTAMP WITH TIME ZONE`) and serialised
  as ISO-8601 strings; the profile `id` is serialised as a string.
- CORS defaults allow the Vite dev origins on `localhost` and `127.0.0.1`
  (ports 5173 and 5199). Add your own origin via `CORS_ORIGINS` if needed.
- SQLite is deliberately unsupported.

See also:

- [DEVELOPMENT_GUIDELINES.md](DEVELOPMENT_GUIDELINES.md)
- [MODULE_CONTRACTS.md](MODULE_CONTRACTS.md)
- [FRONTEND_INTEGRATION.md](FRONTEND_INTEGRATION.md)
