# backend/api/config.py
import os
from pathlib import Path

_BACKEND_DIR = Path(__file__).resolve().parent.parent
_DEFAULT_DB = _BACKEND_DIR / "eHotels.db"

# Path to the SQLite database file (override for tests or custom location)
DATABASE_PATH = os.environ.get("EHOTELS_SQLITE_PATH", str(_DEFAULT_DB))
