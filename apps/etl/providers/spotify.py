"""Find a song on Spotify with the client-credentials flow."""

import time
from typing import Any

import requests

from config import Settings
from links.names import normalize_text, split_singers
from links.scoring import ScoredTrack, Song, Track, TrackScorer
from providers.http_client import request_json


def _parse_track(row: dict[str, Any], album: dict[str, Any]) -> Track:
    """Turn a Spotify track and its album into a track."""
    return Track(
        track_id=row["id"],
        title=row.get("name") or "",
        artists=", ".join(a["name"] for a in row.get("artists", []) if a.get("name")),
        album=album.get("name") or "",
        release_date=album.get("release_date") or "",
        duration_ms=row.get("duration_ms"),
        is_single=album.get("album_type") == "single",
    )


class SpotifyFinder:
    """Search Spotify and keep answers for the run."""

    def __init__(self, settings: Settings, scorer: TrackScorer) -> None:
        """Keep the settings.

        Args:
            settings: The ETL settings.
            scorer: The matching rules.
        """
        self.settings = settings
        self._session = requests.Session()
        self.scorer = scorer
        self._token = ""
        self._cache: dict[str, dict[str, Any]] = {}

    def find_track(self, song: Song, apple_ms: int | None) -> Track | None:
        """Return the accepted track for a song, or None.

        Args:
            song: The song to find.
            apple_ms: The length of the Apple track, if one was accepted.
        """
        spotify = self.settings.spotify
        aliases = self.scorer.aliases.find_aliases(song.singers)
        found: dict[str, ScoredTrack] = {}
        seen: set[str] = set()

        def add(tracks: list[Track]) -> None:
            for track in tracks:
                if track.track_id in seen:
                    continue
                seen.add(track.track_id)
                scored = self.scorer.score_spotify(song, track, apple_ms)
                if scored:
                    found[track.track_id] = scored

        queries = [f'track:"{song.title}"']
        queries += [
            f'track:"{song.title}" artist:"{alias}"'
            for alias in aliases[: spotify.alias_limit]
        ]
        queries += [f"{song.title} {name}" for name in split_singers(song.singers)[:1]]
        for query in dict.fromkeys(queries):
            add(self._search_tracks(query))

        best_score = max((item.score for item in found.values()), default=0)
        if best_score < self.settings.matching.search_again_below:
            for alias in aliases[: spotify.discography_alias_limit]:
                artist_id = self._find_artist(alias)
                if artist_id:
                    add(self._list_discography(artist_id))

        best = self.scorer.pick_best(list(found.values()))
        if not best or not self.scorer.is_accepted(best):
            return None
        return self._verify_track(best.track)

    def _search_tracks(self, query: str) -> list[Track]:
        """Search tracks by text."""
        body = self._get(
            "/search",
            {
                "q": query,
                "type": "track",
                "market": self.settings.matching.market,
                "limit": self.settings.spotify.search_limit,
            },
        )
        items = (body.get("tracks") or {}).get("items") or []
        return [
            _parse_track(item, item.get("album") or {})
            for item in items
            if item and item.get("id")
        ]

    def _find_artist(self, name: str) -> str | None:
        """Return the ID of the artist that best fits a name."""
        body = self._get(
            "/search",
            {
                "q": name,
                "type": "artist",
                "market": self.settings.matching.market,
                "limit": self.settings.spotify.artist_search_limit,
            },
        )
        items = (body.get("artists") or {}).get("items") or []
        for item in items:
            if normalize_text(item.get("name") or "") == normalize_text(name):
                return str(item["id"])
        return str(items[0]["id"]) if items else None

    def _list_discography(self, artist_id: str) -> list[Track]:
        """Return all tracks of an artist, for songs that search misses."""
        tracks: list[Track] = []
        offset = 0
        limit = self.settings.spotify.albums_limit
        market = self.settings.matching.market
        while True:
            body = self._get(
                f"/artists/{artist_id}/albums",
                {
                    "include_groups": "album,single",
                    "market": market,
                    "limit": limit,
                    "offset": offset,
                },
            )
            for album in body.get("items") or []:
                listing = self._get(
                    f"/albums/{album['id']}/tracks",
                    {
                        "market": market,
                        "limit": self.settings.spotify.album_tracks_limit,
                    },
                )
                tracks += [
                    _parse_track(item, album)
                    for item in listing.get("items") or []
                    if item.get("id")
                ]
            if not body.get("next"):
                return tracks
            offset += limit

    def _verify_track(self, track: Track) -> Track | None:
        """Fetch the track again. Return it only if the title agrees."""
        try:
            body = self._get(
                f"/tracks/{track.track_id}",
                {"market": self.settings.matching.market},
            )
        except requests.HTTPError as exc:
            if exc.response.status_code == 404:
                return None
            raise
        same = normalize_text(body.get("name") or "") == normalize_text(track.title)
        return track if same else None

    def _get(self, path: str, params: dict[str, Any]) -> dict[str, Any]:
        """Call the API once per path and parameters."""
        key = f"{path} {params}"
        if key not in self._cache:
            try:
                body = self._send(path, params)
            except requests.HTTPError as exc:
                if exc.response.status_code != 401:
                    raise
                self._token = ""  # The token expired during the run.
                body = self._send(path, params)
            self._cache[key] = body
            time.sleep(self.settings.spotify.pace_seconds)
        return self._cache[key]

    def _send(self, path: str, params: dict[str, Any]) -> dict[str, Any]:
        """Send one authorized request."""
        return request_json(
            self._session,
            "GET",
            f"{self.settings.spotify_api_url}{path}",
            self.settings.http,
            params=params,
            headers={"Authorization": f"Bearer {self._get_token()}"},
        )

    def _get_token(self) -> str:
        """Return the access token, asking for one if needed."""
        if not self._token:
            body = request_json(
                self._session,
                "POST",
                self.settings.spotify_token_url,
                self.settings.http,
                data={"grant_type": "client_credentials"},
                auth=(
                    self.settings.spotify_client_id,
                    self.settings.spotify_client_secret,
                ),
            )
            self._token = str(body["access_token"])
        return self._token
