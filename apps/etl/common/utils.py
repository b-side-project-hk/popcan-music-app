"""Small helpers for times, text and images."""

import re
from collections.abc import Callable
from datetime import datetime, timedelta, timezone
from html import unescape
from pathlib import Path
from urllib.parse import urlparse

import requests

HKT = timezone(timedelta(hours=8))  # my903 timestamps are Hong Kong local time


def parse_hkt_time(value: str | None) -> datetime | None:
    """Parse a my903 ``YYYY-MM-DD HH:MM:SS`` time as Hong Kong time."""
    if not value:
        return None
    return datetime.fromisoformat(value).replace(tzinfo=HKT)


def convert_html(html: str) -> str:
    """Turn the API's HTML into plain text, keeping line and paragraph breaks."""
    text = html.replace("\r", "").replace("\n", "")
    text = re.sub(r"(?i)<br\s*/?>", "\n", text)
    text = re.sub(r"(?i)</p\s*>|<hr\s*/?>", "\n\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = unescape(text).replace("\xa0", " ")
    text = "\n".join(line.strip() for line in text.split("\n"))
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def name_image(article_id: int, url: str) -> str:
    """Return the file name for an article's picture."""
    suffix = Path(urlparse(url).path).suffix or ".jpg"
    return f"img-article-{article_id}{suffix}"


def save_image(
    session: requests.Session,
    url: str,
    destination: Path,
    timeout_seconds: float,
    upload: Callable[[str, bytes], None] | None = None,
) -> None:
    """Download a picture to ``destination``.

    Args:
        session: The session to download with.
        url: Where the picture is.
        destination: Where to keep the local copy.
        timeout_seconds: How long to wait for the download.
        upload: Also sends the picture elsewhere, given its file name and bytes.
    """
    response = session.get(url, timeout=timeout_seconds)
    response.raise_for_status()
    # Uploaded first, so a local file means the upload worked.
    if upload:
        upload(destination.name, response.content)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(response.content)
