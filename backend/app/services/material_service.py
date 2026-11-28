"""Service layer for raw materials."""

from __future__ import annotations

import uuid
from typing import Any, Optional

from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, DatabaseUnavailableError, NotFoundError
from app.models.material import Material
from app.repositories.material_repository import MaterialRepository
from app.repositories.workspace_repository import WorkspaceRepository

MATERIAL_NOT_FOUND = "material not found"
WORKSPACE_NOT_FOUND = "workspace not found"
DUPLICATE_CODE = "a material with this code already exists in this workspace"


class MaterialService:
    """Business operations on raw materials, always scoped to a workspace."""

    def __init__(
        self,
        repository: MaterialRepository | None = None,
        workspace_repository: WorkspaceRepository | None = None,
    ) -> None:
        self._repository = repository or MaterialRepository()
        self._workspaces = workspace_repository or WorkspaceRepository()

    def _raise_unavailable(self, exc: SQLAlchemyError) -> None:
        raise DatabaseUnavailableError(
            "database is temporarily unavailable",
            details={"original_error": str(exc)},
        ) from exc

    def _ensure_workspace(self, session: Session, workspace_id: uuid.UUID) -> None:
        if self._workspaces.get(session, workspace_id) is None:
            raise NotFoundError(WORKSPACE_NOT_FOUND)

    def create(self, session: Session, workspace_id: uuid.UUID, payload: dict[str, Any]) -> Material:
        self._ensure_workspace(session, workspace_id)
        try:
            existing = self._repository.get_by_code(
                session, workspace_id, payload["material_code"]
            )
            if existing is not None:
                raise ConflictError(DUPLICATE_CODE)
            material = self._repository.create(
                session, {**payload, "workspace_id": workspace_id}
            )
            session.flush()
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise ConflictError(DUPLICATE_CODE) from exc
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return material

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
        self._ensure_workspace(session, workspace_id)
        try:
            return self._repository.list(
                session,
                workspace_id,
                category=category,
                search=search,
                page=page,
                page_size=page_size,
            )
        except SQLAlchemyError as exc:
            self._raise_unavailable(exc)

    def get(self, session: Session, workspace_id: uuid.UUID, material_id: uuid.UUID) -> Material:
        self._ensure_workspace(session, workspace_id)
        material = self._repository.get(session, workspace_id, material_id)
        if material is None:
            raise NotFoundError(MATERIAL_NOT_FOUND)
        return material

    def update(
        self,
        session: Session,
        workspace_id: uuid.UUID,
        material_id: uuid.UUID,
        payload: dict[str, Any],
    ) -> Material:
        material = self.get(session, workspace_id, material_id)
        try:
            new_code = payload.get("material_code")
            if new_code and new_code != material.material_code:
                existing = self._repository.get_by_code(session, workspace_id, new_code)
                if existing is not None:
                    raise ConflictError(DUPLICATE_CODE)
            self._repository.update(session, material, payload)
            session.flush()
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise ConflictError(DUPLICATE_CODE) from exc
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return material

    def delete(self, session: Session, workspace_id: uuid.UUID, material_id: uuid.UUID) -> None:
        material = self.get(session, workspace_id, material_id)
        try:
            self._repository.delete(session, material)
            session.flush()
            session.commit()
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
