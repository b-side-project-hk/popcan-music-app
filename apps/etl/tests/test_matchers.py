"""Tests for the search steps, with fake platforms."""

from typing import cast

from config import Settings
from links.names import ArtistAliases
from links.scoring import Song, TrackScorer
from links.spotify_matcher import SpotifyMatcher
from providers.spotify import SpotifyClient
from providers.track import Track

SONG = Song("歌", "歌手", 2023)
TRACK = Track("1", "歌", "歌手", "歌", "2023-05-01", 200_000, True)


class FakeSpotify:
    """Has the song only in the artist's albums."""

    def search_tracks(self, query: str) -> list[Track]:
        """Text search finds nothing."""
        return []

    def search_artists(self, name: str) -> list[tuple[str, str]]:
        """The exact name is listed second."""
        return [("other", "別人"), ("right", "歌手")]

    def list_discography(self, artist_id: str) -> list[Track]:
        """Only the right artist has the song."""
        return [TRACK] if artist_id == "right" else []

    def get_track(self, track_id: str) -> Track | None:
        """The second check finds it."""
        return TRACK


def test_searches_the_discography_when_text_search_fails() -> None:
    """The artist with the exact name is used."""
    settings = Settings()
    scorer = TrackScorer(ArtistAliases([]), settings.matching, settings.scoring)
    client = cast(SpotifyClient, FakeSpotify())
    assert SpotifyMatcher(settings, client, scorer).find_track(SONG, None) == TRACK
