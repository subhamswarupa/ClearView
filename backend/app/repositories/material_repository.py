"""Repository layer for raw materials.

Materials are always queried inside a workspace scope. Future inventory and BOM
modules should read them through ``MaterialRepository`` or the material service
rather than duplicating queries.
"""

from __future__ import annotations

import uuid
from typing import Any, Optional

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.material import Material


class MaterialRepository:
    """CRUD and search operations for :class:`Material`."""

    def get(self, session: Session, workspace_id: uuid.UUID, material_id: uuid.UUID) -> Material | None:
        return session.scalar(
            select(Material).where(
                Material.id == material_id,
                Material.workspace_id == workspace_id,
            )
        )

    def get_by_code(
        self, session: Session, workspace_id: uuid.UUID, material_code: str
    ) -> Material | None:
        return session.scalar(
            select(Material).where(
                Material.workspace_id == workspace_id,
                Material.material_code == material_code,
            )
        )

    def list(
        self,
        session: Session,
        workspace_id: uuid.UUID,
        *,
        category: Optional[str] = None,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[Material], int]:
        conditions = [Material.workspace_id == workspace_id]
        if category:
            conditions.append(Material.category == category)
        if search:
            pattern = f"%{search.strip()}%"
            conditions.append(
                or_(
                    Material.material_name.ilike(pattern),
                    Material.material_code.ilike(pattern),
                )
            )

        total = (
            session.scalar(select(func.count()).select_from(Material).where(*conditions)) or 0
        )
        rows = session.scalars(
            select(Material)
            .where(*conditions)
            .order_by(Material.material_name)
            .offset((page - 1) * page_size)
            .limit(page_size)
        ).all()
        return list(rows), total

    def create(self, session: Session, payload: dict[str, Any]) -> Material:
        material = Material(**payload)
        session.add(material)
        return material

    def update(self, session: Session, material: Material, payload: dict[str, Any]) -> Material:
        for key, value in payload.items():
            setattr(material, key, value)
        return material

    def delete(self, session: Session, material: Material) -> None:
        session.delete(material)

    def count(self, session: Session, workspace_id: uuid.UUID) -> int:
        return (
            session.scalar(
                select(func.count())
                .select_from(Material)
                .where(Material.workspace_id == workspace_id)
            )
            or 0
        )


def get_repository() -> MaterialRepository:
    """Factory used by the service layer."""
    return MaterialRepository()
