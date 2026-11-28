"""Service layer for coordinated onboarding.

Creating a workspace and its business profile happens in **one transaction**:
either both rows exist afterwards, or neither does. Nothing is committed until
the profile has been flushed successfully.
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
from app.schemas.onboarding import OnboardingCreate, OnboardingUpdate

WORKSPACE_NOT_FOUND = "workspace not found"
ONBOARDING_NOT_FOUND = "onboarding information not found for this workspace"
WORKSPACE_NAME_TAKEN = "a workspace with this name already exists"


class OnboardingService:
    """Create, read and update a workspace together with its profile."""

    def __init__(
        self,
        workspace_repository: WorkspaceRepository | None = None,
        profile_repository: BusinessProfileRepository | None = None,
    ) -> None:
        self._workspaces = workspace_repository or WorkspaceRepository()
        self._profiles = profile_repository or BusinessProfileRepository()

    def _raise_unavailable(self, exc: SQLAlchemyError) -> None:
        raise DatabaseUnavailableError(
            "database is temporarily unavailable",
            details={"original_error": str(exc)},
        ) from exc

    @staticmethod
    def _workspace_payload(payload: OnboardingCreate) -> dict[str, Any]:
        profile = payload.business_profile
        if payload.workspace is not None:
            return payload.workspace.model_dump()
        industry = (
            profile.manufacturing_sector
            or profile.manufacturing_category
            or profile.business_type
        )
        return {"name": profile.business_name, "industry": industry}

    def create(self, session: Session, payload: OnboardingCreate) -> tuple[Workspace, BusinessProfile]:
        workspace_data = self._workspace_payload(payload)
        profile_data = payload.business_profile.model_dump()
        try:
            if self._workspaces.get_by_name(session, workspace_data["name"]) is not None:
                raise ConflictError(WORKSPACE_NAME_TAKEN)
            workspace = self._workspaces.create(session, workspace_data)
            session.flush()  # assign the workspace id without committing

            profile = self._profiles.create(
                session, {**profile_data, "workspace_id": workspace.id}
            )
            session.flush()
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise ConflictError(
                "onboarding could not be completed: workspace name or profile conflict"
            ) from exc
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return workspace, profile

    def get(self, session: Session, workspace_id: uuid.UUID) -> tuple[Workspace, BusinessProfile]:
        workspace = self._workspaces.get(session, workspace_id)
        if workspace is None:
            raise NotFoundError(WORKSPACE_NOT_FOUND)
        profile = self._profiles.get_by_workspace(session, workspace_id)
        if profile is None:
            raise NotFoundError(ONBOARDING_NOT_FOUND)
        return workspace, profile

    def update(
        self, session: Session, workspace_id: uuid.UUID, payload: OnboardingUpdate
    ) -> tuple[Workspace, BusinessProfile]:
        workspace, profile = self.get(session, workspace_id)
        try:
            if payload.workspace is not None:
                data = payload.workspace.model_dump()
                if data["name"] != workspace.name:
                    existing = self._workspaces.get_by_name(session, data["name"])
                    if existing is not None:
                        raise ConflictError(WORKSPACE_NAME_TAKEN)
                self._workspaces.update(session, workspace, data)
            if payload.business_profile is not None:
                for key, value in payload.business_profile.model_dump().items():
                    setattr(profile, key, value)
            session.flush()
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise ConflictError(WORKSPACE_NAME_TAKEN) from exc
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_unavailable(exc)
        return workspace, profile
