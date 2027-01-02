"""JSON requests with retries, for the music platforms."""

import logging
import time
from typing import Any

import requests

from common.etl_logging import log_event
from config import HttpSettings

logger = logging.getLogger("etl.http")


class RateLimitError(Exception):
    """A platform refuses more requests for now.

    Not a ``requests`` error, so it stops the run. The next run continues.
    """


def request_json(
    session: requests.Session,
    method: str,
    url: str,
    settings: HttpSettings,
    *,
    params: dict[str, Any] | None = None,
    headers: dict[str, str] | None = None,
    data: dict[str, str] | None = None,
    auth: tuple[str, str] | None = None,
) -> dict[str, Any]:
    """Send a request and return its JSON body.

    Short rate limits and network errors are retried. Other HTTP errors are raised.

    Raises:
        RateLimitError: If the platform asks for a long wait, or keeps refusing.
    """
    attempt = 1
    while True:
        wait = settings.retry_wait_seconds * attempt
        try:
            response = session.request(
                method,
                url,
                params=params,
                data=data,
                auth=auth,
                headers={"User-Agent": settings.user_agent, **(headers or {})},
                timeout=settings.timeout_seconds,
            )
            response.raise_for_status()
            body: dict[str, Any] = response.json()
            return body
        except requests.HTTPError as exc:
            if exc.response.status_code != 429:
                raise
            retry_after = exc.response.headers.get("Retry-After")
            wait = int(retry_after or settings.rate_limit_wait_seconds)
            too_long = wait > settings.max_rate_limit_wait_seconds
            if too_long or attempt >= settings.max_retries:
                raise RateLimitError(f"{url} asks to wait {wait} seconds") from exc
        except requests.RequestException:
            if attempt >= settings.max_retries:
                raise
        log_event(logger, logging.WARNING, "http_retry", url=url, wait_s=wait)
        time.sleep(wait)
        attempt += 1
