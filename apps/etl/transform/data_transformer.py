"""Transform stage: curate raw rows and find platform links."""

import logging
from typing import Any

from botocore.exceptions import ClientError

from common.base import ETLStage
from common.database import connect_db
from common.etl_logging import log_event
from common.utils import name_image
from links.link_finder import LinkFinder, build_song
from links.names import ArtistAliases
from transform import charts as chart_transform
from transform import songs as song_transform

logger = logging.getLogger("etl.transform")


class DataTransformer(ETLStage):
    """Curate every raw song and chart not curated yet."""

    stage = "transform"

    def _execute(self, batch_id: int) -> int:
        """Curate new songs, with their links, then new charts."""
        url = self.settings.database_url
        songs = self._get_untransformed_songs()
        finder = LinkFinder(self.settings, self._load_aliases()) if songs else None
        for song in songs:
            assert finder is not None
            result = song_transform.transform_song(song, self._find_image_url(song))
            links = finder.find_links(build_song(result))
            result["song"].update(links)
            song_transform.insert_curated_song(url, result, batch_id)
            log_event(
                logger,
                logging.INFO,
                "song_transformed",
                article_id_903=song["article_id_903"],
                apple_music=links["apple_music_url"] is not None,
                spotify=links["spotify_url"] is not None,
            )

        issues = self._get_untransformed_issues()
        for issue in issues:
            row = chart_transform.transform_issue(issue)
            items = self._get_issue_items(issue["id"])
            chart_transform.insert_curated_issue(url, row, items, batch_id)
            log_event(
                logger,
                logging.INFO,
                "issue_transformed",
                article_id=issue["article_id"],
                year=row["year"],
                week=row["week"],
            )
        return len(songs) + len(issues)

    def _find_image_url(self, song: dict[str, Any]) -> str | None:
        """Return the app's link to the saved picture, if it was saved."""
        if not song["image_url"]:
            return None
        name = name_image(song["article_id_903"], song["image_url"])
        if not self._has_cover(name):
            return None
        return f"{self.settings.article_images_url}/{name}"

    def _has_cover(self, name: str) -> bool:
        """Check if a cover was saved.

        With R2, the local copy may be gone: GitHub runs each job on a new computer.
        """
        if not self._r2:
            return (self.settings.article_images_dir / name).is_file()
        try:
            self._r2.head_object(
                Bucket=self.settings.r2_bucket, Key=self._get_cover_key(name)
            )
        except ClientError as exc:
            if exc.response["Error"]["Code"] != "404":
                raise
            return False
        return True

    def _load_aliases(self) -> ArtistAliases:
        """Read every artist spelling from the database."""
        with connect_db(self.settings.database_url) as conn:
            rows = conn.execute(
                """
                SELECT artist_id, name FROM curated.artist_aliases
                UNION
                SELECT id, chinese_name FROM curated.artists
                WHERE chinese_name IS NOT NULL
                UNION
                SELECT id, english_name FROM curated.artists
                WHERE english_name IS NOT NULL
                """
            ).fetchall()
        return ArtistAliases((row["artist_id"], row["name"]) for row in rows)

    def _get_untransformed_songs(self) -> list[dict[str, Any]]:
        """Return raw songs with no curated song, in article order."""
        with connect_db(self.settings.database_url) as conn:
            return conn.execute(
                """
                SELECT r.*
                FROM raw.songs r
                WHERE NOT EXISTS (
                    SELECT 1 FROM curated.songs c
                    WHERE c.article_id_903 = r.article_id_903
                )
                ORDER BY r.article_id_903
                """
            ).fetchall()

    def _get_untransformed_issues(self) -> list[dict[str, Any]]:
        """Return raw chart issues not curated yet, in article order."""
        with connect_db(self.settings.database_url) as conn:
            return conn.execute(
                """
                SELECT r.*
                FROM raw.chinese_chart_issues r
                WHERE NOT EXISTS (
                    SELECT 1 FROM curated.chinese_chart_issues c
                    WHERE c.article_id = r.article_id
                )
                ORDER BY r.article_id
                """
            ).fetchall()

    def _get_issue_items(self, raw_issue_id: int) -> list[dict[str, Any]]:
        """Return the items of one raw issue, by rank."""
        with connect_db(self.settings.database_url) as conn:
            return conn.execute(
                """
                SELECT rank, last_week_rank, song_id_903, audio_url
                FROM raw.chinese_chart_items
                WHERE issue_id = %s
                ORDER BY rank
                """,
                (raw_issue_id,),
            ).fetchall()
