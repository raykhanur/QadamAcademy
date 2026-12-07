// Qadam Academy – Home page v5 (hero-bg.png as CSS background)

function renderHome() {
  UI.setTitle("Басты бет");

  const totalSubjects  = SUBJECTS.length;
  const totalLessons   = Object.values(LESSONS).reduce((s, a) => s + a.length, 0);
  const totalTests     = Object.values(TESTS).reduce((s, a) => s + a.length, 0);
  const totalQuestions = Object.values(TESTS).reduce((s, a) =>
    s + a.reduce((q, t) => q + t.questions.length, 0), 0);

  UI.setContent(`
    <!-- ══ HERO (background image via CSS) ══════════════════════ -->
    <section class="qa-hero">
      <div class="qa-hero-text">
        <h1 class="qa-hero-title">ҰБТ-ға дайындықты<br>бүгін баста!</h1>
        <p class="qa-hero-sub">
          Qadam Academy — сапалы білімге бастайтын сенімді қадам.
        </p>
        <div class="qa-hero-btns">
          <a href="#subjects" class="qa-btn qa-btn-primary">
            Оқуды бастау <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </a>
          <a href="#about-anchor" class="qa-btn qa-btn-ghost" id="aboutBtn">
            <span class="qa-play-dot"></span> Платформа туралы
          </a>
        </div>
      </div>
    </section>

    <!-- ══ STATS STRIP ═══════════════════════════════════════════ -->
    <section class="qa-stats">
      <div class="qa-container">
        <div class="qa-stats-grid">
          <div class="qa-stat-card">
            <span class="qa-stat-ico">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </span>
            <div><span class="qa-stat-num">${totalSubjects}</span><span class="qa-stat-lbl">пән</span></div>
          </div>
          <div class="qa-stat-card">
            <span class="qa-stat-ico">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>
              </svg>
            </span>
            <div><span class="qa-stat-num">${totalLessons}</span><span class="qa-stat-lbl">сабақ</span></div>
          </div>
          <div class="qa-stat-card">
            <span class="qa-stat-ico">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
            </span>
            <div><span class="qa-stat-num">${totalTests}</span><span class="qa-stat-lbl">тест</span></div>
          </div>
          <div class="qa-stat-card">
            <span class="qa-stat-ico">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </span>
            <div><span class="qa-stat-num">${totalQuestions}</span><span class="qa-stat-lbl">тест сұрағы</span></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ══ WHY ═══════════════════════════════════════════════════ -->
    <section class="qa-why" id="about-anchor">
      <div class="qa-container">
        <div class="qa-why-wrap">
          <div class="qa-why-heading">
            <h2 class="qa-why-title">Неліктен<br>Qadam Academy?</h2>
          </div>
          <div class="qa-why-items">
            ${[
              ['M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z', 'Сапалы оқу материалдары'],
              ['M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5', 'Жеке оқу бағдарламасы'],
              ['M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z', 'Ыңғайлы оқу форматы'],
              ['M9 11l3 3L22 4', 'Интерактивті тесттер'],
              ['M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z', 'ЖИ негізіндегі ұсыныстар'],
              ['M18 20V10M12 20V4M6 20v-6', 'Оқу нәтижелерін бақылау'],
            ].map(([d, label]) => `
              <div class="qa-why-item">
                <span class="qa-why-ico">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>
                </span>
                <span>${label}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </section>

    <!-- ══ SUBJECTS PREVIEW ═══════════════════════════════════════ -->
    <section class="qa-subjects-preview">
      <div class="qa-container">
        <div class="qa-sec-header">
          <h2 class="qa-sec-title">Пәндер каталогы</h2>
          <a href="#subjects" class="qa-btn qa-btn-outline-sm">Барлығын көру →</a>
        </div>
        <div class="qa-catalog-grid">
          ${SUBJECTS.slice(0, 6).map(s => _renderCatalogCard(s)).join("")}
        </div>
      </div>
    </section>
  `);

  document.getElementById("aboutBtn")?.addEventListener("click", e => {
    e.preventDefault();
    document.getElementById("about-anchor")?.scrollIntoView({ behavior: "smooth" });
  });
}

function _renderCatalogCard(subject) {
  const lessons = LESSONS[subject.id] || [];
  const tests   = TESTS[subject.id]   || [];
  const done    = Storage.getCompletedLessons();
  const doneN   = lessons.filter(l => done.includes(l.id)).length;
  const pct     = lessons.length ? Math.round(doneN / lessons.length * 100) : 0;

  return `
    <a href="#subject/${subject.id}" class="qa-catalog-card">
      <div class="qa-catalog-icon">
        <span class="qa-catalog-emoji">${subject.icon}</span>
      </div>
      <h3 class="qa-catalog-name">${subject.name}</h3>
      <p class="qa-catalog-desc">${subject.description}</p>
      <div class="qa-catalog-meta">
        <span>${lessons.length} сабақ</span>
        <span>${tests.length} тест</span>
      </div>
      <div class="qa-pbar"><div class="qa-pbar-fill" style="width:${pct}%"></div></div>
      <div class="qa-catalog-footer">
        <span class="qa-pct">${pct}% аяқталды</span>
        <span class="qa-start-btn">Оқуды бастау →</span>
      </div>
    </a>
  `;
}

// Alias used by subjects.js
function renderSubjectCard(s) { return _renderCatalogCard(s); }
