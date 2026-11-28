"""Schemas for workspace endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.business import BusinessProfileRead
from app.schemas.common import APIResponse


def _clean_required(value: str, field_label: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_label} must not be empty")
    return cleaned


class WorkspaceCreate(BaseModel):
    """Shape accepted when creating a workspace."""

    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=2, max_length=200)
    industry: str = Field(min_length=2, max_length=200)

    @field_validator("name")
    @classmethod
    def _validate_name(cls, value: str) -> str:
        return _clean_required(value, "name")

    @field_validator("industry")
    @classmethod
    def _validate_industry(cls, value: str) -> str:
        return _clean_required(value, "industry")


class WorkspaceUpdate(BaseModel):
    """Partial update for a workspace."""

    model_config = ConfigDict(extra="forbid")

    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    industry: Optional[str] = Field(default=None, min_length=2, max_length=200)

    @field_validator("name", "industry")
    @classmethod
    def _validate_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _clean_required(value, "value")


class WorkspaceRead(BaseModel):
    """Workspace as returned to API consumers."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    industry: str
    created_at: datetime
    updated_at: datetime


class WorkspaceDetail(WorkspaceRead):
    """Workspace with its business profile and dependent record counts."""

    business_profile: Optional[BusinessProfileRead] = None
    supplier_count: int = 0
    material_count: int = 0


class WorkspaceResponse(APIResponse):
    """Success envelope wrapping a single workspace."""

    data: WorkspaceRead


class WorkspaceDetailResponse(APIResponse):
    """Success envelope wrapping a workspace with its profile."""

    data: WorkspaceDetail
