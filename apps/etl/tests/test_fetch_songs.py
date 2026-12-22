"""Tests for parsing song articles."""

from typing import Any

import pytest

from fetch_songs import parse_song


@pytest.mark.parametrize(
    ("media", "youtube_id"),
    [({"yt_id": "a"}, "a"), ([{"yt_id": "b"}], "b"), ([], None), (None, None)],
)
def test_reads_the_youtube_id(media: Any, youtube_id: str | None) -> None:
    """my903 sends one video, or a list of them."""
    payload = {
        "response": {
            "article_id": 1,
            "song_id": 2,
            "schedule_ts": "2026-01-01 12:00:00",
            "song_item": {"name": "歌", "youtube_media": media},
        }
    }
    assert parse_song(payload)["youtube_id"] == youtube_id
