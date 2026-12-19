import logging
import random
import time

import requests

from pop_can.etl.etl_logging import log_event

logger = logging.getLogger("etl.api")

ARTICLE_LIST_URL = "https://www.my903.com/api/article/list"
ARTICLE_DETAIL_URL = "https://www.my903.com/api/article/{article_id}"
PAGE_LIST_LIMIT = 50  # the article-list endpoint caps a page at 50 items

# Transient HTTP statuses worth retrying (rate limit + server errors).
RETRY_STATUS_CODES = frozenset({429, 500, 502, 503, 504})
MAX_API_RETRIES = 3
RETRY_BACKOFF_SECONDS = 2.0

# Random pause (seconds) before each article request, to be a polite client.
POLITE_DELAY_RANGE = (1.0, 3.0)


def iter_article_pages(column_id: int):
    """Yield successive pages of article-list items for ``column_id``, newest first.

    Pages the column feed in batches of ``PAGE_LIST_LIMIT`` using the API's
    opaque ``next_offset`` cursor. Because each request resumes from the
    server's own cursor (keyset pagination) rather than a numeric offset,
    consecutive pages are contiguous: no item is skipped or repeated between
    pages. Iteration ends when the feed is exhausted (no ``next_offset`` or an
    empty page) or the cursor stops advancing.

    This is a lazy generator: each step makes one request, so the caller stops
    fetching as soon as it stops iterating (see :meth:`DataFetcher._get_unfetched_ids`).

    Each yielded value is the raw list of item dicts for one page.
    """
    headers = {"Referer": "https://www.my903.com/"}
    offset = 0
    previous_offset = None
    while True:
        response = requests.get(
            ARTICLE_LIST_URL,
            params={
                "article_column_id": column_id,
                "limit": PAGE_LIST_LIMIT,
                "offset": offset,
            },
            headers=headers,
            timeout=30,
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
        previous_offset = next_offset
        offset = next_offset


def fetch_article(article_id: int) -> dict:
    """Fetch a single article's detail payload from the my903 API.

    Builds the ``/api/article/<id>`` URL, requests it, and returns the
    parsed JSON body (the ``{"response": ...}`` dict) ready for
    :meth:`_ingest_article`.

    Connection/timeout errors and retryable HTTP statuses (429 and 5xx) are
    retried up to ``MAX_API_RETRIES`` times with an exponential backoff.
    Non-retryable HTTP errors (e.g. 404) are raised immediately.
    """
    url = ARTICLE_DETAIL_URL.format(article_id=article_id)
    headers = {"Referer": "https://www.my903.com/"}

    # Be polite: a jittered pause so we don't hammer the API at a fixed rate.
    time.sleep(random.uniform(*POLITE_DELAY_RANGE))

    for attempt in range(1, MAX_API_RETRIES + 1):
        try:
            started = time.monotonic()
            response = requests.get(url, headers=headers, timeout=30)
            response.raise_for_status()
            log_event(
                logger,
                logging.DEBUG,
                "article_fetched",
                article_id=article_id,
                duration_ms=int((time.monotonic() - started) * 1000),
            )
            return response.json()
        except requests.RequestException as exc:
            status = (
                exc.response.status_code if exc.response is not None else None
            )
            retryable = status is None or status in RETRY_STATUS_CODES
            if not retryable or attempt == MAX_API_RETRIES:
                raise
            backoff = RETRY_BACKOFF_SECONDS * 2 ** (attempt - 1)
            log_event(
                logger,
                logging.WARNING,
                "api_retry",
                article_id=article_id,
                status=status,
                attempt=attempt,
                backoff_s=backoff,
            )
            time.sleep(backoff)

    # The loop always returns or raises; this satisfies static analysis.
    raise RuntimeError(f"Failed to fetch article {article_id}")
