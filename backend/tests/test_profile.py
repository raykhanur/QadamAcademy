"""
test_profile.py — Tests for avatar upload/delete, profile edit,
password change, and data protection.  DB patched via conftest.py.
"""
import io, pytest
from fastapi.testclient import TestClient
import database as _db
import main as _main

client: TestClient = None   # type: ignore


@pytest.fixture(autouse=True)
def fresh():
    global client
    import sqlite3
    conn = sqlite3.connect(str(_db.DB_PATH))
    conn.executescript("""
        DROP TABLE IF EXISTS sessions;
        DROP TABLE IF EXISTS test_results;
        DROP TABLE IF EXISTS lesson_progress;
        DROP TABLE IF EXISTS user_preferences;
        DROP TABLE IF EXISTS users;
    """)
    conn.commit(); conn.close()
    _db.init_db()
    client = TestClient(_main.app, raise_server_exceptions=True)
    yield


def _reg(email="p@test.com", pw="Password1!"):
    return client.post("/api/auth/register", json={
        "first_name":"Т","last_name":"Т",
        "email":email,"grade":"11-сынып",
        "password":pw,"password_confirm":pw,
    })


def _csrf():
    return client.cookies.get("qa_csrf","")


# ── 1. Avatar upload ───────────────────────────────────────────────

def _png_bytes():
    """Generate a valid 1×1 PNG using Pillow (guarantees Pillow can read it back)."""
    from PIL import Image as _Img
    buf = io.BytesIO()
    _Img.new("RGB", (1, 1), (100, 150, 200)).save(buf, "PNG")
    return buf.getvalue()


def test_avatar_upload_success():
    _reg()
    r = client.post(
        "/api/profile/avatar",
        files={"file": ("a.png", io.BytesIO(_png_bytes()), "image/png")},
        headers={"x-csrf-token": _csrf()},
    )
    assert r.status_code == 200, r.text
    assert r.json()["ok"] is True
    assert r.json()["avatar_url"].startswith("/uploads/avatars/")


def test_avatar_url_in_me():
    _reg()
    client.post(
        "/api/profile/avatar",
        files={"file": ("a.png", io.BytesIO(_png_bytes()), "image/png")},
        headers={"x-csrf-token": _csrf()},
    )
    r = client.get("/api/auth/me")
    assert r.status_code == 200
    assert r.json()["avatar_url"].startswith("/uploads/avatars/")


def test_avatar_upload_wrong_type():
    _reg()
    r = client.post(
        "/api/profile/avatar",
        files={"file": ("a.txt", io.BytesIO(b"hello"), "text/plain")},
        headers={"x-csrf-token": _csrf()},
    )
    assert r.status_code == 400


def test_avatar_upload_requires_auth():
    r = client.post(
        "/api/profile/avatar",
        files={"file": ("a.png", io.BytesIO(_png_bytes()), "image/png")},
        headers={"x-csrf-token": "fake"},
    )
    # 401 (no session) or 403 (bad CSRF) — either means not authorised
    assert r.status_code in (401, 403)


def test_avatar_upload_requires_csrf():
    _reg()
    r = client.post(
        "/api/profile/avatar",
        files={"file": ("a.png", io.BytesIO(_png_bytes()), "image/png")},
        # deliberately no x-csrf-token header
    )
    assert r.status_code == 403


def test_avatar_delete():
    _reg()
    client.post(
        "/api/profile/avatar",
        files={"file": ("a.png", io.BytesIO(_png_bytes()), "image/png")},
        headers={"x-csrf-token": _csrf()},
    )
    r = client.delete("/api/profile/avatar",
                      headers={"x-csrf-token": _csrf()})
    assert r.status_code == 200
    assert r.json()["ok"] is True
    r2 = client.get("/api/auth/me")
    assert r2.json()["avatar_url"] == ""


def test_avatar_isolation():
    """User A cannot overwrite user B's avatar."""
    _reg("a@test.com")
    a_session = client.cookies.get("qa_session")
    client.cookies.clear()
    _reg("b@test.com", "Password2!")
    b_session = client.cookies.get("qa_session")
    b_csrf    = client.cookies.get("qa_csrf","")

    # Upload for user B
    client.post(
        "/api/profile/avatar",
        files={"file": ("b.png", io.BytesIO(_png_bytes()), "image/png")},
        headers={"x-csrf-token": b_csrf},
    )
    b_url = client.get("/api/auth/me").json()["avatar_url"]

    # B's upload should have succeeded
    assert b_url.startswith("/uploads/avatars/"), f"B upload failed: {b_url}"
    # Switch to user A — their avatar must NOT be B's url
    client.cookies.clear()
    client.post("/api/auth/login",
                json={"email":"a@test.com","password":"Password1!","remember_me":False})
    r = client.get("/api/auth/me")
    assert r.json()["avatar_url"] != b_url, "User A must not see user B's avatar"


# ── 2. Profile edit ────────────────────────────────────────────────

def test_profile_update_ok():
    _reg()
    r = client.put("/api/profile",
                   json={"first_name":"Жаңа","last_name":"Аты","grade":"10-сынып"},
                   headers={"x-csrf-token": _csrf()})
    assert r.status_code == 200
    r2 = client.get("/api/auth/me")
    assert r2.json()["first_name"] == "Жаңа"
    assert r2.json()["grade"] == "10-сынып"


def test_profile_update_requires_auth():
    r = client.put("/api/profile",
                   json={"first_name":"X","last_name":"Y","grade":"11-сынып"},
                   headers={"x-csrf-token":"fake"})
    assert r.status_code in (401, 403)


# ── 3. Password change ─────────────────────────────────────────────

def test_change_password_ok():
    _reg()
    r = client.post("/api/profile/password",
                    json={"current_password":"Password1!",
                          "new_password":"NewPass99!",
                          "confirm_password":"NewPass99!"},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 200
    assert r.json()["ok"] is True
    # Verify new password works
    client.cookies.clear()
    r2 = client.post("/api/auth/login",
                     json={"email":"p@test.com","password":"NewPass99!","remember_me":False})
    assert r2.status_code == 200


def test_change_password_wrong_current():
    _reg()
    r = client.post("/api/profile/password",
                    json={"current_password":"WrongOld!",
                          "new_password":"NewPass99!",
                          "confirm_password":"NewPass99!"},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 400
    assert "қате" in r.json()["detail"].lower()


def test_change_password_mismatch():
    _reg()
    r = client.post("/api/profile/password",
                    json={"current_password":"Password1!",
                          "new_password":"NewPass99!",
                          "confirm_password":"DifferentX!"},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 422


def test_change_password_requires_csrf():
    _reg()
    r = client.post("/api/profile/password",
                    json={"current_password":"Password1!",
                          "new_password":"NewPass99!",
                          "confirm_password":"NewPass99!"})
    assert r.status_code == 403
