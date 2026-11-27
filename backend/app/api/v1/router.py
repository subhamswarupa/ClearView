"""API v1 router.

Groups all versioned endpoints. Additional modules append their router here
instead of modifying ``main.py``.
"""

from fastapi import APIRouter

from app.api.v1.endpoints import business_profile

router = APIRouter()


def include_all() -> APIRouter:
    """Attach every versioned router and return the group."""
    router.include_router(business_profile.router)
    return router