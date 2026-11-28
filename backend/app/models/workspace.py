"""Workspace domain model.

A workspace is the parent scope for one business profile, its suppliers and its
raw materials. Deleting a workspace is blocked while suppliers or materials
still reference it (``ON DELETE RESTRICT``) so manufacturing records are never
silently destroyed.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Optional

from sqlalchemy import String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:  # pragma: no cover - typing only
    from app.models.business import BusinessProfile
    from app.models.material import Material
    from app.models.supplier import Supplier


class Workspace(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """A manufacturing business workspace."""

    __tablename__ = "workspaces"
    __table_args__ = (UniqueConstraint("name", name="uq_workspaces_name"),)

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    industry: Mapped[str] = mapped_column(String(200), nullable=False)

    business_profile: Mapped[Optional["BusinessProfile"]] = relationship(
        back_populates="workspace",
        uselist=False,
        passive_deletes=True,
    )
    suppliers: Mapped[list["Supplier"]] = relationship(
        back_populates="workspace",
        passive_deletes=True,
    )
    materials: Mapped[list["Material"]] = relationship(
        back_populates="workspace",
        passive_deletes=True,
    )

    def __repr__(self) -> str:  # pragma: no cover - debug helper
        return f"<Workspace id={self.id} name={self.name!r}>"
