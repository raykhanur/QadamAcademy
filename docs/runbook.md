# Qadam Academy — Runbook

Күні: 07.12.2026
Нұсқа: 2.0

Бұл құжат жергілікті backend-ті іске қосу, статикалық жариялауды ажырату және CI №32 түріндегі ақауды тексеру тәртібін сипаттайды.

## 1. Жүйе құрамы

| Құрамдас | Қайда жұмыс істейді |
|---|---|
| HTML, CSS, JavaScript | Жергілікті сервер және GitHub Pages |
| FastAPI, SQLite, сессия, аватар, әкімші панелі | Тек жергілікті backend |
| Ollama, qwen2.5:3b | Тек жергілікті компьютерде, орнатылған болса |
| Базалық ұсыныс алгоритмі | Ollama қолжетімсіз болса, backend жауапты өзі береді |
| GitHub Pages | Статикалық жариялау. Толық backend мұнда жоқ |

Жергілікті мекенжай: http://127.0.0.1:8000
Статикалық сайт: https://raykhanur.github.io/QadamAcademy/

## 2. Жергілікті іске қосу

Ollama ЖИ демонстрациясы үшін ғана қажет. Backend онсыз да базалық алгоритмге өтеді.

```bash
ollama pull qwen2.5:3b
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

CI ортасы Python 3.11. Жергілікті 07.12.2026 тексеруі жобадағы venv арқылы Python 3.9-да өтті. Жаңа ортаны CI-мен сәйкестендіру үшін Python 3.11 қолданылады.

## 3. Дерекқор

SQLite файлы: `backend/database.db`.

11 кесте: `users`, `user_preferences`, `lesson_progress`, `test_results`, `sessions`, `audit_log`, `subjects`, `lessons`, `tests`, `questions`, `app_settings`.

Контентті қайта көшіру:

```bash
cd backend
python3 migrate_content.py
```

Скрипт көшіруден бұрын дерекқордың уақыт белгісі бар көшірмесін жасайды. Пайдаланушы дерекқорын құжаттама жұмысы кезінде өзгертуге болмайды.

Автотесттер `conftest.py` арқылы уақытша файл ашады. Олар `database.db` жолын ауыстырмауы керек.

## 4. Автотест

```bash
backend/venv/bin/python -m pytest backend/tests --tb=short -q
```

07.12.2026 жергілікті нәтиже: 94 passed, 0 failed, JUnit уақыты 6,303 секунд.

## 5. CI

Файл: `.github/workflows/ci.yml`
Атауы: Qadam Academy CI v2.1

| Job | Не істейді |
|---|---|
| Lint & Syntax Checks | Құрылым, JavaScript, HTML, Python синтаксисі |
| Backend Tests | 94 pytest, JUnit XML, артефакт |

Сапа қақпасы: lint сәтсіз болса, тест job-ы басталмайды.

Тексеру беті: https://github.com/raykhanur/QadamAcademy/actions

Соңғы сәтті CI: Pipeline №33, run `47926006879`, 62 секунд, commit `44ff0e5`.
Соңғы сәтті Pages: Deployment №34, run `47926006024`, 39 секунд.

## 6. Python нұсқасы табылмаса

Белгі: `Setup Python` қадамы failure, аннотацияда сұралған нұсқа Ubuntu runner-де жоқ екені жазылады.

07.12.2026 оқиғасы: Python 3.9 Ubuntu 26.04-те табылмады. Қолданылған түзету:

- runner: `ubuntu-24.04`;
- Python: `3.11`;
- өзгеріс commit `44ff0e5`;
- тексеру: Pipeline №33 success.

Бұл тәртіп орындалған түзетуді сипаттайды. Жаңа құпия немесе қолмен runner ішіне кіру қажет емес.

## 7. Pages және backend

Pages сайты ашылса, бұл статикалық файлдардың жарияланғанын көрсетеді. Тіркелу, SQLite, аватар және әкімші панелі үшін жергілікті uvicorn қажет.

CI failure Pages deployment-ті автоматты түрде тоқтатпайды. Мұны Pipeline №32 және сол commit-тің сәтті Pages deployment-і көрсетті. CI-ге байланған жариялау әлі жоспар.

## 8. ЖИ қолжетімсіз болса

`/api/recommend` Ollama жауап бермесе, `source: baseline` қайтарады. Пайдаланушыға жеке дерек жіберілмейді: сұраныста тақырып идентификаторы және сандық нәтиже бар.

## 9. Қалпына келтіру

07.12.2026 инцидентінде rollback орындалмады. Түзету алға бағытталған commit болды. Ескі CI v2.0 файлын қайтару Python 3.9 қатесін қайталайды.

Пайдаланушы дерекқорын қалпына келтіру қажет болса, `migrate_content.py` жасаған `database_backup_*.db` файлы қолданылады. Мұндай қалпына келтіру 07.12.2026 құжаттама тексеруінде жасалмады.

## 10. Хабарлау

Оқу жобасында жеке кезекші қызмет жоқ. Инцидент құжаты `docs/postmortem.md` файлына жазылады. Токен, құпиясөз және пайдаланушының жеке деректері журналға көшірілмейді.
