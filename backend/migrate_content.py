#!/usr/bin/env python3
"""
migrate_content.py — imports subjects, lessons, tests and questions from
data/subjects.js into SQLite. Safe to re-run (upserts, no data loss).
Creates a timestamped backup of the DB before migrating.
"""
import sys, os, json, shutil, subprocess
from datetime import datetime
from pathlib import Path

sys.path.insert(0, os.path.dirname(__file__))
import database as db

ROOT = Path(__file__).resolve().parent.parent

def backup_db():
    src  = db.DB_PATH
    if not src.exists():
        return
    ts   = datetime.now().strftime("%Y%m%d_%H%M%S")
    dest = src.parent / f"database_backup_{ts}.db"
    shutil.copy2(src, dest)
    print(f"  Backup: {dest.name}")

def load_subjects_js() -> dict:
    """Execute subjects.js with node and extract SUBJECTS/LESSONS/TESTS."""
    js_path = ROOT / "data" / "subjects.js"
    script  = js_path.read_text(encoding="utf-8") + """
console.log(JSON.stringify({
  subjects:  SUBJECTS,
  lessons:   LESSONS,
  tests:     TESTS,
}));
"""
    result = subprocess.run(
        ["node", "-e", script],
        capture_output=True, text=True, timeout=30
    )
    if result.returncode != 0:
        print("node error:", result.stderr[:500])
        sys.exit(1)
    return json.loads(result.stdout.strip())


def migrate():
    print("\n═══════════════════════════════════════════")
    print("  Qadam Academy — Content Migration")
    print("═══════════════════════════════════════════\n")

    print("1. Backup …")
    backup_db()

    print("2. Init DB tables …")
    db.init_db()
    db.init_content_tables()

    print("3. Loading subjects.js …")
    data = load_subjects_js()

    subjects = data["subjects"]
    lessons  = data["lessons"]   # dict: subjectKey → list
    tests    = data["tests"]     # dict: subjectKey → list

    total_lessons = 0
    total_tests   = 0
    total_qs      = 0

    for i, s in enumerate(subjects):
        key   = s["id"]
        sid   = db.upsert_subject(
            subject_key = key,
            name        = s.get("name", key),
            icon        = s.get("icon", ""),
            color       = s.get("color", "#7C3AED"),
            description = s.get("description", ""),
            sort_order  = i,
        )

        # Lessons
        for j, lsn in enumerate(lessons.get(key, [])):
            db.upsert_lesson(
                subject_id  = sid,
                lesson_key  = lsn["id"],
                title       = lsn.get("title", ""),
                content     = lsn.get("content", ""),
                sort_order  = lsn.get("order", j),
            )
            total_lessons += 1

        # Tests + Questions
        for t in tests.get(key, []):
            tid = db.upsert_test(
                subject_id   = sid,
                test_key     = t["id"],
                title        = t.get("title", ""),
                duration_sec = 0,
            )
            # Replace questions completely (idempotent)
            db.delete_test_questions(tid)
            for qi, q in enumerate(t.get("questions", [])):
                opts = q.get("options", ["","","",""])
                db.upsert_question(
                    test_id     = tid,
                    sort_order  = qi,
                    text        = q.get("text", ""),
                    options     = opts,
                    correct_idx = q.get("correct", 0),
                    explanation = q.get("explanation", ""),
                )
                total_qs += 1
            total_tests += 1

        print(f"  ✅  {s['name']:30s}  {len(lessons.get(key,[]))} lessons  "
              f"{len(tests.get(key,[]))} tests")

    print(f"\n4. Done!")
    print(f"   Subjects : {len(subjects)}")
    print(f"   Lessons  : {total_lessons}")
    print(f"   Tests    : {total_tests}")
    print(f"   Questions: {total_qs}\n")


if __name__ == "__main__":
    migrate()
