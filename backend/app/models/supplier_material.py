"""Supplier–material association model.

The association carries supplier-specific commercial information (purchase
price, minimum order quantity, lead time, supplier item code). Both endpoints of
the association must belong to the same workspace; the service layer enforces
that rule because a plain foreign key cannot express it.
"""

from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Numeric, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:  # pragma: no cover - typing only
    from app.models.material import Material
    from app.models.supplier import Supplier


class SupplierMaterial(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Links one supplier to one material with supplier-specific terms."""

    __tablename__ = "supplier_materials"
    __table_args__ = (
        UniqueConstraint(
            "supplier_id",
            "material_id",
            name="uq_supplier_materials_supplier_material",
        ),
        CheckConstraint(
            "purchase_price IS NULL OR purchase_price >= 0",
            name="purchase_price_non_negative",
        ),
        CheckConstraint(
            "minimum_order_quantity IS NULL OR minimum_order_quantity > 0",
            name="supplier_material_moq_positive",
        ),
        CheckConstraint(
            "lead_time_days IS NULL OR lead_time_days >= 0",
            name="supplier_material_lead_time_non_negative",
        ),
        Index("ix_supplier_materials_material", "material_id"),
    )

    supplier_id: Mapped[object] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("suppliers.id", ondelete="CASCADE"),
        nullable=False,
    )
    material_id: Mapped[object] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("materials.id", ondelete="CASCADE"),
        nullable=False,
    )

    supplier_material_code: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    purchase_price: Mapped[Optional[Decimal]] = mapped_column(Numeric(14, 2), nullable=True)
    minimum_order_quantity: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(14, 3), nullable=True
    )
    lead_time_days: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    supplier: Mapped["Supplier"] = relationship(back_populates="supplier_materials")
    material: Mapped["Material"] = relationship(back_populates="supplier_materials")

    def __repr__(self) -> str:  # pragma: no cover - debug helper
        return (
            f"<SupplierMaterial id={self.id} supplier={self.supplier_id} "
            f"material={self.material_id}>"
        )
