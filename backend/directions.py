"""
directions.py — ҰБТ profile directions and their subject compositions.
3 mandatory subjects + 2 profile subjects for every standard direction.
Creative direction is a special case.
"""
from typing import Dict, List

# Mandatory for all standard directions
MANDATORY = ["reading_lit", "math_lit", "history"]

# All directions: id → (label_kz, [profile_subject_id, profile_subject_id])
# Subject IDs must exist in data/subjects.js or the new subjects added below.
DIRECTIONS: List[Dict] = [
    {"id": "bio_geo",         "label": "Биология — География",
     "profile": ["biology", "geography"]},
    {"id": "bio_chem",        "label": "Биология — Химия",
     "profile": ["biology", "chemistry"]},
    {"id": "world_hist_geo",  "label": "Дүниежүзі тарихы — География",
     "profile": ["world_history", "geography"]},
    {"id": "world_hist_law",  "label": "Дүниежүзі тарихы — Құқық негіздері",
     "profile": ["world_history", "law"]},
    {"id": "geo_eng",         "label": "География — Шет тілі",
     "profile": ["geography", "english"]},
    {"id": "eng_world_hist",  "label": "Шет тілі — Дүниежүзі тарихы",
     "profile": ["english", "world_history"]},
    {"id": "kaz_lang_lit",    "label": "Қазақ тілі — Қазақ әдебиеті",
     "profile": ["kazakh_lang", "kazakh_lit"]},
    {"id": "kaz_rus_lang_lit","label": "Қазақ/орыс тілі — Қазақ/орыс әдебиеті",
     "profile": ["kazakh_lang", "russian_lit"]},
    {"id": "math_geo",        "label": "Математика — География",
     "profile": ["math", "geography"]},
    {"id": "math_inf",        "label": "Математика — Информатика",
     "profile": ["math", "informatics"]},
    {"id": "math_phys",       "label": "Математика — Физика",
     "profile": ["math", "physics"]},
    {"id": "rus_lang_lit",    "label": "Орыс тілі — Орыс әдебиеті",
     "profile": ["russian_lang", "russian_lit"]},
    {"id": "creative",        "label": "Шығармашылық емтихан — Шығармашылық емтихан",
     "profile": [], "is_creative": True},
    {"id": "chem_phys",       "label": "Химия — Физика",
     "profile": ["chemistry", "physics"]},
]

VALID_DIRECTION_IDS = {d["id"] for d in DIRECTIONS}


def subjects_for_direction(direction_id: str) -> List[str]:
    """Return the full subject list for a direction (mandatory + profile)."""
    for d in DIRECTIONS:
        if d["id"] == direction_id:
            if d.get("is_creative"):
                # Creative: only the 3 mandatory subjects
                return list(MANDATORY)
            return list(MANDATORY) + d["profile"]
    return list(MANDATORY)


def get_direction(direction_id: str) -> Dict:
    for d in DIRECTIONS:
        if d["id"] == direction_id:
            return d
    return {}
