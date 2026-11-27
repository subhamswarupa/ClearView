"""Health endpoint.

Returns the process state plus the PostgreSQL connectivity probe used by
Load balancers and harnesses.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.database import database_is_available
from app.core.exception_handlers import get_exception_handlers
from app.dependencies import get_business_service

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    summary="Process and database health",
    response_model=dict,
    status_code=200,
)
def health_check() -> dict:
    """Return readiness information.

    The ``database`` field is ``true`` when PostgreSQL accepts a probe query.
    The response uses a consistent envelope so frontends never need a branch
    on the status code to read the health flag.
    """
    return {
        "status": "ok" if database_is_available() else "degraded",
        "database": database_is_available(),
    }