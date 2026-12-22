"""The ``etl_runs`` batch lifecycle shared by the pipeline stages."""

import logging
import time
from abc import ABC, abstractmethod

from common.database import connect_db
from common.etl_logging import log_event
from config import Settings

logger = logging.getLogger("etl.base")


class ETLStage(ABC):
    """A stage that records each run in ``etl_runs``."""

    stage: str

    def __init__(self, settings: Settings) -> None:
        """Keep the settings.

        Args:
            settings: The ETL settings.
        """
        self.settings = settings

    def run(self) -> int:
        """Run the stage and return the record count."""
        batch_id = self._start_batch()
        log_event(
            logger, logging.INFO, "run_started", stage=self.stage, batch_id=batch_id
        )
        started = time.monotonic()
        try:
            count = self._execute(batch_id)
        except Exception as exc:
            self._finish_batch(batch_id, "failed")
            log_event(
                logger,
                logging.ERROR,
                "run_failed",
                stage=self.stage,
                batch_id=batch_id,
                error=repr(exc),
            )
            raise
        self._finish_batch(batch_id, "completed")
        log_event(
            logger,
            logging.INFO,
            "run_completed",
            stage=self.stage,
            batch_id=batch_id,
            count=count,
            duration_s=round(time.monotonic() - started, 1),
        )
        return count

    @abstractmethod
    def _execute(self, batch_id: int) -> int:
        """Do the stage's work and return the record count."""

    def _start_batch(self) -> int:
        """Add an ``etl_runs`` row and return its ``batch_id``."""
        with connect_db(self.settings.database_url) as conn:
            row = conn.execute(
                "INSERT INTO etl_runs (status, stage) VALUES ('running', %s) "
                "RETURNING batch_id",
                (self.stage,),
            ).fetchone()
        assert row is not None
        return int(row["batch_id"])

    def _finish_batch(self, batch_id: int, status: str) -> None:
        """Mark a batch finished."""
        with connect_db(self.settings.database_url) as conn:
            conn.execute(
                "UPDATE etl_runs SET status = %s, finished_at = now() "
                "WHERE batch_id = %s",
                (status, batch_id),
            )
