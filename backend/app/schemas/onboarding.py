"""Schemas for the coordinated onboarding endpoints."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.business import BusinessProfileRead, _validate_url
from app.schemas.common import APIResponse
from app.schemas.workspace import WorkspaceCreate, WorkspaceRead


class OnboardingBusinessProfileCreate(BaseModel):
    """Business profile collected by the five-step onboarding wizard.

    ``business_name`` and ``business_type`` are required here because the
    wizard always supplies them, even though the Phase 1 standalone profile
    endpoint keeps them more permissive.
    """

    model_config = ConfigDict(extra="forbid")

    contact_person_name: Optional[str] = Field(default=None, max_length=200)
    business_name: str = Field(min_length=2, max_length=200)
    business_type: str = Field(min_length=2, max_length=200)
    manufacturing_sector: Optional[str] = Field(default=None, max_length=200)
    manufacturing_category: Optional[str] = Field(default=None, max_length=200)
    manufacturing_subtype: Optional[str] = Field(default=None, max_length=200)
    company_size: Optional[str] = Field(default=None, max_length=50)
    business_location: Optional[str] = Field(default=None, max_length=200)
    country: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    city: Optional[str] = Field(default=None, max_length=100)
    website: Optional[str] = Field(default=None, max_length=500)
    annual_revenue: Optional[float] = Field(default=None, ge=0)
    products_manufactured: Optional[str] = Field(default=None, max_length=4000)
    manufacturing_facilities: Optional[int] = Field(default=None, ge=0, le=10000)
    production_lines: Optional[int] = Field(default=None, ge=0, le=10000)
    number_of_suppliers: Optional[int] = Field(default=None, ge=0)
    major_raw_materials: Optional[str] = Field(default=None, max_length=4000)
    manufacturing_process: Optional[str] = Field(default=None, max_length=4000)
    biggest_operational_challenge: Optional[str] = Field(default=None, max_length=4000)

    @field_validator("business_name", "business_type")
    @classmethod
    def _clean_required(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("must not be empty")
        return cleaned

    @field_validator("website")
    @classmethod
    def _check_website(cls, value: str | None) -> str | None:
        return _validate_url(value)


class OnboardingCreate(BaseModel):
    """Workspace plus its initial business profile, created atomically.

    ``workspace`` is optional: when omitted the workspace name and industry are
    derived from the business profile so the wizard can post one flat payload.
    """

    model_config = ConfigDict(extra="forbid")

    workspace: Optional[WorkspaceCreate] = None
    business_profile: OnboardingBusinessProfileCreate


class OnboardingUpdate(BaseModel):
    """Partial update of the saved onboarding information."""

    model_config = ConfigDict(extra="forbid")

    workspace: Optional[WorkspaceCreate] = None
    business_profile: Optional[OnboardingBusinessProfileCreate] = None


class OnboardingData(BaseModel):
    """Workspace and profile created by onboarding."""

    workspace: WorkspaceRead
    business_profile: BusinessProfileRead


class OnboardingResponse(APIResponse):
    """Success envelope returned by POST/PUT onboarding."""

    data: OnboardingData


class OnboardingReviewData(OnboardingData):
    """Saved onboarding information with dependent record counts."""

    supplier_count: int = 0
    material_count: int = 0


class OnboardingReviewResponse(APIResponse):
    """Success envelope returned by GET onboarding."""

    data: OnboardingReviewData
