"""
auth.py — Password hashing, session tokens, rate-limiting for Qadam Academy.
Uses Argon2id via argon2-cffi.
"""
import hashlib
import hmac
import os
import secrets
import time
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, VerificationError, InvalidHash

# ── Password hashing (Argon2id) ───────────────────────────────────────────────

_ph = PasswordHasher(
    time_cost=3,
    memory_cost=65536,   # 64 MB
    parallelism=4,
    hash_len=32,
    salt_len=16,
)


def hash_password(password: str) -> str:
    return _ph.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return _ph.verify(password_hash, password)
    except (VerifyMismatchError, VerificationError, InvalidHash):
        return False


# ── Session tokens ────────────────────────────────────────────────────────────

def generate_token() -> str:
    """Return a 32-byte URL-safe token (256 bits of entropy)."""
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    """SHA-256 of the raw token — stored in DB, never the token itself."""
    return hashlib.sha256(token.encode()).hexdigest()


def session_expires(remember_me: bool) -> str:
    """Return ISO datetime string for session expiry."""
    delta = timedelta(days=30) if remember_me else timedelta(hours=24)
    exp = datetime.now(timezone.utc) + delta
    return exp.strftime("%Y-%m-%d %H:%M:%S")


# ── Login rate limiting (in-memory, per IP) ───────────────────────────────────
# Keeps at most MAX_ENTRIES IPs to bound memory usage.

_MAX_ATTEMPTS   = 10        # attempts before lockout
_WINDOW_SECONDS = 600       # 10-minute sliding window
_LOCKOUT_SECONDS= 600       # 10-minute lockout
_MAX_ENTRIES    = 5000

_attempts: Dict[str, List[float]] = {}   # ip → [timestamp, ...]
_locked:   Dict[str, float]       = {}   # ip → unlock_timestamp


def _evict_old() -> None:
    if len(_attempts) > _MAX_ENTRIES:
        # Remove oldest half
        oldest = sorted(_attempts, key=lambda k: min(_attempts[k]))
        for k in oldest[: _MAX_ENTRIES // 2]:
            _attempts.pop(k, None)


def is_rate_limited(ip: str) -> bool:
    now = time.time()
    if ip in _locked:
        if now < _locked[ip]:
            return True
        del _locked[ip]
    return False


def record_failed_attempt(ip: str) -> None:
    now = time.time()
    _evict_old()
    timestamps = _attempts.get(ip, [])
    timestamps = [t for t in timestamps if now - t < _WINDOW_SECONDS]
    timestamps.append(now)
    _attempts[ip] = timestamps
    if len(timestamps) >= _MAX_ATTEMPTS:
        _locked[ip] = now + _LOCKOUT_SECONDS
        _attempts.pop(ip, None)


def clear_attempts(ip: str) -> None:
    _attempts.pop(ip, None)
    _locked.pop(ip, None)
