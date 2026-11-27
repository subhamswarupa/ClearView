"""FastAPI exception handlers.

Every service exception raised inside a request ends up here, converted into
the single JSON error envelope defined in ``app.schemas.common``.
"""

from __future__ import annotations

from starlette.requests import Request
from starlette.responses import JSONResponse

from app.core.exceptions import AppError, ConflictError, DatabaseUnavailableError, NotFoundError, ValidationError
from app.schemas.common import ErrorResponse


def _to_error_response(request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            code=exc.code,
            message=exc.message,
            details=exc.details,
        ).model_dump(),
    )


def get_exception_handlers() -> dict:
    """Return a mapping of exception classes to handlers (for ``main.py``)."""
    return {
        NotFoundError: _to_error_response,
        ConflictError: _to_error_response,
        ValidationError: _to_error_response,
        DatabaseUnavailableError: _to_error_response,
        AppError: _to_error_response,
    }