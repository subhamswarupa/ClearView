"""Raw material CRUD endpoints, scoped to a workspace."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.dependencies import get_material_service
from app.schemas.common import PaginationMeta
from app.schemas.material import (
    MaterialCreate,
    MaterialListResponse,
    MaterialRead,
    MaterialResponse,
    MaterialUpdate,
)
from app.services.material_service import MaterialService

router = APIRouter(tags=["Materials"])


@router.post(
    "/workspaces/{workspace_id}/materials",
    summary="Create a raw material",
    response_model=MaterialResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_material(
    workspace_id: uuid.UUID,
    payload: MaterialCreate,
    session: Session = Depends(get_session),
    service: MaterialService = Depends(get_material_service),
) -> MaterialResponse:
    material = service.create(session, workspace_id, payload.model_dump())
    return MaterialResponse(data=MaterialRead.model_validate(material))


@router.get(
    "/workspaces/{workspace_id}/materials",
    summary="List raw materials in a workspace",
    response_model=MaterialListResponse,
    status_code=status.HTTP_200_OK,
)
def list_materials(
    workspace_id: uuid.UUID,
    category: str | None = Query(default=None, max_length=100, description="Exact category match."),
    search: str | None = Query(
        default=None, max_length=200, description="Material code or name search."
    ),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    session: Session = Depends(get_session),
    service: MaterialService = Depends(get_material_service),
) -> MaterialListResponse:
    rows, total = service.list(
        session,
        workspace_id,
        category=category,
        search=search,
        page=page,
        page_size=page_size,
    )
    return MaterialListResponse(
        data=[MaterialRead.model_validate(row) for row in rows],
        meta=PaginationMeta(
            total=total,
            page=page,
            page_size=page_size,
            pages=(total + page_size - 1) // page_size,
        ),
    )


@router.get(
    "/workspaces/{workspace_id}/materials/{material_id}",
    summary="Retrieve a raw material",
    response_model=MaterialResponse,
    status_code=status.HTTP_200_OK,
)
def get_material(
    workspace_id: uuid.UUID,
    material_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: MaterialService = Depends(get_material_service),
) -> MaterialResponse:
    material = service.get(session, workspace_id, material_id)
    return MaterialResponse(data=MaterialRead.model_validate(material))


@router.put(
    "/workspaces/{workspace_id}/materials/{material_id}",
    summary="Update a raw material",
    response_model=MaterialResponse,
    status_code=status.HTTP_200_OK,
)
def update_material(
    workspace_id: uuid.UUID,
    material_id: uuid.UUID,
    payload: MaterialUpdate,
    session: Session = Depends(get_session),
    service: MaterialService = Depends(get_material_service),
) -> MaterialResponse:
    material = service.update(
        session, workspace_id, material_id, payload.model_dump(exclude_unset=True)
    )
    return MaterialResponse(data=MaterialRead.model_validate(material))


@router.delete(
    "/workspaces/{workspace_id}/materials/{material_id}",
    summary="Delete a raw material",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_material(
    workspace_id: uuid.UUID,
    material_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: MaterialService = Depends(get_material_service),
) -> Response:
    service.delete(session, workspace_id, material_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
