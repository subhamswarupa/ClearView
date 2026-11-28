"""FastAPI exception handlers.

Every error raised inside a request ends up here, converted into the single
flat JSON error envelope defined in ``app.schemas.common`` — including Pydantic
request-validation errors and Starlette HTTP errors, so clients never have to
handle FastAPI's default ``{"detail": ...}`` shape.
"""

from __future__ import annotations

from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.core.exceptions import (
    AppError,
    ConflictError,
    DatabaseUnavailableError,
    NotFoundError,
    ValidationError,
)
from app.schemas.common import ErrorResponse

_HTTP_CODES = {
    400: "bad_request",
    401: "unauthorized",
    403: "forbidden",
    404: "not_found",
    405: "method_not_allowed",
    409: "conflict",
    422: "validation_error",
    429: "too_many_requests",
}


def _to_error_response(request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            code=exc.code,
            message=exc.message,
            details=exc.details,
        ).model_dump(),
    )


def _validation_error_response(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    """Convert Pydantic errors into the documented flat envelope."""
    errors = [
        {
            "loc": [str(part) for part in error.get("loc", ())],
            "msg": error.get("msg", "invalid value"),
            "type": error.get("type", "value_error"),
        }
        for error in exc.errors()
    ]
    return JSONResponse(
        status_code=422,
        content=ErrorResponse(
            code="validation_error",
            message="request validation failed",
            details={"errors": errors},
        ).model_dump(),
    )


def _http_exception_response(
    request: Request, exc: StarletteHTTPException
) -> JSONResponse:
    status_code = exc.status_code
    return JSONResponse(
        status_code=status_code,
        content=ErrorResponse(
            code=_HTTP_CODES.get(status_code, "http_error"),
            message=str(exc.detail),
            details=None,
        ).model_dump(),
        headers=getattr(exc, "headers", None),
    )


def get_exception_handlers() -> dict:
    """Return a mapping of exception classes to handlers (for ``main.py``)."""
    return {
        RequestValidationError: _validation_error_response,
        StarletteHTTPException: _http_exception_response,
        NotFoundError: _to_error_response,
        ConflictError: _to_error_response,
        ValidationError: _to_error_response,
        DatabaseUnavailableError: _to_error_response,
        AppError: _to_error_response,
    }
