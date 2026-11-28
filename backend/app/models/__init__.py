"""ORM models for ClearView.

Importing this package registers every model on the shared ``Base.metadata``,
which is what Alembic autogenerate and the test fixtures rely on.
"""

from app.models.base import Base, TimestampMixin, UUIDPrimaryKeyMixin
from app.models.business import BusinessProfile
from app.models.material import Material
from app.models.supplier import Supplier, SUPPLIER_STATUSES
from app.models.supplier_material import SupplierMaterial
from app.models.workspace import Workspace

__all__ = [
    "Base",
    "TimestampMixin",
    "UUIDPrimaryKeyMixin",
    "BusinessProfile",
    "Workspace",
    "Supplier",
    "Material",
    "SupplierMaterial",
    "SUPPLIER_STATUSES",
]
