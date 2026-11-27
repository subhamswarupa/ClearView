"""Service layer for the business profile.

The service owns transaction boundaries (commit/rollback) and translates
repository failures into application errors. Repositories only mutate the ORM
session.
"""

from __future__ import annotations

from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, DatabaseUnavailableError, NotFoundError
from app.models.business import BusinessProfile
from app.repositories.business_repository import (
    BusinessProfileRepository,
    get_repository,
)

SUCCESS_CREATED = "business profile created"
SUCCESS_UPDATED = "business profile updated"
NOT_FOUND = "business profile not found"


class BusinessProfileService:
    """High-level operations on the business profile."""

    def __init__(
        self,
        repository: BusinessProfileRepository | None = None,
        *,
        get_repository_fn: callable = get_repository,
    ) -> None:
        self._repository = repository
        self._get_repository = get_repository_fn

    # -- helpers ------------------------------------------------------------
    def _get_repo(self, session: Session) -> BusinessProfileRepository:
        # A fresh repository per call so the same service instance works across
        # multiple sessions (e.g. FastAPI request scope vs. test fixtures).
        return self._get_repository(session)

    def _raise_db_unavailable(self, exc: SQLAlchemyError) -> None:
        # Re-raise so health/Docker metrics can distinguish a real failure.
        raise DatabaseUnavailableError(
            "database is temporarily unavailable", details={"original_error": str(exc)}
        ) from exc

    # -- actions ------------------------------------------------------------
    def get_profile(self, session: Session, profile_id: str) -> BusinessProfile:
        repo = self._get_repo(session)
        try:
            profile = repo.get(session, profile_id)
        except SQLAlchemyError as exc:
            self._raise_db_unavailable(exc)
        if profile is None:
            raise NotFoundError(NOT_FOUND)
        return profile

    def find_profile(self, session: Session) -> BusinessProfile | None:
        repo = self._get_repo(session)
        try:
            profile = repo.find_one(session)
        except SQLAlchemyError as exc:
            self._raise_db_unavailable(exc)
        return profile

    def create_profile(self, session: Session, payload: dict) -> BusinessProfile:
        repo = self._get_repo(session)
        try:
            if repo.count(session) > 0:
                raise ConflictError("business profile already exists")
            profile = repo.create(session, payload)
            session.flush()
            session.commit()  # persist the single-tenant profile
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_db_unavailable(exc)
            raise
        return profile

    def update_profile(
        self, session: Session, profile_id: str, payload: dict
    ) -> BusinessProfile:
        repo = self._get_repo(session)
        try:
            profile = repo.update(session, profile_id, payload)
            if profile is None:
                raise NotFoundError(NOT_FOUND)
            session.flush()
            session.commit()
        except SQLAlchemyError as exc:
            session.rollback()
            self._raise_db_unavailable(exc)
            raise
        return profile