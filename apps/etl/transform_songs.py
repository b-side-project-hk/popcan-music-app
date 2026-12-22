import logging
import re

from psycopg import Cursor

from pop_can.db.database import Database
from pop_can.etl.etl_logging import log_event
from pop_can.etl.utils import HKT

logger = logging.getLogger("etl.transform_songs")

# raw.songs array columns; each plain entry is credited under this work_type.
CREDIT_COLUMNS = ("singer", "composer", "arranger", "lyricist", "producer")

# Roles seeded in curated.roles; anything else is an unexpected new role.
KNOWN_ROLES = frozenset(CREDIT_COLUMNS) | {"featuring", "rap_lyricist"}

# An entry written as "Featuring: A, B" is a featured-artist group, not a name.
FEATURING_PREFIX = re.compile(r"^\s*featuring\s*:\s*", re.IGNORECASE)

# A lyricist entry written as "Rap 詞：A／B" credits rap lyricists. The colon may
# be half-/full-width or absent, and spacing around "詞" varies.
RAP_LYRICIST_PREFIX = re.compile(r"^\s*rap\s*詞\s*[:：]?\s*", re.IGNORECASE)

# Multiple names inside one Rap 詞 entry, e.g. "Hayley Sit／L.K.簡力恆".
RAP_NAME_SEPARATORS = re.compile(r"[／/,、]")


def parse_credits(song: dict) -> list[dict]:
    """Flatten a raw song's artist arrays into ``curated.songs_artists_roles`` credits.

    ``song`` is a ``raw.songs`` row. For each role column (singer, composer,
    ...), every entry becomes a credit dict ``{name, work_type,
    work_group_index}`` where ``work_group_index`` counts from 1 within that
    role. An entry written as ``"Featuring: A, B"`` is split on commas into
    separate ``"featuring"`` credits (prefix removed), each indexed from 1.
    Likewise a lyricist entry written as ``"Rap 詞：A／B"`` is split into
    ``"rap_lyricist"`` credits, indexed from 1 in written order. Names are kept
    whole — only those grouped entries are split — and blanks are dropped.
    """
    credits: list[dict] = []
    for work_type in CREDIT_COLUMNS:
        names = song.get(work_type) or []
        plain_index = 0
        featuring_index = 0
        rap_index = 0
        for entry in names:
            if not entry:
                continue
            if FEATURING_PREFIX.match(entry):
                # "Featuring: A, B" -> separate Featuring credits A, B.
                for name in FEATURING_PREFIX.sub("", entry).split(","):
                    name = name.strip()
                    if not name:
                        continue
                    featuring_index += 1
                    credits.append(
                        {
                            "name": name,
                            "work_type": "featuring",
                            "work_group_index": featuring_index,
                        }
                    )
            elif work_type == "lyricist" and RAP_LYRICIST_PREFIX.match(entry):
                # "Rap 詞：A／B" -> separate rap_lyricist credits A, B.
                stripped = RAP_LYRICIST_PREFIX.sub("", entry)
                for name in RAP_NAME_SEPARATORS.split(stripped):
                    name = name.strip()
                    if not name:
                        continue
                    rap_index += 1
                    credits.append(
                        {
                            "name": name,
                            "work_type": "rap_lyricist",
                            "work_group_index": rap_index,
                        }
                    )
            else:
                name = entry.strip()
                if not name:
                    continue
                plain_index += 1
                credits.append(
                    {
                        "name": name,
                        "work_type": work_type,
                        "work_group_index": plain_index,
                    }
                )
    return credits


def transform_song(song: dict) -> dict:
    """Build the ``curated.songs`` row and its credits from a ``raw.songs`` row.

    Returns ``{"song": {...curated.songs columns...}, "credits": [...]}``; the
    artist arrays are replaced by the normalised ``credits`` list (see
    :func:`parse_credits`).
    """
    return {
        "song": {
            "song_name": song["song_name"],
            "release_date": song["publish_time"].astimezone(HKT).date(),
            "publish_time": song["publish_time"],
            "description_text": song["description_text"],
            "lyric": song["lyric"],
            "image_url": song["image_url"],
            "youtube_id": song["youtube_id"],
            "article_id_903": song["article_id_903"],
            "song_id_903": song["song_id_903"],
        },
        "credits": parse_credits(song),
    }


def _upsert_artist(cur: Cursor, name: str) -> int:
    """Return the artist a name means, adding a new artist for a new name.

    Args:
        cur: An open cursor that returns rows as dicts.
        name: The artist name as my903 writes it.

    Returns:
        The ``curated.artists`` id.
    """
    cur.execute("SELECT artist_id FROM curated.artist_aliases WHERE name = %s", (name,))
    alias = cur.fetchone()
    if alias:
        return alias["artist_id"]

    cur.execute(
        """
        INSERT INTO curated.artists (name) VALUES (%s)
        ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
        RETURNING id
        """,
        (name,),
    )
    artist_id = cur.fetchone()["id"]
    cur.execute(
        "INSERT INTO curated.artist_aliases (name, artist_id) VALUES (%s, %s)",
        (name, artist_id),
    )
    return artist_id


def insert_song_to_curated(db: Database, transformed: dict, batch_id: int) -> int:
    """Insert a transformed song (from :func:`transform_song`) into curated tables.

    Upserts ``curated.songs`` on its unique ``article_id_903``, then for each
    credit finds the artist by alias (adding new names to
    ``curated.artists``), resolves the
    role id from ``curated.roles`` (inserting unseen roles), and records the
    link in ``curated.songs_artists_roles``. The whole song is written in one
    transaction, stamped with ``batch_id``. Re-running replaces the song's
    existing credit rows, so it is idempotent. Returns the curated song id.
    """
    song = transformed["song"]

    with db as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO curated.songs
                    (song_name, release_date, publish_time, description_text,
                     lyric, image_url, youtube_id, article_id_903, song_id_903, batch_id)
                VALUES
                    (%(song_name)s, %(release_date)s, %(publish_time)s,
                     %(description_text)s, %(lyric)s, %(image_url)s, %(youtube_id)s,
                     %(article_id_903)s, %(song_id_903)s, %(batch_id)s)
                ON CONFLICT (article_id_903) DO UPDATE SET
                    song_name = EXCLUDED.song_name,
                    release_date = EXCLUDED.release_date,
                    publish_time = EXCLUDED.publish_time,
                    description_text = EXCLUDED.description_text,
                    lyric = EXCLUDED.lyric,
                    image_url = EXCLUDED.image_url,
                    youtube_id = EXCLUDED.youtube_id,
                    song_id_903 = EXCLUDED.song_id_903,
                    batch_id = EXCLUDED.batch_id
                RETURNING id
                """,
                {**song, "batch_id": batch_id},
            )
            song_id = cur.fetchone()["id"]

            # Replace prior credits for this song so a re-run doesn't duplicate.
            cur.execute(
                "DELETE FROM curated.songs_artists_roles WHERE song_id = %s",
                (song_id,),
            )

            for credit in transformed["credits"]:
                artist_id = _upsert_artist(cur, credit["name"])

                # Resolve the role id, inserting the role if it's new.
                if credit["work_type"] not in KNOWN_ROLES:
                    log_event(
                        logger,
                        logging.WARNING,
                        "unknown_role",
                        role=credit["work_type"],
                        song_id=song_id,
                    )
                cur.execute(
                    """
                    INSERT INTO curated.roles (role_name) VALUES (%s)
                    ON CONFLICT (role_name) DO UPDATE SET role_name = EXCLUDED.role_name
                    RETURNING id
                    """,
                    (credit["work_type"],),
                )
                role_id = cur.fetchone()["id"]

                cur.execute(
                    """
                    INSERT INTO curated.songs_artists_roles
                        (song_id, artist_id, role_id, work_group_index)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (song_id, artist_id, role_id) DO NOTHING
                    """,
                    (
                        song_id,
                        artist_id,
                        role_id,
                        credit["work_group_index"],
                    ),
                )

    return song_id
