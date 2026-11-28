"""Repository layer for the business profile.

The repository translates between ORM rows and the service layer. Transaction
boundaries belong to the service; repositories never commit.
"""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.business import BusinessProfile


class BusinessProfileRepository:
    """CRUD operations for :class:`BusinessProfile`."""

    def get(self, session: Session, profile_id: str | uuid.UUID) -> BusinessProfile | None:
        return session.get(BusinessProfile, profile_id)

    def find_one(self, session: Session) -> BusinessProfile | None:
        """Return the single profile, if any (ClearView is single-tenant)."""
        return session.scalar(select(BusinessProfile).limit(1))

    def get_by_workspace(
        self, session: Session, workspace_id: uuid.UUID
    ) -> BusinessProfile | None:
        return session.scalar(
            select(BusinessProfile).where(BusinessProfile.workspace_id == workspace_id)
        )

    def create(self, session: Session, payload: dict) -> BusinessProfile:
        profile = BusinessProfile(**payload)
        session.add(profile)
        return profile

    def update(
        self, session: Session, profile_id: str | uuid.UUID, payload: dict
    ) -> BusinessProfile | None:
        profile = session.get(BusinessProfile, profile_id)
        if profile is None:
            return None
        for key, value in payload.items():
            setattr(profile, key, value)
        return profile

    def delete(self, session: Session, profile: BusinessProfile) -> None:
        session.delete(profile)

    def count(self, session: Session) -> int:
        return session.scalar(select(func.count()).select_from(BusinessProfile)) or 0


def get_repository() -> BusinessProfileRepository:
    """Factory dependency injected by the service."""
    return BusinessProfileRepository()
