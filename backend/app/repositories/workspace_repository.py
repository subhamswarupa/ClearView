"""Repository layer for workspaces.

Repositories only touch the ORM session; the service layer owns transactions.
"""

from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.business import BusinessProfile
from app.models.material import Material
from app.models.supplier import Supplier
from app.models.workspace import Workspace


class WorkspaceRepository:
    """CRUD and aggregate queries for :class:`Workspace`."""

    def get(self, session: Session, workspace_id: uuid.UUID) -> Workspace | None:
        return session.get(Workspace, workspace_id)

    def get_by_name(self, session: Session, name: str) -> Workspace | None:
        return session.scalar(select(Workspace).where(Workspace.name == name))

    def create(self, session: Session, payload: dict[str, Any]) -> Workspace:
        workspace = Workspace(**payload)
        session.add(workspace)
        return workspace

    def update(self, session: Session, workspace: Workspace, payload: dict[str, Any]) -> Workspace:
        for key, value in payload.items():
            setattr(workspace, key, value)
        return workspace

    def get_profile(self, session: Session, workspace_id: uuid.UUID) -> BusinessProfile | None:
        return session.scalar(
            select(BusinessProfile).where(BusinessProfile.workspace_id == workspace_id)
        )

    def count_suppliers(self, session: Session, workspace_id: uuid.UUID) -> int:
        return (
            session.scalar(
                select(func.count())
                .select_from(Supplier)
                .where(Supplier.workspace_id == workspace_id)
            )
            or 0
        )

    def count_materials(self, session: Session, workspace_id: uuid.UUID) -> int:
        return (
            session.scalar(
                select(func.count())
                .select_from(Material)
                .where(Material.workspace_id == workspace_id)
            )
            or 0
        )


def get_repository() -> WorkspaceRepository:
    """Factory used by the service layer."""
    return WorkspaceRepository()
