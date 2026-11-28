"""Schemas for supplier endpoints."""

from __future__ import annotations

import re
import uuid
from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.supplier import SUPPLIER_STATUSES
from app.schemas.common import APIResponse, PaginatedResponse

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _validate_email(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    if not _EMAIL_RE.match(cleaned):
        raise ValueError("email must be a valid email address")
    return cleaned.lower()


def _validate_url(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    if not (cleaned.startswith("http://") or cleaned.startswith("https://")):
        raise ValueError("website must start with http:// or https://")
    return cleaned


class SupplierBase(BaseModel):
    """Fields shared by create and update payloads."""

    model_config = ConfigDict(extra="forbid")

    supplier_type: Optional[str] = Field(default=None, max_length=100)
    contact_person: Optional[str] = Field(default=None, max_length=200)
    email: Optional[str] = Field(default=None, max_length=320)
    phone: Optional[str] = Field(default=None, max_length=50)
    address: Optional[str] = Field(default=None, max_length=2000)
    city: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    country: Optional[str] = Field(default=None, max_length=100)
    website: Optional[str] = Field(default=None, max_length=500)
    payment_terms: Optional[str] = Field(default=None, max_length=100)
    lead_time_days: Optional[int] = Field(default=None, ge=0, le=3650)
    status: str = Field(default="active")
    notes: Optional[str] = Field(default=None, max_length=4000)

    @field_validator("email")
    @classmethod
    def _check_email(cls, value: str | None) -> str | None:
        return _validate_email(value)

    @field_validator("website")
    @classmethod
    def _check_website(cls, value: str | None) -> str | None:
        return _validate_url(value)

    @field_validator("status")
    @classmethod
    def _check_status(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if cleaned not in SUPPLIER_STATUSES:
            raise ValueError(f"status must be one of {list(SUPPLIER_STATUSES)}")
        return cleaned


class SupplierCreate(SupplierBase):
    """Shape accepted when creating a supplier."""

    supplier_code: str = Field(min_length=1, max_length=64)
    supplier_name: str = Field(min_length=2, max_length=200)

    @field_validator("supplier_code", "supplier_name")
    @classmethod
    def _clean_required(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("must not be empty")
        return cleaned


class SupplierUpdate(BaseModel):
    """Partial update for a supplier."""

    model_config = ConfigDict(extra="forbid")

    supplier_code: Optional[str] = Field(default=None, min_length=1, max_length=64)
    supplier_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    supplier_type: Optional[str] = Field(default=None, max_length=100)
    contact_person: Optional[str] = Field(default=None, max_length=200)
    email: Optional[str] = Field(default=None, max_length=320)
    phone: Optional[str] = Field(default=None, max_length=50)
    address: Optional[str] = Field(default=None, max_length=2000)
    city: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    country: Optional[str] = Field(default=None, max_length=100)
    website: Optional[str] = Field(default=None, max_length=500)
    payment_terms: Optional[str] = Field(default=None, max_length=100)
    lead_time_days: Optional[int] = Field(default=None, ge=0, le=3650)
    status: Optional[str] = Field(default=None)
    notes: Optional[str] = Field(default=None, max_length=4000)

    @field_validator("supplier_code", "supplier_name")
    @classmethod
    def _clean_required(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("must not be empty")
        return cleaned

    @field_validator("email")
    @classmethod
    def _check_email(cls, value: str | None) -> str | None:
        return _validate_email(value)

    @field_validator("website")
    @classmethod
    def _check_website(cls, value: str | None) -> str | None:
        return _validate_url(value)

    @field_validator("status")
    @classmethod
    def _check_status(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip().lower()
        if cleaned not in SUPPLIER_STATUSES:
            raise ValueError(f"status must be one of {list(SUPPLIER_STATUSES)}")
        return cleaned


class SupplierRead(BaseModel):
    """Supplier as returned to API consumers."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    workspace_id: uuid.UUID
    supplier_code: str
    supplier_name: str
    supplier_type: Optional[str]
    contact_person: Optional[str]
    email: Optional[str]
    phone: Optional[str]
    address: Optional[str]
    city: Optional[str]
    state: Optional[str]
    country: Optional[str]
    website: Optional[str]
    payment_terms: Optional[str]
    lead_time_days: Optional[int]
    status: str
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime


class SupplierResponse(APIResponse):
    """Success envelope wrapping a single supplier."""

    data: SupplierRead


class SupplierListResponse(PaginatedResponse):
    """Success envelope wrapping a page of suppliers."""

    data: list[SupplierRead]
    meta: Any
