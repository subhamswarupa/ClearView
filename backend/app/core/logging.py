"""Logging configuration shared by the API, scripts and tests."""

from __future__ import annotations

import logging
import sys

LOGGER_NAME = "clearview"
_LOG_FORMAT = "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s"
_DATE_FORMAT = "%Y-%m-%dT%H:%M:%S%z"


def configure_logging(level: str = "INFO") -> None:
    """Configure the ``clearview`` logger once, to stdout."""
    logger = logging.getLogger(LOGGER_NAME)
    logger.setLevel(level.upper())
    logger.propagate = False

    if logger.handlers:
        return

    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(logging.Formatter(_LOG_FORMAT, datefmt=_DATE_FORMAT))
    logger.addHandler(handler)


def get_logger(name: str) -> logging.Logger:
    """Return a namespaced child logger, e.g. ``clearview.services.business``."""
    return logging.getLogger(f"{LOGGER_NAME}.{name}")
