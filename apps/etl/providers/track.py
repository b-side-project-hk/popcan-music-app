"""The track shape every music platform returns."""

from dataclasses import dataclass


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
