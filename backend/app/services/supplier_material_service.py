"""Service layer for supplier–material associations.

This is where the cross-workspace rule lives: a supplier can only be linked to a
material that belongs to the same workspace, and the workspace in the URL must
own both records.
"""

from __future__ import annotations

import uuid
from typing import Any, Optional

from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, DatabaseUnavailableError, NotFoundError
from app.models.material import Material
from app.models.supplier import Supplier
from app.models.supplier_material import SupplierMaterial
from app.repositories.material_repository import MaterialRepository
from app.repositories.supplier_material_repository import SupplierMaterialRepository
from app.repositories.supplier_repository import SupplierRepository
from app.repositories.workspace_repository import WorkspaceRepository

ASSOCIATION_NOT_FOUND = "supplier-material association not found"
SUPPLIER_NOT_FOUND = "supplier not found in this workspace"
MATERIAL_NOT_FOUND = "material not found in this workspace"
WORKSPACE_NOT_FOUND = "workspace not found"
DUPLICATE_ASSOCIATION = "this supplier is already linked to this material"
CROSS_WORKSPACE = "supplier and material must belong to the same workspace"


class SupplierMaterialService:
    """Manage which suppliers supply which materials."""

    def __init__(
        self,
        repository: SupplierMaterialRepository | None = None,
        supplier_repository: SupplierRepository | None = None,
        material_repository: MaterialRepository | None = None,
        workspace_repository: WorkspaceRepository | None = None,
    ) -> None:
        self._repository = repository or SupplierMaterialRepository()
        self._suppliers = supplier_repository or SupplierRepository()
        self._materials = material_repository or MaterialRepository()
        self._workspaces = workspace_repository or WorkspaceRepository()

    def _raise_unavailable(self, exc: SQLAlchemyError) -> None:
        raise DatabaseUnavailableError(
            "database is temporarily unavailable",
            details={"original_error": str(exc)},
        ) from exc

    def _ensure_workspace(self, session: Session, workspace_id: uuid.UUID) -> None:
        if self._workspaces.get(session, workspace_id) is None:
            raise NotFoundError(WORKSPACE_NOT_FOUND)

    def _load_scoped_records(
        self, session: Session, workspace_id: uuid.UUID, supplier_id: uuid.UUID, material_id: uuid.UUID
    ) -> tuple[Supplier, Material]:
        supplier = self._suppliers.get(session, workspace_id, supplier_id)
        material = self._materials.get(session, workspace_id, material_id)
        if supplier is None and material is None:
            raise NotFoundError("supplier and material not found in this workspace")
        if supplier is None:
            raise NotFoundError(SUPPLIER_NOT_FOUND)
        if material is None:
            raise NotFoundError(MATERIAL_NOT_FOUND)
        return supplier, material

    def create(
        self, session: Session, workspace_id: uuid.UUID, payload: dict[str, Any]
    ) -> SupplierMaterial:
        self._ensure_workspace(session, workspace_id)
        supplier_id = payload["supplier_id"]
        material_id = payload["material_id"]
        self._load_scoped_records(session, workspace_id, supplier_id, material_id)
        try:
            if self._repository.get_by_pair(session, supplier_id, material_id) is not None:
                raise ConflictError(DUPLICATE_ASSOCIATION)
            association = self._repository.create(session, dict(payload))
            session.flush()
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise ConflictError(DUPLICATE_ASSOCIATION) from exc
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return association

    def list(
        self,
        session: Session,
        workspace_id: uuid.UUID,
        *,
        supplier_id: Optional[uuid.UUID] = None,
        material_id: Optional[uuid.UUID] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[SupplierMaterial], int]:
        self._ensure_workspace(session, workspace_id)
        try:
            return self._repository.list(
                session,
                workspace_id,
                supplier_id=supplier_id,
                material_id=material_id,
                page=page,
                page_size=page_size,
            )
        except SQLAlchemyError as exc:
            self._raise_unavailable(exc)

    def get(
        self, session: Session, workspace_id: uuid.UUID, association_id: uuid.UUID
    ) -> SupplierMaterial:
        self._ensure_workspace(session, workspace_id)
        association = self._repository.get(session, workspace_id, association_id)
        if association is None:
            raise NotFoundError(ASSOCIATION_NOT_FOUND)
        return association

    def update(
        self,
        session: Session,
        workspace_id: uuid.UUID,
        association_id: uuid.UUID,
        payload: dict[str, Any],
    ) -> SupplierMaterial:
        association = self.get(session, workspace_id, association_id)
        try:
            self._repository.update(session, association, payload)
            session.flush()
            session.commit()
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return association

    def delete(
        self, session: Session, workspace_id: uuid.UUID, association_id: uuid.UUID
    ) -> None:
        association = self.get(session, workspace_id, association_id)
        try:
            self._repository.delete(session, association)
            session.flush()
            session.commit()
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)

    def materials_for_supplier(
        self, session: Session, workspace_id: uuid.UUID, supplier_id: uuid.UUID
    ) -> list[Material]:
        supplier = self._suppliers.get(session, workspace_id, supplier_id)
        if supplier is None:
            raise NotFoundError(SUPPLIER_NOT_FOUND)
        try:
            rows = self._repository.list_materials_for_supplier(session, supplier_id)
        except SQLAlchemyError as exc:
            self._raise_unavailable(exc)
        return [material for _association, material in rows]

    def suppliers_for_material(
        self, session: Session, workspace_id: uuid.UUID, material_id: uuid.UUID
    ) -> list[Supplier]:
        material = self._materials.get(session, workspace_id, material_id)
        if material is None:
            raise NotFoundError(MATERIAL_NOT_FOUND)
        try:
            rows = self._repository.list_suppliers_for_material(session, material_id)
        except SQLAlchemyError as exc:
            self._raise_unavailable(exc)
        return [supplier for _association, supplier in rows]
