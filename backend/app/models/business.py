"""Business profile domain model.

A business profile captures the identity and operational shape of the
manufacturing business. Phase 2 links it to a workspace (one profile per
workspace) and adds the onboarding fields the frontend already collects.

Phase 1 columns (``business_name``, ``manufacturing_sector``, …) are kept
unchanged so existing rows and the ``/business-profile`` endpoints stay
compatible. Phase 2 reads them as the canonical company name and industry
respectively — see ``MODULE_CONTRACTS.md`` for the field mapping.
"""

from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

if TYPE_CHECKING:  # pragma: no cover - typing only
    from app.models.workspace import Workspace


class BusinessProfile(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """A manufacturing business profile."""

    __tablename__ = "business_profiles"

    # Phase 2: workspace ownership. Nullable so the Phase 1 standalone
    # `/business-profile` endpoint and its existing rows remain valid.
    workspace_id: Mapped[Optional[object]] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("workspaces.id", ondelete="RESTRICT"),
        nullable=True,
        unique=True,
        index=True,
    )

    # Phase 1 identity columns -------------------------------------------------
    contact_person_name: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    business_name: Mapped[str] = mapped_column(String(200), nullable=False)
    products_manufactured: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    manufacturing_sector: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    business_location: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    major_raw_materials: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    number_of_suppliers: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    biggest_operational_challenge: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Phase 2 onboarding columns ----------------------------------------------
    business_type: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    manufacturing_category: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    manufacturing_subtype: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    company_size: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    country: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    state: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    website: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    annual_revenue: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    manufacturing_facilities: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    production_lines: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    manufacturing_process: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    workspace: Mapped[Optional["Workspace"]] = relationship(back_populates="business_profile")

    def __repr__(self) -> str:  # pragma: no cover - debug helper
        return f"<BusinessProfile id={self.id} business_name={self.business_name!r}>"
