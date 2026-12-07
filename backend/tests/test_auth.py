"""
test_auth.py — Automated tests for Qadam Academy auth and data isolation.
DB is patched via conftest.py before this module is imported.
"""
import json
import pytest
from fastapi.testclient import TestClient
import database as _db_mod
import auth as _auth
import main as _main

# `client` is rebuilt fresh before every test (autouse fixture below).
client: TestClient = None   # type: ignore


@pytest.fixture(autouse=True)
def fresh_db():
    global client
    import sqlite3
    conn = sqlite3.connect(str(_db_mod.DB_PATH))
    conn.executescript("""
        DROP TABLE IF EXISTS sessions;
        DROP TABLE IF EXISTS test_results;
        DROP TABLE IF EXISTS lesson_progress;
        DROP TABLE IF EXISTS user_preferences;
        DROP TABLE IF EXISTS users;
    """)
    conn.commit()
    conn.close()
    _db_mod.init_db()
    # Fresh TestClient per test → clean cookie jar
    client = TestClient(_main.app, raise_server_exceptions=True)
    yield


# ── Helpers ────────────────────────────────────────────────────────────────────

def _register(email="test@example.com", password="Password1!",
              first="Айгерім", last="Сейткали", grade="11-сынып"):
    return client.post("/api/auth/register", json={
        "first_name": first, "last_name": last,
        "email": email, "grade": grade,
        "password": password, "password_confirm": password,
    })


def _login(email="test@example.com", password="Password1!", remember=False):
    return client.post("/api/auth/login", json={
        "email": email, "password": password, "remember_me": remember,
    })


def _csrf():
    """Read CSRF token from client's cookie jar (set by login/register)."""
    return client.cookies.get("qa_csrf", "")


# ── Tests ──────────────────────────────────────────────────────────────────────

def test_db_created():
    assert _db_mod.DB_PATH.exists()


def test_register_success():
    r = _register()
    assert r.status_code == 201, r.text
    d = r.json()
    assert d["ok"] is True
    assert "Тіркелу сәтті" in d["message"]
    assert d["user"]["email"] == "test@example.com"
    assert d["user"]["first_name"] == "Айгерім"
    assert "qa_session" in client.cookies
    assert "qa_csrf"    in client.cookies


def test_register_bad_email():
    r = client.post("/api/auth/register", json={
        "first_name": "A", "last_name": "B",
        "email": "not-an-email", "grade": "11-сынып",
        "password": "Password1!", "password_confirm": "Password1!",
    })
    assert r.status_code == 422


def test_register_duplicate_email():
    _register()
    r = _register()
    assert r.status_code == 400
    assert "бұрын тіркелген" in r.json()["detail"]


def test_register_short_password():
    r = client.post("/api/auth/register", json={
        "first_name": "A", "last_name": "B",
        "email": "short@test.com", "grade": "10-сынып",
        "password": "123", "password_confirm": "123",
    })
    assert r.status_code == 422


def test_register_password_mismatch():
    r = client.post("/api/auth/register", json={
        "first_name": "A", "last_name": "B",
        "email": "mismatch@test.com", "grade": "10-сынып",
        "password": "Password1!", "password_confirm": "Different!",
    })
    assert r.status_code == 422


def test_login_success():
    _register()
    client.cookies.clear()
    r = _login()
    assert r.status_code == 200
    d = r.json()
    assert d["ok"] is True
    assert d["user"]["email"] == "test@example.com"
    assert "qa_session" in client.cookies
    assert "qa_csrf"    in client.cookies


def test_login_wrong_password():
    _register()
    client.cookies.clear()
    r = _login(password="WrongPass!")
    assert r.status_code == 401
    assert "қате" in r.json()["detail"].lower()


def test_me_authenticated():
    _register()
    r = client.get("/api/auth/me")
    assert r.status_code == 200
    assert r.json()["email"] == "test@example.com"


def test_me_unauthenticated():
    r = client.get("/api/auth/me")
    assert r.status_code == 401


def test_session_persists():
    _register()
    assert client.cookies.get("qa_session")
    r = client.get("/api/auth/me")
    assert r.status_code == 200


def test_logout():
    _register()
    client.post("/api/auth/logout", headers={"x-csrf-token": _csrf()})
    r = client.get("/api/auth/me")
    assert r.status_code == 401


def test_lesson_progress():
    _register()
    r = client.post("/api/progress",
                    json={"subject_id": "math", "lesson_id": "math-1"},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 201
    r2 = client.get("/api/progress")
    assert r2.status_code == 200
    assert "math-1" in r2.json()["completed_lessons"]


def test_test_results():
    _register()
    answers = [{"questionText": "Q1", "chosen": 0, "correct": 0,
                "isCorrect": True, "options": ["A","B"], "explanation": ""}]
    r = client.post("/api/test-results",
                    json={"test_id": "test-math-1", "test_title": "Тест",
                          "subject_id": "math", "answers": answers,
                          "time_taken": 30},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 201
    r2 = client.get("/api/test-results")
    assert r2.status_code == 200
    results = r2.json()
    assert len(results) >= 1
    assert results[0]["test_id"] == "test-math-1"


def test_test_results_history():
    _register()
    answers = [{"questionText": "Q", "chosen": 0, "correct": 0,
                "isCorrect": True, "options": ["A","B"], "explanation": ""}]
    for _ in range(3):
        client.post("/api/test-results",
                    json={"test_id": "test-math-1", "test_title": "T",
                          "subject_id": "math", "answers": answers, "time_taken": 10},
                    headers={"x-csrf-token": _csrf()})
    r = client.get("/api/test-results")
    assert len(r.json()) == 3


def test_data_isolation():
    _register("user1@test.com", "Password1!", "Алия",  "Смит")
    client.cookies.clear()
    _register("user2@test.com", "Password2!", "Болат", "Ахмет")

    client.cookies.clear()
    _login("user1@test.com", "Password1!")
    client.post("/api/progress",
                json={"subject_id": "math", "lesson_id": "math-1"},
                headers={"x-csrf-token": _csrf()})

    client.cookies.clear()
    _login("user2@test.com", "Password2!")
    r = client.get("/api/progress")
    assert "math-1" not in r.json()["completed_lessons"]


def test_profile():
    _register()
    r = client.get("/api/profile")
    assert r.status_code == 200
    assert r.json()["email"] == "test@example.com"


def test_profile_update():
    _register()
    r = client.put("/api/profile",
                   json={"first_name": "Жаңа", "last_name": "Аты",
                         "grade": "10-сынып"},
                   headers={"x-csrf-token": _csrf()})
    assert r.status_code == 200
    r2 = client.get("/api/auth/me")
    assert r2.json()["first_name"] == "Жаңа"


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_progress_requires_auth():
    r = client.get("/api/progress")
    assert r.status_code == 401


def test_csrf_required_for_progress():
    _register()
    r = client.post("/api/progress",
                    json={"subject_id": "math", "lesson_id": "math-2"})
                    # no x-csrf-token header
    assert r.status_code == 403


def test_server_scores_test():
    import shutil
    if not shutil.which("node"):
        pytest.skip("node not available")
    _register()
    answers = [
        {"questionText": "x²−5x+6=0", "chosen": 2, "correct": 0,
         "isCorrect": True,
         "options": ["x=2,x=3","x=1,x=6","x=-2,x=-3","x=5,x=1"],
         "explanation": ""}
    ]
    r = client.post("/api/test-results",
                    json={"test_id": "test-math-1", "test_title": "T",
                          "subject_id": "math", "answers": answers, "time_taken": 10},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 201
    body = r.json()
    assert body["score"] != 1 or body["total"] == 0
