"""
test_directions.py — Tests for direction selection, persistence,
and data isolation.  DB patched via conftest.py.
"""
import pytest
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
    conn.commit()
    conn.close()
    _db.init_db()
    client = TestClient(_main.app, raise_server_exceptions=True)
    yield


def _reg(email="a@b.com", pw="Password1!"):
    return client.post("/api/auth/register", json={
        "first_name": "А", "last_name": "Б",
        "email": email, "grade": "11-сынып",
        "password": pw, "password_confirm": pw,
    })


def _login(email="a@b.com", pw="Password1!"):
    return client.post("/api/auth/login",
                       json={"email": email, "password": pw, "remember_me": False})


def _csrf():
    return client.cookies.get("qa_csrf", "")


def test_list_directions_public():
    r = client.get("/api/directions")
    assert r.status_code == 200
    dirs = r.json()["directions"]
    assert len(dirs) == 14
    ids = {d["id"] for d in dirs}
    assert "math_phys" in ids
    assert "creative"  in ids


def test_preferences_default_unauthenticated():
    r = client.get("/api/preferences")
    assert r.status_code == 401


def test_preferences_empty_after_registration():
    _reg()
    r = client.get("/api/preferences")
    assert r.status_code == 200
    body = r.json()
    assert body["direction_id"] == ""
    assert body["onboarding_completed"] is False


def test_save_direction_valid():
    _reg()
    r = client.post("/api/preferences",
                    json={"direction_id": "math_phys"},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 200
    body = r.json()
    assert body["ok"] is True
    assert body["direction_id"] == "math_phys"
    assert "math"        in body["subjects"]
    assert "physics"     in body["subjects"]
    assert "reading_lit" in body["subjects"]
    assert len(body["subjects"]) == 5


def test_save_direction_invalid():
    _reg()
    r = client.post("/api/preferences",
                    json={"direction_id": "invalid_xyz"},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 422


def test_save_direction_requires_csrf():
    _reg()
    r = client.post("/api/preferences",
                    json={"direction_id": "math_phys"})
                    # no x-csrf-token header
    assert r.status_code == 403


def test_direction_persists_after_re_login():
    _reg()
    client.post("/api/preferences",
                json={"direction_id": "bio_chem"},
                headers={"x-csrf-token": _csrf()})
    client.post("/api/auth/logout", headers={"x-csrf-token": _csrf()})
    client.cookies.clear()
    _login()
    r = client.get("/api/preferences")
    assert r.status_code == 200
    assert r.json()["direction_id"] == "bio_chem"
    assert r.json()["onboarding_completed"] is True


def test_direction_does_not_delete_progress():
    _reg()
    client.post("/api/progress",
                json={"subject_id": "math", "lesson_id": "math-1"},
                headers={"x-csrf-token": _csrf()})
    client.post("/api/preferences",
                json={"direction_id": "math_inf"},
                headers={"x-csrf-token": _csrf()})
    r = client.get("/api/progress")
    assert "math-1" in r.json()["completed_lessons"]


def test_data_isolation_directions():
    _reg("u1@test.com")
    client.post("/api/preferences",
                json={"direction_id": "chem_phys"},
                headers={"x-csrf-token": _csrf()})

    client.cookies.clear()
    _reg("u2@test.com", "Password2!")
    r = client.get("/api/preferences")
    assert r.json()["direction_id"] != "chem_phys"


def test_creative_direction_gives_3_subjects():
    _reg()
    r = client.post("/api/preferences",
                    json={"direction_id": "creative"},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 200
    assert len(r.json()["subjects"]) == 3


def test_all_14_directions_are_saveable():
    dirs = client.get("/api/directions").json()["directions"]
    assert len(dirs) == 14
    for d in dirs:
        client.cookies.clear()
        email = f"{d['id']}@test.com"
        client.post("/api/auth/register", json={
            "first_name": "А", "last_name": "Б", "email": email,
            "grade": "11-сынып", "password": "Password1!",
            "password_confirm": "Password1!",
        })
        r = client.post("/api/preferences",
                        json={"direction_id": d["id"]},
                        headers={"x-csrf-token": _csrf()})
        assert r.status_code == 200, f"{d['id']}: {r.text}"
