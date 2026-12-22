"""Parse my903 song articles and store them in ``raw.songs``."""

from typing import Any

from psycopg import sql

from common.database import connect_db
from common.utils import convert_html, parse_hkt_time


def parse_song(payload: dict[str, Any]) -> dict[str, Any]:
    """Flatten a song article into a ``raw.songs`` row.

    Args:
        payload: The article payload of a song article.

    Returns:
        A dict keyed by ``raw.songs`` column names.
    """
    article = payload["response"]
    song = article["song_item"]

    # song_item.description is HTML holding both the intro and the lyrics,
    # separated by the 【歌詞】 marker.
    intro_html, _, lyric_html = song.get("description", "").partition("【歌詞】")
    description_text = convert_html(intro_html).split("【歌曲簡介】", 1)[-1].strip()
    lyric = convert_html(lyric_html) or None

    youtube_media = song.get("youtube_media")
    if isinstance(youtube_media, list):  # Newer articles send a list.
        youtube_media = youtube_media[0] if youtube_media else None
    youtube_id = youtube_media.get("yt_id") if youtube_media else None

    image = article.get("highlight_media") or article.get("thumbnail") or {}

    return {
        "song_name": song["name"],
        # Not create_date: older songs were all loaded on the same day.
        "publish_time": parse_hkt_time(article["schedule_ts"]),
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


def insert_raw_song(url: str, song: dict[str, Any], batch_id: int) -> int | None:
    """Insert a parsed song. The first copy of a song wins.

    Args:
        url: The database URL.
        song: A row from :func:`parse_song`.
        batch_id: The current run.

    Returns:
        The new row ID, or None if the song is already stored.
    """
    row = {**song, "batch_id": batch_id}
    query = sql.SQL(
        "INSERT INTO raw.songs ({}) VALUES ({}) ON CONFLICT DO NOTHING RETURNING id"
    ).format(
        sql.SQL(", ").join(map(sql.Identifier, row)),
        sql.SQL(", ").join(map(sql.Placeholder, row)),
    )
    with connect_db(url) as conn:
        inserted = conn.execute(query, row).fetchone()
    return inserted["id"] if inserted else None
