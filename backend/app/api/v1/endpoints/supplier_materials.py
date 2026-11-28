"""Supplier–material association endpoints."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.dependencies import get_supplier_material_service
from app.schemas.common import PaginationMeta
from app.schemas.supplier_material import (
    MaterialSummary,
    MaterialSuppliersResponse,
    SupplierMaterialCreate,
    SupplierMaterialListResponse,
    SupplierMaterialRead,
    SupplierMaterialResponse,
    SupplierMaterialUpdate,
    SupplierMaterialsResponse,
    SupplierSummary,
)
from app.services.supplier_material_service import SupplierMaterialService

router = APIRouter(tags=["Supplier Materials"])


@router.post(
    "/workspaces/{workspace_id}/supplier-materials",
    summary="Link a supplier to a material",
    response_model=SupplierMaterialResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_supplier_material(
    workspace_id: uuid.UUID,
    payload: SupplierMaterialCreate,
    session: Session = Depends(get_session),
    service: SupplierMaterialService = Depends(get_supplier_material_service),
) -> SupplierMaterialResponse:
    association = service.create(
        session,
        workspace_id,
        payload.model_dump(),
    )
    return SupplierMaterialResponse(data=SupplierMaterialRead.model_validate(association))


@router.get(
    "/workspaces/{workspace_id}/supplier-materials",
    summary="List supplier–material associations",
    response_model=SupplierMaterialListResponse,
    status_code=status.HTTP_200_OK,
)
def list_supplier_materials(
    workspace_id: uuid.UUID,
    supplier_id: uuid.UUID | None = Query(default=None),
    material_id: uuid.UUID | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    session: Session = Depends(get_session),
    service: SupplierMaterialService = Depends(get_supplier_material_service),
) -> SupplierMaterialListResponse:
    rows, total = service.list(
        session,
        workspace_id,
        supplier_id=supplier_id,
        material_id=material_id,
        page=page,
        page_size=page_size,
    )
    return SupplierMaterialListResponse(
        data=[SupplierMaterialRead.model_validate(row) for row in rows],
        meta=PaginationMeta(
            total=total,
            page=page,
            page_size=page_size,
            pages=(total + page_size - 1) // page_size,
        ),
    )


@router.get(
    "/workspaces/{workspace_id}/suppliers/{supplier_id}/materials",
    summary="List materials supplied by a supplier",
    response_model=SupplierMaterialsResponse,
    status_code=status.HTTP_200_OK,
)
def list_materials_for_supplier(
    workspace_id: uuid.UUID,
    supplier_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: SupplierMaterialService = Depends(get_supplier_material_service),
) -> SupplierMaterialsResponse:
    materials = service.materials_for_supplier(session, workspace_id, supplier_id)
    return SupplierMaterialsResponse(
        data=[MaterialSummary.model_validate(material) for material in materials]
    )


@router.get(
    "/workspaces/{workspace_id}/materials/{material_id}/suppliers",
    summary="List suppliers of a material",
    response_model=MaterialSuppliersResponse,
    status_code=status.HTTP_200_OK,
)
def list_suppliers_for_material(
    workspace_id: uuid.UUID,
    material_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: SupplierMaterialService = Depends(get_supplier_material_service),
) -> MaterialSuppliersResponse:
    suppliers = service.suppliers_for_material(session, workspace_id, material_id)
    return MaterialSuppliersResponse(
        data=[SupplierSummary.model_validate(supplier) for supplier in suppliers]
    )


@router.put(
    "/workspaces/{workspace_id}/supplier-materials/{association_id}",
    summary="Update supplier-specific material terms",
    response_model=SupplierMaterialResponse,
    status_code=status.HTTP_200_OK,
)
def update_supplier_material(
    workspace_id: uuid.UUID,
    association_id: uuid.UUID,
    payload: SupplierMaterialUpdate,
    session: Session = Depends(get_session),
    service: SupplierMaterialService = Depends(get_supplier_material_service),
) -> SupplierMaterialResponse:
    association = service.update(
        session, workspace_id, association_id, payload.model_dump(exclude_unset=True)
    )
    return SupplierMaterialResponse(data=SupplierMaterialRead.model_validate(association))


@router.delete(
    "/workspaces/{workspace_id}/supplier-materials/{association_id}",
    summary="Remove a supplier–material link",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_supplier_material(
    workspace_id: uuid.UUID,
    association_id: uuid.UUID,
    session: Session = Depends(get_session),
    service: SupplierMaterialService = Depends(get_supplier_material_service),
) -> Response:
    service.delete(session, workspace_id, association_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
