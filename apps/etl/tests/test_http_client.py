"""Tests for how refused requests are handled."""

from typing import cast
from unittest.mock import Mock, patch

import pytest
import requests

from config import Settings
from links.link_finder import LinkFinder
from links.names import ArtistAliases
from links.scoring import Song
from providers.http_client import RateLimitError, request_json


def _make_response(status: int, retry_after: str | None = None) -> requests.Response:
    """Build a response with an empty JSON body."""
    response = requests.Response()
    response.status_code = status
    response._content = b"{}"
    if retry_after:
        response.headers["Retry-After"] = retry_after
    return response


def _request(responses: list[requests.Response]) -> Mock:
    """Send one request that gets these responses. Return the fake session."""
    session = Mock()
    session.request.side_effect = responses
    request_json(cast(requests.Session, session), "GET", "https://x", Settings().http)
    return session


@patch("providers.http_client.time.sleep")
def test_waits_for_a_short_limit(sleep: Mock) -> None:
    """The request is sent again after the time the platform asks for."""
    session = _request([_make_response(429, "7"), _make_response(200)])

    sleep.assert_called_once_with(7)
    assert session.request.call_count == 2


@patch("providers.http_client.time.sleep")
def test_gives_up_at_once_on_a_long_limit(sleep: Mock) -> None:
    """Waiting a shorter time would only be refused again."""
    with pytest.raises(RateLimitError, match="3600"):
        _request([_make_response(429, "3600")])

    sleep.assert_not_called()


@patch("providers.http_client.time.sleep")
def test_gives_up_when_refused_every_time(sleep: Mock) -> None:
    """The retries are used up first."""
    retries = Settings().http.max_retries

    with pytest.raises(RateLimitError):
        _request([_make_response(429, "1")] * retries)

    assert sleep.call_count == retries - 1


@pytest.mark.parametrize("platform", ["_apple", "_spotify"])
def test_a_limit_is_not_saved_as_a_missing_link(platform: str) -> None:
    """The song must wait for the next run, not be added without its link."""
    settings = Settings(spotify_client_id="id", spotify_client_secret="secret")
    finder = LinkFinder(settings, ArtistAliases([]))
    for name in ("_apple", "_spotify"):
        matcher = Mock()
        matcher.find_track.return_value = None
        if name == platform:
            matcher.find_track.side_effect = RateLimitError("wait")
        setattr(finder, name, matcher)

    with pytest.raises(RateLimitError):
        finder.find_links(Song("歌", "歌手", 2026))
