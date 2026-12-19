import hashlib
import logging

from pop_can.config import Settings
from pop_can.etl.base import ETLStage
from pop_can.etl.etl_logging import log_event
from pop_can.search.embedder import DOCUMENT_PROMPT, MODEL_NAME, Embedder
from pop_can.search.gemini_embedder import GeminiEmbedder
from pop_can.search.utils import check_table_name
from pop_can.search.vector_search import DEFAULT_TABLE, GEMINI_TABLE, to_pgvector

logger = logging.getLogger("etl.embed")

# Embedding is the slow stage by orders of magnitude, so it commits per batch
# rather than at the end: a crash three hours in keeps everything already done.
BATCH_SIZE = 16


def hubness_sql(table: str) -> str:
    """Build the statement that refreshes the hubness of every song in a table.

    A song's hubness is its mean cosine similarity to its nearest other songs:
    high for a hub, which sits close to many songs and so comes up for unrelated
    requests. It depends on every other song, so it is recomputed for all of them.

    Args:
        table: The schema-qualified table of embeddings.

    Returns:
        The SQL, with ``%(neighbours)s`` and ``%(model_name)s`` to bind.
    """
    check_table_name(table)
    return f"""
UPDATE {table} e
SET hubness = h.hubness
FROM (
    SELECT s.song_id, avg(n.similarity) AS hubness
    FROM {table} s
    CROSS JOIN LATERAL (
        SELECT 1 - (o.embedding <=> s.embedding) AS similarity
        FROM {table} o
        WHERE o.model_name = s.model_name AND o.song_id <> s.song_id
        ORDER BY o.embedding <=> s.embedding
        LIMIT %(neighbours)s
    ) n
    WHERE s.model_name = %(model_name)s
    GROUP BY s.song_id
) h
WHERE e.song_id = h.song_id AND e.model_name = %(model_name)s
"""


UPDATE_HUBNESS_SQL = hubness_sql(DEFAULT_TABLE)


def build_source_text(song: dict) -> str:
    """Join the fields that make up a song's embedded text.

    Description first, lyric second: the description is the shorter, denser
    summary, so it survives truncation if a song ever exceeds the token cap.
    """
    parts = [song.get("description_text"), song.get("lyric")]
    return "\n\n".join(part.strip() for part in parts if part and part.strip())


def source_sha(text: str) -> bytes:
    """Digest of the exact text embedded, used to skip unchanged songs."""
    return hashlib.sha256(text.encode("utf-8")).digest()


class SongEmbedder(ETLStage):
    stage = "embed"

    def __init__(
        self,
        hubness_neighbours: int,
        embedder: Embedder | GeminiEmbedder | None = None,
        table: str = DEFAULT_TABLE,
        model_name: str = MODEL_NAME,
        batch_size: int = BATCH_SIZE,
    ) -> None:
        """Set how hubness is measured, which embedder to use and where to store.

        Args:
            hubness_neighbours: How many of its nearest songs a song's hubness
                averages over.
            embedder: Encodes the songs; the local model, loaded when there is
                work to do, if omitted.
            table: The schema-qualified table the vectors go in. Its vector
                column must be as long as the embedder's vectors.
            model_name: The name the vectors are stored under.
            batch_size: How many songs go into one request and one commit.
        """
        super().__init__()
        self._table = check_table_name(table)
        self._hubness_sql = hubness_sql(table)
        self._model_name = model_name
        self._batch_size = batch_size
        self._hubness_neighbours = hubness_neighbours
        # Constructing an Embedder loads a multi-gigabyte ONNX graph, so it is
        # deferred until there is work to do.
        self._embedder = embedder

    def _execute(self, batch_id: int) -> int:
        """Embed the songs that need it, then refresh every song's hubness.

        The hubness is refreshed even when no song needed embedding, so the
        stored values are always those of the embeddings in the table.

        Returns:
            The number of songs embedded.
        """
        embedded = self._embed_pending(batch_id)
        self._update_hubness(batch_id)
        return embedded

    def _update_hubness(self, batch_id: int) -> None:
        """Recompute the hubness of every song embedded under this model.

        Args:
            batch_id: The batch to log the update under.
        """
        with self.db_connection as conn:
            with conn.cursor() as cur:
                cur.execute(
                    self._hubness_sql,
                    {
                        "neighbours": self._hubness_neighbours,
                        "model_name": self._model_name,
                    },
                )
                updated = cur.rowcount
        log_event(
            logger,
            logging.INFO,
            "hubness_updated",
            batch_id=batch_id,
            songs=updated,
            neighbours=self._hubness_neighbours,
        )

    def _embed_pending(self, batch_id: int) -> int:
        """Embed every song whose text has no current vector, and store it.

        Incremental on two axes: songs already embedded under this model are
        skipped, and a song whose ``source_sha`` still matches is left alone
        even if the row was re-upserted by the transform stage. Songs with no
        description and no lyric have nothing to embed and are skipped.
        Returns the number of songs embedded.
        """
        pending = self._get_unembedded_songs()
        if not pending:
            log_event(
                logger, logging.INFO, "embed_skipped", batch_id=batch_id, pending=0
            )
            return 0

        embedder = self._embedder or Embedder()
        self._embedder = embedder

        embedded = 0
        for start in range(0, len(pending), self._batch_size):
            chunk = pending[start : start + self._batch_size]
            vectors = embedder.encode_batch(
                [song["source_text"] for song in chunk], prompt=DOCUMENT_PROMPT
            )
            self._store_embeddings(chunk, vectors, batch_id)
            embedded += len(chunk)
            log_event(
                logger,
                logging.INFO,
                "songs_embedded",
                batch_id=batch_id,
                count=len(chunk),
                done=embedded,
                total=len(pending),
            )
        return embedded

    def _get_unembedded_songs(self) -> list[dict]:
        """Return songs needing a vector, each with its assembled source text.

        A song qualifies when it has no row for this model, or when the stored
        ``source_sha`` no longer matches its current text. The digest is
        computed in Python rather than SQL so it stays identical to the one
        written back by :meth:`_store_embeddings`.
        """
        with self.db_connection as conn:
            with conn.cursor() as cur:
                cur.execute(
                    f"""
                    SELECT s.id, s.description_text, s.lyric, e.source_sha
                    FROM curated.songs s
                    LEFT JOIN {self._table} e
                           ON e.song_id = s.id AND e.model_name = %s
                    ORDER BY s.id
                    """,
                    (self._model_name,),
                )
                rows = cur.fetchall()

        pending = []
        for row in rows:
            text = build_source_text(row)
            if not text:
                continue
            digest = source_sha(text)
            if row["source_sha"] is not None and bytes(row["source_sha"]) == digest:
                continue
            pending.append({"id": row["id"], "source_text": text, "source_sha": digest})
        return pending

    def _store_embeddings(self, songs: list[dict], vectors, batch_id: int) -> None:
        """Upsert one chunk of vectors, replacing any prior row for this model.

        pgvector accepts its literal form — ``[0.1,0.2,...]`` — so the vector
        is passed as that string (see :func:`to_pgvector`) and cast server-side.
        """
        with self.db_connection as conn:
            with conn.cursor() as cur:
                for song, vector in zip(songs, vectors, strict=True):
                    cur.execute(
                        f"""
                        INSERT INTO {self._table}
                            (song_id, model_name, embedding, source_sha, batch_id)
                        VALUES (%s, %s, %s, %s, %s)
                        ON CONFLICT (song_id, model_name) DO UPDATE SET
                            embedding  = EXCLUDED.embedding,
                            source_sha = EXCLUDED.source_sha,
                            created_at = now(),
                            batch_id   = EXCLUDED.batch_id
                        """,
                        (
                            song["id"],
                            self._model_name,
                            to_pgvector(vector),
                            song["source_sha"],
                            batch_id,
                        ),
                    )


def build_gemini_song_embedder(settings: Settings) -> SongEmbedder:
    """Build the embed stage that stores Gemini's vectors of 3072 numbers.

    The vectors go in ``curated.song_embeddings_3072`` under the Gemini model's
    name, leaving the local model's table alone. The vector length asked for is
    ``embedding_dimensions`` and must equal that table's column, 3072.

    Args:
        settings: Settings that hold the Gemini key and model, the batch size, the
            rate-limit rules and the hubness neighbours.

    Returns:
        The stage.

    Raises:
        ValueError: If the Gemini API key or the embedding model is not set.
    """
    embedder = GeminiEmbedder.from_settings(settings)
    return SongEmbedder(
        hubness_neighbours=settings.hubness_neighbours,
        embedder=embedder,
        table=GEMINI_TABLE,
        model_name=embedder.model,
        batch_size=settings.embedding_batch_size,
    )
