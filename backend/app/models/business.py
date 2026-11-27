"""Business profile domain model.

A business profile captures the high-level identity of the manufacturing
business. ClearView currently operates as a single-tenant local app, so there
is at most one profile row; modules added later must not assume multi-tenancy.
"""

from __future__ import annotations

import uuid
from typing import Optional

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class BusinessProfile(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """A manufacturing business profile."""

    __tablename__ = "business_profiles"

    contact_person_name: Mapped[str] = mapped_column(String(200), nullable=False)
    business_name: Mapped[str] = mapped_column(String(200), nullable=False)
    products_manufactured: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    manufacturing_sector: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    business_location: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    major_raw_materials: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    number_of_suppliers: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    biggest_operational_challenge: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    def __repr__(self) -> str:  # pragma: no cover - debug helper
        return f"<BusinessProfile id={self.id} business_name={self.business_name!r}>"