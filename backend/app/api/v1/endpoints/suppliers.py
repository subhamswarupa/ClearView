"""Supplier CRUD endpoints, scoped to a workspace."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.dependencies import get_supplier_service
from app.schemas.common import PaginationMeta
from app.schemas.supplier import (
    SupplierCreate,
    SupplierListResponse,
    SupplierRead,
    SupplierResponse,
    SupplierUpdate,
)
from app.services.supplier_service import SupplierService

router = APIRouter(tags=["Suppliers"])


@router.post(
    "/workspaces/{workspace_id}/suppliers",
    summary="Create a supplier",
    response_model=SupplierResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_supplier(
    workspace_id: uuid.UUID,
    payload: SupplierCreate,
    session: Session = Depends(get_session),
    service: SupplierService = Depends(get_supplier_service),
) -> SupplierResponse:
    supplier = service.create(session, workspace_id, payload.model_dump())
    return SupplierResponse(data=SupplierRead.model_validate(supplier))


@router.get(
    "/workspaces/{workspace_id}/suppliers",
    summary="List suppliers in a workspace",
    response_model=SupplierListResponse,
    status_code=status.HTTP_200_OK,
)
def list_suppliers(
    workspace_id: uuid.UUID,
    status_filter: str | None = Query(
        default=None,
        alias="status",
        pattern="^(active|inactive)$",
        description="Filter by supplier status.",
    ),
    search: str | None = Query(default=None, max_length=200, description="Name or code search."),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    session: Session = Depends(get_session),
    service: SupplierService = Depends(get_supplier_service),
) -> SupplierListResponse:
    rows, total = service.list(
        session,
        workspace_id,
        status=status_filter,
        search=search,
        page=page,
        page_size=page_size,
    )
    return SupplierListResponse(
        data=[SupplierRead.model_validate(row) for row in rows],
        meta=PaginationMeta(
            total=total,
            page=page,
            page_size=page_size,
            pages=(total + page_size - 1) // page_size,
        ),
    )


@router.get(
    "/workspaces/{workspace_id}/suppliers/{supplier_id}",
    summary="Retrieve a supplier",
    response_model=SupplierResponse,
    status_code=status.HTTP_200_OK,
)
def get_supplier(
    workspace_id: uuid.UUID,
    supplier_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: SupplierService = Depends(get_supplier_service),
) -> SupplierResponse:
    supplier = service.get(session, workspace_id, supplier_id)
    return SupplierResponse(data=SupplierRead.model_validate(supplier))


@router.put(
    "/workspaces/{workspace_id}/suppliers/{supplier_id}",
    summary="Update a supplier",
    response_model=SupplierResponse,
    status_code=status.HTTP_200_OK,
)
def update_supplier(
    workspace_id: uuid.UUID,
    supplier_id: uuid.UUID,
    payload: SupplierUpdate,
    session: Session = Depends(get_session),
    service: SupplierService = Depends(get_supplier_service),
) -> SupplierResponse:
    supplier = service.update(
        session, workspace_id, supplier_id, payload.model_dump(exclude_unset=True)
    )
    return SupplierResponse(data=SupplierRead.model_validate(supplier))


@router.delete(
    "/workspaces/{workspace_id}/suppliers/{supplier_id}",
    summary="Delete a supplier",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_supplier(
    workspace_id: uuid.UUID,
    supplier_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: SupplierService = Depends(get_supplier_service),
) -> Response:
    service.delete(session, workspace_id, supplier_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
