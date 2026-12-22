"""Postgres connections."""

import psycopg
from psycopg.rows import DictRow, dict_row


def connect_db(url: str) -> psycopg.Connection[DictRow]:
    """Open a connection that returns rows as dicts.

    Used in a ``with`` block, it commits or rolls back, then closes.
    """
    return psycopg.connect(url, row_factory=dict_row)
