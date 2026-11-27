"""Alembic migration template for ClearView.

Generated migration files use this template. The ${{var}} placeholders are
replaced by Alembic at render time.
"""

"""Migration ${{revision_id}} created by Alembic.
${message}

Revision ID: ${{revision_id}}
Revises: ${{down_revision}}
Create Date: ${{create_date}}
"""

from __future__ import annotations

revision = ${{revision_id}}
down_revision = ${{down_revision}}
branch_labels = ${{branch_labels}}
depends_on = ${{depends_on}}


def upgrade():
    ${upgrades if upgrades else "pass"}


def downgrade():
    ${downgrades if downgrades else "pass"}
