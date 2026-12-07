"""
conftest.py — patches database.DB_PATH to a fresh temporary file BEFORE
any test module imports the database module. This ensures all test files
hit the same in-process DB and the same main.app instance.

Works on macOS, Linux (Ubuntu GitHub Actions), and Windows.
"""
import sys
import os
import tempfile
from pathlib import Path

# Insert backend onto path early so test modules can import it without
# an installed package.
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

# Create a fresh temp DB file for the entire test session.
# Using delete=False so pytest fixtures can open it by name.
_tmp_fd, _tmp_path = tempfile.mkstemp(suffix=".test.db")
os.close(_tmp_fd)
_SHARED_DB = Path(_tmp_path)

# Patch the DB path BEFORE importing database or main so every import
# in every test file uses this temp file.
import database as _db
_db.DB_PATH = _SHARED_DB

# Ensure uploads dir exists (needed for avatar upload tests in CI)
_UPLOADS = Path(__file__).resolve().parent.parent.parent / "uploads" / "avatars"
_UPLOADS.mkdir(parents=True, exist_ok=True)

import main  # trigger app init (init_db, init_content_tables, StaticFiles mount)


def pytest_sessionfinish(session, exitstatus):
    """Clean up temp DB file after the full test session."""
    try:
        _SHARED_DB.unlink(missing_ok=True)
    except Exception:
        pass
