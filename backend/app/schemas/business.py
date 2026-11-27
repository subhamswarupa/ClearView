"""Schemas for the business profile endpoint."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field, field_validator
from typing import Any

from app.schemas.common import APIResponse, ErrorResponse


class BusinessProfileCreate(BaseModel):
    """Shape accepted when creating a profile (all except name/owner are optional)."""

    contact_person_name: str = Field(min_length=1, max_length=200)
    business_name: str = Field(min_length=1, max_length=200)
    products_manufactured: Optional[str] = Field(default=None, max_length=4000)
    manufacturing_sector: Optional[str] = Field(default=None, max_length=200)
    business_location: Optional[str] = Field(default=None, max_length=200)
    major_raw_materials: Optional[str] = Field(default=None, max_length=4000)
    number_of_suppliers: Optional[int] = Field(default=None, ge=0)
    biggest_operational_challenge: Optional[str] = Field(default=None, max_length=4000)

    @field_validator("contact_person_name", "business_name")
    @classmethod
    def _nonzero_names(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("must not be empty")
        return value.strip()


class BusinessProfileUpdate(BaseModel):
    """Partial update shape. Unset fields are left untouched."""

    contact_person_name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    business_name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    products_manufactured: Optional[str] = Field(default=None, max_length=4000)
    manufacturing_sector: Optional[str] = Field(default=None, max_length=200)
    business_location: Optional[str] = Field(default=None, max_length=200)
    major_raw_materials: Optional[str] = Field(default=None, max_length=4000)
    number_of_suppliers: Optional[int] = Field(default=None, ge=0)
    biggest_operational_challenge: Optional[str] = Field(default=None, max_length=4000)

    @field_validator("contact_person_name", "business_name")
    @classmethod
    def _nonzero_names(cls, value: str | None) -> str | None:
        if value is None:
            return None
        if not value.strip():
            raise ValueError("must not be empty")
        return value.strip()


class BusinessProfileRead(BaseModel):
    """Shape returned to API consumers.

    All snake_case fields are always JSON-serialisable: ``id`` is a string, and
    the audit timestamps are ISO-8601 strings.
    """

    id: str
    contact_person_name: str
    business_name: str
    products_manufactured: Optional[str]
    manufacturing_sector: Optional[str]
    business_location: Optional[str]
    major_raw_materials: Optional[str]
    number_of_suppliers: Optional[int]
    biggest_operational_challenge: Optional[str]
    created_at: str
    updated_at: str

    model_config = {"from_attributes": True}

    @classmethod
    def _from_row(cls, row: BusinessProfile) -> "BusinessProfileRead":
        return cls(
            id=str(row.id),
            contact_person_name=row.contact_person_name,
            business_name=row.business_name,
            products_manufactured=row.products_manufactured,
            manufacturing_sector=row.manufacturing_sector,
            business_location=row.business_location,
            major_raw_materials=row.major_raw_materials,
            number_of_suppliers=row.number_of_suppliers,
            biggest_operational_challenge=row.biggest_operational_challenge,
            created_at=row.created_at.isoformat(),
            updated_at=row.updated_at.isoformat(),
        )

    def model_dump(self) -> dict[str, Any]:  # type: ignore[override]
        return {
            "id": str(self.id),
            "contact_person_name": self.contact_person_name,
            "business_name": self.business_name,
            "products_manufactured": self.products_manufactured,
            "manufacturing_sector": self.manufacturing_sector,
            "business_location": self.business_location,
            "major_raw_materials": self.major_raw_materials,
            "number_of_suppliers": self.number_of_suppliers,
            "biggest_operational_challenge": self.biggest_operational_challenge,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }


class BusinessProfileResponse(APIResponse):
    """Success envelope wrapping a single profile."""

    data: BusinessProfileRead