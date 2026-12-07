// Qadam Academy – Subjects catalog + detail v7 (SQLite-backed, falls back to globals)

let _directions = [];

async function _ensureDirections() {
  if (_directions.length) return;
  if (!API.hasBackend()) return;
  const res = await API.getDirections();
  if (res.ok) _directions = res.data.directions || [];
}

// ── Helpers: resolve subject/lesson/test data from API or globals ─────────────

async function _getSubjectList() {
  // Try API first, fall back to SUBJECTS global
  if (API.hasBackend()) {
    let cached = Storage.getCachedSubjects();
    if (!cached) cached = await Storage.fetchSubjects();
    if (cached && cached.length) return cached.map(s => _normaliseSubject(s));
  }
  return typeof SUBJECTS !== "undefined" ? SUBJECTS : [];
}

function _normaliseSubject(s) {
  // API subjects use subject_key, globals use id — unify under .id
  return {
    id:          s.subject_key || s.id,
    name:        s.name,
    icon:        s.icon,
    color:       s.color || "#7C3AED",
    description: s.description,
    _dbId:       s.id,   // numeric DB id for sub-calls
  };
}

async function _getLessonsForSubject(subject) {
  if (API.hasBackend() && subject._dbId) {
    const res = await API.getLessons(subject.id);
    if (res.ok) return res.data;
  }
  const raw = typeof LESSONS !== "undefined" ? LESSONS[subject.id] : [];
  return (raw || []).map(l => ({ id: l.id, lesson_key: l.id, title: l.title, sort_order: l.order || 0 }));
}

async function _getTestsForSubject(subject) {
  if (API.hasBackend() && subject._dbId) {
    const res = await API.getSubjectTests(subject.id);
    if (res.ok) return res.data;
  }
  const raw = typeof TESTS !== "undefined" ? TESTS[subject.id] : [];
  return (raw || []).map(t => ({ id: t.id, test_key: t.id, title: t.title, question_count: t.questions?.length || 0 }));
}

// ── Catalog ───────────────────────────────────────────────────────────────────
async function renderSubjects() {
  UI.setTitle("Пәндер каталогы");
  UI.setContent('<div class="page-loading"><div class="spinner"></div></div>');

  if (API.hasBackend()) await Storage.fetchDirection();
  await _ensureDirections();

  if (Storage.needsOnboarding()) {
    await _renderCatalogPage();
    _showDirectionModal();
    return;
  }
  _renderCatalogPage();
}

async function _renderCatalogPage() {
  const subjects    = await _getSubjectList();
  const dir         = Storage.getDirection();
  const dirSubjects = Storage.getDirectionSubjects();
  const MANDATORY   = ["reading_lit","math_lit","history"];

  let mandatory = [], profile = [];
  if (dirSubjects) {
    mandatory = subjects.filter(s => MANDATORY.includes(s.id) && dirSubjects.includes(s.id));
    profile   = subjects.filter(s => !MANDATORY.includes(s.id) && dirSubjects.includes(s.id));
  }

  const dirLabel = dir?.direction_id
    ? (_directions.find(d => d.id === dir.direction_id)||{}).label || ""
    : "";

  UI.setContent(`
    <div class="qa-page-wrap"><div class="qa-container">
      <div class="qa-page-head">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem">
          <div>
            <h1 class="qa-page-title">Пәндер каталогы</h1>
            <p class="qa-page-sub">ҰБТ пәндері бойынша оқу материалдарын таңдаңыз</p>
          </div>
          ${dir?.direction_id ? `
            <div class="qa-direction-badge">
              <span class="qa-dir-label">${dirLabel}</span>
              <button class="qa-dir-change" id="changeDirectionBtn">Өзгерту</button>
            </div>` : ""}
        </div>
      </div>

      ${dirSubjects
        ? `<div class="qa-catalog-section">
             <h2 class="qa-catalog-section-title">
               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
               Міндетті пәндер
             </h2>
             <div class="qa-catalog-grid">
               ${mandatory.map(s => _subjectCard(s)).join("") || '<p class="qa-empty">Пән табылмады.</p>'}
             </div>
           </div>
           ${profile.length ? `
           <div class="qa-catalog-section" style="margin-top:2rem">
             <h2 class="qa-catalog-section-title">
               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
               Бейіндік пәндер
             </h2>
             <div class="qa-catalog-grid">
               ${profile.map(s => _subjectCard(s)).join("")}
             </div>
           </div>` : ""}`
        : `<div class="qa-catalog-grid qa-catalog-grid-full">
             ${subjects.map(s => _subjectCard(s)).join("")}
           </div>`
      }
    </div></div>`);

  document.getElementById("changeDirectionBtn")?.addEventListener("click", () => _showDirectionModal(true));
}

function _subjectCard(subject) {
  const lessons = typeof LESSONS !== "undefined" ? (LESSONS[subject.id]||[]) : [];
  const tests   = typeof TESTS   !== "undefined" ? (TESTS[subject.id]||[])   : [];
  const done    = Storage.getCompletedLessons();
  const doneN   = lessons.filter(l => done.includes(l.id)).length;
  const pct     = lessons.length ? Math.round(doneN/lessons.length*100) : 0;
  const best    = Storage.getSubjectProgress(subject.id).bestScore || 0;
  const lCount  = subject.lesson_count ?? lessons.length;
  const tCount  = subject.test_count   ?? tests.length;

  return `
    <a href="#subject/${subject.id}" class="qa-catalog-card">
      <div class="qa-catalog-icon"><span class="qa-catalog-emoji">${subject.icon||"📚"}</span></div>
      <h3 class="qa-catalog-name">${subject.name}</h3>
      <p class="qa-catalog-desc">${subject.description||""}</p>
      <div class="qa-catalog-meta">
        <span>${lCount} сабақ</span>
        <span>${tCount} тест</span>
        ${best ? `<span>Үздік: ${best}%</span>` : ""}
      </div>
      <div class="qa-pbar"><div class="qa-pbar-fill" style="width:${pct}%"></div></div>
      <div class="qa-catalog-footer">
        <span class="qa-pct">${pct}% аяқталды</span>
        <span class="qa-start-btn">Оқуды бастау →</span>
      </div>
    </a>`;
}

// ── Subject detail ────────────────────────────────────────────────────────────
async function renderSubject(subjectId, activeTab) {
  // Find subject from cache or globals
  const subjects = await _getSubjectList();
  const subject  = subjects.find(s => s.id === subjectId);
  if (!subject) { UI.setContent('<div class="qa-empty">Пән табылмады.</div>'); return; }

  UI.setTitle(subject.name);
  const tab     = activeTab || "lessons";
  const lessons = await _getLessonsForSubject(subject);
  const tests   = await _getTestsForSubject(subject);
  const done    = Storage.getCompletedLessons();
  const doneN   = done.filter(l => lessons.some(x => (x.id||x.lesson_key) === l)).length;
  const pct     = lessons.length ? Math.round(doneN/lessons.length*100) : 0;
  const best    = Storage.getSubjectProgress(subjectId).bestScore || 0;

  UI.setContent(`
    <div class="qa-page-wrap"><div class="qa-container">
      <div class="qa-breadcrumb">
        <a href="#subjects">Пәндер</a><span class="qa-bc-sep">›</span><span>${subject.name}</span>
      </div>
      <div class="qa-subject-header">
        <div class="qa-subject-icon-wrap"><span style="font-size:2.2rem">${subject.icon||"📚"}</span></div>
        <div class="qa-subject-meta">
          <h1 class="qa-page-title">${subject.name}</h1>
          <p class="qa-page-sub">${subject.description||""}</p>
          <div class="qa-subject-pills">
            <span class="qa-pill">${lessons.length} сабақ</span>
            <span class="qa-pill">${tests.length} тест</span>
            ${best ? `<span class="qa-pill qa-pill-green">Үздік: ${best}%</span>` : ""}
          </div>
        </div>
      </div>
      <div class="qa-subject-progress-wrap">
        <div class="qa-pbar qa-pbar-lg">
          <div class="qa-pbar-fill" style="width:${pct}%"></div>
        </div>
        <span class="qa-pct">${pct}% аяқталды</span>
      </div>
      <div class="qa-tabs" id="subjectTabs">
        <button class="qa-tab ${tab==="lessons"?"active":""}" data-tab="lessons">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          Сабақтар <span class="qa-tab-count">${lessons.length}</span>
        </button>
        <button class="qa-tab ${tab==="tests"?"active":""}" data-tab="tests">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          Тесттер <span class="qa-tab-count">${tests.length}</span>
        </button>
      </div>
      <div id="panelLessons" style="${tab==="lessons"?"":"display:none"}">
        ${_renderLessonsTab(subjectId, lessons, tests, done)}
      </div>
      <div id="panelTests" style="${tab==="tests"?"":"display:none"}">
        ${_renderTestsTab(subjectId, tests)}
      </div>
    </div></div>`);

  document.getElementById("subjectTabs")?.addEventListener("click", e => {
    const btn = e.target.closest(".qa-tab");
    if (!btn) return;
    const t = btn.dataset.tab;
    document.querySelectorAll(".qa-tab").forEach(b => b.classList.toggle("active", b.dataset.tab===t));
    document.getElementById("panelLessons").style.display = t==="lessons" ? "" : "none";
    document.getElementById("panelTests").style.display   = t==="tests"   ? "" : "none";
  });
}

function _renderLessonsTab(subjectId, lessons, tests, done) {
  // Build lessonId→test map using test_key matching lesson numbering
  const testMap = {};
  tests.forEach((t, i) => {
    if (lessons[i]) testMap[lessons[i].id || lessons[i].lesson_key] = t;
  });

  return `<div class="qa-lessons-list">
    ${lessons.map((lesson, i) => {
      const lid    = lesson.id || lesson.lesson_key;
      const isD    = done.includes(lid) || done.includes(String(lid));
      const test   = testMap[lid];
      const tr     = test ? Storage.getTestResult(test.test_key||test.id) : null;
      const tscore = tr   ? Math.round(tr.score/tr.total*100) : null;
      return `
        <div class="qa-lesson-row ${isD?"qa-lesson-done":""}">
          <div class="qa-lesson-num ${isD?"done":""}">${isD?"✓":i+1}</div>
          <div class="qa-lesson-info">
            <div class="qa-lesson-title">${lesson.title}</div>
          </div>
          <div class="qa-lesson-actions">
            <a href="#lesson/${subjectId}/${lid}" class="qa-btn qa-btn-sm qa-btn-primary">
              ${isD?"Қайталау":"Оқу"}
            </a>
            ${test ? `
              <a href="#test/${subjectId}/${test.test_key||test.id}" class="qa-btn qa-btn-sm ${tscore!==null?"qa-btn-outline":"qa-btn-accent"}">
                ${tscore!==null?`${tscore}%`:"Тест"}
              </a>` : ""}
          </div>
          ${isD ? '<span class="qa-lesson-badge">Аяқталды</span>' : ""}
        </div>`;
    }).join("")}
  </div>`;
}

function _renderTestsTab(subjectId, tests) {
  if (!tests.length) return '<div class="qa-empty">Тесттер жоқ.</div>';
  return `<div class="qa-tests-grid">
    ${tests.map(test => {
      const key   = test.test_key || test.id;
      const tr    = Storage.getTestResult(key);
      const pct   = tr ? Math.round(tr.score/tr.total*100) : null;
      const cls   = pct!==null ? (pct>=80?"good":pct>=50?"mid":"low") : "";
      const qcnt  = test.question_count || (test.questions?.length) || 0;
      return `
        <div class="qa-test-card">
          <div class="qa-test-top">
            <h3 class="qa-test-name">${test.title}</h3>
            <span class="qa-test-count">${qcnt} сұрақ</span>
          </div>
          ${pct!==null ? `
            <div class="qa-test-score ${cls}">
              <span class="qa-test-pct">${pct}%</span>
              <span class="qa-test-label">${pct>=80?"Өте жақсы":pct>=50?"Орташа":"Жаттығу қажет"}</span>
            </div>
            <div class="qa-pbar"><div class="qa-pbar-fill ${cls}" style="width:${pct}%"></div></div>
          ` : '<div class="qa-test-new">Тест тапсырылмады</div>'}
          <a href="#test/${subjectId}/${key}" class="qa-btn qa-btn-primary qa-btn-block">
            ${pct!==null?"Қайта тапсыру":"Тест тапсыру →"}
          </a>
        </div>`;
    }).join("")}
  </div>`;
}

// ── Direction modal (unchanged from before) ───────────────────────────────────
function _showDirectionModal(isChange = false) {
  const existing  = Storage.getDirection();
  const currentId = existing ? existing.direction_id : "";
  const overlay   = document.createElement("div");
  overlay.id = "directionModal";
  overlay.className = "qa-modal-overlay";
  overlay.innerHTML = `
    <div class="qa-modal" role="dialog" aria-modal="true">
      <div class="qa-modal-header">
        <h2 class="qa-modal-title">Бейіндік пәндерді таңдаңыз</h2>
        ${isChange?'<button class="qa-modal-close" id="dirModalClose" aria-label="Жабу">✕</button>':""}
      </div>
      <p class="qa-modal-desc">ҰБТ-ға дайындалу үшін өз бағытыңызды таңдаңыз.</p>
      <div class="qa-dir-grid" id="dirGrid">
        ${_directions.map((d,i) => `
          <label class="qa-dir-option ${d.id===currentId?"selected":""}">
            <input type="radio" name="direction" value="${d.id}" ${d.id===currentId?"checked":""}>
            <span class="qa-dir-num">${i+1}</span>
            <span class="qa-dir-name">${d.label}</span>
            ${d.is_creative?'<span class="qa-dir-tag">Шығармашылық</span>':""}
          </label>`).join("")}
      </div>
      <div id="dirError" class="qa-modal-error" style="display:none"></div>
      <div class="qa-modal-footer">
        <button class="qa-btn qa-btn-primary" id="saveDirBtn">Таңдауды сақтау</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  overlay.querySelectorAll(".qa-dir-option").forEach(opt => {
    opt.addEventListener("click", () => {
      overlay.querySelectorAll(".qa-dir-option").forEach(o => o.classList.remove("selected"));
      opt.classList.add("selected");
    });
  });
  document.getElementById("dirModalClose")?.addEventListener("click", () => overlay.remove());
  document.getElementById("saveDirBtn").addEventListener("click", async () => {
    const chosen = overlay.querySelector('input[name="direction"]:checked');
    const errEl  = document.getElementById("dirError");
    if (!chosen) { errEl.textContent="Бағытты таңдаңыз."; errEl.style.display=""; return; }
    const btn = document.getElementById("saveDirBtn");
    btn.disabled=true; btn.textContent="Сақталуда..."; errEl.style.display="none";
    if (!API.hasBackend()) { Storage.setDirection({direction_id:chosen.value,subjects:[],onboarding_completed:true}); overlay.remove(); _renderCatalogPage(); return; }
    const res = await Storage.saveDirection(chosen.value);
    btn.disabled=false; btn.textContent="Таңдауды сақтау";
    if (res) { overlay.remove(); _renderCatalogPage(); }
    else { errEl.textContent="Сақтау қатесі."; errEl.style.display=""; }
  });
}

// Legacy aliases
function renderSubjectCardFull(s) { return _subjectCard(s); }
function renderSubjectRecommendations() { return ""; }
