"""
models.py — Pydantic request/response models for Qadam Academy API.
"""
import re
from typing import List, Optional, Any
from pydantic import BaseModel, Field, field_validator


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
ALLOWED_GRADES = {"10-сынып", "11-сынып", "Мектеп түлегі"}


class RegisterRequest(BaseModel):
    first_name: str = Field(min_length=1, max_length=60)
    last_name:  str = Field(min_length=1, max_length=60)
    email:      str = Field(min_length=5, max_length=120)
    grade:      str
    password:   str = Field(min_length=8, max_length=128)
    password_confirm: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        if not EMAIL_RE.match(v.strip()):
            raise ValueError("Электрондық пошта дұрыс енгізілмеген.")
        return v.strip().lower()

    @field_validator("grade")
    @classmethod
    def validate_grade(cls, v: str) -> str:
        if v not in ALLOWED_GRADES:
            raise ValueError("Сыныпты дұрыс таңдаңыз.")
        return v

    @field_validator("password_confirm")
    @classmethod
    def passwords_match(cls, v: str, info: Any) -> str:
        pwd = info.data.get("password", "")
        if v != pwd:
            raise ValueError("Құпиясөздер сәйкес келмейді.")
        return v


class LoginRequest(BaseModel):
    email:       str = Field(min_length=1, max_length=120)
    password:    str = Field(min_length=1, max_length=128)
    remember_me: bool = False


class ProfileUpdateRequest(BaseModel):
    first_name: str = Field(min_length=1, max_length=60)
    last_name:  str = Field(min_length=1, max_length=60)
    grade:      str

    @field_validator("grade")
    @classmethod
    def validate_grade(cls, v: str) -> str:
        if v not in ALLOWED_GRADES:
            raise ValueError("Сыныпты дұрыс таңдаңыз.")
        return v


class LessonProgressRequest(BaseModel):
    subject_id: str = Field(min_length=1, max_length=60)
    lesson_id:  str = Field(min_length=1, max_length=60)


class TestResultRequest(BaseModel):
    test_id:        str  = Field(min_length=1, max_length=80)
    test_title:     str  = Field(max_length=200, default="")
    subject_id:     str  = Field(min_length=1, max_length=60)
    answers:        List[Any] = Field(default_factory=list)
    time_taken:     int  = Field(ge=0, default=0)


class DirectionRequest(BaseModel):
    direction_id: str = Field(min_length=1, max_length=60)
    # subjects is computed server-side from direction_id; client sends []
    subjects: List[str] = Field(default_factory=list)

    @field_validator("direction_id")
    @classmethod
    def validate_direction(cls, v: str) -> str:
        from directions import VALID_DIRECTION_IDS
        if v not in VALID_DIRECTION_IDS:
            raise ValueError("Жарамсыз бағыт.")
        return v


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password:     str = Field(min_length=8, max_length=128)
    confirm_password: str

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v: str, info: Any) -> str:
        if v != info.data.get("new_password", ""):
            raise ValueError("Құпиясөздер сәйкес келмейді.")
        return v
