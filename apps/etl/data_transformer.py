import logging

from pop_can.etl import transform_charts, transform_songs
from pop_can.etl.base import ETLStage
from pop_can.etl.etl_logging import log_event

logger = logging.getLogger("etl.transform")


class DataTransformer(ETLStage):
    stage = "transform"

    def _execute(self, batch_id: int) -> int:
        """Transform every raw row not yet curated and load it.

        Moves the songs and chart issues that exist in ``raw`` but not yet in
        ``curated`` through the ``transform_songs`` / ``transform_charts``
        helpers, stamped with the batch id. Incremental: rows already curated
        are skipped (matched on ``article_id_903`` for songs, ``article_id``
        for issues), so re-running only picks up what the fetch stage added
        since. Returns the number of records transformed. (The surrounding
        batch lifecycle lives in :meth:`ETLStage.run`.)
        """
        transformed = 0
        for song in self._get_untransformed_songs():
            result = transform_songs.transform_song(song)
            transform_songs.insert_song_to_curated(
                self.db_connection, result, batch_id
            )
            log_event(
                logger,
                logging.INFO,
                "song_transformed",
                batch_id=batch_id,
                article_id_903=song["article_id_903"],
                credits=len(result["credits"]),
            )
            transformed += 1

        for issue in self._get_untransformed_issues():
            items = self._get_issue_items(issue["id"])
            result = transform_charts.transform_issue(issue)
            transform_charts.insert_issue_to_curated(
                self.db_connection, result, items, batch_id
            )
            log_event(
                logger,
                logging.INFO,
                "issue_transformed",
                batch_id=batch_id,
                article_id=issue["article_id"],
                year=result["year"],
                week=result["week"],
                items=len(items),
            )
            transformed += 1
        return transformed

    def _get_untransformed_songs(self) -> list[dict]:
        """Return ``raw.songs`` rows with no ``curated.songs`` counterpart.

        Matched on ``article_id_903``; ordered by it so transforms happen in
        article order.
        """
        with self.db_connection as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT r.*
                    FROM raw.songs r
                    WHERE NOT EXISTS (
                        SELECT 1 FROM curated.songs c
                        WHERE c.article_id_903 = r.article_id_903
                    )
                    ORDER BY r.article_id_903
                    """
                )
                return cur.fetchall()

    def _get_untransformed_issues(self) -> list[dict]:
        """Return ``raw.chinese_chart_issues`` rows not yet curated.

        Matched on ``article_id``; ordered by it so transforms happen in
        article order.
        """
        with self.db_connection as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT r.*
                    FROM raw.chinese_chart_issues r
                    WHERE NOT EXISTS (
                        SELECT 1 FROM curated.chinese_chart_issues c
                        WHERE c.article_id = r.article_id
                    )
                    ORDER BY r.article_id
                    """
                )
                return cur.fetchall()

    def _get_issue_items(self, raw_issue_id: int) -> list[dict]:
        """Return the ``raw.chinese_chart_items`` rows for one raw issue, by rank.

        ``song_name`` is not selected: the curated items table doesn't carry it
        (it lives on ``curated.songs``).
        """
        with self.db_connection as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT rank, last_week_rank, song_id_903, audio_url
                    FROM raw.chinese_chart_items
                    WHERE issue_id = %s
                    ORDER BY rank
                    """,
                    (raw_issue_id,),
                )
                return cur.fetchall()
