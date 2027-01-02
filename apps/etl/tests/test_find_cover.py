"""Tests for finding a song's saved cover."""

from pathlib import Path
from unittest.mock import patch

import pytest
from botocore.exceptions import ClientError

from config import Settings
from transform.data_transformer import DataTransformer

SONG = {"article_id_903": 1, "image_url": "https://x/a.jpg"}


def _make_transformer(tmp_path: Path, url: str) -> DataTransformer:
    """Build a transformer with an empty local folder and a fake R2."""
    settings = Settings(
        article_images_dir=tmp_path,
        article_images_url=url,
        r2_account_id="account",
        r2_access_key_id="key",
        r2_secret_access_key="secret",
        r2_bucket="bucket",
    )
    with patch("common.base.boto3.client"):
        return DataTransformer(settings)


def test_finds_a_cover_that_is_only_in_r2(tmp_path: Path) -> None:
    """An earlier run on another computer saved it."""
    transformer = _make_transformer(tmp_path, "https://images.test/article_images")

    url = transformer._find_image_url(SONG)

    assert url == "https://images.test/article_images/img-article-1.jpg"
    transformer._r2.head_object.assert_called_once_with(
        Bucket="bucket", Key="article_images/img-article-1.jpg"
    )


def test_a_cover_missing_from_r2_has_no_link(tmp_path: Path) -> None:
    """The download failed, so the app shows its default picture."""
    transformer = _make_transformer(tmp_path, "https://images.test/article_images")
    error = ClientError({"Error": {"Code": "404"}}, "HeadObject")
    transformer._r2.head_object.side_effect = error

    assert transformer._find_image_url(SONG) is None


def test_an_r2_problem_stops_the_run(tmp_path: Path) -> None:
    """A wrong key or an outage must not look like a missing cover."""
    transformer = _make_transformer(tmp_path, "https://images.test/article_images")
    error = ClientError({"Error": {"Code": "403"}}, "HeadObject")
    transformer._r2.head_object.side_effect = error

    with pytest.raises(ClientError):
        transformer._find_image_url(SONG)


def test_finds_a_local_cover_without_r2(tmp_path: Path) -> None:
    """Local pictures are still found on the disk."""
    transformer = _make_transformer(tmp_path, "/mock-images")
    assert transformer._find_image_url(SONG) is None

    (tmp_path / "img-article-1.jpg").touch()

    assert transformer._find_image_url(SONG) == "/mock-images/img-article-1.jpg"
