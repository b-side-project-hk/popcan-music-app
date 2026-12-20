import logging
import time
from abc import ABC, abstractmethod

from pop_can.db.database import Database
from pop_can.etl.etl_logging import log_event

logger = logging.getLogger("etl.base")


class ETLStage(ABC):
    """Base class for pipeline stages, providing the ``etl_runs`` batch lifecycle.

    :meth:`run` is a template method: it opens a batch, logs the run lifecycle,
    delegates the stage's work to :meth:`_execute`, and closes the batch as
    ``completed`` or ``failed``. Subclasses set :attr:`stage` and implement
    :meth:`_execute`; the generated ``batch_id`` is stamped on every row the
    stage writes.
    """

    stage: str  # e.g. "fetch" / "transform"; recorded on the etl_runs row

    def __init__(self) -> None:
        self.db_connection = Database()

    def run(self) -> int:
        """Run the stage inside an ``etl_runs`` batch; return the record count."""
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
                duration_s=round(time.monotonic() - started, 1),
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
        """Do the stage's work under ``batch_id``; return the record count."""

    def _start_batch(self) -> int:
        """Open a new ``etl_runs`` row and return its generated ``batch_id``.

        The integer id is stamped on every row inserted during this run so a
        batch can be traced back to (and rolled forward from) its run record.
        """
        with self.db_connection as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO etl_runs (status, stage) VALUES ('running', %s) "
                    "RETURNING batch_id",
                    (self.stage,),
                )
                return cur.fetchone()["batch_id"]

    def _finish_batch(self, batch_id: int, status: str) -> None:
        """Mark an ``etl_runs`` batch finished with the given ``status``."""
        with self.db_connection as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "UPDATE etl_runs SET status = %s, finished_at = now() "
                    "WHERE batch_id = %s",
                    (status, batch_id),
                )
