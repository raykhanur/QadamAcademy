"""
database.py — SQLite initialisation and query helpers for Qadam Academy.
All SQL uses parameterised queries. Foreign-key enforcement is ON per connection.
"""
from typing import Optional, List

import sqlite3
import os
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "database.db"


def get_conn() -> sqlite3.Connection:
    """Return a connection with row_factory and FK enforcement enabled."""
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA journal_mode = WAL")
    return conn


def init_db() -> None:
    """Create all tables if they do not exist. Safe to call on every startup."""
    conn = get_conn()
    cur = conn.cursor()

    cur.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name  TEXT    NOT NULL,
            last_name   TEXT    NOT NULL,
            email       TEXT    NOT NULL UNIQUE COLLATE NOCASE,
            password_hash TEXT  NOT NULL,
            grade       TEXT    NOT NULL DEFAULT '',
            created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
            updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS user_preferences (
            user_id              INTEGER PRIMARY KEY
                                 REFERENCES users(id) ON DELETE CASCADE,
            selected_direction   TEXT    DEFAULT '',
            selected_subjects    TEXT    DEFAULT '[]',
            onboarding_completed INTEGER NOT NULL DEFAULT 0,
            updated_at           TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS lesson_progress (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            subject_id   TEXT    NOT NULL,
            lesson_id    TEXT    NOT NULL,
            completed    INTEGER NOT NULL DEFAULT 1,
            completed_at TEXT    NOT NULL DEFAULT (datetime('now')),
            UNIQUE(user_id, lesson_id)
        );

        CREATE TABLE IF NOT EXISTS test_results (
            id             INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            test_id        TEXT    NOT NULL,
            test_title     TEXT    NOT NULL DEFAULT '',
            subject_id     TEXT    NOT NULL,
            score          INTEGER NOT NULL,
            total          INTEGER NOT NULL,
            answers        TEXT    NOT NULL DEFAULT '[]',
            wrong_questions TEXT   NOT NULL DEFAULT '[]',
            time_taken     INTEGER NOT NULL DEFAULT 0,
            completed_at   TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS sessions (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            token_hash  TEXT    NOT NULL UNIQUE,
            created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
            expires_at  TEXT    NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
        CREATE INDEX IF NOT EXISTS idx_lesson_user    ON lesson_progress(user_id);
        CREATE INDEX IF NOT EXISTS idx_results_user   ON test_results(user_id);
    """)

    # Safe migrations — add new columns if they don't exist
    for _migration in [
        "ALTER TABLE users ADD COLUMN avatar_path TEXT DEFAULT ''",
        "ALTER TABLE users ADD COLUMN role       TEXT NOT NULL DEFAULT 'student'",
        "ALTER TABLE users ADD COLUMN is_active  INTEGER NOT NULL DEFAULT 1",
    ]:
        try:
            cur.execute(_migration)
        except Exception:
            pass  # column already exists

    # Audit log table
    cur.executescript("""
        CREATE TABLE IF NOT EXISTS audit_log (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            admin_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            action     TEXT    NOT NULL,
            target     TEXT    NOT NULL DEFAULT '',
            detail     TEXT    NOT NULL DEFAULT '',
            created_at TEXT    NOT NULL DEFAULT (datetime('now'))
        );
        CREATE INDEX IF NOT EXISTS idx_audit_admin ON audit_log(admin_id);
    """)

    conn.commit()
    conn.close()


# ── Users ─────────────────────────────────────────────────────────────────────

def create_user(first_name: str, last_name: str, email: str,
                password_hash: str, grade: str, role: str = "student") -> int:
    conn = get_conn()
    cur = conn.execute(
        """INSERT INTO users (first_name, last_name, email, password_hash, grade, role)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (first_name.strip(), last_name.strip(), email.strip().lower(),
         password_hash, grade, role)
    )
    uid = cur.lastrowid
    conn.execute(
        "INSERT INTO user_preferences (user_id) VALUES (?)", (uid,)
    )
    conn.commit()
    conn.close()
    return uid


def get_user_by_email(email: str) -> Optional[sqlite3.Row]:
    conn = get_conn()
    row = conn.execute(
        "SELECT * FROM users WHERE email = ? COLLATE NOCASE", (email.strip(),)
    ).fetchone()
    conn.close()
    return row


def get_user_by_id(user_id: int) -> Optional[sqlite3.Row]:
    conn = get_conn()
    row = conn.execute(
        "SELECT * FROM users WHERE id = ?", (user_id,)
    ).fetchone()
    conn.close()
    return row


def update_user(user_id: int, first_name: str, last_name: str, grade: str) -> None:
    conn = get_conn()
    conn.execute(
        """UPDATE users SET first_name=?, last_name=?, grade=?,
           updated_at=datetime('now') WHERE id=?""",
        (first_name.strip(), last_name.strip(), grade, user_id)
    )
    conn.commit()
    conn.close()


# ── Sessions ──────────────────────────────────────────────────────────────────

def create_session(user_id: int, token_hash: str, expires_at: str) -> None:
    conn = get_conn()
    conn.execute(
        """INSERT INTO sessions (user_id, token_hash, expires_at)
           VALUES (?, ?, ?)""",
        (user_id, token_hash, expires_at)
    )
    conn.commit()
    conn.close()


def get_session(token_hash: str) -> Optional[sqlite3.Row]:
    conn = get_conn()
    row = conn.execute(
        """SELECT s.*, u.id as uid FROM sessions s
           JOIN users u ON u.id = s.user_id
           WHERE s.token_hash = ?
             AND s.expires_at > datetime('now')""",
        (token_hash,)
    ).fetchone()
    conn.close()
    return row


def delete_session(token_hash: str) -> None:
    conn = get_conn()
    conn.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
    conn.commit()
    conn.close()


def delete_expired_sessions() -> None:
    conn = get_conn()
    conn.execute("DELETE FROM sessions WHERE expires_at <= datetime('now')")
    conn.commit()
    conn.close()


# ── Lesson progress ───────────────────────────────────────────────────────────

def mark_lesson_complete(user_id: int, subject_id: str, lesson_id: str) -> None:
    conn = get_conn()
    conn.execute(
        """INSERT INTO lesson_progress (user_id, subject_id, lesson_id)
           VALUES (?, ?, ?)
           ON CONFLICT(user_id, lesson_id) DO UPDATE
           SET completed=1, completed_at=datetime('now')""",
        (user_id, subject_id, lesson_id)
    )
    conn.commit()
    conn.close()


def get_completed_lessons(user_id: int) -> List[str]:
    conn = get_conn()
    rows = conn.execute(
        "SELECT lesson_id FROM lesson_progress WHERE user_id=? AND completed=1",
        (user_id,)
    ).fetchall()
    conn.close()
    return [r["lesson_id"] for r in rows]


# ── Test results ──────────────────────────────────────────────────────────────

def save_test_result(user_id: int, test_id: str, test_title: str,
                     subject_id: str, score: int, total: int,
                     answers: str, wrong_questions: str, time_taken: int) -> int:
    conn = get_conn()
    cur = conn.execute(
        """INSERT INTO test_results
           (user_id, test_id, test_title, subject_id, score, total,
            answers, wrong_questions, time_taken)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (user_id, test_id, test_title, subject_id, score, total,
         answers, wrong_questions, time_taken)
    )
    rid = cur.lastrowid
    conn.commit()
    conn.close()
    return rid


def get_test_results(user_id: int) -> List[dict]:
    conn = get_conn()
    rows = conn.execute(
        """SELECT * FROM test_results WHERE user_id=?
           ORDER BY completed_at DESC""",
        (user_id,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_latest_test_result(user_id: int, test_id: str) -> Optional[dict]:
    conn = get_conn()
    row = conn.execute(
        """SELECT * FROM test_results WHERE user_id=? AND test_id=?
           ORDER BY completed_at DESC LIMIT 1""",
        (user_id, test_id)
    ).fetchone()
    conn.close()
    return dict(row) if row else None


# ── Progress stats ────────────────────────────────────────────────────────────

def get_progress_stats(user_id: int) -> dict:
    conn = get_conn()
    lesson_count = conn.execute(
        "SELECT COUNT(*) FROM lesson_progress WHERE user_id=? AND completed=1",
        (user_id,)
    ).fetchone()[0]
    test_count = conn.execute(
        "SELECT COUNT(DISTINCT test_id) FROM test_results WHERE user_id=?",
        (user_id,)
    ).fetchone()[0]
    avg_row = conn.execute(
        """SELECT AVG(CAST(score AS REAL)/total*100)
           FROM (SELECT test_id, MAX(score) as score, total
                 FROM test_results WHERE user_id=?
                 GROUP BY test_id)""",
        (user_id,)
    ).fetchone()[0]
    avg_score = round(avg_row) if avg_row is not None else 0
    conn.close()
    return {
        "lessons_completed": lesson_count,
        "tests_completed":   test_count,
        "avg_score":         avg_score,
    }


# ── User preferences (direction + subjects) ───────────────────────────────────

def get_user_preferences(user_id: int) -> Optional[dict]:
    conn = get_conn()
    row = conn.execute(
        "SELECT * FROM user_preferences WHERE user_id=?", (user_id,)
    ).fetchone()
    conn.close()
    return dict(row) if row else None


def save_user_direction(user_id: int, direction_id: str,
                        subjects: List[str]) -> None:
    import json as _json
    conn = get_conn()
    conn.execute(
        """UPDATE user_preferences
           SET selected_direction=?,
               selected_subjects=?,
               onboarding_completed=1,
               updated_at=datetime('now')
           WHERE user_id=?""",
        (direction_id, _json.dumps(subjects), user_id)
    )
    conn.commit()
    conn.close()


def get_subject_stats(user_id: int) -> List[dict]:
    """Per-subject: lessons completed, tests taken, best score."""
    conn = get_conn()
    rows = conn.execute(
        """SELECT subject_id,
                  COUNT(DISTINCT lesson_id)                        AS lessons_done
           FROM lesson_progress WHERE user_id=? AND completed=1
           GROUP BY subject_id""",
        (user_id,)
    ).fetchall()
    lesson_map = {r["subject_id"]: r["lessons_done"] for r in rows}

    rows2 = conn.execute(
        """SELECT subject_id,
                  COUNT(DISTINCT test_id)                          AS tests_done,
                  MAX(CAST(score AS REAL)/total*100)               AS best_score
           FROM test_results WHERE user_id=?
           GROUP BY subject_id""",
        (user_id,)
    ).fetchall()
    conn.close()
    test_map = {r["subject_id"]: {"tests_done": r["tests_done"],
                                   "best_score": round(r["best_score"] or 0)}
                for r in rows2}

    all_ids = set(list(lesson_map.keys()) + list(test_map.keys()))
    return [
        {
            "subject_id":    sid,
            "lessons_done":  lesson_map.get(sid, 0),
            "tests_done":    test_map.get(sid, {}).get("tests_done", 0),
            "best_score":    test_map.get(sid, {}).get("best_score", 0),
        }
        for sid in all_ids
    ]


# ── Avatar ────────────────────────────────────────────────────────────────────

def set_avatar_path(user_id: int, path: str) -> None:
    conn = get_conn()
    conn.execute(
        "UPDATE users SET avatar_path=?, updated_at=datetime('now') WHERE id=?",
        (path, user_id)
    )
    conn.commit()
    conn.close()


def get_avatar_path(user_id: int) -> str:
    conn = get_conn()
    row = conn.execute(
        "SELECT avatar_path FROM users WHERE id=?", (user_id,)
    ).fetchone()
    conn.close()
    return (row["avatar_path"] or "") if row else ""


# ── Password change ───────────────────────────────────────────────────────────

def update_password(user_id: int, new_hash: str) -> None:
    conn = get_conn()
    conn.execute(
        "UPDATE users SET password_hash=?, updated_at=datetime('now') WHERE id=?",
        (new_hash, user_id)
    )
    conn.commit()
    conn.close()


# ── Role & block helpers ──────────────────────────────────────────────────────

def get_user_role(user_id: int) -> str:
    conn = get_conn()
    row = conn.execute("SELECT role FROM users WHERE id=?", (user_id,)).fetchone()
    conn.close()
    return row["role"] if row else "student"


def is_user_active(user_id: int) -> bool:
    conn = get_conn()
    row = conn.execute("SELECT is_active FROM users WHERE id=?", (user_id,)).fetchone()
    conn.close()
    return bool(row["is_active"]) if row else False


def set_user_active(user_id: int, active: bool) -> None:
    conn = get_conn()
    conn.execute(
        "UPDATE users SET is_active=?, updated_at=datetime('now') WHERE id=?",
        (1 if active else 0, user_id)
    )
    if not active:
        # Invalidate all sessions for the blocked user immediately
        conn.execute("DELETE FROM sessions WHERE user_id=?", (user_id,))
    conn.commit()
    conn.close()


# ── Admin queries ─────────────────────────────────────────────────────────────

def list_users(search: str = "", grade: str = "", direction: str = "") -> List[dict]:
    conn = get_conn()
    sql = """
        SELECT u.id, u.first_name, u.last_name, u.email, u.grade,
               u.role, u.is_active, u.created_at, u.avatar_path,
               p.selected_direction
        FROM users u
        LEFT JOIN user_preferences p ON p.user_id = u.id
        WHERE u.role = 'student'
    """
    params: list = []
    if search:
        sql += " AND (u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)"
        s = f"%{search}%"
        params += [s, s, s]
    if grade:
        sql += " AND u.grade = ?"
        params.append(grade)
    if direction:
        sql += " AND p.selected_direction = ?"
        params.append(direction)
    sql += " ORDER BY u.created_at DESC"
    rows = conn.execute(sql, params).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def count_students() -> int:
    conn = get_conn()
    n = conn.execute("SELECT COUNT(*) FROM users WHERE role='student'").fetchone()[0]
    conn.close()
    return n


def count_active_students(days: int = 7) -> int:
    conn = get_conn()
    n = conn.execute(
        """SELECT COUNT(DISTINCT user_id) FROM test_results
           WHERE completed_at >= datetime('now', ?)""",
        (f"-{days} days",)
    ).fetchone()[0]
    conn.close()
    return n


def count_test_attempts() -> int:
    conn = get_conn()
    n = conn.execute("SELECT COUNT(*) FROM test_results").fetchone()[0]
    conn.close()
    return n


def avg_test_score() -> float:
    conn = get_conn()
    row = conn.execute(
        "SELECT AVG(CAST(score AS REAL)/total*100) FROM test_results"
    ).fetchone()[0]
    conn.close()
    return round(row or 0, 1)


def registrations_per_day(days: int = 30) -> List[dict]:
    conn = get_conn()
    rows = conn.execute(
        """SELECT date(created_at) AS day, COUNT(*) AS cnt
           FROM users WHERE role='student'
             AND created_at >= datetime('now', ?)
           GROUP BY day ORDER BY day""",
        (f"-{days} days",)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def activity_per_day(days: int = 30) -> List[dict]:
    conn = get_conn()
    rows = conn.execute(
        """SELECT date(completed_at) AS day, COUNT(DISTINCT user_id) AS cnt
           FROM test_results
           WHERE completed_at >= datetime('now', ?)
           GROUP BY day ORDER BY day""",
        (f"-{days} days",)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_student_detail(student_id: int) -> Optional[dict]:
    conn = get_conn()
    row = conn.execute(
        """SELECT u.*, p.selected_direction, p.selected_subjects
           FROM users u
           LEFT JOIN user_preferences p ON p.user_id = u.id
           WHERE u.id = ? AND u.role = 'student'""",
        (student_id,)
    ).fetchone()
    conn.close()
    return dict(row) if row else None


def count_active_admins() -> int:
    conn = get_conn()
    n = conn.execute(
        "SELECT COUNT(*) FROM users WHERE role='admin' AND is_active=1"
    ).fetchone()[0]
    conn.close()
    return n


# ── Audit log ─────────────────────────────────────────────────────────────────

def add_audit(admin_id: int, action: str, target: str = "", detail: str = "") -> None:
    conn = get_conn()
    conn.execute(
        "INSERT INTO audit_log (admin_id, action, target, detail) VALUES (?,?,?,?)",
        (admin_id, action, target, detail)
    )
    conn.commit()
    conn.close()


def get_audit_log(limit: int = 100) -> List[dict]:
    conn = get_conn()
    rows = conn.execute(
        """SELECT a.*, u.first_name||' '||u.last_name AS admin_name
           FROM audit_log a JOIN users u ON u.id = a.admin_id
           ORDER BY a.created_at DESC LIMIT ?""",
        (limit,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ══════════════════════════════════════════════════════════════════════════════
# CONTENT TABLES (subjects / lessons / tests / questions / settings)
# ══════════════════════════════════════════════════════════════════════════════

def init_content_tables() -> None:
    """Create content tables and app_settings. Safe to call repeatedly."""
    conn = get_conn()
    cur = conn.cursor()
    cur.executescript("""
        CREATE TABLE IF NOT EXISTS subjects (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            subject_key  TEXT    NOT NULL UNIQUE,
            name         TEXT    NOT NULL,
            icon         TEXT    NOT NULL DEFAULT '',
            color        TEXT    NOT NULL DEFAULT '#7C3AED',
            description  TEXT    NOT NULL DEFAULT '',
            is_archived  INTEGER NOT NULL DEFAULT 0,
            sort_order   INTEGER NOT NULL DEFAULT 0,
            created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
            updated_at   TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS lessons (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            subject_id   INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
            lesson_key   TEXT    NOT NULL,
            title        TEXT    NOT NULL,
            content      TEXT    NOT NULL DEFAULT '',
            sort_order   INTEGER NOT NULL DEFAULT 0,
            is_published INTEGER NOT NULL DEFAULT 1,
            created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
            updated_at   TEXT    NOT NULL DEFAULT (datetime('now')),
            UNIQUE(subject_id, lesson_key)
        );

        CREATE TABLE IF NOT EXISTS tests (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            subject_id   INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
            test_key     TEXT    NOT NULL,
            title        TEXT    NOT NULL,
            duration_sec INTEGER NOT NULL DEFAULT 0,
            is_published INTEGER NOT NULL DEFAULT 1,
            created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
            updated_at   TEXT    NOT NULL DEFAULT (datetime('now')),
            UNIQUE(subject_id, test_key)
        );

        CREATE TABLE IF NOT EXISTS questions (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            test_id      INTEGER NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
            sort_order   INTEGER NOT NULL DEFAULT 0,
            text         TEXT    NOT NULL,
            option_a     TEXT    NOT NULL DEFAULT '',
            option_b     TEXT    NOT NULL DEFAULT '',
            option_c     TEXT    NOT NULL DEFAULT '',
            option_d     TEXT    NOT NULL DEFAULT '',
            correct_idx  INTEGER NOT NULL DEFAULT 0,
            explanation  TEXT    NOT NULL DEFAULT '',
            created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS app_settings (
            key        TEXT PRIMARY KEY,
            value      TEXT NOT NULL DEFAULT '',
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_lessons_subject ON lessons(subject_id);
        CREATE INDEX IF NOT EXISTS idx_tests_subject   ON tests(subject_id);
        CREATE INDEX IF NOT EXISTS idx_questions_test  ON questions(test_id);
    """)

    # Default settings
    defaults = [
        ("platform_name",         "Qadam Academy"),
        ("platform_description",  "ҰБТ-ға дайындық платформасы"),
        ("registration_enabled",  "1"),
        ("ai_enabled",            "1"),
    ]
    for key, val in defaults:
        cur.execute(
            "INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)",
            (key, val)
        )

    conn.commit()
    conn.close()


# ── Subjects ──────────────────────────────────────────────────────────────────

def list_subjects(include_archived: bool = False) -> List[dict]:
    conn = get_conn()
    sql  = "SELECT * FROM subjects"
    if not include_archived:
        sql += " WHERE is_archived=0"
    sql += " ORDER BY sort_order, id"
    rows = conn.execute(sql).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_subject_by_key(key: str) -> Optional[dict]:
    conn = get_conn()
    row  = conn.execute("SELECT * FROM subjects WHERE subject_key=?", (key,)).fetchone()
    conn.close()
    return dict(row) if row else None


def upsert_subject(subject_key: str, name: str, icon: str, color: str,
                   description: str, sort_order: int = 0) -> int:
    conn = get_conn()
    cur  = conn.execute(
        """INSERT INTO subjects (subject_key, name, icon, color, description, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(subject_key) DO UPDATE SET
             name=excluded.name, icon=excluded.icon, color=excluded.color,
             description=excluded.description, sort_order=excluded.sort_order,
             updated_at=datetime('now')""",
        (subject_key, name, icon, color, description, sort_order)
    )
    conn.commit()
    sid = cur.lastrowid or conn.execute(
        "SELECT id FROM subjects WHERE subject_key=?", (subject_key,)
    ).fetchone()[0]
    conn.close()
    return sid


def set_subject_archived(subject_id: int, archived: bool) -> None:
    conn = get_conn()
    conn.execute(
        "UPDATE subjects SET is_archived=?, updated_at=datetime('now') WHERE id=?",
        (1 if archived else 0, subject_id)
    )
    conn.commit()
    conn.close()


def update_subject(subject_id: int, name: str, icon: str, color: str,
                   description: str) -> None:
    conn = get_conn()
    conn.execute(
        """UPDATE subjects SET name=?,icon=?,color=?,description=?,
           updated_at=datetime('now') WHERE id=?""",
        (name, icon, color, description, subject_id)
    )
    conn.commit()
    conn.close()


# ── Lessons ───────────────────────────────────────────────────────────────────

def list_lessons(subject_id: int, include_unpublished: bool = True) -> List[dict]:
    conn = get_conn()
    sql  = "SELECT * FROM lessons WHERE subject_id=?"
    if not include_unpublished:
        sql += " AND is_published=1"
    sql += " ORDER BY sort_order, id"
    rows = conn.execute(sql, (subject_id,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def upsert_lesson(subject_id: int, lesson_key: str, title: str,
                  content: str, sort_order: int = 0) -> int:
    conn = get_conn()
    cur  = conn.execute(
        """INSERT INTO lessons (subject_id, lesson_key, title, content, sort_order)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(subject_id, lesson_key) DO UPDATE SET
             title=excluded.title, content=excluded.content,
             sort_order=excluded.sort_order, updated_at=datetime('now')""",
        (subject_id, lesson_key, title, content, sort_order)
    )
    conn.commit()
    lid = cur.lastrowid or conn.execute(
        "SELECT id FROM lessons WHERE subject_id=? AND lesson_key=?",
        (subject_id, lesson_key)
    ).fetchone()[0]
    conn.close()
    return lid


def update_lesson(lesson_id: int, title: str, content: str,
                  sort_order: int, is_published: int) -> None:
    conn = get_conn()
    conn.execute(
        """UPDATE lessons SET title=?,content=?,sort_order=?,is_published=?,
           updated_at=datetime('now') WHERE id=?""",
        (title, content, sort_order, is_published, lesson_id)
    )
    conn.commit()
    conn.close()


def get_lesson(lesson_id: int) -> Optional[dict]:
    conn = get_conn()
    row  = conn.execute("SELECT * FROM lessons WHERE id=?", (lesson_id,)).fetchone()
    conn.close()
    return dict(row) if row else None


# ── Tests ─────────────────────────────────────────────────────────────────────

def list_tests(subject_id: int) -> List[dict]:
    conn = get_conn()
    rows = conn.execute(
        "SELECT * FROM tests WHERE subject_id=? ORDER BY id", (subject_id,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def upsert_test(subject_id: int, test_key: str, title: str,
                duration_sec: int = 0) -> int:
    conn = get_conn()
    cur  = conn.execute(
        """INSERT INTO tests (subject_id, test_key, title, duration_sec)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(subject_id, test_key) DO UPDATE SET
             title=excluded.title, duration_sec=excluded.duration_sec,
             updated_at=datetime('now')""",
        (subject_id, test_key, title, duration_sec)
    )
    conn.commit()
    tid = cur.lastrowid or conn.execute(
        "SELECT id FROM tests WHERE subject_id=? AND test_key=?",
        (subject_id, test_key)
    ).fetchone()[0]
    conn.close()
    return tid


def update_test(test_id: int, title: str, duration_sec: int,
                is_published: int) -> None:
    conn = get_conn()
    conn.execute(
        """UPDATE tests SET title=?,duration_sec=?,is_published=?,
           updated_at=datetime('now') WHERE id=?""",
        (title, duration_sec, is_published, test_id)
    )
    conn.commit()
    conn.close()


def get_test_with_questions(test_id: int,
                            include_correct: bool = False) -> Optional[dict]:
    conn = get_conn()
    test = conn.execute("SELECT * FROM tests WHERE id=?", (test_id,)).fetchone()
    if not test:
        conn.close()
        return None
    t    = dict(test)
    qs   = conn.execute(
        "SELECT * FROM questions WHERE test_id=? ORDER BY sort_order, id",
        (test_id,)
    ).fetchall()
    conn.close()
    questions = []
    for q in qs:
        qd = {
            "id":          q["id"],
            "text":        q["text"],
            "options":     [q["option_a"], q["option_b"], q["option_c"], q["option_d"]],
            "explanation": q["explanation"] if include_correct else "",
        }
        if include_correct:
            qd["correct"] = q["correct_idx"]
        questions.append(qd)
    t["questions"] = questions
    return t


def upsert_question(test_id: int, sort_order: int, text: str,
                    options: List[str], correct_idx: int,
                    explanation: str = "") -> int:
    while len(options) < 4:
        options.append("")
    conn = get_conn()
    cur  = conn.execute(
        """INSERT INTO questions
           (test_id, sort_order, text, option_a, option_b, option_c, option_d,
            correct_idx, explanation)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (test_id, sort_order, text,
         options[0], options[1], options[2], options[3],
         correct_idx, explanation)
    )
    conn.commit()
    qid = cur.lastrowid
    conn.close()
    return qid


def delete_test_questions(test_id: int) -> None:
    conn = get_conn()
    conn.execute("DELETE FROM questions WHERE test_id=?", (test_id,))
    conn.commit()
    conn.close()


def score_submission(test_id: int, chosen: List[int]) -> dict:
    """Server-side scoring: returns score, total, wrong list."""
    conn = get_conn()
    qs   = conn.execute(
        "SELECT id, text, correct_idx, explanation, option_a, option_b, option_c, option_d "
        "FROM questions WHERE test_id=? ORDER BY sort_order, id",
        (test_id,)
    ).fetchall()
    conn.close()
    score = 0
    wrong = []
    for i, q in enumerate(qs):
        c = chosen[i] if i < len(chosen) else -1
        if c == q["correct_idx"]:
            score += 1
        else:
            wrong.append({
                "questionText": q["text"],
                "chosenIndex":  c,
                "correctIndex": q["correct_idx"],
                "explanation":  q["explanation"],
                "options": [q["option_a"], q["option_b"], q["option_c"], q["option_d"]],
            })
    return {"score": score, "total": len(qs), "wrong": wrong}


def get_test_stats(test_id: int) -> dict:
    conn = get_conn()
    rows = conn.execute(
        """SELECT COUNT(*) as attempts,
                  AVG(CAST(score AS REAL)/total*100) as avg_pct,
                  MAX(CAST(score AS REAL)/total*100) as best_pct
           FROM test_results WHERE test_id=?""",
        (str(test_id),)   # test_id stored as string in test_results
    ).fetchone()
    conn.close()
    return {
        "attempts": rows["attempts"] or 0,
        "avg_pct":  round(rows["avg_pct"]  or 0, 1),
        "best_pct": round(rows["best_pct"] or 0, 1),
    }


# ── App settings ──────────────────────────────────────────────────────────────

def get_setting(key: str, default: str = "") -> str:
    conn = get_conn()
    row  = conn.execute("SELECT value FROM app_settings WHERE key=?", (key,)).fetchone()
    conn.close()
    return row["value"] if row else default


def set_setting(key: str, value: str) -> None:
    conn = get_conn()
    conn.execute(
        """INSERT INTO app_settings (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value=excluded.value,
           updated_at=datetime('now')""",
        (key, value)
    )
    conn.commit()
    conn.close()


def get_all_settings() -> dict:
    conn = get_conn()
    rows = conn.execute("SELECT key, value FROM app_settings").fetchall()
    conn.close()
    return {r["key"]: r["value"] for r in rows}
