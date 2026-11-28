"""Alembic environment.

Points Alembic at the declarative Base declared in ``app.models.base`` so the
ORM models are introspected for autogenerate. The database URL is taken from
the environment, which FastAPI's pydantic-settings also reads (env vars win).
"""

from __future__ import annotations

import os
import sys

from alembic import context
from sqlalchemy import engine_from_config, pool

# Make the ``app`` package importable regardless of the current working
# directory (alembic is usually run from the project root).
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

import app.models  # noqa: E402,F401  (registers every model on Base.metadata)
from app.models.base import Base  # noqa: E402
from app.core.config import get_settings  # noqa: E402

# ``target_metadata`` is bound to the declarative base.
target_metadata = Base.metadata

# Load settings eagerly so ``env.py`` can pick the DATABASE_URL.
_settings = get_settings()

config = context.config


def get_url() -> str:
    """Return the database URL from the environment (pydantic-settings)."""
    return _settings.database_url


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode (alembic --sql)."""
    url = get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode against PostgreSQL."""
    connectable = engine_from_config(
        {"sqlalchemy.url": get_url()},
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
            compare_server_default=True,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
