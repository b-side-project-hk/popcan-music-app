"""The ``etl_runs`` batch lifecycle shared by the pipeline stages."""

import logging
import time
from abc import ABC, abstractmethod
from typing import Any
from urllib.parse import urlparse

import boto3

from common.database import connect_db
from common.etl_logging import log_event
from config import Settings

logger = logging.getLogger("etl.base")


class ETLStage(ABC):
    """A stage that records each run in ``etl_runs``."""

    stage: str

    def __init__(self, settings: Settings) -> None:
        """Keep the settings and connect to R2.

        Args:
            settings: The ETL settings.
        """
        self.settings = settings
        # boto3 has no types. None when pictures stay local.
        self._r2: Any = (
            boto3.client(
                "s3",
                endpoint_url=settings.r2_endpoint_url.format(
                    account_id=settings.r2_account_id
                ),
                aws_access_key_id=settings.r2_access_key_id,
                aws_secret_access_key=settings.r2_secret_access_key,
                region_name="auto",
            )
            if settings.uploads_images
            else None
        )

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

    def _get_cover_key(self, name: str) -> str:
        """Return a cover's place in R2: the folder in ``article_images_url``."""
        folder = urlparse(self.settings.article_images_url).path.strip("/")
        return f"{folder}/{name}".lstrip("/")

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
