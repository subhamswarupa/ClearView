"""Repository layer for suppliers.

Suppliers are always queried inside a workspace scope so a request for one
workspace can never read another workspace's rows.
"""

from __future__ import annotations

import uuid
from typing import Any, Optional

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.supplier import Supplier


class SupplierRepository:
    """CRUD and search operations for :class:`Supplier`."""

    def get(self, session: Session, workspace_id: uuid.UUID, supplier_id: uuid.UUID) -> Supplier | None:
        return session.scalar(
            select(Supplier).where(
                Supplier.id == supplier_id,
                Supplier.workspace_id == workspace_id,
            )
        )

    def get_by_code(
        self, session: Session, workspace_id: uuid.UUID, supplier_code: str
    ) -> Supplier | None:
        return session.scalar(
            select(Supplier).where(
                Supplier.workspace_id == workspace_id,
                Supplier.supplier_code == supplier_code,
            )
        )

    def list(
        self,
        session: Session,
        workspace_id: uuid.UUID,
        *,
        status: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[Supplier], int]:
        conditions = [Supplier.workspace_id == workspace_id]
        if status:
            conditions.append(Supplier.status == status)
        if search:
            pattern = f"%{search.strip()}%"
            conditions.append(
                or_(
                    Supplier.supplier_name.ilike(pattern),
                    Supplier.supplier_code.ilike(pattern),
                )
            )

        total = (
            session.scalar(select(func.count()).select_from(Supplier).where(*conditions)) or 0
        )
        rows = session.scalars(
            select(Supplier)
            .where(*conditions)
            .order_by(Supplier.supplier_name)
            .offset((page - 1) * page_size)
            .limit(page_size)
        ).all()
        return list(rows), total

    def create(self, session: Session, payload: dict[str, Any]) -> Supplier:
        supplier = Supplier(**payload)
        session.add(supplier)
        return supplier

    def update(self, session: Session, supplier: Supplier, payload: dict[str, Any]) -> Supplier:
        for key, value in payload.items():
            setattr(supplier, key, value)
        return supplier

    def delete(self, session: Session, supplier: Supplier) -> None:
        session.delete(supplier)

    def count(self, session: Session, workspace_id: uuid.UUID) -> int:
        return (
            session.scalar(
                select(func.count())
                .select_from(Supplier)
                .where(Supplier.workspace_id == workspace_id)
            )
            or 0
        )


def get_repository() -> SupplierRepository:
    """Factory used by the service layer."""
    return SupplierRepository()
