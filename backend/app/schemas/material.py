"""Schemas for raw material endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.common import APIResponse, PaginatedResponse


def _clean_required(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("must not be empty")
    return cleaned


class MaterialCreate(BaseModel):
    """Shape accepted when creating a raw material."""

    model_config = ConfigDict(extra="forbid")

    material_code: str = Field(min_length=1, max_length=64)
    material_name: str = Field(min_length=2, max_length=200)
    category: str = Field(min_length=1, max_length=100)
    unit: str = Field(min_length=1, max_length=50)
    description: Optional[str] = Field(default=None, max_length=4000)
    specifications: Optional[dict[str, Any]] = None

    @field_validator("material_code", "material_name", "category", "unit")
    @classmethod
    def _clean_required_fields(cls, value: str) -> str:
        return _clean_required(value)


class MaterialUpdate(BaseModel):
    """Partial update for a raw material."""

    model_config = ConfigDict(extra="forbid")

    material_code: Optional[str] = Field(default=None, min_length=1, max_length=64)
    material_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    category: Optional[str] = Field(default=None, min_length=1, max_length=100)
    unit: Optional[str] = Field(default=None, min_length=1, max_length=50)
    description: Optional[str] = Field(default=None, max_length=4000)
    specifications: Optional[dict[str, Any]] = None

    @field_validator("material_code", "material_name", "category", "unit")
    @classmethod
    def _clean_required_fields(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _clean_required(value)


class MaterialRead(BaseModel):
    """Raw material as returned to API consumers."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    workspace_id: uuid.UUID
    material_code: str
    material_name: str
    category: str
    unit: str
    description: Optional[str]
    specifications: Optional[dict[str, Any]]
    created_at: datetime
    updated_at: datetime


class MaterialResponse(APIResponse):
    """Success envelope wrapping a single material."""

    data: MaterialRead


class MaterialListResponse(PaginatedResponse):
    """Success envelope wrapping a page of materials."""

    data: list[MaterialRead]
    meta: Any
