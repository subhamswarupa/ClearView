"""Supplier domain model.

Suppliers belong to exactly one workspace. Supplier codes are unique inside a
workspace, never globally, so two workspaces may both use ``SUP-001``.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Optional

from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:  # pragma: no cover - typing only
    from app.models.supplier_material import SupplierMaterial
    from app.models.workspace import Workspace

SUPPLIER_STATUSES = ("active", "inactive")


class Supplier(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """A supplier of raw materials for one workspace."""

    __tablename__ = "suppliers"
    __table_args__ = (
        UniqueConstraint(
            "workspace_id",
            "supplier_code",
            name="uq_suppliers_workspace_supplier_code",
        ),
        CheckConstraint(
            "lead_time_days IS NULL OR lead_time_days >= 0",
            name="supplier_lead_time_non_negative",
        ),
        CheckConstraint(
            "status IN ('active', 'inactive')",
            name="supplier_status_valid",
        ),
        Index("ix_suppliers_workspace_status", "workspace_id", "status"),
        Index("ix_suppliers_workspace_name", "workspace_id", "supplier_name"),
    )

    workspace_id: Mapped[object] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("workspaces.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    supplier_code: Mapped[str] = mapped_column(String(64), nullable=False)
    supplier_name: Mapped[str] = mapped_column(String(200), nullable=False)
    supplier_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    contact_person: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(320), nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    state: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    country: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    website: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    payment_terms: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    lead_time_days: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="active")
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    workspace: Mapped["Workspace"] = relationship(back_populates="suppliers")
    supplier_materials: Mapped[list["SupplierMaterial"]] = relationship(
        back_populates="supplier",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    def __repr__(self) -> str:  # pragma: no cover - debug helper
        return f"<Supplier id={self.id} code={self.supplier_code!r}>"
