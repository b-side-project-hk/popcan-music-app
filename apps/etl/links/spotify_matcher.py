"""Decide what to search on Spotify and which track to accept."""

from config import Settings
from links.names import normalize_text, split_singers
from links.scoring import ScoredTrack, Song, TrackScorer
from providers.spotify import SpotifyClient
from providers.track import Track


class SpotifyMatcher:
    """Find the Spotify track of a song."""

    def __init__(
        self, settings: Settings, client: SpotifyClient, scorer: TrackScorer
    ) -> None:
        """Keep the parts.

        Args:
            settings: The ETL settings.
            client: Calls Spotify.
            scorer: The matching rules.
        """
        self.settings = settings
        self.client = client
        self.scorer = scorer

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
            add(self.client.search_tracks(query))

        best_score = max((item.score for item in found.values()), default=0)
        if best_score < self.settings.matching.search_again_below:
            for alias in aliases[: spotify.discography_alias_limit]:
                artist_id = self._find_artist(alias)
                if artist_id:
                    add(self.client.list_discography(artist_id))

        best = self.scorer.pick_best(list(found.values()))
        if not best or not self.scorer.is_accepted(best):
            return None
        return self._verify_track(best.track)

    def _find_artist(self, name: str) -> str | None:
        """Return the ID of the artist that best fits a name."""
        artists = self.client.search_artists(name)
        for artist_id, found_name in artists:
            if normalize_text(found_name) == normalize_text(name):
                return artist_id
        return artists[0][0] if artists else None

    def _verify_track(self, track: Track) -> Track | None:
        """Fetch the track again. Return it only if the title agrees."""
        found = self.client.get_track(track.track_id)
        if found and normalize_text(found.title) == normalize_text(track.title):
            return track
        return None
