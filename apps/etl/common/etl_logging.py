"""One JSON line per event, written to the console."""

import json
import logging
from datetime import UTC, datetime


class _JsonFormatter(logging.Formatter):
    """Turn a log record into one JSON line."""

    def format(self, record: logging.LogRecord) -> str:
        """Return the record and its event fields as JSON."""
        line = {
            "time": datetime.fromtimestamp(record.created, UTC).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "event": record.getMessage(),
            **getattr(record, "fields", {}),
        }
        return json.dumps(line, ensure_ascii=False, default=str)


def setup_logging() -> None:
    """Send ``etl`` logs to the console. Call once at start."""
    handler = logging.StreamHandler()
    handler.setFormatter(_JsonFormatter())
    logger = logging.getLogger("etl")
    logger.addHandler(handler)
    logger.setLevel(logging.INFO)


def log_event(logger: logging.Logger, level: int, event: str, **fields: object) -> None:
    """Log an event name with its fields."""
    logger.log(level, event, extra={"fields": fields})
