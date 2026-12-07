"""
conftest.py — patches database.DB_PATH to a shared temp file BEFORE
either test module imports the database module. This ensures both
test_auth.py and test_directions.py hit the same DB and the same
in-process main.app instance.
"""
import sys, os, tempfile, sqlite3
from pathlib import Path

# Insert backend onto path early
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

_SHARED_DB = Path(r"/var/folders/5y/m2cq6ggn16v6dcn37z5frx6c0000gn/T/tmp8l_wx43z.db")

# Patch immediately at collection time, before any test file is imported
import database as _db
_db.DB_PATH = _SHARED_DB

import main  # trigger app init against the shared DB
