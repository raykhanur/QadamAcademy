#!/usr/bin/env python3
"""
create_admin.py — CLI script to create an admin account for Qadam Academy.
Run from the backend/ directory:
    python create_admin.py

Prompts for name, email, and password securely (password not echoed).
Never stores the plaintext password.
"""
import sys
import os
import getpass
import re

sys.path.insert(0, os.path.dirname(__file__))

import database as db
import auth as _auth

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

def main():
    print("\n══════════════════════════════════════════")
    print("   Qadam Academy — Администратор жасау")
    print("══════════════════════════════════════════\n")

    db.init_db()

    first_name = input("Аты       : ").strip()
    last_name  = input("Тегі      : ").strip()
    email      = input("Email     : ").strip().lower()
    grade      = "admin"

    if not first_name or not last_name:
        print("❌ Аты мен тегі бос болмауы керек.")
        sys.exit(1)

    if not EMAIL_RE.match(email):
        print("❌ Email форматы дұрыс емес.")
        sys.exit(1)

    if db.get_user_by_email(email):
        print(f"❌ {email} бұрын тіркелген.")
        sys.exit(1)

    while True:
        password = getpass.getpass("Құпиясөз  : ")
        if len(password) < 8:
            print("   ⚠️  Кемінде 8 таңба болуы керек.")
            continue
        confirm = getpass.getpass("Растаңыз  : ")
        if password != confirm:
            print("   ⚠️  Құпиясөздер сәйкес келмейді.")
            continue
        break

    pw_hash = _auth.hash_password(password)
    uid = db.create_user(
        first_name=first_name,
        last_name=last_name,
        email=email,
        password_hash=pw_hash,
        grade=grade,
        role="admin",
    )
    print(f"\n✅ Администратор жасалды! ID={uid}, email={email}")
    print("   Сайтқа кіріп, /admin бетіне өтіңіз.\n")

if __name__ == "__main__":
    main()
