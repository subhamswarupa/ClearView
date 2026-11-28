"""Application-wide JSON envelopes.

Every endpoint returns one of two shapes so consumers never have to guess the
shape of a response.

Success::

    {"data": <payload>}

Paginated success::

    {"data": [...], "meta": {"total": 12, "page": 1, "page_size": 20, "pages": 1}}

Error::

    {"code": "not_found", "message": "...", "details": {...}}
"""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class ErrorResponse(BaseModel):
    """Structured error envelope used by every error response."""

    code: str = Field(default="internal_error", frozen=True)
    message: str
    details: dict[str, Any] | None = None


class APIResponse(BaseModel):
    """Successful API response envelope."""

    data: Any


class PaginationMeta(BaseModel):
    """Pagination metadata for list endpoints."""

    total: int = Field(ge=0)
    page: int = Field(ge=1)
    page_size: int = Field(ge=1)
    pages: int = Field(ge=0)


class PaginatedResponse(BaseModel):
    """Successful list response envelope with pagination metadata."""

    data: list[Any]
    meta: PaginationMeta
