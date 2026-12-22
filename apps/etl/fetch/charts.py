"""Parse my903 chart articles and store them in ``raw``."""

from typing import Any

from common.database import connect_db
from common.utils import parse_hkt_time


def parse_chart(payload: dict[str, Any]) -> dict[str, Any]:
    """Flatten a chart article into one issue and its items, sorted by rank.

    Args:
        payload: The article payload of a chart article.

    Returns:
        A dict with ``issue`` and ``items``.
    """
    article = payload["response"]

    issue = {
        "article_id": article["article_id"],
        "chart_week_id_903": article.get("song_chart_week_id"),
        "title": article["title"],
        # publish_time is the article's schedule_ts.
        "publish_time": parse_hkt_time(article.get("schedule_ts")),
        "last_update_datetime": parse_hkt_time(article.get("last_update_datetime")),
    }

    # song_chart is a dict keyed by rank ("1".."20"); values hold the song.
    song_chart = article.get("song_chart") or {}
    items = [
        {
            "rank": entry["ranking"],
            "last_week_rank": entry.get("last_week_ranking"),
            "song_id_903": entry.get("song_id"),
            "song_name": entry.get("name"),
            "audio_url": entry.get("audio_url"),
        }
        for entry in song_chart.values()
    ]
    items.sort(key=lambda item: item["rank"])

    return {"issue": issue, "items": items}


def insert_raw_chart(url: str, info: dict[str, Any], batch_id: int) -> None:
    """Store a parsed chart in one transaction, replacing its old items.

    Args:
        url: The database URL.
        info: A chart from :func:`parse_chart`.
        batch_id: The current run.
    """
    issue = info["issue"]

    with connect_db(url) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO raw.chinese_chart_issues
                    (article_id, chart_week_id_903, title, publish_time,
                     last_update_datetime, batch_id)
                VALUES
                    (%(article_id)s, %(chart_week_id_903)s, %(title)s,
                     %(publish_time)s, %(last_update_datetime)s,
                     %(batch_id)s)
                ON CONFLICT (article_id) DO UPDATE SET
                    chart_week_id_903 = EXCLUDED.chart_week_id_903,
                    title = EXCLUDED.title,
                    publish_time = EXCLUDED.publish_time,
                    last_update_datetime = EXCLUDED.last_update_datetime,
                    batch_id = EXCLUDED.batch_id
                RETURNING id
                """,
                {**issue, "batch_id": batch_id},
            )
            row = cur.fetchone()
            assert row is not None
            issue_id = row["id"]

            cur.execute(
                "DELETE FROM raw.chinese_chart_items WHERE issue_id = %s",
                (issue_id,),
            )

            cur.executemany(
                """
                INSERT INTO raw.chinese_chart_items
                    (issue_id, rank, last_week_rank, song_id_903,
                     song_name, audio_url, batch_id)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                [
                    (
                        issue_id,
                        item["rank"],
                        item["last_week_rank"],
                        item["song_id_903"],
                        item["song_name"],
                        item["audio_url"],
                        batch_id,
                    )
                    for item in info["items"]
                ],
            )
