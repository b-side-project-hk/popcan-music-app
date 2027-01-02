"""Find the Apple Music and Spotify links of a song."""

import logging
from typing import Any

import requests

from common.etl_logging import log_event
from config import Settings
from links.apple_matcher import AppleMatcher
from links.names import ArtistAliases
from links.scoring import Song, TrackScorer
from links.spotify_matcher import SpotifyMatcher
from providers.apple_music import AppleMusicClient
from providers.spotify import SpotifyClient

logger = logging.getLogger("etl.links")


def build_song(transformed: dict[str, Any]) -> Song:
    """Make the search input from a transformed song and its credits."""
    credits = transformed["credits"]
    singers = ", ".join(c["name"] for c in credits if c["work_type"] == "singer")
    featured = ", ".join(c["name"] for c in credits if c["work_type"] == "featuring")
    if featured:
        singers = f"{singers} feat. {featured}"
    row = transformed["song"]
    return Song(row["song_name"], singers, row["release_date"].year)


class LinkFinder:
    """Search both platforms. A failure leaves that link empty, except a rate limit."""

    def __init__(self, settings: Settings, aliases: ArtistAliases) -> None:
        """Set up both searches.

        Args:
            settings: The ETL settings.
            aliases: Known artist spellings.
        """
        scorer = TrackScorer(aliases, settings.matching, settings.scoring)
        self.settings = settings
        self._apple = AppleMatcher(settings, AppleMusicClient(settings), scorer)
        self._spotify: SpotifyMatcher | None = None
        if settings.spotify_client_id and settings.spotify_client_secret:
            self._spotify = SpotifyMatcher(settings, SpotifyClient(settings), scorer)
        else:
            log_event(logger, logging.WARNING, "spotify_skipped_no_credentials")

    def find_links(self, song: Song) -> dict[str, str | None]:
        """Return ``apple_music_url`` and ``spotify_url``, each may be None."""
        links: dict[str, str | None] = {"apple_music_url": None, "spotify_url": None}
        if not song.singers:
            return links

        apple_ms = None
        try:
            apple = self._apple.find_track(song)
            if apple:
                apple_ms = apple.duration_ms
                links["apple_music_url"] = (
                    f"{self.settings.apple_music_song_url}/{apple.track_id}"
                )
        except (requests.RequestException, ValueError, KeyError) as exc:
            self._log_failure("apple_music", song, exc)

        try:
            if self._spotify:
                track = self._spotify.find_track(song, apple_ms)
                if track:
                    links["spotify_url"] = (
                        f"{self.settings.spotify_track_url}/{track.track_id}"
                    )
        except (requests.RequestException, ValueError, KeyError) as exc:
            self._log_failure("spotify", song, exc)
        return links

    def _log_failure(self, platform: str, song: Song, exc: Exception) -> None:
        """Warn that a platform could not be searched."""
        log_event(
            logger,
            logging.WARNING,
            "link_search_failed",
            platform=platform,
            song_name=song.title,
            error=repr(exc),
        )
