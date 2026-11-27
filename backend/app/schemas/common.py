"""Application-wide JSON envelopes.

Every endpoint returns one of two shapes so consumers never have to guess the
shape of a response.

Success::

    {"data": <payload>}

Error::

    {"error": {"code": "not_found", "message": "...", "details": {...}}}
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