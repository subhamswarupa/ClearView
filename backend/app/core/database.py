"""Database engine, session factory and connectivity helpers.

ClearView uses PostgreSQL via SQLAlchemy 2.x. The engine is created once per
process and the session factory is shared by every repository.
"""

from __future__ import annotations

import logging
from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings

logger = logging.getLogger(__name__)

_settings = get_settings()

engine: Engine = create_engine(
    _settings.database_url,
    echo=_settings.database_echo,
    pool_pre_ping=True,
    pool_size=_settings.database_pool_size,
    max_overflow=_settings.database_max_overflow,
    connect_args={"connect_timeout": _settings.database_connect_timeout},
    future=True,
)

SessionLocal = sessionmaker(
    bind=engine,
    class_=Session,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
)


def get_session() -> Iterator[Session]:
    """FastAPI dependency yielding a session and always closing it.

    The session is not committed here: services own transaction boundaries so a
    failed request never leaves a half-written row behind.
    """
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@contextmanager
def session_scope() -> Iterator[Session]:
    """Session context manager for scripts, seeds and tests."""
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def check_database_connection() -> None:
    """Raise :class:`SQLAlchemyError` when PostgreSQL cannot be reached."""
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))


def database_is_available() -> bool:
    """Non-raising connectivity probe used by the health endpoint."""
    try:
        check_database_connection()
    except SQLAlchemyError as exc:
        logger.warning("Database connectivity check failed: %s", exc)
        return False
    return True


def dispose_engine() -> None:
    """Dispose the connection pool (used on shutdown and by tests)."""
    engine.dispose()
