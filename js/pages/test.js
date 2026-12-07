// Qadam Academy – Test engine v4 (server-scored, API-backed)

let _testState = null;

async function renderTest(subjectId, testId) {
  UI.setTitle("Тест жүктелуде...");
  UI.setContent('<div class="page-loading"><div class="spinner"></div></div>');

  // Resolve test questions from API (no correct answers) or global fallback
  let test = null;
  const testIdNum = parseInt(testId);

  if (API.hasBackend() && !isNaN(testIdNum)) {
    // testId here is test_key string like "test-math-1" — look up numeric ID
    // Try numeric lookup first
    const res = await API.getTestQuestions(testIdNum);
    if (res.ok) test = res.data;
  }

  // Fallback: find in TESTS global by test_key
  if (!test && typeof TESTS !== "undefined") {
    const allTests = Object.values(TESTS).flat();
    const raw = allTests.find(t => t.id === testId);
    if (raw) {
      test = {
        id:           raw.id,
        test_key:     raw.id,
        title:        raw.title,
        duration_sec: 0,
        questions:    raw.questions.map(q => ({
          id:      q.id,
          text:    q.text,
          options: q.options,
          // correct NOT included — will fall back to client scoring below
          _correct: q.correct,  // kept only for offline fallback
          explanation: "",
        })),
        _rawQuestions: raw.questions,  // for offline scoring
      };
    }
  }

  if (!test || !test.questions?.length) {
    UI.setContent('<div class="qa-empty">Тест табылмады.</div>');
    return;
  }

  UI.setTitle(test.title);
  _testState = { test, subjectId, testId, answers: {}, startTime: Date.now(), _useAPI: API.hasBackend() && !isNaN(testIdNum) };
  _renderTestQuestion(0);
}

function _renderTestQuestion(qIndex) {
  const { test, answers } = _testState;
  const q        = test.questions[qIndex];
  const total    = test.questions.length;
  const answered = Object.keys(answers).length;

  UI.setContent(`
    <div class="test-layout">
      <div class="test-header">
        <div class="breadcrumb"><a href="#subject/${_testState.subjectId}">← Пәнге оралу</a></div>
        <h1 class="test-title">${test.title}</h1>
        <div class="test-meta-row">
          <span class="test-progress-label">${answered} / ${total} жауапталды</span>
          <div class="test-progress-bar"><div class="test-progress-fill" style="width:${(answered/total)*100}%"></div></div>
        </div>
      </div>
      <div class="question-dots">
        ${test.questions.map((_,i) => `
          <button class="q-dot ${i===qIndex?"active":""} ${answers[i]!==undefined?"answered":""}"
                  onclick="_goToQuestion(${i})">${i+1}</button>`).join("")}
      </div>
      <div class="question-card">
        <div class="question-num">Сұрақ ${qIndex+1} / ${total}</div>
        <div class="question-text">${q.text}</div>
        <div class="options-list">
          ${q.options.map((opt,oi) => `
            <button class="option-btn ${answers[qIndex]===oi?"selected":""}"
                    onclick="_selectAnswer(${qIndex},${oi})">
              <span class="option-letter">${String.fromCharCode(65+oi)}</span>
              <span class="option-text">${opt}</span>
            </button>`).join("")}
        </div>
        <div class="question-nav">
          ${qIndex>0
            ? `<button class="btn btn-outline" onclick="_goToQuestion(${qIndex-1})">← Алдыңғы</button>`
            : "<span></span>"}
          ${qIndex<total-1
            ? `<button class="btn btn-primary" onclick="_goToQuestion(${qIndex+1})" ${answers[qIndex]===undefined?"disabled":""}>Келесі →</button>`
            : `<button class="btn btn-success" onclick="_submitTest()">
                ${answered<total?`Тапсыру (${total-answered} қалды)`:"✅ Тапсыру"}
               </button>`}
        </div>
      </div>
    </div>`);
}

function _selectAnswer(qIndex, oi) { _testState.answers[qIndex] = oi; _renderTestQuestion(qIndex); }
function _goToQuestion(qi)         { _renderTestQuestion(qi); }

async function _submitTest() {
  if (!_testState) return;
  const { test, subjectId, testId, answers, startTime, _useAPI } = _testState;
  const timeTaken = Math.round((Date.now() - startTime) / 1000);
  const chosen    = test.questions.map((_, i) => answers[i] ?? -1);

  let result;

  if (_useAPI) {
    // Server-side scoring — POST chosen indices, get back scored result
    const res = await API.submitTest(parseInt(testId), chosen, timeTaken);
    if (!res.ok) { alert(res.data.detail || "Тапсыру қатесі орын алды."); return; }
    result = {
      testId:         res.data.test_id,
      testTitle:      res.data.test_title,
      subjectId:      res.data.subject_id,
      score:          res.data.score,
      total:          res.data.total,
      answers:        res.data.answers,
      wrongQuestions: res.data.wrong,
      timeTaken,
      timestamp:      res.data.timestamp || new Date().toISOString(),
    };
  } else {
    // Offline fallback: score locally using _correct fields
    let score = 0;
    const wrong   = [];
    const details = [];
    test.questions.forEach((q, i) => {
      const c   = q._correct ?? q.correct ?? -1;
      const sel = chosen[i];
      const ok  = sel === c;
      if (ok) score++;
      else wrong.push({ questionText:q.text, chosenIndex:sel, correctIndex:c, explanation:q.explanation||"" });
      details.push({ questionText:q.text, chosen:sel, correct:c, isCorrect:ok, options:q.options, explanation:q.explanation||"" });
    });
    const r = {
      testId:         testId,
      testTitle:      test.title,
      subjectId,
      score, total: test.questions.length,
      answers:        details,
      wrongQuestions: wrong,
      timeTaken,
      timestamp:      new Date().toISOString(),
    };
    await Storage.saveTestResult(r);
    result = r;
  }

  _renderTestResult(result);
}

function _renderTestResult(result) {
  const pct   = Math.round((result.score / result.total) * 100);
  const color = UI.scoreColor(pct);
  const label = UI.scoreLabel(pct);
  const mins  = Math.floor(result.timeTaken / 60);
  const secs  = result.timeTaken % 60;

  UI.setContent(`
    <div class="result-layout">
      <div class="result-hero result-hero-${color}">
        <div class="result-score-circle">
          <span class="result-score-num">${pct}%</span>
          <span class="result-score-label">${result.score}/${result.total}</span>
        </div>
        <div class="result-hero-text">
          <h1>${label}</h1>
          <p>${result.testTitle}</p>
          <div class="result-meta">
            <span>⏱ ${mins}м ${secs}с</span>
            <span>✅ ${result.score} дұрыс</span>
            <span>❌ ${result.total-result.score} қате</span>
          </div>
        </div>
      </div>
      <div class="result-actions">
        <a href="#test/${result.subjectId}/${result.testId}" class="btn btn-outline">🔄 Қайта тапсыру</a>
        <a href="#subject/${result.subjectId}" class="btn btn-primary">← Пәнге оралу</a>
        <a href="#dashboard" class="btn btn-outline">📊 Жеке кабинет</a>
      </div>
      <div class="result-breakdown">
        <h2>Толық нәтиже</h2>
        ${result.answers.map((a, i) => `
          <div class="answer-item ${a.isCorrect?"answer-correct":"answer-wrong"}">
            <div class="answer-header">
              <span class="answer-num">${i+1}</span>
              <span class="answer-status">${a.isCorrect?"✅ Дұрыс":"❌ Қате"}</span>
            </div>
            <div class="answer-question">${a.questionText}</div>
            <div class="answer-options">
              ${(a.options||[]).map((opt,oi) => `
                <div class="answer-option ${oi===a.correct?"option-correct":""} ${oi===a.chosen&&!a.isCorrect?"option-wrong-chosen":""}">
                  <span>${String.fromCharCode(65+oi)}.</span> ${opt}
                  ${oi===a.correct?" ✓":""} ${oi===a.chosen&&!a.isCorrect?" ✗":""}
                </div>`).join("")}
            </div>
            ${!a.isCorrect&&a.explanation ? `<div class="answer-explanation">💡 ${a.explanation}</div>` : ""}
          </div>`).join("")}
      </div>
    </div>`);
}

// Legacy compatibility wrappers
function renderTestResult(r) { _renderTestResult(r); }
async function submitTest()  { await _submitTest(); }
function selectAnswer(qi,oi) { _selectAnswer(qi,oi); }
function goToQuestion(qi)    { _goToQuestion(qi); }
