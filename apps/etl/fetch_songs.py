from datetime import datetime

from pop_can.db.database import Database
from pop_can.etl.utils import HKT, html_to_text


def parse_song(payload: dict) -> dict:
    """Flatten an article-detail API payload into a ``raw.songs`` row.

    ``payload`` is the full JSON body returned by
    ``https://www.my903.com/api/article/<id>`` (i.e. it still has the outer
    ``{"response": ...}`` wrapper). Only call this for song articles
    (``article_type`` == :attr:`ArticleType.SONG`); the ``song_item`` block
    it relies on is assumed to be present.

    The returned dict's keys match the ``raw.songs`` columns. The artist
    fields are lists (psycopg adapts them to Postgres arrays), and
    ``youtube_id`` is ``None`` when the article has no YouTube media.
    """
    article = payload["response"]
    song = article["song_item"]

    # song_item.description is HTML holding both the intro and the lyrics,
    # separated by the 【歌詞】 marker.
    intro_html, _, lyric_html = song.get("description", "").partition("【歌詞】")
    description_text = (
        html_to_text(intro_html).split("【歌曲簡介】", 1)[-1].strip()
    )
    lyric = html_to_text(lyric_html) or None

    youtube_media = song.get("youtube_media")
    youtube_id = youtube_media.get("yt_id") if youtube_media else None

    image = article.get("highlight_media") or article.get("thumbnail") or {}

    return {
        "song_name": song["name"],
        # The site exposes create_date/create_time as og:published_time.
        "publish_time": datetime.fromisoformat(
            f"{article['create_date']}T{article['create_time']}"
        ).replace(tzinfo=HKT),
        "singer": song.get("singer_list", []),
        "composer": song.get("composer_list", []),
        "arranger": song.get("arranger_list", []),
        "lyricist": song.get("lyricist_list", []),
        "producer": song.get("producer_list", []),
        "description_text": description_text or None,
        "lyric": lyric,
        "image_url": image.get("src"),
        "youtube_id": youtube_id,
        "article_id_903": article["article_id"],
        "song_id_903": article["song_id"],
    }


def insert_song_to_db(db: Database, song: dict, batch_id: int) -> int:
    """Insert a parsed song row (from :func:`parse_song`) into ``raw.songs``.

    ``song``'s keys must match ``raw.songs`` column names; ``batch_id`` is
    added to tag the row with its scrape run. The site sometimes publishes the
    same song under more than one article, so a row whose ``song_id_903`` (or
    ``article_id_903``) is already stored is skipped — the first occurrence
    wins — and ``None`` is returned instead of the new row id. The surrounding
    ``Database`` context manager commits on success and rolls back if the
    insert raises.
    """
    song = {**song, "batch_id": batch_id}
    columns = list(song)
    column_list = ", ".join(columns)
    placeholders = ", ".join(f"%({column})s" for column in columns)
    query = (
        f"INSERT INTO raw.songs ({column_list}) "
        f"VALUES ({placeholders}) ON CONFLICT DO NOTHING RETURNING id"
    )

    with db as conn:
        with conn.cursor() as cur:
            cur.execute(query, song)
            row = cur.fetchone()
    return row["id"] if row else None
