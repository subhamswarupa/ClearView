"""Schemas for supplier–material association endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import APIResponse, PaginatedResponse


class SupplierMaterialCreate(BaseModel):
    """Shape accepted when linking a supplier to a material.

    ``workspace_id`` is taken from the URL, never from the payload, so a client
    cannot create a cross-workspace association by passing another id.
    """

    model_config = ConfigDict(extra="forbid")

    supplier_id: uuid.UUID
    material_id: uuid.UUID
    supplier_material_code: Optional[str] = Field(default=None, max_length=64)
    purchase_price: Optional[float] = Field(default=None, ge=0)
    minimum_order_quantity: Optional[float] = Field(default=None, gt=0)
    lead_time_days: Optional[int] = Field(default=None, ge=0, le=3650)


class SupplierMaterialUpdate(BaseModel):
    """Partial update for an association's supplier-specific terms."""

    model_config = ConfigDict(extra="forbid")

    supplier_material_code: Optional[str] = Field(default=None, max_length=64)
    purchase_price: Optional[float] = Field(default=None, ge=0)
    minimum_order_quantity: Optional[float] = Field(default=None, gt=0)
    lead_time_days: Optional[int] = Field(default=None, ge=0, le=3650)


class MaterialSummary(BaseModel):
    """Compact material projection embedded in supplier responses."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    material_code: str
    material_name: str
    category: str
    unit: str


class SupplierSummary(BaseModel):
    """Compact supplier projection embedded in material responses."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    supplier_code: str
    supplier_name: str
    status: str


class SupplierMaterialRead(BaseModel):
    """Association as returned to API consumers."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    supplier_id: uuid.UUID
    material_id: uuid.UUID
    supplier_material_code: Optional[str]
    purchase_price: Optional[float]
    minimum_order_quantity: Optional[float]
    lead_time_days: Optional[int]
    created_at: datetime
    updated_at: datetime


class SupplierMaterialDetail(SupplierMaterialRead):
    """Association plus the linked supplier and material summaries."""

    supplier: Optional[SupplierSummary] = None
    material: Optional[MaterialSummary] = None


class SupplierMaterialResponse(APIResponse):
    """Success envelope wrapping a single association."""

    data: SupplierMaterialRead


class SupplierMaterialDetailResponse(APIResponse):
    """Success envelope wrapping an association with its related records."""

    data: SupplierMaterialDetail


class SupplierMaterialListResponse(PaginatedResponse):
    """Success envelope wrapping a page of associations."""

    data: list[SupplierMaterialRead]
    meta: Any


class SupplierMaterialsResponse(APIResponse):
    """Success envelope wrapping all materials supplied by a supplier."""

    data: list[MaterialSummary]


class MaterialSuppliersResponse(APIResponse):
    """Success envelope wrapping all suppliers of a material."""

    data: list[SupplierSummary]
