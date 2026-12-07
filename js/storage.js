/**
 * storage.js — Hybrid storage layer for Qadam Academy.
 *
 * When the backend is reachable (FastAPI mode):
 *   - User identity and progress come from the server session / SQLite.
 *   - localStorage is used only for non-critical UI state (selected subjects).
 *
 * When running as a static file (file:// mode):
 *   - Falls back to the original localStorage-only behaviour.
 */

const Storage = (() => {

  // ── In-memory user cache (populated after login) ───────────────────────────
  let _user   = null;    // { id, first_name, last_name, email, grade, ... }
  let _progress = null;  // { completed_lessons: [], tests_completed, avg_score }

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function _load(key, fallback) {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; }
    catch(e) { return fallback; }
  }
  function _save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) {}
  }

  // ── User (identity, set by bootApp after login) ────────────────────────────

  function setUser(u)  { _user = u; }
  function getUser()   { return _user; }
  function getCurrentUserId() { return _user ? _user.id : null; }

  /** Called by bootApp. Checks /api/auth/me; returns user object or null. */
  async function initFromServer() {
    if (!API.hasBackend()) return null;
    const res = await API.me();
    if (res.ok) {
      _user = res.data;
      return _user;
    }
    return null;
  }

  // ── Subject selection (localStorage, per user) ─────────────────────────────

  function _subjectsKey() {
    return "qa_subjects_" + (getCurrentUserId() || "guest");
  }

  function getSelectedSubjects() {
    const saved = _load(_subjectsKey(), []);
    if (saved.length) return saved;
    if (typeof SUBJECTS !== "undefined") return SUBJECTS.map(s => s.id);
    return [];
  }

  function setSelectedSubjects(ids) {
    _save(_subjectsKey(), ids);
  }

  // ── Completed lessons ──────────────────────────────────────────────────────

  async function fetchProgress() {
    if (!API.hasBackend() || !_user) return _loadLocalProgress();
    const res = await API.getProgress();
    if (res.ok) {
      _progress = res.data;
      return _progress;
    }
    return _loadLocalProgress();
  }

  function _loadLocalProgress() {
    const key = "qa_lessons_" + (getCurrentUserId() || "guest");
    return { completed_lessons: _load(key, []) };
  }

  function getCompletedLessons() {
    if (_progress) return _progress.completed_lessons || [];
    return _load("qa_lessons_" + (getCurrentUserId() || "guest"), []);
  }

  async function markLessonComplete(lessonId, subjectId) {
    // Optimistic local update
    const key = "qa_lessons_" + (getCurrentUserId() || "guest");
    const arr = _load(key, []);
    if (!arr.includes(lessonId)) { arr.push(lessonId); _save(key, arr); }
    if (_progress) {
      if (!_progress.completed_lessons.includes(lessonId))
        _progress.completed_lessons.push(lessonId);
    }
    // Persist to server
    if (API.hasBackend() && _user) {
      await API.markLesson(subjectId || "", lessonId);
    }
  }

  function isLessonComplete(lessonId) {
    return getCompletedLessons().includes(lessonId);
  }

  // ── Subject progress (derived) ─────────────────────────────────────────────

  function getSubjectProgress(subjectId) {
    const results = getTestResults();
    const subResults = results.filter(r => r.subjectId === subjectId);
    const bestScore = subResults.length
      ? Math.max(...subResults.map(r => Math.round((r.score / r.total) * 100)))
      : 0;
    return { bestScore, testsCompleted: subResults.length };
  }

  // ── Test results ───────────────────────────────────────────────────────────

  let _testResults = null;   // cached array

  async function fetchTestResults() {
    if (!API.hasBackend() || !_user) {
      _testResults = _loadLocalResults();
      return _testResults;
    }
    const res = await API.getTestResults();
    if (res.ok) {
      // Normalise server format → client format
      _testResults = res.data.map(_normaliseResult);
      return _testResults;
    }
    _testResults = _loadLocalResults();
    return _testResults;
  }

  function _loadLocalResults() {
    return _load("qa_results_" + (getCurrentUserId() || "guest"), []);
  }

  function _normaliseResult(r) {
    return {
      testId:         r.test_id,
      testTitle:      r.test_title,
      subjectId:      r.subject_id,
      score:          r.score,
      total:          r.total,
      answers:        Array.isArray(r.answers)         ? r.answers         : [],
      wrongQuestions: Array.isArray(r.wrong_questions) ? r.wrong_questions : [],
      timeTaken:      r.time_taken,
      timestamp:      r.completed_at,
    };
  }

  function getTestResults() {
    return _testResults || _loadLocalResults();
  }

  async function saveTestResult(result) {
    // result = { testId, testTitle, subjectId, score, total, answers,
    //            wrongQuestions, timeTaken, timestamp }
    if (API.hasBackend() && _user) {
      await API.saveTestResult({
        test_id:    result.testId,
        test_title: result.testTitle,
        subject_id: result.subjectId,
        answers:    result.answers,
        time_taken: result.timeTaken || 0,
      });
      // Refresh cache
      await fetchTestResults();
    } else {
      // localStorage fallback
      const key = "qa_results_" + (getCurrentUserId() || "guest");
      const arr = _load(key, []);
      const idx = arr.findIndex(r => r.testId === result.testId);
      if (idx >= 0) arr[idx] = result; else arr.push(result);
      _save(key, arr);
      _testResults = arr;
    }
  }

  function getTestResult(testId) {
    return getTestResults().find(r => r.testId === testId) || null;
  }

  // ── Overall stats (computed locally from cached data) ─────────────────────

  function getOverallStats() {
    const results   = getTestResults();
    const completed = getCompletedLessons();
    const total     = results.length;
    const avg       = total
      ? Math.round(results.reduce((s, r) => s + (r.score / r.total) * 100, 0) / total)
      : 0;
    return {
      lessonsCompleted: completed.length,
      testsCompleted:   total,
      avgScore:         avg,
      streak:           new Set(results.map(r => new Date(r.timestamp).toDateString())).size,
    };
  }

  function getWeakTopics() {
    const weakMap = {};
    getTestResults().forEach(r => {
      (r.wrongQuestions || []).forEach(() => {
        weakMap[r.subjectId] = (weakMap[r.subjectId] || 0) + 1;
      });
    });
    return weakMap;
  }



  // ── Content cache (subjects/lessons/tests from SQLite) ──────────────────

  let _subjectsCache = null;   // array of subject objects from API
  let _lessonCache   = {};     // lessonId → lesson object
  let _testCache     = {};     // testId   → test+questions object

  async function fetchSubjects() {
    if (!API.hasBackend()) return null;
    const res = await API.getSubjects();
    if (res.ok) { _subjectsCache = res.data; return res.data; }
    return null;
  }

  function getCachedSubjects() { return _subjectsCache; }

  async function fetchLessonContent(lessonId) {
    if (_lessonCache[lessonId]) return _lessonCache[lessonId];
    if (!API.hasBackend()) return null;
    const res = await API.getLesson(lessonId);
    if (res.ok) { _lessonCache[lessonId] = res.data; return res.data; }
    return null;
  }

  async function fetchTestQuestions(testId) {
    if (_testCache[testId]) return _testCache[testId];
    if (!API.hasBackend()) return null;
    const res = await API.getTestQuestions(testId);
    if (res.ok) { _testCache[testId] = res.data; return res.data; }
    return null;
  }

  function invalidateContentCache() {
    _subjectsCache = null;
    _lessonCache   = {};
    _testCache     = {};
  }

  // ── Direction (profile direction) ──────────────────────────────────────────

  let _direction = null;  // { direction_id, subjects, onboarding_completed }

  async function fetchDirection() {
    if (!API.hasBackend() || !_user) return null;
    const res = await API.getPreferences();
    if (res.ok) { _direction = res.data; return _direction; }
    return null;
  }

  function getDirection()       { return _direction; }
  function setDirection(d)      { _direction = d; }

  async function saveDirection(directionId) {
    const res = await API.savePreferences(directionId);
    if (res.ok) { _direction = res.data; return _direction; }
    return null;
  }

  function needsOnboarding() {
    if (!_direction) return true;
    return !_direction.onboarding_completed;
  }

  function getDirectionSubjects() {
    if (_direction && Array.isArray(_direction.subjects) && _direction.subjects.length)
      return _direction.subjects;
    return null;  // null = show all subjects
  }

  // ── Logout ─────────────────────────────────────────────────────────────────

  async function logout() {
    _user         = null;
    _progress     = null;
    _testResults  = null;
    if (API.hasBackend()) await API.logout();
  }

  // ── Compat stubs (for pages that still call old API) ──────────────────────

  function getAllUsers()  { return {}; }
  function switchUser()  { return false; }
  function deleteUser()  {}
  function setSubjectProgress() {}

  return {
    // identity
    setUser, getUser, getCurrentUserId, initFromServer, logout,
    getAllUsers, switchUser, deleteUser,
    // subjects
    getSelectedSubjects, setSelectedSubjects,
    // lessons
    fetchProgress, getCompletedLessons, markLessonComplete, isLessonComplete,
    // test results
    fetchTestResults, getTestResults, saveTestResult, getTestResult,
    // stats
    getSubjectProgress, getOverallStats, getWeakTopics,
    // compat
    setSubjectProgress,
    fetchDirection, getDirection, setDirection,
    saveDirection, needsOnboarding, getDirectionSubjects,
    fetchSubjects, getCachedSubjects,
    fetchLessonContent, fetchTestQuestions, invalidateContentCache,
  };
})();
