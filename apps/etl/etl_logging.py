"""Structured logging for the ETL pipeline.

The machinery lives in :mod:`pop_can.monitoring.logging`, shared with the API,
so pipeline code keeps making one-line calls. This module binds it to the
``"etl"`` logger and the JSON-Lines file at ``logs/etl.log`` (rotated nightly,
30 days kept). :func:`setup_logging` is called once at startup; modules log
through :func:`log_event`.
"""

import logging

from pop_can.monitoring.logging import (
    LOG_DIR,
    ConsoleFormatter,
    JsonLinesFormatter,
    log_event,
)
from pop_can.monitoring.logging import setup_logging as setup_shared_logging

LOG_FILE = LOG_DIR / "etl.log"
ETL_LOGGER_NAME = "etl"

__all__ = [
    "ETL_LOGGER_NAME",
    "LOG_DIR",
    "LOG_FILE",
    "ConsoleFormatter",
    "JsonLinesFormatter",
    "log_event",
    "setup_logging",
]


def setup_logging(
    console_level: int = logging.INFO, file_level: int = logging.DEBUG
) -> None:
    """Configure the ``"etl"`` logger with console + rotating JSONL handlers.

    Call once at program start. Idempotent: if handlers are already attached
    (e.g. called again in the same process), it leaves them as they are.

    Args:
        console_level: Minimum level written to the console.
        file_level: Minimum level written to ``logs/etl.log``.
    """
    setup_shared_logging(
        log_file=LOG_FILE,
        logger_names=(ETL_LOGGER_NAME,),
        console_level=console_level,
        file_level=file_level,
    )
