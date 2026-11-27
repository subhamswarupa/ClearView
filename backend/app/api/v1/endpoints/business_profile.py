"""Business profile CRUD endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_session
from app.core.exceptions import NotFoundError
from app.dependencies import get_business_service
from app.schemas.business import (
    BusinessProfileCreate,
    BusinessProfileRead,
    BusinessProfileResponse,
    BusinessProfileUpdate,
)
from app.services.business_service import BusinessProfileService

router = APIRouter(tags=["Business Profile"])


@router.post(
    "/business-profile",
    summary="Create a business profile",
    response_model=BusinessProfileResponse,
    status_code=201,
)
def create_business_profile(
    payload: BusinessProfileCreate,
    session: Session = Depends(get_session),
    service: BusinessProfileService = Depends(get_business_service),
)     -> BusinessProfileResponse:
    """Create the single business profile (ClearView is single-tenant)."""
    profile = service.create_profile(session, payload.model_dump())
    return BusinessProfileResponse(data=BusinessProfileRead._from_row(profile))


@router.get(
    "/business-profile",
    summary="Retrieve the business profile",
    response_model=BusinessProfileResponse,
    status_code=200,
)
def get_business_profile(
    session: Session = Depends(get_session),
    service: BusinessProfileService = Depends(get_business_service),
)     -> BusinessProfileResponse:
    """Retrieve the single business profile, or 404 when none exists."""
    profile = service.find_profile(session)
    if profile is None:
        raise NotFoundError("business profile not found")
    return BusinessProfileResponse(data=BusinessProfileRead._from_row(profile))


@router.put(
    "/business-profile",
    summary="Update the business profile",
    response_model=BusinessProfileResponse,
    status_code=200,
)
def update_business_profile(
    payload: BusinessProfileUpdate,
    session: Session = Depends(get_session),
    service: BusinessProfileService = Depends(get_business_service),
)     -> BusinessProfileResponse:
    """Update the single business profile, or 404 when none exists."""
    update_data = payload.model_dump(exclude_unset=True)
    if not update_data:
        return BusinessProfileResponse(data=BusinessProfileRead._from_row(service.find_profile(session)))
    profile = service.find_profile(session)
    if profile is None:
        from app.core.exceptions import NotFoundError

        raise NotFoundError("business profile not found")
    return BusinessProfileResponse(data=BusinessProfileRead._from_row(service.update_profile(session, profile.id, update_data)))


def add_routes() -> None:
    """Register the router on the application (called by ``main.py``)."""
    # The router is already built and imported by ``main``; this entry point
    # keeps endpoint wiring explicit for future modules.
    _ = router