"""Application exceptions and the single error shape used by every endpoint.

Raise the subclasses below from services; the handlers registered in
``app.core.exception_handlers`` convert them into the documented JSON error
envelope. Endpoints should not build error payloads by hand.
"""

from __future__ import annotations

from typing import Any


class AppError(Exception):
    """Base class for expected, client-facing errors."""

    status_code: int = 500
    code: str = "internal_error"

    def __init__(
        self,
        message: str,
        *,
        code: str | None = None,
        status_code: int | None = None,
        details: Any | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        if code is not None:
            self.code = code
        if status_code is not None:
            self.status_code = status_code
        self.details = details


class NotFoundError(AppError):
    status_code = 404
    code = "not_found"


class ConflictError(AppError):
    status_code = 409
    code = "conflict"


class ValidationError(AppError):
    status_code = 422
    code = "validation_error"


class DatabaseUnavailableError(AppError):
    status_code = 503
    code = "database_unavailable"
