"""
test_admin.py — Tests for roles, admin API, block/unblock, privilege escalation.
DB patched via conftest.py.
"""
import pytest
from fastapi.testclient import TestClient
import database as _db
import auth as _auth
import main as _main

client: TestClient = None   # type: ignore


@pytest.fixture(autouse=True)
def fresh():
    global client
    import sqlite3
    conn = sqlite3.connect(str(_db.DB_PATH))
    conn.executescript("""
        DROP TABLE IF EXISTS audit_log;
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


# ── Helpers ──────────────────────────────────────────────────────────────────

def _reg_student(email="s@test.com", pw="Password1!"):
    return client.post("/api/auth/register", json={
        "first_name":"Оқушы","last_name":"Тест",
        "email":email,"grade":"11-сынып",
        "password":pw,"password_confirm":pw,
    })


def _create_admin(email="admin@test.com", pw="AdminPass1!"):
    """Direct DB admin creation (bypasses registration form)."""
    pw_hash = _auth.hash_password(pw)
    uid = _db.create_user("Адм","Ин",email,pw_hash,"admin",role="admin")
    return uid


def _login(email="s@test.com", pw="Password1!"):
    return client.post("/api/auth/login",
                       json={"email":email,"password":pw,"remember_me":False})


def _csrf():
    return client.cookies.get("qa_csrf","")


# ── 1. Registration always gives student role ─────────────────────────────────

def test_registration_role_is_student():
    r = _reg_student()
    assert r.status_code == 201
    r2 = client.get("/api/auth/me")
    assert r2.json()["role"] == "student"


def test_registration_cannot_set_admin_role():
    """Even if the client sends extra fields the role must be 'student'."""
    r = client.post("/api/auth/register", json={
        "first_name":"X","last_name":"Y","email":"x@y.com","grade":"11-сынып",
        "password":"Password1!","password_confirm":"Password1!",
        "role":"admin",   # client tries to escalate
    })
    # Must succeed but role stays student
    assert r.status_code == 201
    client.cookies.clear()
    _login("x@y.com")
    r2 = client.get("/api/auth/me")
    assert r2.json()["role"] == "student"


# ── 2. Admin API access control ───────────────────────────────────────────────

def test_admin_stats_requires_auth():
    r = client.get("/api/admin/stats")
    assert r.status_code == 401


def test_admin_stats_requires_admin_role():
    _reg_student()
    r = client.get("/api/admin/stats")
    assert r.status_code == 403


def test_admin_stats_accessible_by_admin():
    _create_admin()
    _login("admin@test.com", "AdminPass1!")
    r = client.get("/api/admin/stats")
    assert r.status_code == 200
    assert "students" in r.json()


def test_admin_list_users_accessible_by_admin():
    _reg_student()
    _create_admin()
    client.cookies.clear()
    _login("admin@test.com", "AdminPass1!")
    r = client.get("/api/admin/users")
    assert r.status_code == 200
    users = r.json()
    # Admin themselves should NOT appear (admin role filtered out)
    emails = [u["email"] for u in users]
    assert "s@test.com" in emails
    assert "admin@test.com" not in emails


def test_student_cannot_access_admin_users():
    _reg_student()
    r = client.get("/api/admin/users")
    assert r.status_code == 403


# ── 3. Block / unblock ────────────────────────────────────────────────────────

def test_admin_can_block_student():
    r = _reg_student()
    student_id = r.json()["user"]["id"]
    _create_admin()
    client.cookies.clear()
    _login("admin@test.com", "AdminPass1!")
    r2 = client.post(f"/api/admin/users/{student_id}/block",
                     headers={"x-csrf-token": _csrf()})
    assert r2.status_code == 200


def test_blocked_student_cannot_login():
    r = _reg_student()
    student_id = r.json()["user"]["id"]
    _create_admin()
    client.cookies.clear()
    _login("admin@test.com", "AdminPass1!")
    client.post(f"/api/admin/users/{student_id}/block",
                headers={"x-csrf-token": _csrf()})
    # Student tries to login
    client.cookies.clear()
    r2 = _login()
    # Login should fail because session check will reject is_active=0
    # or login itself may still succeed but subsequent requests fail
    # Depending on implementation — test that me() returns 401
    if r2.status_code == 200:
        r3 = client.get("/api/auth/me")
        assert r3.status_code == 401
    else:
        assert r2.status_code in (401, 403)


def test_blocked_student_session_revoked():
    """Existing session of a blocked user is immediately invalidated."""
    r = _reg_student()
    student_id = r.json()["user"]["id"]
    # Student is logged in; get their session cookie
    student_cookie = client.cookies.get("qa_session","")
    assert student_cookie

    # Admin blocks the student
    _create_admin()
    client.cookies.clear()
    _login("admin@test.com","AdminPass1!")
    client.post(f"/api/admin/users/{student_id}/block",
                headers={"x-csrf-token":_csrf()})

    # Try using the old student session
    client.cookies.clear()
    client.cookies.set("qa_session", student_cookie)
    r2 = client.get("/api/auth/me")
    assert r2.status_code == 401


def test_admin_can_unblock_student():
    r = _reg_student()
    student_id = r.json()["user"]["id"]
    _create_admin()
    client.cookies.clear()
    _login("admin@test.com","AdminPass1!")
    # Block
    client.post(f"/api/admin/users/{student_id}/block",
                headers={"x-csrf-token":_csrf()})
    # Unblock
    r2 = client.post(f"/api/admin/users/{student_id}/unblock",
                     headers={"x-csrf-token":_csrf()})
    assert r2.status_code == 200
    # Student can login again
    client.cookies.clear()
    r3 = _login()
    assert r3.status_code == 200


def test_admin_cannot_block_self():
    uid = _create_admin()
    _login("admin@test.com","AdminPass1!")
    r = client.post(f"/api/admin/users/{uid}/block",
                    headers={"x-csrf-token":_csrf()})
    assert r.status_code == 400


# ── 4. CSRF protection for admin actions ─────────────────────────────────────

def test_block_requires_csrf():
    r = _reg_student()
    student_id = r.json()["user"]["id"]
    _create_admin()
    client.cookies.clear()
    _login("admin@test.com","AdminPass1!")
    r2 = client.post(f"/api/admin/users/{student_id}/block")
                     # no x-csrf-token
    assert r2.status_code == 403


# ── 5. Audit log ──────────────────────────────────────────────────────────────

def test_audit_log_records_block():
    r = _reg_student()
    student_id = r.json()["user"]["id"]
    _create_admin()
    client.cookies.clear()
    _login("admin@test.com","AdminPass1!")
    client.post(f"/api/admin/users/{student_id}/block",
                headers={"x-csrf-token":_csrf()})
    r2 = client.get("/api/admin/audit")
    assert r2.status_code == 200
    logs = r2.json()
    assert any("block" in log["action"] for log in logs)


def test_audit_requires_admin():
    r = client.get("/api/admin/audit")
    assert r.status_code == 401
    _reg_student()
    r2 = client.get("/api/admin/audit")
    assert r2.status_code == 403


# ── 6. No password exposure ───────────────────────────────────────────────────

def test_admin_user_list_no_password():
    _reg_student()
    _create_admin()
    client.cookies.clear()
    _login("admin@test.com","AdminPass1!")
    r = client.get("/api/admin/users")
    for u in r.json():
        assert "password" not in u
        assert "password_hash" not in u
        assert "token" not in u


# ── 7. Role-based routing (server-side redirects) ─────────────────────────────

def test_admin_visiting_root_is_redirected():
    """GET / for a logged-in admin should return 302 → /admin."""
    _create_admin()
    _login("admin@test.com", "AdminPass1!")
    # follow_redirects=False so we can inspect the 302
    r = client.get("/", follow_redirects=False)
    assert r.status_code == 302
    assert r.headers.get("location", "").endswith("/admin")


def test_student_visiting_admin_is_redirected():
    """GET /admin for a logged-in student should return 302 → /."""
    _reg_student()
    r = client.get("/admin", follow_redirects=False)
    assert r.status_code == 302
    assert r.headers.get("location", "").endswith("/")


def test_unauthenticated_admin_page_returns_html():
    """Unauthenticated GET /admin returns admin.html (JS handles access-denied)."""
    r = client.get("/admin", follow_redirects=False)
    # No redirect — serve the HTML and let the SPA reject
    assert r.status_code == 200
    assert b"admin" in r.content.lower()


def test_admin_api_blocked_for_student():
    """Student cannot access any /api/admin/* route."""
    _reg_student()
    for path in ["/api/admin/stats", "/api/admin/users", "/api/admin/audit"]:
        r = client.get(path)
        assert r.status_code == 403, f"{path} should be 403 for student, got {r.status_code}"


def test_admin_api_blocked_for_unauthenticated():
    for path in ["/api/admin/stats", "/api/admin/users", "/api/admin/audit"]:
        r = client.get(path)
        assert r.status_code == 401, f"{path} should be 401 unauthenticated, got {r.status_code}"


def test_logout_clears_session():
    """After logout, /api/auth/me returns 401 for both roles."""
    # Student
    _reg_student()
    client.post("/api/auth/logout", headers={"x-csrf-token": _csrf()})
    r = client.get("/api/auth/me")
    assert r.status_code == 401

    # Admin
    client.cookies.clear()
    _create_admin()
    _login("admin@test.com", "AdminPass1!")
    client.post("/api/auth/logout", headers={"x-csrf-token": _csrf()})
    r2 = client.get("/api/auth/me")
    assert r2.status_code == 401


def test_registration_role_cannot_be_escalated_via_extra_fields():
    """POST /api/auth/register ignores any role field sent by the client."""
    r = client.post("/api/auth/register", json={
        "first_name":"Evil","last_name":"User","email":"evil@test.com",
        "grade":"11-сынып","password":"Password1!","password_confirm":"Password1!",
        "role":"admin",
    })
    assert r.status_code == 201
    # The returned user object must have role=student
    returned_user = r.json()["user"]
    # role may not be in the register response — check /api/auth/me
    r2 = client.get("/api/auth/me")
    assert r2.json().get("role","student") == "student"
