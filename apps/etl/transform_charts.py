import logging
import re
from datetime import datetime

from pop_can.db.database import Database
from pop_can.etl.etl_logging import log_event

logger = logging.getLogger("etl.transform_charts")

# Chinese numerals used in chart-week titles, e.g. 第二十六周 -> week 26.
_ZH_DIGITS = {
    "零": 0, "一": 1, "二": 2, "三": 3, "四": 4,
    "五": 5, "六": 6, "七": 7, "八": 8, "九": 9,
}
# "... 2026年 第二十六周": Arabic year, Chinese-numeral week.
_TITLE_RE = re.compile(r"(\d{4})年.*?第([零一二三四五六七八九十]+)周")


def _zh_to_int(text: str) -> int:
    """Convert a Chinese numeral 1-99 (e.g. ``二十六``) to an int."""
    if "十" in text:
        tens, _, ones = text.partition("十")
        return (_ZH_DIGITS[tens] if tens else 1) * 10 + (
            _ZH_DIGITS[ones] if ones else 0
        )
    return _ZH_DIGITS[text]


def parse_year_week(
    title: str, publish_time: datetime | None
) -> tuple[int | None, int | None]:
    """Pull ``(year, week)`` from a chart-issue title like ``... 2026年 第二十六周``.

    The title carries the station's own week numbering (the API exposes no
    numeric week), so it is authoritative — and it gives the correct year even
    for an issue published in the next calendar year. Falls back to the
    ``publish_time`` year (week ``None``) when the title doesn't match.
    """
    match = _TITLE_RE.search(title or "")
    if match:
        return int(match.group(1)), _zh_to_int(match.group(2))
    # The station changed its title format (or a special issue): flag it, since
    # week stays NULL until the parser learns the new shape.
    log_event(logger, logging.WARNING, "unparsed_week", title=title)
    return (publish_time.year if publish_time is not None else None), None


def transform_issue(issue: dict) -> dict:
    """Build a ``curated.chinese_chart_issues`` row from a raw issue row.

    Splits the title's ``2026年 第N周`` into ``year`` / ``week`` (see
    :func:`parse_year_week`); the other columns carry over from raw.
    """
    year, week = parse_year_week(issue["title"], issue["publish_time"])
    return {
        "article_id": issue["article_id"],
        "chart_week_id_903": issue["chart_week_id_903"],
        "year": year,
        "week": week,
        "title": issue["title"],
        "publish_time": issue["publish_time"],
        "last_update_datetime": issue["last_update_datetime"],
    }


def insert_issue_to_curated(
    db: Database, transformed_issue: dict, items: list[dict], batch_id: int
) -> int:
    """Insert a transformed issue and its items into the curated chart tables.

    ``transformed_issue`` comes from :func:`transform_issue`; ``items`` are the
    raw ``raw.chinese_chart_items`` rows for that issue. Upserts the issue on its
    unique ``article_id``, replaces its items, and stamps ``batch_id`` — all in
    one transaction. Returns the curated issue id.
    """
    with db as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO curated.chinese_chart_issues
                    (article_id, chart_week_id_903, year, week, title,
                     publish_time, last_update_datetime, batch_id)
                VALUES
                    (%(article_id)s, %(chart_week_id_903)s, %(year)s, %(week)s,
                     %(title)s, %(publish_time)s, %(last_update_datetime)s,
                     %(batch_id)s)
                ON CONFLICT (article_id) DO UPDATE SET
                    chart_week_id_903 = EXCLUDED.chart_week_id_903,
                    year = EXCLUDED.year,
                    week = EXCLUDED.week,
                    title = EXCLUDED.title,
                    publish_time = EXCLUDED.publish_time,
                    last_update_datetime = EXCLUDED.last_update_datetime,
                    batch_id = EXCLUDED.batch_id
                RETURNING id
                """,
                {**transformed_issue, "batch_id": batch_id},
            )
            issue_id = cur.fetchone()["id"]

            # Replace prior items for this issue so a re-run doesn't duplicate.
            cur.execute(
                "DELETE FROM curated.chinese_chart_items WHERE issue_id = %s",
                (issue_id,),
            )

            # song_name is not copied: it lives on curated.songs (via song_id_903).
            cur.executemany(
                """
                INSERT INTO curated.chinese_chart_items
                    (issue_id, rank, last_week_rank, song_id_903,
                     audio_url, batch_id)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                [
                    (
                        issue_id,
                        item["rank"],
                        item["last_week_rank"],
                        item["song_id_903"],
                        item["audio_url"],
                        batch_id,
                    )
                    for item in items
                ],
            )

    return issue_id
