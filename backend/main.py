"""
main.py — Qadam Academy FastAPI backend.
Extends the original AI-recommendation server with authentication,
SQLite persistence, and progress/test-results APIs.
"""
import json
import os
from pathlib import Path
from typing import List, Optional

import requests
from fastapi import (
    Cookie, FastAPI, File, HTTPException, Request, Response, UploadFile, status
)
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

import secrets as _secrets
import auth as _auth
import directions as _dir
import database as _db
from models import (
    LoginRequest, RegisterRequest, ProfileUpdateRequest,
    LessonProgressRequest, TestResultRequest, DirectionRequest,
    ChangePasswordRequest,
)

# ── App init ──────────────────────────────────────────────────────────────────

app = FastAPI(title="Qadam Academy")
ROOT = Path(__file__).resolve().parent.parent

_db.init_db()   # creates tables on first run; safe to re-run
_db.init_content_tables()  # content tables

# ── Helpers ───────────────────────────────────────────────────────────────────

COOKIE_NAME = "qa_session"



CSRF_COOKIE  = "qa_csrf"
CSRF_HEADER  = "x-csrf-token"

# Endpoints that mutate state and require a CSRF token
_CSRF_METHODS = {"POST", "PUT", "DELETE", "PATCH"}
# Auth endpoints are exempt: they don't require a session yet
_CSRF_EXEMPT  = {"/api/auth/register", "/api/auth/login"}


def _require_csrf(request: Request) -> None:
    """Validate CSRF double-submit cookie for state-mutating endpoints."""
    if request.method not in _CSRF_METHODS:
        return
    if request.url.path in _CSRF_EXEMPT:
        return
    cookie_val  = request.cookies.get(CSRF_COOKIE, "")
    header_val  = request.headers.get(CSRF_HEADER, "")
    if not cookie_val or not header_val:
        raise HTTPException(403, "CSRF token жоқ.")
    # Constant-time comparison
    import hmac as _hmac
    if not _hmac.compare_digest(cookie_val, header_val):
        raise HTTPException(403, "CSRF token сәйкес келмейді.")

def _get_current_user_id(request: Request) -> Optional[int]:
    """Return authenticated user_id or None."""
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        return None
    token_hash = _auth.hash_token(token)
    row = _db.get_session(token_hash)
    if row is None:
        return None
    # Reject sessions for blocked users
    if not _db.is_user_active(row["user_id"]):
        return None
    return row["user_id"]


def _require_auth(request: Request) -> int:
    uid = _get_current_user_id(request)
    if uid is None:
        raise HTTPException(status_code=401, detail="Авторизация қажет.")
    return uid


def _require_admin(request: Request) -> int:
    uid = _require_auth(request)
    if _db.get_user_role(uid) != "admin":
        raise HTTPException(status_code=403, detail="Тек администраторға рұқсат.")
    return uid


def _set_session_cookie(response: Response, token: str,
                        remember_me: bool) -> None:
    max_age = 60 * 60 * 24 * 30 if remember_me else None
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=False,      # set True when deploying with HTTPS
        max_age=max_age,
        path="/",
    )


def _client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for")
    if xff:
        return xff.split(",")[0].strip()
    return request.client.host if request.client else "unknown"



def _set_csrf_cookie(response: Response) -> str:
    """Generate and set a CSRF double-submit cookie. Returns the token."""
    token = _secrets.token_hex(32)
    response.set_cookie(
        key=CSRF_COOKIE,
        value=token,
        httponly=False,     # JS must read this to put it in the header
        samesite="lax",
        secure=False,
        path="/",
    )
    return token

# ── CORS headers for local dev (same-origin, no external domain needed) ───────

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    return response


# ── Auth endpoints ────────────────────────────────────────────────────────────

@app.post("/api/auth/register", status_code=201)
def register(data: RegisterRequest, response: Response, request: Request):
    # Check registration gate setting
    if _db.get_setting("registration_enabled", "1") != "1":
        raise HTTPException(403, "Тіркелу уақытша өшірілген.")
    # Check duplicate email
    if _db.get_user_by_email(data.email):
        raise HTTPException(400, "Бұл электрондық пошта бұрын тіркелген.")

    pw_hash = _auth.hash_password(data.password)
    uid = _db.create_user(
        first_name=data.first_name,
        last_name=data.last_name,
        email=data.email,
        password_hash=pw_hash,
        grade=data.grade,
    )

    # Auto-login after registration
    token = _auth.generate_token()
    token_hash = _auth.hash_token(token)
    expires = _auth.session_expires(remember_me=False)
    _db.create_session(uid, token_hash, expires)
    _set_session_cookie(response, token, remember_me=False)
    _set_csrf_cookie(response)

    user = _db.get_user_by_id(uid)
    return {
        "ok": True,
        "message": "Тіркелу сәтті аяқталды!",
        "user": {
            "id":         user["id"],
            "first_name": user["first_name"],
            "last_name":  user["last_name"],
            "email":      user["email"],
            "grade":      user["grade"],
            "created_at": user["created_at"],
            "role":       _db.get_user_role(user["id"]),
            "is_active":  _db.is_user_active(user["id"]),
        },
    }


@app.post("/api/auth/login")
def login(data: LoginRequest, response: Response, request: Request):
    ip = _client_ip(request)

    if _auth.is_rate_limited(ip):
        raise HTTPException(429, "Тым көп сәтсіз әрекет. 10 минуттан кейін қайталаңыз.")

    user = _db.get_user_by_email(data.email)
    if user is None or not _auth.verify_password(data.password, user["password_hash"]):
        _auth.record_failed_attempt(ip)
        raise HTTPException(401, "Электрондық пошта немесе құпиясөз қате.")

    _auth.clear_attempts(ip)
    _db.delete_expired_sessions()

    token = _auth.generate_token()
    token_hash = _auth.hash_token(token)
    expires = _auth.session_expires(data.remember_me)
    _db.create_session(user["id"], token_hash, expires)
    _set_session_cookie(response, token, data.remember_me)
    _set_csrf_cookie(response)

    return {
        "ok": True,
        "user": {
            "id":         user["id"],
            "first_name": user["first_name"],
            "last_name":  user["last_name"],
            "email":      user["email"],
            "grade":      user["grade"],
            "created_at": user["created_at"],
            "role":       _db.get_user_role(user["id"]),
            "is_active":  _db.is_user_active(user["id"]),
        },
    }


@app.post("/api/auth/logout")
def logout(request: Request, response: Response):
    _require_csrf(request)
    token = request.cookies.get(COOKIE_NAME)
    if token:
        _db.delete_session(_auth.hash_token(token))
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


@app.get("/api/auth/me")
def me(request: Request):
    uid = _get_current_user_id(request)
    if uid is None:
        raise HTTPException(401, "Авторизацияланбаған.")
    user = _db.get_user_by_id(uid)
    if user is None:
        raise HTTPException(401, "Пайдаланушы табылмады.")
    return {
        "id":         user["id"],
        "first_name": user["first_name"],
        "last_name":  user["last_name"],
        "email":      user["email"],
        "grade":      user["grade"],
        "created_at": user["created_at"],
        "avatar_url": _db.get_avatar_path(user["id"]),
        "role":       _db.get_user_role(user["id"]),
        "is_active":  _db.is_user_active(user["id"]),
    }


# ── Profile ───────────────────────────────────────────────────────────────────

@app.get("/api/profile")
def get_profile(request: Request):
    uid = _require_auth(request)
    user = _db.get_user_by_id(uid)
    stats = _db.get_progress_stats(uid)
    return {
        "id":         user["id"],
        "first_name": user["first_name"],
        "last_name":  user["last_name"],
        "email":      user["email"],
        "grade":      user["grade"],
        "created_at": user["created_at"],
        "avatar_url": _db.get_avatar_path(uid),
        **stats,
    }


@app.put("/api/profile")
def update_profile(data: ProfileUpdateRequest, request: Request):
    _require_csrf(request)
    uid = _require_auth(request)
    _db.update_user(uid, data.first_name, data.last_name, data.grade)
    return {"ok": True}


# ── Progress ──────────────────────────────────────────────────────────────────

@app.get("/api/progress")
def get_progress(request: Request):
    uid = _require_auth(request)
    return {
        "completed_lessons": _db.get_completed_lessons(uid),
        **_db.get_progress_stats(uid),
    }



@app.get("/api/progress/subjects")
def get_subject_stats(request: Request):
    uid = _require_auth(request)
    return _db.get_subject_stats(uid)

@app.post("/api/progress", status_code=201)
def post_progress(data: LessonProgressRequest, request: Request):
    _require_csrf(request)
    uid = _require_auth(request)
    _db.mark_lesson_complete(uid, data.subject_id, data.lesson_id)
    return {"ok": True}


# ── Test results ──────────────────────────────────────────────────────────────

@app.get("/api/test-results")
def get_test_results(request: Request):
    uid = _require_auth(request)
    rows = _db.get_test_results(uid)
    # Parse JSON fields back to objects for the client
    for r in rows:
        try:
            r["answers"]         = json.loads(r["answers"])
        except Exception:
            r["answers"]         = []
        try:
            r["wrong_questions"] = json.loads(r["wrong_questions"])
        except Exception:
            r["wrong_questions"] = []
    return rows


@app.post("/api/test-results", status_code=201)
def post_test_result(data: TestResultRequest, request: Request):
    _require_csrf(request)
    uid = _require_auth(request)

    # Server-side score calculation using the submitted answers
    # Import TESTS from subjects data at runtime to validate score
    score, total, wrong_questions = _score_answers(data)

    answers_json         = json.dumps(data.answers)
    wrong_questions_json = json.dumps(wrong_questions)

    rid = _db.save_test_result(
        user_id=uid,
        test_id=data.test_id,
        test_title=data.test_title,
        subject_id=data.subject_id,
        score=score,
        total=total,
        answers=answers_json,
        wrong_questions=wrong_questions_json,
        time_taken=data.time_taken,
    )
    return {"ok": True, "id": rid, "score": score, "total": total}


def _score_answers(data: TestResultRequest) -> tuple:
    """
    Re-score the submitted answers against the canonical questions in
    data/subjects.js.  Falls back to trusting the client if the test_id
    is not found (forward compatibility).
    """
    subjects_path = ROOT / "data" / "subjects.js"
    try:
        raw = subjects_path.read_text(encoding="utf-8")
        # Extract the TESTS object via a lightweight regex approach.
        # We execute the JS data file through Node if available, otherwise
        # fall back to trusting client answers count.
        import subprocess, sys
        node_script = f"""
{raw}
const t = Object.values(TESTS).flat().find(t => t.id === {json.dumps(data.test_id)});
if (t) console.log(JSON.stringify(t.questions.map(q => q.correct)));
else console.log('null');
"""
        node = "node"
        result = subprocess.run(
            [node, "-e", node_script],
            capture_output=True, text=True, timeout=10
        )
        if result.returncode == 0 and result.stdout.strip() != "null":
            correct_answers = json.loads(result.stdout.strip())
            total = len(correct_answers)
            score = 0
            wrong = []
            for i, submitted in enumerate(data.answers):
                if i >= total:
                    break
                chosen = submitted.get("chosen") if isinstance(submitted, dict) else None
                is_correct = (chosen == correct_answers[i])
                if is_correct:
                    score += 1
                else:
                    wrong.append({
                        "questionText":  submitted.get("questionText", ""),
                        "chosenIndex":   chosen,
                        "correctIndex":  correct_answers[i],
                        "explanation":   submitted.get("explanation", ""),
                    })
            return score, total, wrong
    except Exception:
        pass

    # Fallback: cannot verify server-side — record answers but score 0/0
    # so we do NOT trust client-supplied isCorrect or score fields.
    total = len(data.answers)
    return 0, total, list(data.answers)


# ── Existing AI recommendation endpoint (unchanged) ───────────────────────────

MODEL      = "qwen2.5:3b"
OLLAMA_URL = "http://127.0.0.1:11434/api/generate"


class Topic(BaseModel):
    topic_id: str
    correct:  int = Field(ge=0)
    total:    int = Field(gt=0)


class RecommendationRequest(BaseModel):
    topics: List[Topic]


@app.get("/api/health")
def health():
    return {"status": "ok", "model": MODEL}


@app.post("/api/recommend")
def recommend(data: RecommendationRequest):
    topics = data.topics

    if any(t.correct > t.total for t in topics):
        raise HTTPException(422, "Invalid score")
    if len({t.topic_id for t in topics}) != len(topics):
        raise HTTPException(422, "Duplicate topic IDs")
    if not topics:
        return {"source": "baseline", "topic_id": None,
                "message": "Алдымен тест тапсырыңыз."}

    baseline = sorted(topics, key=lambda t: (t.correct / t.total, t.topic_id))[0]
    records  = [t.model_dump() for t in topics]
    allowed  = [t.topic_id for t in topics]

    prompt = (
        "Analyze these student test statistics. "
        "Select the topic with the lowest correct/total ratio. "
        "For ties choose the smallest topic_id alphabetically. "
        "Return only the selected topic_id as JSON. "
        "Data: " + json.dumps(records)
    )

    try:
        resp = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL, "prompt": prompt, "stream": False,
                "format": {
                    "type": "object",
                    "properties": {"topic_id": {"type": "string", "enum": allowed}},
                    "required": ["topic_id"],
                    "additionalProperties": False,
                },
                "options": {"temperature": 0},
            },
            timeout=90,
        )
        resp.raise_for_status()
        selected = json.loads(resp.json()["response"])["topic_id"]
        if selected not in allowed:
            raise ValueError("Invalid topic")
        return {"source": "ai", "model": MODEL, "topic_id": selected,
                "baseline_topic_id": baseline.topic_id,
                "message": "Осы тақырыпты қайталау ұсынылады."}
    except Exception:
        return {"source": "baseline", "topic_id": baseline.topic_id,
                "message": "Осы тақырыпты қайталау ұсынылады."}




# ── Avatar upload ─────────────────────────────────────────────────────────────

UPLOAD_DIR = ROOT / "uploads" / "avatars"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_SIZE      = 5 * 1024 * 1024   # 5 MB


@app.post("/api/profile/avatar")
async def upload_avatar(request: Request, file: UploadFile = File(...)):
    _require_csrf(request)
    uid = _require_auth(request)

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, "Тек JPG, PNG немесе WebP форматтары рұқсат етілген.")

    data = await file.read()
    if len(data) > MAX_SIZE:
        raise HTTPException(400, "Файл өлшемі 5 МБ-тан аспауы керек.")

    # Verify it really is an image using Pillow
    try:
        from PIL import Image
        import io as _io
        img = Image.open(_io.BytesIO(data))
        img.load()   # fully decode; verify() closes the stream
        _ = img.tobytes()
    except Exception:
        raise HTTPException(400, "Файл суреті жарамсыз.")

    ext  = file.content_type.split("/")[1].replace("jpeg", "jpg")
    name = f"user_{uid}.{ext}"
    dest = UPLOAD_DIR / name
    dest.write_bytes(data)

    rel_path = f"/uploads/avatars/{name}"
    _db.set_avatar_path(uid, rel_path)
    return {"ok": True, "avatar_url": rel_path}


@app.delete("/api/profile/avatar")
def delete_avatar(request: Request):
    _require_csrf(request)
    uid = _require_auth(request)
    old = _db.get_avatar_path(uid)
    if old:
        p = ROOT / old.lstrip("/")
        if p.exists():
            p.unlink()
    _db.set_avatar_path(uid, "")
    return {"ok": True}


@app.get("/api/profile/avatar")
def get_avatar(request: Request):
    uid = _require_auth(request)
    return {"avatar_url": _db.get_avatar_path(uid)}


# ── Change password ───────────────────────────────────────────────────────────

@app.post("/api/profile/password")
def change_password(data: ChangePasswordRequest, request: Request):
    _require_csrf(request)
    uid  = _require_auth(request)
    user = _db.get_user_by_id(uid)
    if not _auth.verify_password(data.current_password, user["password_hash"]):
        raise HTTPException(400, "Ағымдағы құпиясөз қате.")
    _db.update_password(uid, _auth.hash_password(data.new_password))
    return {"ok": True}


# ── Direction / preferences ───────────────────────────────────────────────────

@app.get("/api/directions")
def list_directions():
    """Public: return all 14 directions so the frontend can render the modal."""
    return {"directions": _dir.DIRECTIONS}


@app.get("/api/preferences")
def get_preferences(request: Request):
    uid  = _require_auth(request)
    pref = _db.get_user_preferences(uid)
    if not pref:
        return {"direction_id": "", "subjects": [], "onboarding_completed": False}
    import json as _json
    try:
        subjects = _json.loads(pref["selected_subjects"]) if pref["selected_subjects"] else []
    except Exception:
        subjects = []
    return {
        "direction_id":          pref["selected_direction"] or "",
        "subjects":              subjects,
        "onboarding_completed":  bool(pref["onboarding_completed"]),
    }


@app.post("/api/preferences")
def save_preferences(data: DirectionRequest, request: Request):
    _require_csrf(request)
    uid = _require_auth(request)

    # Server-side: compute canonical subject list from direction_id
    subjects = _dir.subjects_for_direction(data.direction_id)
    _db.save_user_direction(uid, data.direction_id, subjects)
    return {"ok": True, "direction_id": data.direction_id, "subjects": subjects}



# ══════════════════════════════════════════════════════════════════════════════
# ADMIN API
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/admin/stats")
def admin_stats(request: Request):
    _require_admin(request)
    import json as _json
    # Count subjects/lessons/tests from subjects.js via node
    total_subjects = 10; total_lessons = 100; total_tests = 44
    try:
        import subprocess
        js_path = ROOT / "data" / "subjects.js"
        script  = js_path.read_text(encoding="utf-8") + """
console.log(JSON.stringify({
  subjects: SUBJECTS.length,
  lessons:  Object.values(LESSONS).reduce((s,a)=>s+a.length,0),
  tests:    Object.values(TESTS).reduce((s,a)=>s+a.length,0),
}));"""
        r = subprocess.run(["node","-e",script], capture_output=True, text=True, timeout=10)
        if r.returncode == 0:
            d = _json.loads(r.stdout.strip())
            total_subjects = d["subjects"]
            total_lessons  = d["lessons"]
            total_tests    = d["tests"]
    except Exception:
        pass

    return {
        "students":          _db.count_students(),
        "subjects":          total_subjects,
        "lessons":           total_lessons,
        "tests":             total_tests,
        "test_attempts":     _db.count_test_attempts(),
        "avg_score":         _db.avg_test_score(),
        "active_7d":         _db.count_active_students(7),
        "registrations_7d":  _db.registrations_per_day(7),
        "registrations_30d": _db.registrations_per_day(30),
        "activity_7d":       _db.activity_per_day(7),
        "activity_30d":      _db.activity_per_day(30),
    }


@app.get("/api/admin/users")
def admin_list_users(request: Request,
                     search: str = "", grade: str = "", direction: str = ""):
    _require_admin(request)
    users = _db.list_users(search=search, grade=grade, direction=direction)
    # Strip sensitive fields
    safe = []
    for u in users:
        safe.append({
            "id":                 u["id"],
            "first_name":         u["first_name"],
            "last_name":          u["last_name"],
            "email":              u["email"],
            "grade":              u["grade"],
            "is_active":          bool(u["is_active"]),
            "created_at":         u["created_at"],
            "avatar_path":        u["avatar_path"] or "",
            "selected_direction": u["selected_direction"] or "",
        })
    return safe


@app.get("/api/admin/users/{user_id}")
def admin_get_user(user_id: int, request: Request):
    _require_admin(request)
    row = _db.get_student_detail(user_id)
    if not row:
        raise HTTPException(404, "Пайдаланушы табылмады.")
    import json as _json
    try:
        subjects = _json.loads(row["selected_subjects"]) if row.get("selected_subjects") else []
    except Exception:
        subjects = []
    results = _db.get_test_results(user_id)
    for r in results:
        try: r["answers"]         = _json.loads(r["answers"])
        except Exception: r["answers"] = []
        try: r["wrong_questions"] = _json.loads(r["wrong_questions"])
        except Exception: r["wrong_questions"] = []
    return {
        "id":                 row["id"],
        "first_name":         row["first_name"],
        "last_name":          row["last_name"],
        "email":              row["email"],
        "grade":              row["grade"],
        "is_active":          bool(row["is_active"]),
        "created_at":         row["created_at"],
        "avatar_path":        row["avatar_path"] or "",
        "selected_direction": row["selected_direction"] or "",
        "selected_subjects":  subjects,
        "test_results":       results,
        "progress":           _db.get_progress_stats(user_id),
    }


@app.post("/api/admin/users/{user_id}/block")
def admin_block_user(user_id: int, request: Request):
    _require_csrf(request)
    admin_uid = _require_admin(request)
    if user_id == admin_uid:
        raise HTTPException(400, "Өзіңізді блоктай алмайсыз.")
    user = _db.get_user_by_id(user_id)
    if not user:
        raise HTTPException(404, "Пайдаланушы табылмады.")
    _db.set_user_active(user_id, False)
    _db.add_audit(admin_uid, "block_user", f"user:{user_id}",
                  f"{user['email']} блокталды")
    return {"ok": True}


@app.post("/api/admin/users/{user_id}/unblock")
def admin_unblock_user(user_id: int, request: Request):
    _require_csrf(request)
    admin_uid = _require_admin(request)
    user = _db.get_user_by_id(user_id)
    if not user:
        raise HTTPException(404, "Пайдаланушы табылмады.")
    _db.set_user_active(user_id, True)
    _db.add_audit(admin_uid, "unblock_user", f"user:{user_id}",
                  f"{user['email']} блоктан шығарылды")
    return {"ok": True}


@app.get("/api/admin/audit")
def admin_audit(request: Request):
    _require_admin(request)
    return _db.get_audit_log(200)




# ══════════════════════════════════════════════════════════════════════════════
# STUDENT CONTENT API  (read-only; correct answers never sent to client)
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/subjects")
def api_list_subjects(request: Request):
    """Return published subjects with lesson/test counts."""
    _require_auth(request)
    subjects = _db.list_subjects(include_archived=False)
    # attach counts
    conn = _db.get_conn()
    for s in subjects:
        s["lesson_count"] = conn.execute(
            "SELECT COUNT(*) FROM lessons WHERE subject_id=? AND is_published=1",
            (s["id"],)
        ).fetchone()[0]
        s["test_count"] = conn.execute(
            "SELECT COUNT(*) FROM tests WHERE subject_id=? AND is_published=1",
            (s["id"],)
        ).fetchone()[0]
    conn.close()
    return subjects


@app.get("/api/subjects/{subject_key}/lessons")
def api_list_lessons(subject_key: str, request: Request):
    _require_auth(request)
    subject = _db.get_subject_by_key(subject_key)
    if not subject or subject["is_archived"]:
        raise HTTPException(404, "Пән табылмады.")
    lessons = _db.list_lessons(subject["id"], include_unpublished=False)
    # Return minimal fields — no content (fetched separately)
    return [{"id": l["id"], "lesson_key": l["lesson_key"], "title": l["title"],
             "sort_order": l["sort_order"]} for l in lessons]


@app.get("/api/lessons/{lesson_id}")
def api_get_lesson(lesson_id: int, request: Request):
    _require_auth(request)
    lesson = _db.get_lesson(lesson_id)
    if not lesson or not lesson["is_published"]:
        raise HTTPException(404, "Сабақ табылмады.")
    return {"id": lesson["id"], "lesson_key": lesson["lesson_key"],
            "title": lesson["title"], "content": lesson["content"]}


@app.get("/api/subjects/{subject_key}/tests")
def api_list_tests(subject_key: str, request: Request):
    _require_auth(request)
    subject = _db.get_subject_by_key(subject_key)
    if not subject:
        raise HTTPException(404, "Пән табылмады.")
    tests = _db.list_tests(subject["id"])
    return [{"id": t["id"], "test_key": t["test_key"], "title": t["title"],
             "question_count": _db.get_conn().execute(
                 "SELECT COUNT(*) FROM questions WHERE test_id=?", (t["id"],)
             ).fetchone()[0],
             "duration_sec": t["duration_sec"]}
            for t in tests if t["is_published"]]


@app.get("/api/tests/{test_id}/questions")
def api_get_test_questions(test_id: int, request: Request):
    """Return questions WITHOUT correct answers."""
    _require_auth(request)
    t = _db.get_test_with_questions(test_id, include_correct=False)
    if not t:
        raise HTTPException(404, "Тест табылмады.")
    return {"id": t["id"], "test_key": t["test_key"], "title": t["title"],
            "duration_sec": t["duration_sec"], "questions": t["questions"]}


@app.post("/api/tests/{test_id}/submit")
async def api_submit_test(test_id: int, request: Request):
    """Score answers server-side. Client sends list of chosen indices."""
    _require_csrf(request)
    uid = _require_auth(request)
    data = json.loads(await request.body())
    chosen    = data.get("chosen", [])    # list[int]
    time_taken= data.get("time_taken", 0)

    result = _db.score_submission(test_id, chosen)

    # Build detailed answer list for result display
    conn = _db.get_conn()
    qs   = conn.execute(
        "SELECT text, option_a, option_b, option_c, option_d, correct_idx, explanation "
        "FROM questions WHERE test_id=? ORDER BY sort_order, id",
        (test_id,)
    ).fetchall()
    t_row = conn.execute("SELECT test_key, title, subject_id FROM tests t "
                         "JOIN subjects s ON s.id=t.subject_id WHERE t.id=?",
                         (test_id,)).fetchone()
    conn.close()

    answers = []
    for i, q in enumerate(qs):
        c   = chosen[i] if i < len(chosen) else -1
        ok  = (c == q["correct_idx"])
        answers.append({
            "questionText": q["text"],
            "chosen":       c,
            "correct":      q["correct_idx"],
            "isCorrect":    ok,
            "options":      [q["option_a"], q["option_b"], q["option_c"], q["option_d"]],
            "explanation":  q["explanation"],
        })

    test_key     = t_row["test_key"]   if t_row else str(test_id)
    subject_key  = t_row["subject_id"] if t_row else ""
    test_title   = t_row["title"]      if t_row else ""

    # Resolve subject_key from subject_id FK
    if t_row:
        sk = _db.get_conn().execute(
            "SELECT subject_key FROM subjects WHERE id=?", (t_row["subject_id"],)
        ).fetchone()
        subject_key = sk["subject_key"] if sk else str(t_row["subject_id"])

    rid = _db.save_test_result(
        user_id        = uid,
        test_id        = test_key,
        test_title     = test_title,
        subject_id     = subject_key,
        score          = result["score"],
        total          = result["total"],
        answers        = json.dumps(answers),
        wrong_questions= json.dumps(result["wrong"]),
        time_taken     = time_taken,
    )
    return {
        "ok":           True,
        "id":           rid,
        "score":        result["score"],
        "total":        result["total"],
        "answers":      answers,
        "wrong":        result["wrong"],
        "time_taken":   time_taken,
        "test_id":      test_key,
        "test_title":   test_title,
        "subject_id":   subject_key,
        "timestamp":    __import__("datetime").datetime.utcnow().isoformat(),
    }

# ══════════════════════════════════════════════════════════════════════════════
# ADMIN — CONTENT APIs
# ══════════════════════════════════════════════════════════════════════════════

# ── Subjects ──────────────────────────────────────────────────────────────────

@app.get("/api/admin/subjects")
def admin_list_subjects(request: Request, archived: int = 0):
    _require_admin(request)
    return _db.list_subjects(include_archived=bool(archived))


@app.put("/api/admin/subjects/{subject_id}")
async def admin_update_subject(subject_id: int, request: Request):
    _require_csrf(request)
    admin_uid = _require_admin(request)
    import json as _j
    data = _j.loads(await request.body())
    _db.update_subject(
        subject_id,
        name        = data.get("name", ""),
        icon        = data.get("icon", ""),
        color       = data.get("color", "#7C3AED"),
        description = data.get("description", ""),
    )
    _db.add_audit(admin_uid, "update_subject", f"subject:{subject_id}", data.get("name",""))
    return {"ok": True}


@app.post("/api/admin/subjects/{subject_id}/archive")
def admin_archive_subject(subject_id: int, request: Request):
    _require_csrf(request)
    admin_uid = _require_admin(request)
    _db.set_subject_archived(subject_id, True)
    _db.add_audit(admin_uid, "archive_subject", f"subject:{subject_id}")
    return {"ok": True}


@app.post("/api/admin/subjects/{subject_id}/unarchive")
def admin_unarchive_subject(subject_id: int, request: Request):
    _require_csrf(request)
    admin_uid = _require_admin(request)
    _db.set_subject_archived(subject_id, False)
    _db.add_audit(admin_uid, "unarchive_subject", f"subject:{subject_id}")
    return {"ok": True}


# ── Lessons ───────────────────────────────────────────────────────────────────

@app.get("/api/admin/subjects/{subject_id}/lessons")
def admin_list_lessons(subject_id: int, request: Request):
    _require_admin(request)
    return _db.list_lessons(subject_id)


@app.put("/api/admin/lessons/{lesson_id}")
async def admin_update_lesson(lesson_id: int, request: Request):
    _require_csrf(request)
    admin_uid = _require_admin(request)
    import json as _j
    data = _j.loads(await request.body())
    _db.update_lesson(
        lesson_id,
        title       = data.get("title", ""),
        content     = data.get("content", ""),
        sort_order  = data.get("sort_order", 0),
        is_published= data.get("is_published", 1),
    )
    _db.add_audit(admin_uid, "update_lesson", f"lesson:{lesson_id}", data.get("title",""))
    return {"ok": True}


@app.get("/api/admin/lessons/{lesson_id}")
def admin_get_lesson(lesson_id: int, request: Request):
    _require_admin(request)
    row = _db.get_lesson(lesson_id)
    if not row:
        raise HTTPException(404, "Сабақ табылмады.")
    return row


# ── Tests ─────────────────────────────────────────────────────────────────────

@app.get("/api/admin/subjects/{subject_id}/tests")
def admin_list_tests(subject_id: int, request: Request):
    _require_admin(request)
    tests = _db.list_tests(subject_id)
    for t in tests:
        t["stats"] = _db.get_test_stats(t["id"])
    return tests


@app.get("/api/admin/tests/{test_id}")
def admin_get_test(test_id: int, request: Request):
    _require_admin(request)
    t = _db.get_test_with_questions(test_id, include_correct=True)
    if not t:
        raise HTTPException(404, "Тест табылмады.")
    t["stats"] = _db.get_test_stats(test_id)
    return t


@app.put("/api/admin/tests/{test_id}")
async def admin_update_test(test_id: int, request: Request):
    _require_csrf(request)
    admin_uid = _require_admin(request)
    import json as _j
    data = _j.loads(await request.body())
    _db.update_test(
        test_id,
        title        = data.get("title", ""),
        duration_sec = data.get("duration_sec", 0),
        is_published = data.get("is_published", 1),
    )
    # Replace questions if provided
    questions = data.get("questions")
    if questions is not None:
        _db.delete_test_questions(test_id)
        for i, q in enumerate(questions):
            _db.upsert_question(
                test_id     = test_id,
                sort_order  = i,
                text        = q.get("text", ""),
                options     = q.get("options", ["","","",""]),
                correct_idx = q.get("correct", 0),
                explanation = q.get("explanation", ""),
            )
    _db.add_audit(admin_uid, "update_test", f"test:{test_id}", data.get("title",""))
    return {"ok": True}


# ── Results (admin view) ──────────────────────────────────────────────────────

@app.get("/api/admin/results")
def admin_results(request: Request, subject_id: str = "", direction: str = "",
                  date_from: str = "", date_to: str = "", limit: int = 200):
    _require_admin(request)
    conn = _db.get_conn()
    sql  = """
        SELECT tr.id, tr.user_id, tr.test_id, tr.test_title, tr.subject_id,
               tr.score, tr.total, tr.time_taken, tr.completed_at,
               u.first_name, u.last_name, u.email,
               p.selected_direction
        FROM test_results tr
        JOIN users u ON u.id = tr.user_id
        LEFT JOIN user_preferences p ON p.user_id = tr.user_id
        WHERE 1=1
    """
    params: list = []
    if subject_id:
        sql += " AND tr.subject_id=?"; params.append(subject_id)
    if direction:
        sql += " AND p.selected_direction=?"; params.append(direction)
    if date_from:
        sql += " AND tr.completed_at >= ?"; params.append(date_from)
    if date_to:
        sql += " AND tr.completed_at <= ?"; params.append(date_to + " 23:59:59")
    sql += " ORDER BY tr.completed_at DESC LIMIT ?"
    params.append(limit)
    rows = conn.execute(sql, params).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ── AI Analytics ──────────────────────────────────────────────────────────────

@app.get("/api/admin/ai/status")
def admin_ai_status(request: Request):
    _require_admin(request)
    try:
        resp = requests.get("http://127.0.0.1:11434/api/tags", timeout=3)
        return {"available": resp.status_code == 200, "model": MODEL}
    except Exception:
        return {"available": False, "model": MODEL}


@app.get("/api/admin/ai/analytics")
def admin_ai_analytics(request: Request):
    _require_admin(request)
    # Build weak-topic analysis from real DB data (no PII to AI)
    conn = _db.get_conn()
    # Subject-level averages
    subject_rows = conn.execute("""
        SELECT subject_id,
               COUNT(*) as attempts,
               AVG(CAST(score AS REAL)/total*100) as avg_pct
        FROM test_results GROUP BY subject_id
        ORDER BY avg_pct ASC
    """).fetchall()
    conn.close()

    subject_stats = [
        {"subject_id": r["subject_id"],
         "attempts":   r["attempts"],
         "avg_pct":    round(r["avg_pct"] or 0, 1)}
        for r in subject_rows
    ]

    ai_enabled = _db.get_setting("ai_enabled", "1") == "1"
    ai_insight  = None

    if ai_enabled and subject_stats:
        # Only send aggregated stats (no names/emails)
        weak = subject_stats[:3]  # bottom 3 by score
        prompt = (
            "Analyze aggregated student performance data. "
            "For each subject provide a brief recommendation in Kazakh (1 sentence). "
            "Data (subject_id, avg_score%): " +
            json.dumps([{"id":s["subject_id"],"avg":s["avg_pct"]} for s in weak])
        )
        try:
            resp = requests.post(
                OLLAMA_URL,
                json={"model": MODEL, "prompt": prompt,
                      "stream": False, "options": {"temperature": 0.3}},
                timeout=20
            )
            if resp.status_code == 200:
                ai_insight = resp.json().get("response", "")
        except Exception:
            pass

    return {
        "subject_stats": subject_stats,
        "ai_insight":    ai_insight,
        "ai_enabled":    ai_enabled,
    }


# ── App Settings ──────────────────────────────────────────────────────────────

@app.get("/api/admin/settings")
def admin_get_settings(request: Request):
    _require_admin(request)
    return _db.get_all_settings()


@app.put("/api/admin/settings")
async def admin_update_settings(request: Request):
    _require_csrf(request)
    admin_uid = _require_admin(request)
    import json as _j
    data = _j.loads(await request.body())
    allowed = {"platform_name", "platform_description",
               "registration_enabled", "ai_enabled"}
    for key, val in data.items():
        if key in allowed:
            _db.set_setting(key, str(val))
    _db.add_audit(admin_uid, "update_settings", "", str(list(data.keys())))
    return {"ok": True}


# ── Static file serving ───────────────────────────────────────────────────────

# Serve user-uploaded avatars
app.mount("/uploads", StaticFiles(directory=str(ROOT / "uploads")), name="uploads")

for _folder in ("css", "js", "data"):
    app.mount(
        "/" + _folder,
        StaticFiles(directory=str(ROOT / _folder)),
        name=_folder,
    )


@app.get("/academy.png")
def academy_png():
    img = ROOT / "academy.png"
    if not img.exists():
        raise HTTPException(404, "academy.png not found")
    return FileResponse(str(img), media_type="image/png")


@app.get("/hero-bg.png")
def hero_bg_png():
    img = ROOT / "hero-bg.png"
    if not img.exists():
        raise HTTPException(404, "hero-bg.png not found")
    return FileResponse(str(img), media_type="image/png")


@app.get("/admin")
@app.get("/admin/")
def admin_page(request: Request):
    # Students who navigate to /admin are sent back to the student SPA
    uid = _get_current_user_id(request)
    if uid and _db.get_user_role(uid) != "admin":
        from fastapi.responses import RedirectResponse
        return RedirectResponse("/", status_code=302)
    # Unauthenticated users get the admin HTML (admin.js will show the access-denied screen)
    return FileResponse(str(ROOT / "admin.html"))


@app.get("/")
def index(request: Request):
    # If an admin visits the student SPA, redirect them to the admin panel
    uid = _get_current_user_id(request)
    if uid and _db.get_user_role(uid) == "admin":
        from fastapi.responses import RedirectResponse
        return RedirectResponse("/admin", status_code=302)
    return FileResponse(str(ROOT / "index.html"))
