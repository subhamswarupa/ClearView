"""FastAPI dependencies that wire services to their repositories.

The session is provided through the request-scoped ``get_session`` FastAPI
dependency (see ``app.core.database``). Services own transaction boundaries,
so they commit or roll back explicitly.
"""

from __future__ import annotations

from collections.abc import Generator

from fastapi import Request
from sqlalchemy.orm import Session

from app.services.business_service import BusinessProfileService

_request_services: dict[int, BusinessProfileService] = {}


def get_session() -> Generator[Session, None, None]:
    """Yield a session for the lifetime of the request."""
    from app.core.database import get_session as _get_session

    yield from _get_session()


def get_business_service(
    request: Request,
) -> BusinessProfileService:
    """Return a service instance bound to the current request's session."""
    cache_key = id(request)
    service = _request_services.get(cache_key)
    if service is None:
        service = BusinessProfileService()
        _request_services[cache_key] = service
    # Rebind to the current request's session on every call so tests get a
    # fresh dependency even when the same request object is reused.
    service._repository = None  # type: ignore[attr-defined]
    service._get_repository = lambda s: _repository_for(s)  # type: ignore[attr-defined]
    return service


def _repository_for(session: Session) -> object:
    from app.repositories.business_repository import BusinessProfileRepository

    return BusinessProfileRepository()