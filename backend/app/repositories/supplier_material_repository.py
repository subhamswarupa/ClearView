"""Repository layer for supplier–material associations."""

from __future__ import annotations

import uuid
from typing import Any, Optional

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models.material import Material
from app.models.supplier import Supplier
from app.models.supplier_material import SupplierMaterial


class SupplierMaterialRepository:
    """Queries for the :class:`SupplierMaterial` association table."""

    def get(
        self, session: Session, workspace_id: uuid.UUID, association_id: uuid.UUID
    ) -> SupplierMaterial | None:
        return session.scalar(
            select(SupplierMaterial)
            .join(Supplier, Supplier.id == SupplierMaterial.supplier_id)
            .where(
                SupplierMaterial.id == association_id,
                Supplier.workspace_id == workspace_id,
            )
            .options(
                selectinload(SupplierMaterial.supplier),
                selectinload(SupplierMaterial.material),
            )
        )

    def get_by_pair(
        self,
        session: Session,
        supplier_id: uuid.UUID,
        material_id: uuid.UUID,
    ) -> SupplierMaterial | None:
        return session.scalar(
            select(SupplierMaterial).where(
                SupplierMaterial.supplier_id == supplier_id,
                SupplierMaterial.material_id == material_id,
            )
        )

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
        conditions = [Supplier.workspace_id == workspace_id]
        if supplier_id is not None:
            conditions.append(SupplierMaterial.supplier_id == supplier_id)
        if material_id is not None:
            conditions.append(SupplierMaterial.material_id == material_id)

        base = (
            select(SupplierMaterial)
            .join(Supplier, Supplier.id == SupplierMaterial.supplier_id)
            .where(*conditions)
        )
        total = (
            session.scalar(
                select(func.count())
                .select_from(SupplierMaterial)
                .join(Supplier, Supplier.id == SupplierMaterial.supplier_id)
                .where(*conditions)
            )
            or 0
        )
        rows = session.scalars(
            base.order_by(SupplierMaterial.created_at)
            .offset((page - 1) * page_size)
            .limit(page_size)
        ).all()
        return list(rows), total

    def list_materials_for_supplier(
        self, session: Session, supplier_id: uuid.UUID
    ) -> list[tuple[SupplierMaterial, Material]]:
        rows = session.execute(
            select(SupplierMaterial, Material)
            .join(Material, Material.id == SupplierMaterial.material_id)
            .where(SupplierMaterial.supplier_id == supplier_id)
            .order_by(Material.material_name)
        ).all()
        return [(row[0], row[1]) for row in rows]

    def list_suppliers_for_material(
        self, session: Session, material_id: uuid.UUID
    ) -> list[tuple[SupplierMaterial, Supplier]]:
        rows = session.execute(
            select(SupplierMaterial, Supplier)
            .join(Supplier, Supplier.id == SupplierMaterial.supplier_id)
            .where(SupplierMaterial.material_id == material_id)
            .order_by(Supplier.supplier_name)
        ).all()
        return [(row[0], row[1]) for row in rows]

    def create(self, session: Session, payload: dict[str, Any]) -> SupplierMaterial:
        association = SupplierMaterial(**payload)
        session.add(association)
        return association

    def update(
        self,
        session: Session,
        association: SupplierMaterial,
        payload: dict[str, Any],
    ) -> SupplierMaterial:
        for key, value in payload.items():
            setattr(association, key, value)
        return association

    def delete(self, session: Session, association: SupplierMaterial) -> None:
        session.delete(association)


def get_repository() -> SupplierMaterialRepository:
    """Factory used by the service layer."""
    return SupplierMaterialRepository()
