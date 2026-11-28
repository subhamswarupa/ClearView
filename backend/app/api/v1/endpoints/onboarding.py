"""Onboarding endpoints: workspace + initial business profile in one call."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.dependencies import get_onboarding_service, get_workspace_service
from app.schemas.business import BusinessProfileRead
from app.schemas.onboarding import (
    OnboardingCreate,
    OnboardingData,
    OnboardingResponse,
    OnboardingReviewData,
    OnboardingReviewResponse,
    OnboardingUpdate,
)
from app.schemas.workspace import WorkspaceRead
from app.services.onboarding_service import OnboardingService
from app.services.workspace_service import WorkspaceService

router = APIRouter(tags=["Onboarding"])


@router.post(
    "/onboarding",
    summary="Create a workspace and its business profile",
    response_model=OnboardingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_onboarding(
    payload: OnboardingCreate,
    session: Session = Depends(get_session),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingResponse:
    """Create both rows atomically; a failure rolls the whole operation back."""
    workspace, profile = service.create(session, payload)
    return OnboardingResponse(
        data=OnboardingData(
            workspace=WorkspaceRead.model_validate(workspace),
            business_profile=BusinessProfileRead._from_row(profile),
        )
    )


@router.get(
    "/workspaces/{workspace_id}/onboarding",
    summary="Retrieve saved onboarding information",
    response_model=OnboardingReviewResponse,
    status_code=status.HTTP_200_OK,
)
def get_onboarding(
    workspace_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: OnboardingService = Depends(get_onboarding_service),
    workspace_service: WorkspaceService = Depends(get_workspace_service),
) -> OnboardingReviewResponse:
    workspace, profile = service.get(session, workspace_id)
    return OnboardingReviewResponse(
        data=OnboardingReviewData(
            workspace=WorkspaceRead.model_validate(workspace),
            business_profile=BusinessProfileRead._from_row(profile),
            supplier_count=workspace_service.supplier_count(session, workspace_id),
            material_count=workspace_service.material_count(session, workspace_id),
        )
    )


@router.put(
    "/workspaces/{workspace_id}/onboarding",
    summary="Update saved onboarding information",
    response_model=OnboardingResponse,
    status_code=status.HTTP_200_OK,
)
def update_onboarding(
    workspace_id: uuid.UUID,
    payload: OnboardingUpdate,
    session: Session = Depends(get_session),
    service: OnboardingService = Depends(get_onboarding_service),
) -> OnboardingResponse:
    workspace, profile = service.update(session, workspace_id, payload)
    return OnboardingResponse(
        data=OnboardingData(
            workspace=WorkspaceRead.model_validate(workspace),
            business_profile=BusinessProfileRead._from_row(profile),
        )
    )
