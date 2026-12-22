"""Calls to the free iTunes Search API."""

import time
from typing import Any

import requests

from config import Settings
from providers.http_client import request_json
from providers.track import Track


def _parse_track(row: dict[str, Any]) -> Track:
    """Turn an iTunes result into a track."""
    album = row.get("collectionName") or ""
    return Track(
        track_id=str(row["trackId"]),
        title=row.get("trackName") or "",
        artists=row.get("artistName") or "",
        album=album,
        release_date=row.get("releaseDate") or "",
        duration_ms=row.get("trackTimeMillis"),
        is_single=album.lower().endswith("- single"),
    )


class AppleMusicClient:
    """Search Apple Music and keep answers for the run."""

    def __init__(self, settings: Settings) -> None:
        """Keep the settings.

        Args:
            settings: The ETL settings.
        """
        self.settings = settings
        self._session = requests.Session()
        self._cache: dict[str, list[Track]] = {}

    def search_songs(self, term: str, limit: int) -> list[Track]:
        """Search songs by text."""
        return self._get_tracks(
            "search",
            {
                "term": term,
                "entity": "song",
                "country": self.settings.matching.market,
                "limit": limit,
                "lang": self.settings.apple.language,
            },
        )

    def lookup_track(self, track_id: str) -> Track | None:
        """Return one track by its ID, or None."""
        params = {"id": track_id, "country": self.settings.matching.market}
        for track in self._get_tracks("lookup", params):
            if track.track_id == track_id:
                return track
        return None

    def _get_tracks(self, path: str, params: dict[str, Any]) -> list[Track]:
        """Call the API, slowly enough for Apple's limit."""
        key = f"{path} {params}"
        if key not in self._cache:
            body = request_json(
                self._session,
                "GET",
                f"{self.settings.itunes_api_url}/{path}",
                self.settings.http,
                params=params,
            )
            self._cache[key] = [
                _parse_track(row)
                for row in body.get("results", [])
                if row.get("trackId")
            ]
            time.sleep(self.settings.apple.pace_seconds)
        return self._cache[key]
