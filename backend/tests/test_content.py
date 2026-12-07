"""
test_content.py — Tests for content API, migration integrity, server scoring,
  admin CRUD, and that student progress is preserved on content changes.
"""
import pytest, json
from fastapi.testclient import TestClient
import database as _db
import auth as _auth
import main as _main

client: TestClient = None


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
        DROP TABLE IF EXISTS questions;
        DROP TABLE IF EXISTS tests;
        DROP TABLE IF EXISTS lessons;
        DROP TABLE IF EXISTS subjects;
        DROP TABLE IF EXISTS app_settings;
    """)
    conn.commit(); conn.close()
    _db.init_db()
    _db.init_content_tables()
    # Seed minimal content
    sid = _db.upsert_subject("math_test", "Математика", "📐", "#7C3AED", "Тест пәні")
    lid = _db.upsert_lesson(sid, "lesson-1", "Сабақ 1", "<p>Контент</p>", 0)
    tid = _db.upsert_test(sid, "test-1", "Тест 1")
    _db.upsert_question(tid, 0, "2+2=?", ["3","4","5","6"], 1, "2+2=4")
    client = TestClient(_main.app, raise_server_exceptions=True)
    yield


def _reg(email="s@test.com", pw="Password1!"):
    return client.post("/api/auth/register", json={
        "first_name":"С","last_name":"Т","email":email,
        "grade":"11-сынып","password":pw,"password_confirm":pw,
    })

def _create_admin():
    ph = _auth.hash_password("Admin99!")
    return _db.create_user("А","А","admin@test.com",ph,"admin",role="admin")

def _login_admin():
    client.cookies.clear()
    client.post("/api/auth/login", json={"email":"admin@test.com","password":"Admin99!","remember_me":False})

def _csrf(): return client.cookies.get("qa_csrf","")

# ── Migration integrity ───────────────────────────────────────────────────────

def test_subjects_in_db():
    subjects = _db.list_subjects()
    assert any(s["subject_key"] == "math_test" for s in subjects)

def test_lessons_linked_to_subject():
    subject = _db.get_subject_by_key("math_test")
    lessons = _db.list_lessons(subject["id"])
    assert len(lessons) >= 1
    assert lessons[0]["title"] == "Сабақ 1"

def test_questions_have_correct_idx():
    subject = _db.get_subject_by_key("math_test")
    tests   = _db.list_tests(subject["id"])
    assert len(tests) >= 1
    t = _db.get_test_with_questions(tests[0]["id"], include_correct=True)
    assert t["questions"][0]["correct"] == 1

# ── login/register include role ───────────────────────────────────────────────

def test_login_response_includes_role():
    _reg()
    client.cookies.clear()
    r = client.post("/api/auth/login", json={"email":"s@test.com","password":"Password1!","remember_me":False})
    assert r.status_code == 200
    assert r.json()["user"]["role"] == "student"

def test_register_response_includes_role():
    r = _reg()
    assert r.status_code == 201
    assert r.json()["user"]["role"] == "student"

def test_admin_login_response_includes_role():
    _create_admin()
    client.cookies.clear()
    r = client.post("/api/auth/login", json={"email":"admin@test.com","password":"Admin99!","remember_me":False})
    assert r.status_code == 200
    assert r.json()["user"]["role"] == "admin"

# ── Student content API ───────────────────────────────────────────────────────

def test_list_subjects_requires_auth():
    r = client.get("/api/subjects")
    assert r.status_code == 401

def test_list_subjects_returns_data():
    _reg()
    r = client.get("/api/subjects")
    assert r.status_code == 200
    subjects = r.json()
    assert any(s["subject_key"] == "math_test" for s in subjects)

def test_list_lessons_for_subject():
    _reg()
    r = client.get("/api/subjects/math_test/lessons")
    assert r.status_code == 200
    assert len(r.json()) >= 1

def test_get_lesson_content():
    _reg()
    # Get lesson id
    r = client.get("/api/subjects/math_test/lessons")
    lid = r.json()[0]["id"]
    r2 = client.get(f"/api/lessons/{lid}")
    assert r2.status_code == 200
    assert "Контент" in r2.json()["content"]

def test_get_test_questions_no_correct_answer():
    """Questions returned to students must NOT contain correct index."""
    _reg()
    # Get test id
    subject = _db.get_subject_by_key("math_test")
    tests = _db.list_tests(subject["id"])
    tid = tests[0]["id"]
    r = client.get(f"/api/tests/{tid}/questions")
    assert r.status_code == 200
    questions = r.json()["questions"]
    assert len(questions) >= 1
    for q in questions:
        assert "correct" not in q, "correct_idx must NOT be sent to student"

# ── Server-side scoring ───────────────────────────────────────────────────────

def test_submit_test_scores_correctly():
    _reg()
    subject = _db.get_subject_by_key("math_test")
    tests   = _db.list_tests(subject["id"])
    tid     = tests[0]["id"]
    # Correct answer is index 1 (option B = "4")
    r = client.post(f"/api/tests/{tid}/submit",
                    json={"chosen":[1], "time_taken":10},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 200
    body = r.json()
    assert body["score"] == 1
    assert body["total"] == 1

def test_submit_test_wrong_answer():
    _reg()
    subject = _db.get_subject_by_key("math_test")
    tests   = _db.list_tests(subject["id"])
    tid     = tests[0]["id"]
    # Wrong answer index 0
    r = client.post(f"/api/tests/{tid}/submit",
                    json={"chosen":[0], "time_taken":5},
                    headers={"x-csrf-token": _csrf()})
    assert r.status_code == 200
    assert r.json()["score"] == 0

def test_submit_stores_result_in_db():
    _reg()
    subject = _db.get_subject_by_key("math_test")
    tests   = _db.list_tests(subject["id"])
    tid     = tests[0]["id"]
    client.post(f"/api/tests/{tid}/submit",
                json={"chosen":[1], "time_taken":10},
                headers={"x-csrf-token": _csrf()})
    # Verify stored in test_results
    r2 = client.get("/api/test-results")
    assert r2.status_code == 200
    results = r2.json()
    assert len(results) >= 1

def test_submit_requires_auth():
    subject = _db.get_subject_by_key("math_test")
    tests   = _db.list_tests(subject["id"])
    tid     = tests[0]["id"]
    client.cookies.clear()
    r = client.post(f"/api/tests/{tid}/submit",
                    json={"chosen":[1], "time_taken":5},
                    headers={"x-csrf-token":""})
    # CSRF check runs before auth check; both 401 and 403 mean "not authorised"
    assert r.status_code in (401, 403)

def test_submit_requires_csrf():
    _reg()
    subject = _db.get_subject_by_key("math_test")
    tests   = _db.list_tests(subject["id"])
    tid     = tests[0]["id"]
    r = client.post(f"/api/tests/{tid}/submit",
                    json={"chosen":[1], "time_taken":5})
    assert r.status_code == 403

# ── Admin CRUD and content management ────────────────────────────────────────

def test_admin_list_subjects():
    _create_admin(); _login_admin()
    r = client.get("/api/admin/subjects")
    assert r.status_code == 200
    assert any(s["subject_key"]=="math_test" for s in r.json())

def test_admin_update_subject():
    _create_admin(); _login_admin()
    subject = _db.get_subject_by_key("math_test")
    r = client.put(f"/api/admin/subjects/{subject['id']}",
                   json={"name":"Математика v2","icon":"📐","color":"#7C3AED","description":"Жаңа сипаттама"},
                   headers={"x-csrf-token":_csrf()})
    assert r.status_code == 200
    updated = _db.get_subject_by_key("math_test")
    assert updated["name"] == "Математика v2"

def test_admin_archive_subject():
    _create_admin(); _login_admin()
    subject = _db.get_subject_by_key("math_test")
    r = client.post(f"/api/admin/subjects/{subject['id']}/archive",
                    headers={"x-csrf-token":_csrf()})
    assert r.status_code == 200
    archived = _db.get_subject_by_key("math_test")
    assert archived["is_archived"] == 1

def test_archive_does_not_delete_student_progress():
    """Archiving a subject must not remove lesson_progress or test_results."""
    _reg()
    subject = _db.get_subject_by_key("math_test")
    lessons = _db.list_lessons(subject["id"])
    lid     = lessons[0]["id"]
    # Student completes a lesson
    client.post("/api/progress",
                json={"subject_id":"math_test","lesson_id":str(lid)},
                headers={"x-csrf-token":_csrf()})
    # Admin archives subject
    _create_admin(); _login_admin()
    client.post(f"/api/admin/subjects/{subject['id']}/archive",
                headers={"x-csrf-token":_csrf()})
    # Student progress still exists
    client.cookies.clear()
    _reg("s2@test.com"); 
    client.cookies.clear()
    client.post("/api/auth/login",json={"email":"s@test.com","password":"Password1!","remember_me":False})
    r = client.get("/api/progress")
    assert str(lid) in r.json()["completed_lessons"] or lid in r.json()["completed_lessons"]

def test_admin_update_lesson():
    _create_admin(); _login_admin()
    subject = _db.get_subject_by_key("math_test")
    lessons = _db.list_lessons(subject["id"])
    lid     = lessons[0]["id"]
    r = client.put(f"/api/admin/lessons/{lid}",
                   json={"title":"Жаңа тақырып","content":"<p>Жаңа</p>","sort_order":0,"is_published":1},
                   headers={"x-csrf-token":_csrf()})
    assert r.status_code == 200
    updated = _db.get_lesson(lid)
    assert updated["title"] == "Жаңа тақырып"

def test_admin_update_test_questions():
    _create_admin(); _login_admin()
    subject = _db.get_subject_by_key("math_test")
    tests   = _db.list_tests(subject["id"])
    tid     = tests[0]["id"]
    r = client.put(f"/api/admin/tests/{tid}",
                   json={"title":"Жаңа тест","duration_sec":300,"is_published":1,
                         "questions":[{"text":"3+3=?","options":["5","6","7","8"],"correct":1,"explanation":"3+3=6"}]},
                   headers={"x-csrf-token":_csrf()})
    assert r.status_code == 200
    updated = _db.get_test_with_questions(tid, include_correct=True)
    assert updated["title"] == "Жаңа тест"
    assert updated["questions"][0]["text"] == "3+3=?"
    assert updated["questions"][0]["correct"] == 1

def test_app_settings_save_and_read():
    _create_admin(); _login_admin()
    r = client.put("/api/admin/settings",
                   json={"platform_name":"Новое имя","ai_enabled":"0"},
                   headers={"x-csrf-token":_csrf()})
    assert r.status_code == 200
    r2 = client.get("/api/admin/settings")
    assert r2.json()["platform_name"] == "Новое имя"
    assert r2.json()["ai_enabled"] == "0"

def test_results_api_accessible_to_admin():
    _create_admin(); _login_admin()
    r = client.get("/api/admin/results")
    assert r.status_code == 200

def test_archived_subject_not_in_student_list():
    _create_admin(); _login_admin()
    subject = _db.get_subject_by_key("math_test")
    client.post(f"/api/admin/subjects/{subject['id']}/archive",
                headers={"x-csrf-token":_csrf()})
    # Student should not see archived
    client.cookies.clear()
    _reg()
    r = client.get("/api/subjects")
    assert not any(s["subject_key"]=="math_test" for s in r.json())
