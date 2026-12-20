from pop_can.db.database import Database
from pop_can.etl.utils import parse_hkt_time


def parse_chart(payload: dict) -> dict:
    """Flatten a chart article-detail payload into issue + item rows.

    ``payload`` is the full JSON body returned by
    ``https://www.my903.com/api/article/<id>`` for a chart article
    (``article_type`` == :attr:`ArticleType.CHINESE_CHART`). Returns a dict
    with two keys matching the chart tables:

    - ``"issue"``: a single ``raw.chinese_chart_issues`` row.
    - ``"items"``: a list of ``raw.chinese_chart_items`` rows, one per
      ranked song, sorted by ``rank``. Each item keeps ``song_id_903`` (the
      my903 song id) rather than a local ``raw.songs`` id; the inserter
      resolves the foreign key.
    """
    article = payload["response"]

    issue = {
        "article_id": article["article_id"],
        "chart_week_id_903": article.get("song_chart_week_id"),
        "title": article["title"],
        # publish_time is the article's schedule_ts.
        "publish_time": parse_hkt_time(article.get("schedule_ts")),
        "last_update_datetime": parse_hkt_time(
            article.get("last_update_datetime")
        ),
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


def insert_chart_to_db(db: Database, info: dict, batch_id: int) -> int:
    """Insert a parsed chart (from :func:`parse_chart`) into the chart tables.

    Writes one ``raw.chinese_chart_issues`` header row and one
    ``raw.chinese_chart_items`` row per ranked song, all stamped with
    ``batch_id``. The whole chart is written in a single transaction.

    Re-scraping the same article is idempotent: the issue is upserted on its
    unique ``article_id`` and its existing items are replaced. Each item
    stores the my903 ``song_id_903`` directly; the items are written in one
    ``executemany`` batch. Returns the issue id.
    """
    issue = info["issue"]

    with db as conn:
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
            issue_id = cur.fetchone()["id"]

            # Replace any items from a previous scrape of this issue so a
            # re-run doesn't accumulate duplicate rows.
            cur.execute(
                "DELETE FROM raw.chinese_chart_items WHERE issue_id = %s",
                (issue_id,),
            )

            # Insert every ranked song for this issue in a single batch.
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

    return issue_id
