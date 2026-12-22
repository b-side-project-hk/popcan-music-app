"""Rule-based scores for track candidates."""

from dataclasses import dataclass
from datetime import date

from config import MatchingSettings, ScoringSettings
from links.names import ArtistAliases, extract_core, find_markers, normalize_text

Score = tuple[int, list[str]]


@dataclass(frozen=True)
class Song:
    """The song being searched for."""

    title: str
    singers: str
    year: int


@dataclass(frozen=True)
class Track:
    """A track found on a platform."""

    track_id: str
    title: str
    artists: str
    album: str
    release_date: str
    duration_ms: int | None
    is_single: bool = False


@dataclass(frozen=True)
class ScoredTrack:
    """A candidate with its score and the rules that applied."""

    score: int
    track: Track
    reasons: list[str]


class TrackScorer:
    """Score candidates for one platform or the other."""

    def __init__(
        self,
        aliases: ArtistAliases,
        matching: MatchingSettings,
        points: ScoringSettings,
    ) -> None:
        """Keep the rules.

        Args:
            aliases: Known artist spellings.
            matching: Accept rules and version words.
            points: Points for each rule.
        """
        self.aliases = aliases
        self.matching = matching
        self.points = points

    def score_apple(
        self, song: Song, track: Track, from_artist_batch: bool
    ) -> ScoredTrack | None:
        """Score an Apple track, or return None if the title differs."""
        title = self._score_title(song.title, track.title)
        if title is None:
            return None
        points = self.points
        if self.aliases.match_artist(song.singers, track.artists):
            artist = (points.artist_match, ["artist_match"])
        elif from_artist_batch:
            artist = (points.apple_batch_artist_miss, ["artist_batch_weak"])
        else:
            artist = (points.apple_search_artist_miss, ["artist_no_match"])
        parts = [
            title,
            artist,
            self._score_version(song.title, f"{track.title} {track.album}"),
            self._score_year(song.year, track.release_date),
            self._score_extras(song, track),
        ]
        core = extract_core(track.album)
        if core and core == extract_core(song.title):
            parts.append((points.collection_title, ["collection_title"]))
        return self._add_up(track, parts)

    def score_spotify(
        self, song: Song, track: Track, apple_ms: int | None
    ) -> ScoredTrack | None:
        """Score a Spotify track, or return None if the title differs."""
        title = self._score_title(song.title, track.title)
        if title is None:
            return None
        if self.aliases.match_artist(song.singers, track.artists):
            artist = (self.points.artist_match, ["artist_match"])
        else:
            artist = (self.points.spotify_artist_miss, ["artist_no_match"])
        parts = [
            title,
            artist,
            self._score_version(song.title, track.title),
            self._score_year(song.year, track.release_date),
            self._score_extras(song, track),
            self._score_duration(apple_ms, track.duration_ms),
        ]
        return self._add_up(track, parts)

    def pick_best(self, scored: list[ScoredTrack]) -> ScoredTrack | None:
        """Return the top candidate, preferring the earliest release.

        A near-equal twin adds the ``ambiguous_duplicate`` reason.
        """
        if not scored:
            return None
        ranked = sorted(
            scored,
            key=lambda item: (
                -item.score,
                item.track.release_date or "9999",
                len(item.track.track_id),
                item.track.track_id,
            ),
        )
        best = ranked[0]
        if len(ranked) > 1:
            other = ranked[1]
            if (
                best.score - other.score <= self.matching.duplicate_score_gap
                and other.track.track_id != best.track.track_id
                and normalize_text(other.track.title)
                == normalize_text(best.track.title)
                and other.track.release_date[:10] == best.track.release_date[:10]
            ):
                reasons = [*best.reasons, "ambiguous_duplicate"]
                return ScoredTrack(best.score, best.track, reasons)
        return best

    def is_accepted(self, best: ScoredTrack) -> bool:
        """Return True if the candidate is good enough to save."""
        reasons = best.reasons
        return (
            best.score >= self.matching.accept_score
            and "artist_match" in reasons
            and ("title_exact" in reasons or "core_exact" in reasons)
            and "bad_version" not in reasons
            and "ambiguous_duplicate" not in reasons
        )

    def _score_title(self, wanted: str, found: str) -> Score | None:
        """Score how close two titles are."""
        if normalize_text(found) == normalize_text(wanted):
            return self.points.title_exact, ["title_exact"]
        wanted_core, found_core = extract_core(wanted), extract_core(found)
        if wanted_core and found_core == wanted_core:
            return self.points.core_exact, ["core_exact"]
        if (
            len(found_core) >= 2
            and wanted_core
            and (
                found_core.startswith(wanted_core) or wanted_core.startswith(found_core)
            )
        ):
            return self.points.title_prefix, ["title_prefix"]
        return None

    def _score_version(self, wanted: str, found: str) -> Score:
        """Penalize versions the song title does not ask for, or lacks."""
        asked = find_markers(wanted, self.matching.bad_markers)
        offered = find_markers(found, self.matching.bad_markers)
        extra, missing = offered - asked, asked - offered
        score = self.points.extra_version * len(extra)
        score += self.points.missing_version * len(missing)
        reasons = ["bad_version"] if extra else []
        if missing:
            reasons.append("missing_version")
        return score, reasons

    def _score_year(self, year: int, release_date: str) -> Score:
        """Score the release date against the song's year."""
        try:
            released = date.fromisoformat(release_date[:10])
        except ValueError:
            return 0, []
        points = self.points
        if released.year == year:
            return points.year_same, ["year_eq"]
        if released.year == year - 1 and released.month >= points.autumn_month:
            return points.year_previous_autumn, ["year_prev_autumn"]
        if released.year == year - 1:
            return points.year_previous, ["year_prev"]
        if released.year == year + 1:
            return points.year_next, ["year_next"]
        return points.year_far, ["year_far"]

    def _score_extras(self, song: Song, track: Track) -> Score:
        """Score an unexpected feat. and a Single release."""
        score, reasons = 0, []
        found = f"{track.title} {track.album}".lower()
        if "feat" in found and "feat" not in f"{song.singers}{song.title}".lower():
            score += self.points.extra_feat
            reasons.append("extra_feat")
        if track.is_single:
            score += self.points.single
            reasons.append("single")
        return score, reasons

    def _score_duration(self, apple_ms: int | None, spotify_ms: int | None) -> Score:
        """Compare lengths: the best proof of the same recording."""
        if not apple_ms or not spotify_ms:
            return 0, []
        difference = abs(spotify_ms - apple_ms)
        points = self.points
        if difference <= points.duration_match_ms:
            return points.duration_match, ["duration_match"]
        if difference <= points.duration_close_ms:
            return points.duration_close, ["duration_close"]
        if difference > points.duration_far_ms:
            return points.duration_far, ["duration_far"]
        return 0, []

    def _add_up(self, track: Track, parts: list[Score]) -> ScoredTrack:
        """Sum the parts into one scored track."""
        return ScoredTrack(
            sum(score for score, _ in parts),
            track,
            [reason for _, reasons in parts for reason in reasons],
        )
