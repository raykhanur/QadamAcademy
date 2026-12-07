/**
 * api.js — Thin HTTP client for Qadam Academy FastAPI backend.
 * All requests are same-origin; cookies are sent automatically.
 * Falls back gracefully when the backend is unreachable (file:// mode).
 */

const API = (() => {

  const BASE = "";   // same-origin; works for both FastAPI and file://

  /** Read the CSRF double-submit cookie that the server sets on login. */
  function _csrfToken() {
    const m = document.cookie.match(/(?:^|;\s*)qa_csrf=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : "";
  }

  async function _req(method, path, body) {
    try {
      const mutating = ["POST","PUT","DELETE","PATCH"].includes(method.toUpperCase());
      const headers  = { "Content-Type": "application/json" };
      if (mutating) {
        const csrf = _csrfToken();
        if (csrf) headers["x-csrf-token"] = csrf;
      }
      const opts = { method, credentials: "include", headers };
      if (body !== undefined) opts.body = JSON.stringify(body);
      const res  = await fetch(BASE + path, opts);
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, status: res.status, data };
    } catch (_) {
      return { ok: false, status: 0, data: { detail: "Сервермен байланыс жоқ." } };
    }
  }

  // ── Auth ────────────────────────────────────────────────────────────────────

  async function register(payload) {
    return _req("POST", "/api/auth/register", payload);
  }

  async function login(payload) {
    return _req("POST", "/api/auth/login", payload);
  }

  async function logout() {
    return _req("POST", "/api/auth/logout");
  }

  async function me() {
    return _req("GET", "/api/auth/me");
  }

  // ── Profile ──────────────────────────────────────────────────────────────────

  async function getProfile() {
    return _req("GET", "/api/profile");
  }

  async function updateProfile(payload) {
    return _req("PUT", "/api/profile", payload);
  }

  // ── Progress ─────────────────────────────────────────────────────────────────

  async function getProgress() {
    return _req("GET", "/api/progress");
  }

  async function markLesson(subject_id, lesson_id) {
    return _req("POST", "/api/progress", { subject_id, lesson_id });
  }

  // ── Test results ──────────────────────────────────────────────────────────────

  async function getTestResults() {
    return _req("GET", "/api/test-results");
  }

  async function saveTestResult(payload) {
    return _req("POST", "/api/test-results", payload);
  }


  // ── Direction / preferences ──────────────────────────────────────────────

  async function getDirections() {
    return _req("GET", "/api/directions");
  }

  async function getPreferences() {
    return _req("GET", "/api/preferences");
  }

  async function savePreferences(direction_id) {
    return _req("POST", "/api/preferences", { direction_id, subjects: [] });
  }


  // ── Avatar ────────────────────────────────────────────────────────────────

  async function uploadAvatar(formData) {
    // File upload: no Content-Type header (browser sets multipart boundary)
    try {
      const csrf = _csrfToken();
      const headers = csrf ? { "x-csrf-token": csrf } : {};
      const res  = await fetch("/api/profile/avatar", {
        method: "POST", credentials: "include",
        headers, body: formData,
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, status: res.status, data };
    } catch (_) {
      return { ok: false, status: 0, data: { detail: "Сервермен байланыс жоқ." } };
    }
  }

  async function deleteAvatar() {
    return _req("DELETE", "/api/profile/avatar");
  }

  async function changePassword(payload) {
    return _req("POST", "/api/profile/password", payload);
  }

  async function getSubjectStats() {
    return _req("GET", "/api/progress/subjects");
  }


  // ── Student content (from SQLite) ────────────────────────────────────────

  async function getSubjects() {
    return _req("GET", "/api/subjects");
  }

  async function getLessons(subjectKey) {
    return _req("GET", `/api/subjects/${subjectKey}/lessons`);
  }

  async function getLesson(lessonId) {
    return _req("GET", `/api/lessons/${lessonId}`);
  }

  async function getSubjectTests(subjectKey) {
    return _req("GET", `/api/subjects/${subjectKey}/tests`);
  }

  async function getTestQuestions(testId) {
    return _req("GET", `/api/tests/${testId}/questions`);
  }

  async function submitTest(testId, chosen, timeTaken) {
    return _req("POST", `/api/tests/${testId}/submit`,
                { chosen, time_taken: timeTaken });
  }

  // ── Utility ──────────────────────────────────────────────────────────────────

  /** Returns true when running against FastAPI (not file://) */
  function hasBackend() {
    return window.location.protocol !== "file:";
  }

  return {
    register, login, logout, me,
    getProfile, updateProfile,
    getProgress, markLesson,
    getTestResults, saveTestResult,
    getDirections, getPreferences, savePreferences,
    uploadAvatar, deleteAvatar, changePassword,
    getSubjectStats,
    getSubjects, getLessons, getLesson, getSubjectTests, getTestQuestions, submitTest,
    hasBackend,
  };
})();
