"""Schemas for the business profile."""

from __future__ import annotations

from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.business import BusinessProfile
from app.schemas.common import APIResponse

_MAX_TEXT = 4000


def _validate_url(value: str | None) -> str | None:
    """Accept an absolute http(s) URL or an empty value."""
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    if not (cleaned.startswith("http://") or cleaned.startswith("https://")):
        raise ValueError("website must start with http:// or https://")
    if len(cleaned) > 500:
        raise ValueError("website must be at most 500 characters")
    return cleaned


class BusinessProfileCreate(BaseModel):
    """Shape accepted when creating a profile (all except name/owner are optional)."""

    model_config = ConfigDict(extra="forbid")

    contact_person_name: str = Field(min_length=1, max_length=200)
    business_name: str = Field(min_length=1, max_length=200)
    products_manufactured: Optional[str] = Field(default=None, max_length=_MAX_TEXT)
    manufacturing_sector: Optional[str] = Field(default=None, max_length=200)
    business_location: Optional[str] = Field(default=None, max_length=200)
    major_raw_materials: Optional[str] = Field(default=None, max_length=_MAX_TEXT)
    number_of_suppliers: Optional[int] = Field(default=None, ge=0)
    biggest_operational_challenge: Optional[str] = Field(default=None, max_length=_MAX_TEXT)

    # Phase 2 onboarding fields
    business_type: Optional[str] = Field(default=None, max_length=200)
    manufacturing_category: Optional[str] = Field(default=None, max_length=200)
    manufacturing_subtype: Optional[str] = Field(default=None, max_length=200)
    company_size: Optional[str] = Field(default=None, max_length=50)
    country: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    city: Optional[str] = Field(default=None, max_length=100)
    website: Optional[str] = Field(default=None, max_length=500)
    annual_revenue: Optional[float] = Field(default=None, ge=0)
    manufacturing_facilities: Optional[int] = Field(default=None, ge=0, le=10000)
    production_lines: Optional[int] = Field(default=None, ge=0, le=10000)
    manufacturing_process: Optional[str] = Field(default=None, max_length=_MAX_TEXT)

    @field_validator("contact_person_name", "business_name")
    @classmethod
    def _nonzero_names(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("must not be empty")
        return value.strip()

    @field_validator("website")
    @classmethod
    def _check_website(cls, value: str | None) -> str | None:
        return _validate_url(value)


class BusinessProfileUpdate(BaseModel):
    """Partial update shape. Unset fields are left untouched."""

    model_config = ConfigDict(extra="forbid")

    contact_person_name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    business_name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    products_manufactured: Optional[str] = Field(default=None, max_length=_MAX_TEXT)
    manufacturing_sector: Optional[str] = Field(default=None, max_length=200)
    business_location: Optional[str] = Field(default=None, max_length=200)
    major_raw_materials: Optional[str] = Field(default=None, max_length=_MAX_TEXT)
    number_of_suppliers: Optional[int] = Field(default=None, ge=0)
    biggest_operational_challenge: Optional[str] = Field(default=None, max_length=_MAX_TEXT)

    business_type: Optional[str] = Field(default=None, max_length=200)
    manufacturing_category: Optional[str] = Field(default=None, max_length=200)
    manufacturing_subtype: Optional[str] = Field(default=None, max_length=200)
    company_size: Optional[str] = Field(default=None, max_length=50)
    country: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    city: Optional[str] = Field(default=None, max_length=100)
    website: Optional[str] = Field(default=None, max_length=500)
    annual_revenue: Optional[float] = Field(default=None, ge=0)
    manufacturing_facilities: Optional[int] = Field(default=None, ge=0, le=10000)
    production_lines: Optional[int] = Field(default=None, ge=0, le=10000)
    manufacturing_process: Optional[str] = Field(default=None, max_length=_MAX_TEXT)

    @field_validator("contact_person_name", "business_name")
    @classmethod
    def _nonzero_names(cls, value: str | None) -> str | None:
        if value is None:
            return None
        if not value.strip():
            raise ValueError("must not be empty")
        return value.strip()

    @field_validator("website")
    @classmethod
    def _check_website(cls, value: str | None) -> str | None:
        return _validate_url(value)


class BusinessProfileRead(BaseModel):
    """Shape returned to API consumers.

    ``business_name`` is the canonical company name (Phase 1 column) and
    ``manufacturing_sector`` is the canonical industry. Both are always present
    in the JSON so existing consumers keep working.
    """

    id: str
    workspace_id: Optional[str] = None
    contact_person_name: Optional[str]
    business_name: str
    products_manufactured: Optional[str]
    manufacturing_sector: Optional[str]
    business_location: Optional[str]
    major_raw_materials: Optional[str]
    number_of_suppliers: Optional[int]
    biggest_operational_challenge: Optional[str]
    business_type: Optional[str]
    manufacturing_category: Optional[str]
    manufacturing_subtype: Optional[str]
    company_size: Optional[str]
    country: Optional[str]
    state: Optional[str]
    city: Optional[str]
    website: Optional[str]
    annual_revenue: Optional[float]
    manufacturing_facilities: Optional[int]
    production_lines: Optional[int]
    manufacturing_process: Optional[str]
    created_at: str
    updated_at: str

    @classmethod
    def _from_row(cls, row: BusinessProfile) -> "BusinessProfileRead":
        return cls(
            id=str(row.id),
            workspace_id=str(row.workspace_id) if row.workspace_id else None,
            contact_person_name=row.contact_person_name,
            business_name=row.business_name,
            products_manufactured=row.products_manufactured,
            manufacturing_sector=row.manufacturing_sector,
            business_location=row.business_location,
            major_raw_materials=row.major_raw_materials,
            number_of_suppliers=row.number_of_suppliers,
            biggest_operational_challenge=row.biggest_operational_challenge,
            business_type=row.business_type,
            manufacturing_category=row.manufacturing_category,
            manufacturing_subtype=row.manufacturing_subtype,
            company_size=row.company_size,
            country=row.country,
            state=row.state,
            city=row.city,
            website=row.website,
            annual_revenue=float(row.annual_revenue) if row.annual_revenue is not None else None,
            manufacturing_facilities=row.manufacturing_facilities,
            production_lines=row.production_lines,
            manufacturing_process=row.manufacturing_process,
            created_at=row.created_at.isoformat(),
            updated_at=row.updated_at.isoformat(),
        )


class BusinessProfileResponse(APIResponse):
    """Success envelope wrapping a single profile."""

    data: BusinessProfileRead


_ = Any  # keep ``Any`` importable for type-checking extensions
