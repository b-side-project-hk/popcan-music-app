"""Find a song on Apple Music with the free iTunes Search API."""

import time
from typing import Any

import requests

from config import Settings
from links.names import normalize_text, split_singers
from links.scoring import ScoredTrack, Song, Track, TrackScorer
from providers.http_client import request_json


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


class AppleMusicFinder:
    """Search Apple Music and keep answers for the run."""

    def __init__(self, settings: Settings, scorer: TrackScorer) -> None:
        """Keep the settings.

        Args:
            settings: The ETL settings.
            scorer: The matching rules.
        """
        self.settings = settings
        self._session = requests.Session()
        self.scorer = scorer
        self._cache: dict[str, list[Track]] = {}

    def find_track(self, song: Song) -> Track | None:
        """Return the accepted track for a song, or None."""
        apple = self.settings.apple
        found: dict[str, ScoredTrack] = {}
        seen: set[str] = set()

        def add(tracks: list[Track], from_batch: bool) -> None:
            for track in tracks:
                if track.track_id in seen:
                    continue
                seen.add(track.track_id)
                scored = self.scorer.score_apple(song, track, from_batch)
                if scored:
                    found[track.track_id] = scored

        aliases = self.scorer.aliases
        for singer in split_singers(song.singers)[: apple.singer_limit]:
            for alias in aliases.find_aliases(singer)[: apple.alias_limit]:
                add(self._search_songs(alias, apple.artist_songs_limit), True)

        best_score = max((item.score for item in found.values()), default=0)
        if best_score < self.settings.matching.search_again_below:
            names = split_singers(song.singers)[:1]
            names += aliases.find_aliases(song.singers)[: apple.term_alias_limit]
            terms = [f"{song.title} {name}" for name in names] + [song.title]
            for term in dict.fromkeys(terms):
                add(self._search_songs(term, apple.search_limit), False)

        best = self.scorer.pick_best(list(found.values()))
        if not best or not self.scorer.is_accepted(best):
            return None
        return self._verify_track(best.track)

    def _search_songs(self, term: str, limit: int) -> list[Track]:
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

    def _verify_track(self, track: Track) -> Track | None:
        """Look the track up again. Return it only if the title agrees."""
        params = {"id": track.track_id, "country": self.settings.matching.market}
        for found in self._get_tracks("lookup", params):
            if found.track_id == track.track_id:
                same = normalize_text(found.title) == normalize_text(track.title)
                return found if same else None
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
