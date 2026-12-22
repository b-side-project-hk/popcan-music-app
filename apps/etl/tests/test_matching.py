"""Tests for the rules that accept or reject a link."""

from datetime import date
from typing import Any

import pytest

from config import Settings
from links.link_finder import build_song
from links.names import ArtistAliases
from links.scoring import Song, TrackScorer
from providers.track import Track

SONG = Song("自問自答", "Robynn 葉中月", 2023)


@pytest.fixture
def scorer() -> TrackScorer:
    """A scorer with the committed rules."""
    settings = Settings()
    aliases = ArtistAliases([(1, "Robynn 葉中月"), (1, "Robynn Yip")])
    return TrackScorer(aliases, settings.matching, settings.scoring)


def make_track(**changes: Any) -> Track:
    """A track that matches ``SONG``, with changes."""
    values: dict[str, Any] = {
        "track_id": "1",
        "title": "自問自答",
        "artists": "Robynn Yip",
        "album": "自問自答 - Single",
        "release_date": "2023-05-01",
        "duration_ms": 200_000,
        "is_single": True,
    }
    return Track(**{**values, **changes})


def is_accepted(scorer: TrackScorer, *tracks: Track) -> bool:
    """Score Apple candidates and apply the accept rules."""
    scored = [scorer.score_apple(SONG, track, False) for track in tracks]
    best = scorer.pick_best([item for item in scored if item])
    return best is not None and scorer.is_accepted(best)


def test_accepts_the_same_song_by_another_spelling(scorer: TrackScorer) -> None:
    """An alias of the singer counts as the singer."""
    assert is_accepted(scorer, make_track())


@pytest.mark.parametrize(
    "changes",
    [
        {"title": "別的歌"},
        {"artists": "Someone Else"},
        {"title": "自問自答 (Live)"},
        {"release_date": "2001-01-01", "is_single": False, "album": "精選"},
    ],
)
def test_rejects_a_wrong_track(scorer: TrackScorer, changes: dict[str, Any]) -> None:
    """Another song, artist, version or a low score is not saved."""
    assert not is_accepted(scorer, make_track(**changes))


def test_rejects_twin_releases(scorer: TrackScorer) -> None:
    """Two equal candidates are too uncertain."""
    assert not is_accepted(scorer, make_track(), make_track(track_id="2"))


def test_close_length_raises_the_spotify_score(scorer: TrackScorer) -> None:
    """Matching lengths add points and far ones remove them."""
    near = scorer.score_spotify(SONG, make_track(), 200_500)
    far = scorer.score_spotify(SONG, make_track(), 260_000)
    assert near is not None and far is not None
    assert near.score > far.score


def test_build_song_adds_featured_singers() -> None:
    """Featured singers are searched for, and allow a feat. title."""
    transformed = {
        "song": {"song_name": "歌", "release_date": date.min},
        "credits": [
            {"name": "A", "work_type": "singer"},
            {"name": "B", "work_type": "featuring"},
            {"name": "C", "work_type": "composer"},
        ],
    }
    assert build_song(transformed).singers == "A feat. B"
