"""Application entrypoint.

Instantiates the FastAPI app, attaches CORS and exception handling, and mounts
the versioned router. Environment variables drive configuration; no secret is
hardcoded here.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import include_all
from app.core.config import get_settings
from app.core.database import dispose_engine, engine
from app.core.exception_handlers import get_exception_handlers
from app.core.logging import LOGGER_NAME, configure_logging
from app.schemas.common import APIResponse, ErrorResponse

_settings = get_settings()

configure_logging(_settings.log_level)

app = FastAPI(
    title=_settings.app_name,
    version=_settings.app_version,
    openapi_url=f"{_settings.api_v1_prefix}/openapi.json",
    docs_url="/docs" if _settings.docs_enabled else None,
    redoc_url=None,
)

# Register handlers BEFORE adding routes so any request-time exception is
# converted into the documented envelope.
_handlers = get_exception_handlers()
for _exc_class, _handler in _handlers.items():
    app.exception_handler(_exc_class)(_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(include_all(), prefix=f"{_settings.api_v1_prefix}")


@asynccontextmanager
async def lifespan(app_: FastAPI):
    """Configure, verify and tear down the database connection."""
    # Startup
    configure_logging(_settings.log_level)
    from app.core.database import check_database_connection

    try:
        check_database_connection()
        logging.getLogger(LOGGER_NAME).info("PostgreSQL connection established")
    except Exception:
        logging.getLogger(LOGGER_NAME).warning("PostgreSQL not reachable at startup")
    yield
    # Shutdown
    dispose_engine()


app.router.lifespan_context = lifespan


@app.get(
    "/health",
    summary="Process and database health",
    response_model=dict,
    status_code=200,
)
def health_check():
    """Readiness probe used by infrastructure and tests."""
    from app.core.database import database_is_available

    return {
        "status": "ok" if database_is_available() else "degraded",
        "database": database_is_available(),
    }


@app.get(
    "/api/v1/health",
    summary="API version health",
    include_in_schema=False,
)
def health_v1():
    """Legacy health path; delegates to the real readiness probe."""
    return health_check()
