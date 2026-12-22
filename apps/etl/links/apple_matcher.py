"""Decide what to search on Apple Music and which track to accept."""

from config import Settings
from links.names import normalize_text, split_singers
from links.scoring import ScoredTrack, Song, TrackScorer
from providers.apple_music import AppleMusicClient
from providers.track import Track


class AppleMatcher:
    """Find the Apple Music track of a song."""

    def __init__(
        self, settings: Settings, client: AppleMusicClient, scorer: TrackScorer
    ) -> None:
        """Keep the parts.

        Args:
            settings: The ETL settings.
            client: Calls Apple Music.
            scorer: The matching rules.
        """
        self.settings = settings
        self.client = client
        self.scorer = scorer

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
                add(self.client.search_songs(alias, apple.artist_songs_limit), True)

        best_score = max((item.score for item in found.values()), default=0)
        if best_score < self.settings.matching.search_again_below:
            names = split_singers(song.singers)[:1]
            names += aliases.find_aliases(song.singers)[: apple.term_alias_limit]
            terms = [f"{song.title} {name}" for name in names] + [song.title]
            for term in dict.fromkeys(terms):
                add(self.client.search_songs(term, apple.search_limit), False)

        best = self.scorer.pick_best(list(found.values()))
        if not best or not self.scorer.is_accepted(best):
            return None
        return self._verify_track(best.track)

    def _verify_track(self, track: Track) -> Track | None:
        """Look the track up again. Return it only if the title agrees."""
        found = self.client.lookup_track(track.track_id)
        if found and normalize_text(found.title) == normalize_text(track.title):
            return found
        return None
