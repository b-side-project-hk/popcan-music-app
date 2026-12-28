"""Tests for saving and uploading pictures."""

from pathlib import Path
from unittest.mock import Mock

import pytest

from common.utils import save_image


def test_uploads_and_keeps_a_copy(tmp_path: Path) -> None:
    """The upload gets the file name and bytes of the local copy."""
    session = Mock()
    session.get.return_value.content = b"picture"
    upload = Mock()

    save_image(session, "https://x/a.jpg", tmp_path / "a.jpg", 1, upload)

    upload.assert_called_once_with("a.jpg", b"picture")
    assert (tmp_path / "a.jpg").read_bytes() == b"picture"


def test_a_failed_upload_leaves_no_local_file(tmp_path: Path) -> None:
    """The transform stage then stores no link to a missing picture."""
    session = Mock()
    session.get.return_value.content = b"picture"
    upload = Mock(side_effect=OSError("down"))

    with pytest.raises(OSError):
        save_image(session, "https://x/a.jpg", tmp_path / "a.jpg", 1, upload)

    assert not (tmp_path / "a.jpg").exists()
