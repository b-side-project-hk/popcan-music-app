"""Typed settings read from the root ``.env`` and ``config.toml``."""

from pathlib import Path
from typing import Self

from pydantic import BaseModel, field_validator, model_validator
from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    SettingsConfigDict,
    TomlConfigSettingsSource,
)

ETL_DIR = Path(__file__).resolve().parent
REPO_ROOT = ETL_DIR.parents[1]


class My903Settings(BaseModel):
    """How to read my903."""

    song_column_id: int
    chart_column_id: int
    page_size: int
    timeout_seconds: float
    max_retries: int
    backoff_seconds: float
    retry_status_codes: list[int]
    min_delay_seconds: float
    max_delay_seconds: float


class HttpSettings(BaseModel):
    """Retries for the music platform APIs."""

    user_agent: str
    timeout_seconds: float
    max_retries: int
    retry_wait_seconds: float
    rate_limit_wait_seconds: int
    max_rate_limit_wait_seconds: int


class MatchingSettings(BaseModel):
    """Rules for accepting a link."""

    accept_score: int
    search_again_below: int
    duplicate_score_gap: int
    bad_markers: list[str]
    market: str


class AppleSettings(BaseModel):
    """iTunes Search API limits."""

    language: str
    pace_seconds: float
    singer_limit: int
    alias_limit: int
    term_alias_limit: int
    artist_songs_limit: int
    search_limit: int


class SpotifySettings(BaseModel):
    """Spotify Web API limits."""

    pace_seconds: float
    alias_limit: int
    discography_alias_limit: int
    search_limit: int
    artist_search_limit: int
    albums_limit: int
    album_tracks_limit: int


class ScoringSettings(BaseModel):
    """Points for each matching rule."""

    title_exact: int
    core_exact: int
    title_prefix: int
    artist_match: int
    apple_batch_artist_miss: int
    apple_search_artist_miss: int
    spotify_artist_miss: int
    extra_version: int
    missing_version: int
    autumn_month: int
    year_same: int
    year_previous_autumn: int
    year_previous: int
    year_next: int
    year_far: int
    extra_feat: int
    single: int
    collection_title: int
    duration_match_ms: int
    duration_close_ms: int
    duration_far_ms: int
    duration_match: int
    duration_close: int
    duration_far: int


class Settings(BaseSettings):
    """All ETL settings."""

    model_config = SettingsConfigDict(
        env_file=REPO_ROOT / ".env",
        toml_file=ETL_DIR / "config.toml",
        extra="ignore",
    )

    database_url: str
    article_images_dir: Path
    article_images_url: str
    my903_api_url: str
    itunes_api_url: str
    apple_music_song_url: str
    spotify_api_url: str
    spotify_token_url: str
    spotify_track_url: str
    spotify_client_id: str = ""
    spotify_client_secret: str = ""
    r2_account_id: str = ""
    r2_access_key_id: str = ""
    r2_secret_access_key: str = ""
    r2_bucket: str = ""
    r2_endpoint_url: str

    my903: My903Settings
    http: HttpSettings
    matching: MatchingSettings
    apple: AppleSettings
    spotify: SpotifySettings
    scoring: ScoringSettings

    @field_validator("article_images_dir")
    @classmethod
    def resolve_from_root(cls, path: Path) -> Path:
        """Read a relative path from the repo root."""
        return REPO_ROOT / path

    @property
    def uploads_images(self) -> bool:
        """Whether the app reads pictures from R2, so they must be uploaded."""
        return self.article_images_url.startswith("https://")

    @model_validator(mode="after")
    def check_r2_keys(self) -> Self:
        """Stop early when pictures must be uploaded and a key is missing."""
        keys = (
            self.r2_account_id,
            self.r2_access_key_id,
            self.r2_secret_access_key,
            self.r2_bucket,
        )
        if self.uploads_images and not all(keys):
            raise ValueError("An https ARTICLE_IMAGES_URL needs the R2_* settings.")
        return self

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        """Add ``config.toml`` after the environment sources."""
        toml_settings = TomlConfigSettingsSource(settings_cls)
        return init_settings, env_settings, dotenv_settings, toml_settings
