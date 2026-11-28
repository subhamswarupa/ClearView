"""Workspace endpoints, including the workspace-scoped business profile."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.dependencies import get_workspace_service
from app.schemas.business import (
    BusinessProfileCreate,
    BusinessProfileRead,
    BusinessProfileResponse,
    BusinessProfileUpdate,
)
from app.schemas.workspace import (
    WorkspaceCreate,
    WorkspaceDetail,
    WorkspaceDetailResponse,
    WorkspaceRead,
    WorkspaceResponse,
)
from app.services.workspace_service import WorkspaceService

router = APIRouter(tags=["Workspaces"])


@router.post(
    "/workspaces",
    summary="Create a workspace",
    response_model=WorkspaceResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_workspace(
    payload: WorkspaceCreate,
    session: Session = Depends(get_session),
    service: WorkspaceService = Depends(get_workspace_service),
) -> WorkspaceResponse:
    """Create a workspace row. A business profile is added separately."""
    workspace = service.create(session, payload.model_dump())
    return WorkspaceResponse(data=WorkspaceRead.model_validate(workspace))


@router.get(
    "/workspaces/{workspace_id}",
    summary="Retrieve a workspace with its business profile",
    response_model=WorkspaceDetailResponse,
    status_code=status.HTTP_200_OK,
)
def get_workspace(
    workspace_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: WorkspaceService = Depends(get_workspace_service),
) -> WorkspaceDetailResponse:
    """Return the workspace, its profile (if any) and dependent record counts."""
    workspace = service.get(session, workspace_id)
    profile = service.get_profile_or_none(session, workspace_id)
    detail = WorkspaceDetail(
        **WorkspaceRead.model_validate(workspace).model_dump(),
        business_profile=BusinessProfileRead._from_row(profile) if profile else None,
        supplier_count=service.supplier_count(session, workspace_id),
        material_count=service.material_count(session, workspace_id),
    )
    return WorkspaceDetailResponse(data=detail)


@router.get(
    "/workspaces/{workspace_id}/business-profile",
    summary="Retrieve the workspace business profile",
    response_model=BusinessProfileResponse,
    status_code=status.HTTP_200_OK,
)
def get_workspace_profile(
    workspace_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: WorkspaceService = Depends(get_workspace_service),
) -> BusinessProfileResponse:
    profile = service.get_profile(session, workspace_id)
    return BusinessProfileResponse(data=BusinessProfileRead._from_row(profile))


@router.post(
    "/workspaces/{workspace_id}/business-profile",
    summary="Create the workspace business profile",
    response_model=BusinessProfileResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_workspace_profile(
    workspace_id: uuid.UUID,
    payload: BusinessProfileCreate,
    session: Session = Depends(get_session),
    service: WorkspaceService = Depends(get_workspace_service),
) -> BusinessProfileResponse:
    profile = service.create_profile(session, workspace_id, payload.model_dump())
    return BusinessProfileResponse(data=BusinessProfileRead._from_row(profile))


@router.put(
    "/workspaces/{workspace_id}/business-profile",
    summary="Update the workspace business profile",
    response_model=BusinessProfileResponse,
    status_code=status.HTTP_200_OK,
)
def update_workspace_profile(
    workspace_id: uuid.UUID,
    payload: BusinessProfileUpdate,
    session: Session = Depends(get_session),
    service: WorkspaceService = Depends(get_workspace_service),
) -> BusinessProfileResponse:
    update_data = payload.model_dump(exclude_unset=True)
    profile = service.update_profile(session, workspace_id, update_data)
    return BusinessProfileResponse(data=BusinessProfileRead._from_row(profile))


@router.delete(
    "/workspaces/{workspace_id}/business-profile",
    summary="Delete the workspace business profile",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_workspace_profile(
    workspace_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: WorkspaceService = Depends(get_workspace_service),
) -> Response:
    """Delete the profile only when no suppliers or materials depend on it."""
    service.delete_profile(session, workspace_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
