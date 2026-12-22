"""Compare titles and artist names across platforms."""

import re
import unicodedata
from collections import defaultdict
from collections.abc import Iterable

_PUNCT = re.compile(r"[\s\-_·・,，、:：;；'\"‘’“”\(\)（）\[\]【】!！?？.。/\\&]+")
_WORDS = re.compile(r"[A-Za-z][A-Za-z0-9.' ]*[A-Za-z0-9.]|[一-鿿]{2,}")
_SINGER_SEPARATORS = re.compile(r"[,，&]|feat\.|featuring|\bx\b", re.IGNORECASE)


def normalize_text(text: str) -> str:
    """Apply NFKC, lowercase, and drop punctuation and spaces."""
    return _PUNCT.sub("", unicodedata.normalize("NFKC", text).lower())


def extract_core(title: str) -> str:
    """Normalize a title without its feat., bracket and aka parts."""
    title = re.split(r"feat\.|featuring", title, flags=re.IGNORECASE)[0]
    title = re.sub(r"\([^)]*\)|（[^）]*）|\[[^\]]*\]|【[^】]*】", "", title)
    return normalize_text(re.split(r"\baka\b", title, flags=re.IGNORECASE)[0])


def split_singers(singer_name: str) -> list[str]:
    """Split a singer string into names, dropping any ``@ group`` tail."""
    names = (
        re.split(r"\s*@\s*", part.strip())[0].strip()
        for part in _SINGER_SEPARATORS.split(singer_name)
    )
    return [name for name in names if name]


def find_markers(text: str, markers: Iterable[str]) -> set[str]:
    """Return the version words found in ``text``."""
    lowered = text.lower()
    return {marker for marker in markers if marker in lowered}


class ArtistAliases:
    """Every known spelling of each artist."""

    def __init__(self, names: Iterable[tuple[int, str]]) -> None:
        """Group the spellings.

        Args:
            names: Pairs of artist ID and one of its names.
        """
        groups: defaultdict[int, set[str]] = defaultdict(set)
        for artist_id, name in names:
            groups[artist_id].add(name)

        self._by_name: defaultdict[str, set[str]] = defaultdict(set)
        for aliases in groups.values():
            expanded: set[str] = set()
            for alias in aliases:
                expanded.add(alias)
                expanded.update(split_singers(alias))
                expanded.update(word.strip() for word in _WORDS.findall(alias))
            for alias in expanded:
                self._by_name[normalize_text(alias)].update(expanded)

    def find_aliases(self, singer_name: str) -> list[str]:
        """Return all spellings for the singers, sorted."""
        found: set[str] = set()
        for part in split_singers(singer_name):
            found.add(part)
            for name in [part, *_WORDS.findall(part)]:
                found.update(self._by_name.get(normalize_text(name.strip()), set()))
        return sorted(alias for alias in found if alias.strip())

    def match_artist(self, singer_name: str, candidate: str) -> bool:
        """Return True if ``candidate`` names one of the singers."""
        if not candidate:
            return False
        whole = normalize_text(candidate)
        parts = [normalize_text(part) for part in split_singers(candidate)]
        for alias in self.find_aliases(singer_name):
            name = normalize_text(alias)
            if not name:
                continue
            if name == whole or name in parts:
                return True
            tokens = [
                word
                for word in re.findall(r"[A-Za-z][A-Za-z0-9.]*", alias)
                if len(word) >= 3
            ] + re.findall(r"[一-鿿]{2,}", alias)
            if tokens and all(normalize_text(token) in whole for token in tokens):
                return True
        return False
