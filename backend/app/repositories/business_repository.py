"""Repository layer for the business profile.

The repository translates between ORM rows and the service layer. Transaction
boundaries belong to the service; repositories never commit.
"""

from __future__ import annotations

from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.business import BusinessProfile

_PROFILE_NOT_FOUND = "profile not found"


class BusinessProfileRepository:
    """CRUD operations for :class:`BusinessProfile`."""

    def get(self, session: Session, profile_id: str) -> BusinessProfile | None:
        return session.get(BusinessProfile, profile_id)

    def find_one(self, session: Session) -> BusinessProfile | None:
        """Return the single profile, if any (ClearView is single-tenant)."""
        return session.scalar(select(BusinessProfile).limit(1))

    def create(self, session: Session, payload: dict) -> BusinessProfile:
        profile = BusinessProfile(**payload)
        session.add(profile)
        return profile

    def update(
        self, session: Session, profile_id: str, payload: dict
    ) -> BusinessProfile:
        profile = session.get(BusinessProfile, profile_id)
        if profile is None:
            return None
        for key, value in payload.items():
            setattr(profile, key, value)
        return profile

    def count(self, session: Session) -> int:
        return session.scalar(select(func.count()).select_from(BusinessProfile)) or 0


def get_repository(session: Session) -> BusinessProfileRepository:
    """Factory dependency injected by the service."""
    return BusinessProfileRepository()