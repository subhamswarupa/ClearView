"""Service layer for workspaces.

The service validates business rules, enforces workspace ownership and owns the
transaction boundary (commit on success, rollback on failure).
"""

from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, DatabaseUnavailableError, NotFoundError
from app.models.business import BusinessProfile
from app.models.workspace import Workspace
from app.repositories.business_repository import BusinessProfileRepository
from app.repositories.workspace_repository import WorkspaceRepository

WORKSPACE_NOT_FOUND = "workspace not found"
PROFILE_NOT_FOUND = "business profile not found for this workspace"
PROFILE_EXISTS = "a business profile already exists for this workspace"
WORKSPACE_NAME_TAKEN = "a workspace with this name already exists"


class WorkspaceService:
    """Operations on workspaces and their business profile."""

    def __init__(
        self,
        repository: WorkspaceRepository | None = None,
        profile_repository: BusinessProfileRepository | None = None,
    ) -> None:
        self._repository = repository or WorkspaceRepository()
        self._profiles = profile_repository or BusinessProfileRepository()

    # -- helpers -----------------------------------------------------------
    def _raise_unavailable(self, exc: SQLAlchemyError) -> None:
        raise DatabaseUnavailableError(
            "database is temporarily unavailable",
            details={"original_error": str(exc)},
        ) from exc

    def get(self, session: Session, workspace_id: uuid.UUID) -> Workspace:
        """Return a workspace or raise ``404``."""
        workspace = self._repository.get(session, workspace_id)
        if workspace is None:
            raise NotFoundError(WORKSPACE_NOT_FOUND)
        return workspace

    # -- workspace ---------------------------------------------------------
    def create(self, session: Session, payload: dict[str, Any]) -> Workspace:
        try:
            if self._repository.get_by_name(session, payload["name"]) is not None:
                raise ConflictError(WORKSPACE_NAME_TAKEN)
            workspace = self._repository.create(session, payload)
            session.flush()
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise ConflictError(WORKSPACE_NAME_TAKEN) from exc
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return workspace

    def update(self, session: Session, workspace_id: uuid.UUID, payload: dict[str, Any]) -> Workspace:
        workspace = self.get(session, workspace_id)
        try:
            if "name" in payload and payload["name"] != workspace.name:
                existing = self._repository.get_by_name(session, payload["name"])
                if existing is not None:
                    raise ConflictError(WORKSPACE_NAME_TAKEN)
            self._repository.update(session, workspace, payload)
            session.flush()
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise ConflictError(WORKSPACE_NAME_TAKEN) from exc
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return workspace

    # -- workspace-scoped business profile ---------------------------------
    def get_profile_or_none(
        self, session: Session, workspace_id: uuid.UUID
    ) -> BusinessProfile | None:
        """Return the workspace profile when present, without raising."""
        self.get(session, workspace_id)
        return self._profiles.get_by_workspace(session, workspace_id)

    def get_profile(self, session: Session, workspace_id: uuid.UUID) -> BusinessProfile:
        profile = self.get_profile_or_none(session, workspace_id)
        if profile is None:
            raise NotFoundError(PROFILE_NOT_FOUND)
        return profile

    def create_profile(
        self, session: Session, workspace_id: uuid.UUID, payload: dict[str, Any]
    ) -> BusinessProfile:
        self.get(session, workspace_id)
        try:
            if self._profiles.get_by_workspace(session, workspace_id) is not None:
                raise ConflictError(PROFILE_EXISTS)
            profile = self._profiles.create(session, {**payload, "workspace_id": workspace_id})
            session.flush()
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise ConflictError(PROFILE_EXISTS) from exc
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return profile

    def update_profile(
        self, session: Session, workspace_id: uuid.UUID, payload: dict[str, Any]
    ) -> BusinessProfile:
        profile = self.get_profile(session, workspace_id)
        try:
            for key, value in payload.items():
                setattr(profile, key, value)
            session.flush()
            session.commit()
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return profile

    def delete_profile(self, session: Session, workspace_id: uuid.UUID) -> None:
        """Delete a workspace profile, refusing while dependent records exist.

        Suppliers and materials are manufacturing records; removing the profile
        they are scoped to would leave the workspace in a half-onboarded state,
        so the operation is rejected with ``409`` until they are removed.
        """
        profile = self.get_profile(session, workspace_id)
        if self._repository.count_suppliers(session, workspace_id) > 0:
            raise ConflictError(
                "business profile cannot be deleted while the workspace has suppliers"
            )
        if self._repository.count_materials(session, workspace_id) > 0:
            raise ConflictError(
                "business profile cannot be deleted while the workspace has materials"
            )
        try:
            self._profiles.delete(session, profile)
            session.flush()
            session.commit()
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)

    # -- aggregates --------------------------------------------------------
    def supplier_count(self, session: Session, workspace_id: uuid.UUID) -> int:
        return self._repository.count_suppliers(session, workspace_id)

    def material_count(self, session: Session, workspace_id: uuid.UUID) -> int:
        return self._repository.count_materials(session, workspace_id)
