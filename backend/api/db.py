import sqlite3
from pathlib import Path

from api.config import DATABASE_PATH


def get_db_connection():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def rows_to_dicts(rows):
    return [{k: row[k] for k in row.keys()} for row in rows]


def init_db_if_needed():
    Path(DATABASE_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DATABASE_PATH)
    conn.execute("PRAGMA foreign_keys = ON")
    exists = conn.execute(
        "SELECT 1 FROM sqlite_master WHERE type='table' AND name='Users'"
    ).fetchone()
    if exists is None:
        schema_path = Path(__file__).resolve().parent.parent / "schema_sqlite.sql"
        conn.executescript(schema_path.read_text(encoding="utf-8"))
        conn.commit()
    conn.close()
