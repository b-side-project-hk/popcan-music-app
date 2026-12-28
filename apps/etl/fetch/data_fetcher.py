"""Fetch stage: store new my903 articles in ``raw``."""

import logging
import mimetypes
from enum import Enum
from typing import Any
from urllib.parse import urlparse

import boto3
import requests

from common import utils
from common.base import ETLStage
from common.database import connect_db
from common.etl_logging import log_event
from config import Settings
from fetch import charts, songs
from providers import my903 as my903_api

logger = logging.getLogger("etl.fetch")


class ArticleType(Enum):
    """my903 article types that are stored."""

    SONG = 2
    CHINESE_CHART = 3


class DataFetcher(ETLStage):
    """Store every article newer than what the database has."""

    stage = "fetch"

    def __init__(self, settings: Settings) -> None:
        """Keep the settings and open one session for all requests.

        Args:
            settings: The ETL settings.
        """
        super().__init__(settings)
        self._session = requests.Session()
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

    def _execute(self, batch_id: int) -> int:
        """Fetch and store the new articles."""
        inserted = 0
        for article_id in self._get_unfetched_ids():
            data = my903_api.fetch_article(
                self._session,
                self.settings.my903_api_url,
                article_id,
                self.settings.my903,
            )
            if data.get("response") and self._ingest_article(data, batch_id):
                inserted += 1
        return inserted

    def _get_unfetched_ids(self) -> list[int]:
        """Return new article IDs of each column, oldest first.

        Paging stops at the first page with nothing above the largest stored ID.
        Storing oldest first keeps that ID safe to resume from after a crash.
        """
        my903 = self.settings.my903
        columns = (
            (
                my903.song_column_id,
                "SELECT MAX(article_id_903) AS id FROM raw.songs",
            ),
            (
                my903.chart_column_id,
                "SELECT MAX(article_id) AS id FROM raw.chinese_chart_issues",
            ),
        )
        unfetched: list[int] = []
        for column_id, max_id_query in columns:
            with connect_db(self.settings.database_url) as conn:
                row = conn.execute(max_id_query).fetchone()
            watermark = (row["id"] if row else None) or 0
            ids: list[int] = []
            for page in my903_api.iter_article_pages(
                self._session, self.settings.my903_api_url, column_id, my903
            ):
                new_ids = [
                    item["item_id"] for item in page if item["item_id"] > watermark
                ]
                if not new_ids:
                    break
                ids.extend(new_ids)
            log_event(
                logger,
                logging.INFO,
                "unfetched_ids_resolved",
                column_id=column_id,
                watermark=watermark,
                new_ids=len(ids),
            )
            unfetched.extend(sorted(ids))
        return unfetched

    def _ingest_article(self, data: dict[str, Any], batch_id: int) -> bool:
        """Store a song or chart article.

        Args:
            data: The article payload.
            batch_id: The current run.

        Returns:
            True if something was stored.
        """
        article_type = data["response"]["article_type"]
        url = self.settings.database_url
        if article_type == ArticleType.SONG.value:
            song = songs.parse_song(data)
            if songs.insert_raw_song(url, song, batch_id) is None:
                log_event(
                    logger,
                    logging.INFO,
                    "duplicate_song_skipped",
                    article_id=song["article_id_903"],
                    song_name=song["song_name"],
                )
                return False
            self._save_cover(song["article_id_903"], song["image_url"])
        elif article_type == ArticleType.CHINESE_CHART.value:
            charts.insert_raw_chart(url, charts.parse_chart(data), batch_id)
        else:
            return False
        log_event(
            logger,
            logging.INFO,
            "article_ingested",
            article_id=data["response"]["article_id"],
            article_type=ArticleType(article_type).name,
        )
        return True

    def _save_cover(self, article_id: int, image_url: str | None) -> None:
        """Save a song's picture. A dead link is only logged."""
        if not image_url:
            return
        destination = self.settings.article_images_dir / utils.name_image(
            article_id, image_url
        )
        try:
            utils.save_image(
                self._session,
                image_url,
                destination,
                self.settings.my903.timeout_seconds,
                self._upload_cover if self._r2 else None,
            )
        except Exception as exc:
            log_event(
                logger,
                logging.WARNING,
                "image_save_failed",
                article_id=article_id,
                url=image_url,
                error=repr(exc),
            )

    def _upload_cover(self, name: str, content: bytes) -> None:
        """Put a picture in R2, in the folder that ``article_images_url`` names."""
        folder = urlparse(self.settings.article_images_url).path.strip("/")
        self._r2.put_object(
            Bucket=self.settings.r2_bucket,
            Key=f"{folder}/{name}".lstrip("/"),
            Body=content,
            ContentType=mimetypes.guess_type(name)[0] or "application/octet-stream",
        )
