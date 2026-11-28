"""Raw material domain model.

Materials belong to one workspace and are referenced by future inventory, BOM
and production modules through ``material_id`` / ``material_code``.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import ForeignKey, Index, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:  # pragma: no cover - typing only
    from app.models.supplier_material import SupplierMaterial
    from app.models.workspace import Workspace


class Material(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """A raw material used by one workspace."""

    __tablename__ = "materials"
    __table_args__ = (
        UniqueConstraint(
            "workspace_id",
            "material_code",
            name="uq_materials_workspace_material_code",
        ),
        Index("ix_materials_workspace_category", "workspace_id", "category"),
        Index("ix_materials_workspace_name", "workspace_id", "material_name"),
    )

    workspace_id: Mapped[object] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("workspaces.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    material_code: Mapped[str] = mapped_column(String(64), nullable=False)
    material_name: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    unit: Mapped[str] = mapped_column(String(50), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    specifications: Mapped[Optional[dict[str, Any]]] = mapped_column(JSONB, nullable=True)

    workspace: Mapped["Workspace"] = relationship(back_populates="materials")
    supplier_materials: Mapped[list["SupplierMaterial"]] = relationship(
        back_populates="material",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    def __repr__(self) -> str:  # pragma: no cover - debug helper
        return f"<Material id={self.id} code={self.material_code!r}>"
