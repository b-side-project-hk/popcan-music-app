"""Requests to the my903 API."""

import logging
import random
import time
from collections.abc import Iterator
from typing import Any

import requests

from common.etl_logging import log_event
from config import My903Settings

logger = logging.getLogger("etl.api")


def iter_article_pages(
    session: requests.Session, api_url: str, column_id: int, settings: My903Settings
) -> Iterator[list[dict[str, Any]]]:
    """Yield pages of a column's article list, newest first.

    Args:
        session: Keeps the connection open between calls.
        api_url: The my903 API root.
        column_id: The article column.
        settings: my903 limits.

    Yields:
        The items of one page.
    """
    offset: Any = 0
    previous_offset: Any = None
    while True:
        response = session.get(
            f"{api_url}/article/list",
            params={
                "article_column_id": column_id,
                "limit": settings.page_size,
                "offset": offset,
            },
            headers={"Referer": "https://www.my903.com/"},
            timeout=settings.timeout_seconds,
        )
        response.raise_for_status()
        body = response.json().get("response", {})
        content = body.get("content", [])
        if not content:
            return
        yield content

        next_offset = body.get("next_offset")
        if not next_offset or next_offset == previous_offset:
            return
        previous_offset = offset = next_offset


def fetch_article(
    session: requests.Session, api_url: str, article_id: int, settings: My903Settings
) -> dict[str, Any]:
    """Return one article's payload, retrying temporary errors.

    Args:
        session: Keeps the connection open between calls.
        api_url: The my903 API root.
        article_id: The my903 article ID.
        settings: my903 limits.

    Returns:
        The JSON body, including its ``response`` wrapper.
    """
    # A random pause, to be a polite client.
    time.sleep(random.uniform(settings.min_delay_seconds, settings.max_delay_seconds))

    attempt = 1
    while True:
        try:
            response = session.get(
                f"{api_url}/article/{article_id}",
                headers={"Referer": "https://www.my903.com/"},
                timeout=settings.timeout_seconds,
            )
            response.raise_for_status()
            payload: dict[str, Any] = response.json()
            return payload
        except requests.RequestException as exc:
            status = exc.response.status_code if exc.response is not None else None
            retryable = status is None or status in settings.retry_status_codes
            if not retryable or attempt >= settings.max_retries:
                raise
            backoff = settings.backoff_seconds * 2 ** (attempt - 1)
            log_event(
                logger,
                logging.WARNING,
                "api_retry",
                article_id=article_id,
                status=status,
                backoff_s=backoff,
            )
            time.sleep(backoff)
            attempt += 1
