"""Application configuration.

All settings are read from environment variables, optionally seeded from a local
``.env`` file (which is git-ignored). Nothing here contains a credential: the
database URL must be supplied by the environment.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

Environment = Literal["development", "test", "production"]

DEFAULT_CORS_ORIGINS = (
    "http://localhost:3000,"
    "http://127.0.0.1:3000,"
    "http://localhost:5173,"
    "http://127.0.0.1:5173,"
    "http://localhost:5199,"
    "http://127.0.0.1:5199"
)

ALLOWED_DATABASE_SCHEMES = ("postgresql+psycopg://", "postgresql+psycopg2://")


class Settings(BaseSettings):
    """Runtime configuration for the ClearView backend."""

    model_config = SettingsConfigDict(
        env_file=(".env",),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "ClearView API"
    app_version: str = "0.1.0"
    environment: Environment = "development"
    api_v1_prefix: str = "/api/v1"
    docs_enabled: bool = True

    # Database -----------------------------------------------------------------
    # Required. Example:
    #   postgresql+psycopg://clearview:<password>@127.0.0.1:5432/clearview_dev
    database_url: str = Field(
        ...,
        description="SQLAlchemy URL for the PostgreSQL database. Never commit a real value.",
    )
    database_echo: bool = False
    database_pool_size: int = 5
    database_max_overflow: int = 10
    database_connect_timeout: int = 5

    # HTTP ---------------------------------------------------------------------
    # Comma-separated list of browser origins allowed to call the API.
    cors_origins: str = DEFAULT_CORS_ORIGINS

    # Logging ------------------------------------------------------------------
    log_level: str = "INFO"

    @field_validator("database_url")
    @classmethod
    def _validate_database_url(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned.startswith("sqlite"):
            raise ValueError(
                "SQLite is not supported. ClearView requires PostgreSQL; "
                "set DATABASE_URL to a postgresql+psycopg:// URL."
            )
        if not cleaned.startswith(ALLOWED_DATABASE_SCHEMES):
            raise ValueError(
                "DATABASE_URL must start with one of: "
                + ", ".join(ALLOWED_DATABASE_SCHEMES)
            )
        return cleaned

    @field_validator("log_level")
    @classmethod
    def _validate_log_level(cls, value: str) -> str:
        level = value.strip().upper()
        allowed = {"CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"}
        if level not in allowed:
            raise ValueError(f"LOG_LEVEL must be one of {sorted(allowed)}")
        return level

    @property
    def cors_origins_list(self) -> list[str]:
        """CORS origins as a list, parsed from the comma-separated setting."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_test(self) -> bool:
        return self.environment == "test"

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return the process-wide settings instance (cached)."""
    return Settings()  # type: ignore[call-arg]
