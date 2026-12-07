// Qadam Academy – Жеке кабинет v5

// ── SVG icon set for dashboard ────────────────────────────────────────────────
const DASH_SVG = {
  lessons:  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  tests:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  score:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
  days:     `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  edit:     `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  camera:   `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  trash:    `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`,
  lock:     `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  dir:      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
  ai:       `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>`,
  chart:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6"  y1="20" x2="6"  y2="14"/></svg>`,
  user:     `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`,
  eye:      `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeoff:   `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
};

// ── Main render ───────────────────────────────────────────────────────────────
async function renderDashboard() {
  UI.setTitle("Жеке кабинет");
  UI.setContent('<div class="page-loading"><div class="spinner"></div></div>');

  if (API.hasBackend()) {
    await Promise.all([
      Storage.fetchProgress(),
      Storage.fetchTestResults(),
      Storage.fetchDirection(),
    ]);
  }

  const user    = Storage.getUser();
  const stats   = Storage.getOverallStats();
  const results = Storage.getTestResults();
  const dir     = Storage.getDirection();

  UI.setContent(`
    <div class="db-wrap">
      <div class="qa-container">
        <h1 class="db-page-heading">Жеке кабинет</h1>

        <!-- ── ROW 1: Profile + Stats ──────────────────────────── -->
        <div class="db-row db-row-top">
          ${_profileCard(user)}
          <div class="db-stats-col">
            ${_statsCards(stats)}
          </div>
        </div>

        <!-- ── ROW 2: Direction + Progress ────────────────────── -->
        <div class="db-row db-row-mid">
          ${_directionCard(dir)}
          ${_progressCard(stats, results)}
        </div>

        <!-- ── ROW 3: Recent tests ─────────────────────────────── -->
        ${_recentTests(results)}

        <!-- ── ROW 4: AI Recommendations ──────────────────────── -->
        ${_aiCard(results)}

      </div>
    </div>
  `);

  _bindDashboard(user);
}

// ── Profile card ──────────────────────────────────────────────────────────────
function _profileCard(user) {
  if (!user) return "";
  const name     = [user.first_name, user.last_name].filter(Boolean).join(" ") || "Оқушы";
  const initials = (user.first_name || "O").charAt(0).toUpperCase();
  const avatar   = user.avatar_url
    ? `<img src="${user.avatar_url}" class="db-avatar-img" alt="${initials}" id="dbAvatarImg">`
    : `<div class="db-avatar-initials" id="dbAvatarImg">${initials}</div>`;
  const joined   = user.created_at
    ? new Date(user.created_at).toLocaleDateString("kk-KZ", { year:"numeric", month:"long", day:"numeric" })
    : "";

  return `
    <div class="db-card db-profile-card">
      <div class="db-profile-top">
        <div class="db-avatar-wrap">
          ${avatar}
          <label class="db-avatar-edit-btn" title="Фото өзгерту" id="avatarEditBtn">
            ${DASH_SVG.camera}
            <input type="file" id="avatarInput" accept="image/jpeg,image/png,image/webp" style="display:none">
          </label>
        </div>
        <div class="db-profile-info">
          <h2 class="db-profile-name" id="dbProfileName">${name}</h2>
          <div class="db-profile-meta">
            <span class="db-meta-item">${user.grade || ""}</span>
            <span class="db-meta-item">${user.email || ""}</span>
            ${joined ? `<span class="db-meta-item">Тіркелген: ${joined}</span>` : ""}
          </div>
          ${user.avatar_url ? `<button class="db-link-btn db-remove-avatar" id="removeAvatarBtn">${DASH_SVG.trash} Фотосуретті жою</button>` : ""}
        </div>
      </div>

      <!-- Edit profile form (collapsed by default) -->
      <div class="db-edit-section" id="editProfileSection" style="display:none">
        <h3 class="db-section-label">Профильді өңдеу</h3>
        <div class="db-form-row">
          <div class="db-form-field">
            <label>Аты</label>
            <input id="editFirstName" type="text" value="${user.first_name || ""}" maxlength="60">
          </div>
          <div class="db-form-field">
            <label>Тегі</label>
            <input id="editLastName" type="text" value="${user.last_name || ""}" maxlength="60">
          </div>
        </div>
        <div class="db-form-field">
          <label>Сынып</label>
          <select id="editGrade">
            <option value="10-сынып" ${user.grade==="10-сынып"?"selected":""}>10-сынып</option>
            <option value="11-сынып" ${user.grade==="11-сынып"?"selected":""}>11-сынып</option>
            <option value="Мектеп түлегі" ${user.grade==="Мектеп түлегі"?"selected":""}>Мектеп түлегі</option>
          </select>
        </div>
        <div id="editProfileMsg" class="db-form-msg" style="display:none"></div>
        <div class="db-form-actions">
          <button class="qa-btn qa-btn-sm qa-btn-outline" id="cancelEditBtn">Болдырмау</button>
          <button class="qa-btn qa-btn-sm qa-btn-primary" id="saveProfileBtn">Сақтау</button>
        </div>
      </div>

      <!-- Change password form (collapsed) -->
      <div class="db-edit-section" id="changePasswordSection" style="display:none">
        <h3 class="db-section-label">Құпиясөзді өзгерту</h3>
        <div class="db-form-field db-pw-field">
          <label>Ағымдағы құпиясөз</label>
          <div class="db-pw-wrap">
            <input id="pwCurrent" type="password" autocomplete="current-password">
            <button type="button" class="db-pw-eye" data-target="pwCurrent">${DASH_SVG.eye}</button>
          </div>
        </div>
        <div class="db-form-field db-pw-field">
          <label>Жаңа құпиясөз</label>
          <div class="db-pw-wrap">
            <input id="pwNew" type="password" autocomplete="new-password">
            <button type="button" class="db-pw-eye" data-target="pwNew">${DASH_SVG.eye}</button>
          </div>
        </div>
        <div class="db-form-field db-pw-field">
          <label>Растау</label>
          <div class="db-pw-wrap">
            <input id="pwConfirm" type="password" autocomplete="new-password">
            <button type="button" class="db-pw-eye" data-target="pwConfirm">${DASH_SVG.eye}</button>
          </div>
        </div>
        <div id="pwMsg" class="db-form-msg" style="display:none"></div>
        <div class="db-form-actions">
          <button class="qa-btn qa-btn-sm qa-btn-outline" id="cancelPwBtn">Болдырмау</button>
          <button class="qa-btn qa-btn-sm qa-btn-primary" id="savePwBtn">Өзгерту</button>
        </div>
      </div>

      <div class="db-profile-actions">
        <button class="qa-btn qa-btn-sm qa-btn-outline" id="toggleEditBtn">
          ${DASH_SVG.edit} Профильді өңдеу
        </button>
        <button class="qa-btn qa-btn-sm qa-btn-outline" id="togglePwBtn">
          ${DASH_SVG.lock} Құпиясөзді өзгерту
        </button>
      </div>
    </div>
  `;
}

// ── Stats cards ───────────────────────────────────────────────────────────────
function _statsCards(stats) {
  const items = [
    { icon: DASH_SVG.lessons, label: "Аяқталған сабақтар", value: stats.lessonsCompleted },
    { icon: DASH_SVG.tests,   label: "Тапсырылған тесттер", value: stats.testsCompleted },
    { icon: DASH_SVG.score,   label: "Орташа балл",          value: `${stats.avgScore}%` },
    { icon: DASH_SVG.days,    label: "Белсенді оқу күндері", value: stats.streak },
  ];
  return `
    <div class="db-stats-grid">
      ${items.map(it => `
        <div class="db-stat-card">
          <div class="db-stat-ico">${it.icon}</div>
          <div class="db-stat-body">
            <span class="db-stat-val">${it.value}</span>
            <span class="db-stat-lbl">${it.label}</span>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

// ── Direction card ────────────────────────────────────────────────────────────
function _directionCard(dir) {
  const MANDATORY_IDS = ["reading_lit", "math_lit", "history"];

  if (!dir || !dir.direction_id) {
    return `
      <div class="db-card db-dir-card db-dir-empty">
        <div class="db-card-head">
          <span class="db-card-ico">${DASH_SVG.dir}</span>
          <h3 class="db-card-title">Менің бағытым</h3>
        </div>
        <p class="db-empty-txt">Бағыт таңдалмаған.</p>
        <a href="#subjects" class="qa-btn qa-btn-sm qa-btn-primary">Бағытты таңдау →</a>
      </div>
    `;
  }

  const allSubjects   = typeof SUBJECTS !== "undefined" ? SUBJECTS : [];
  const dirSubjects   = dir.subjects || [];
  const mandatory     = allSubjects.filter(s => MANDATORY_IDS.includes(s.id) && dirSubjects.includes(s.id));
  const profile       = allSubjects.filter(s => !MANDATORY_IDS.includes(s.id) && dirSubjects.includes(s.id));

  return `
    <div class="db-card db-dir-card">
      <div class="db-card-head">
        <span class="db-card-ico">${DASH_SVG.dir}</span>
        <h3 class="db-card-title">Менің бағытым</h3>
      </div>
      <p class="db-dir-name">${(_directions.find(d => d.id === dir.direction_id) || {}).label || dir.direction_id}</p>
      ${mandatory.length ? `
        <div class="db-subj-group">
          <span class="db-subj-group-label">Міндетті</span>
          <div class="db-subj-tags">
            ${mandatory.map(s => `<span class="db-subj-tag">${s.icon} ${s.name}</span>`).join("")}
          </div>
        </div>` : ""}
      ${profile.length ? `
        <div class="db-subj-group">
          <span class="db-subj-group-label">Бейіндік</span>
          <div class="db-subj-tags">
            ${profile.map(s => `<span class="db-subj-tag db-subj-tag-profile">${s.icon} ${s.name}</span>`).join("")}
          </div>
        </div>` : ""}
      <a href="#subjects" class="qa-btn qa-btn-sm qa-btn-outline" style="margin-top:.75rem">
        Бағытты өзгерту
      </a>
    </div>
  `;
}

// ── Progress card ─────────────────────────────────────────────────────────────
function _progressCard(stats, results) {
  const dir         = Storage.getDirection();
  const dirSubs     = Storage.getDirectionSubjects();
  const allSubjects = typeof SUBJECTS !== "undefined" ? SUBJECTS : [];
  const mySubjects  = dirSubs ? allSubjects.filter(s => dirSubs.includes(s.id)) : allSubjects;

  // Calculate overall pct across my subjects
  const totalLessons = mySubjects.reduce((n, s) => n + (LESSONS[s.id] || []).length, 0);
  const doneLessons  = Storage.getCompletedLessons();
  const myDone       = mySubjects.reduce((n, s) =>
    n + (LESSONS[s.id] || []).filter(l => doneLessons.includes(l.id)).length, 0);
  const overallPct   = totalLessons ? Math.round(myDone / totalLessons * 100) : 0;

  // Circumference for SVG ring
  const r = 44, circ = 2 * Math.PI * r;
  const dash = circ - (overallPct / 100) * circ;

  return `
    <div class="db-card db-progress-card">
      <div class="db-card-head">
        <span class="db-card-ico">${DASH_SVG.chart}</span>
        <h3 class="db-card-title">Жалпы үлгерім</h3>
      </div>

      <div class="db-progress-top">
        <div class="db-ring-wrap">
          <svg class="db-ring" width="108" height="108" viewBox="0 0 108 108">
            <circle cx="54" cy="54" r="${r}" fill="none" stroke="#EDE9FE" stroke-width="10"/>
            <circle cx="54" cy="54" r="${r}" fill="none" stroke="#7C3AED" stroke-width="10"
              stroke-dasharray="${circ}" stroke-dashoffset="${dash}"
              stroke-linecap="round" transform="rotate(-90 54 54)"/>
          </svg>
          <div class="db-ring-label">
            <span class="db-ring-pct">${overallPct}%</span>
            <span class="db-ring-sub">Аяқталды</span>
          </div>
        </div>
        <div class="db-progress-nums">
          <div class="db-pnum"><span>${myDone}</span><small>сабақ аяқталды</small></div>
          <div class="db-pnum"><span>${stats.testsCompleted}</span><small>тест тапсырылды</small></div>
        </div>
      </div>

      <div class="db-subj-progress">
        ${mySubjects.length === 0
          ? '<p class="db-empty-txt">Пәндер таңдалмаған.</p>'
          : mySubjects.map(s => {
              const lessons   = LESSONS[s.id] || [];
              const done      = lessons.filter(l => doneLessons.includes(l.id)).length;
              const pct       = lessons.length ? Math.round(done / lessons.length * 100) : 0;
              const subResults= results.filter(r => r.subjectId === s.id);
              const best      = subResults.length
                ? Math.max(...subResults.map(r => Math.round(r.score/r.total*100)))
                : 0;
              return `
                <div class="db-sprogress-row">
                  <span class="db-sprogress-icon">${s.icon}</span>
                  <div class="db-sprogress-body">
                    <div class="db-sprogress-top">
                      <span class="db-sprogress-name">${s.name}</span>
                      <span class="db-sprogress-pct">${pct}%</span>
                    </div>
                    <div class="qa-pbar"><div class="qa-pbar-fill" style="width:${pct}%"></div></div>
                    ${best ? `<span class="db-sprogress-best">Үздік балл: ${best}%</span>` : ""}
                  </div>
                </div>
              `;
            }).join("")
        }
      </div>
    </div>
  `;
}

// ── Recent tests ──────────────────────────────────────────────────────────────
function _recentTests(results) {
  if (!results.length) {
    return `
      <div class="db-card db-tests-card">
        <div class="db-card-head">
          <span class="db-card-ico">${DASH_SVG.tests}</span>
          <h3 class="db-card-title">Соңғы тесттер</h3>
        </div>
        <div class="db-empty-state">
          <p>Тест тапсырылмады. <a href="#subjects" class="db-inline-link">Бастау →</a></p>
        </div>
      </div>`;
  }

  const recent = results.slice().reverse().slice(0, 8);
  return `
    <div class="db-card db-tests-card">
      <div class="db-card-head">
        <span class="db-card-ico">${DASH_SVG.tests}</span>
        <h3 class="db-card-title">Соңғы тесттер</h3>
        <a href="#subjects" class="db-card-link">Барлығын көру →</a>
      </div>
      <table class="db-results-table">
        <thead>
          <tr>
            <th>Пән</th>
            <th>Тест атауы</th>
            <th>Нәтиже</th>
            <th>Күні</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${recent.map(r => {
            const pct  = Math.round(r.score / r.total * 100);
            const cls  = pct >= 80 ? "good" : pct >= 50 ? "mid" : "low";
            const subj = (typeof SUBJECTS !== "undefined" ? SUBJECTS : []).find(s => s.id === r.subjectId);
            const date = new Date(r.timestamp).toLocaleDateString("kk-KZ");
            return `
              <tr>
                <td><span class="db-subj-cell">${subj ? subj.icon : "📝"} ${subj ? subj.name : r.subjectId}</span></td>
                <td class="db-test-name-cell">${r.testTitle}</td>
                <td><span class="db-score-pill ${cls}">${pct}%</span></td>
                <td class="db-date-cell">${date}</td>
                <td><a href="#test/${r.subjectId}/${r.testId}" class="qa-btn qa-btn-sm qa-btn-outline">Қайталау</a></td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

// ── AI Recommendations ────────────────────────────────────────────────────────
function _aiCard(results) {
  const recs = _buildRecs(results);
  return `
    <div class="db-card db-ai-card">
      <div class="db-card-head">
        <span class="db-card-ico db-ai-ico">${DASH_SVG.ai}</span>
        <h3 class="db-card-title">ЖИ ұсыныстары</h3>
      </div>
      ${recs.length === 0
        ? `<div class="db-empty-state"><p>Тест тапсырғаннан кейін жеке ұсыныстар пайда болады. <a href="#subjects" class="db-inline-link">Бастау →</a></p></div>`
        : `<div class="db-recs-grid">
             ${recs.slice(0,4).map(rec => `
               <div class="db-rec-item db-rec-${rec.type}">
                 <div class="db-rec-icon">${rec.icon}</div>
                 <div class="db-rec-body">
                   <strong>${rec.title}</strong>
                   <p>${rec.desc}</p>
                   ${rec.hint ? `<p class="db-rec-hint">${rec.hint}</p>` : ""}
                   <a href="${rec.link}" class="qa-btn qa-btn-sm qa-btn-primary">${rec.action}</a>
                 </div>
               </div>
             `).join("")}
           </div>`
      }
    </div>
  `;
}

function _buildRecs(results) {
  const recs = [];
  const dirSubs = Storage.getDirectionSubjects();
  const allSubjects = typeof SUBJECTS !== "undefined" ? SUBJECTS : [];
  const mySubjects  = dirSubs ? allSubjects.filter(s => dirSubs.includes(s.id)) : allSubjects.slice(0,5);

  mySubjects.forEach(s => {
    const sr = results.filter(r => r.subjectId === s.id);
    const st = TESTS[s.id] || [];
    if (!sr.length && st.length) {
      recs.push({ type:"new", icon: s.icon,
        title: `${s.name}`, desc: "Осы пән бойынша тест тапсырыңыз",
        link: `#subject/${s.id}`, action: "Бастау" });
    } else if (sr.length) {
      const avg = Math.round(sr.reduce((a,r) => a+(r.score/r.total)*100, 0)/sr.length);
      if (avg < 70) recs.push({ type:"improve", icon: s.icon,
        title: `${s.name}`, desc: `Орташа балл: ${avg}%. Сабақтарды қайталаңыз.`,
        link: `#subject/${s.id}`, action: "Оқуды жалғастыру" });
    }
  });

  const wrongMap = {};
  results.forEach(r => {
    (r.wrongQuestions || []).forEach(q => {
      const k = q.questionText || "";
      if (!wrongMap[k]) wrongMap[k] = { ...q, count:0, subjectId:r.subjectId, testId:r.testId };
      wrongMap[k].count++;
    });
  });
  Object.values(wrongMap).sort((a,b)=>b.count-a.count).slice(0,2).forEach(q => {
    const s = allSubjects.find(x=>x.id===q.subjectId);
    recs.push({ type:"retry", icon: s?s.icon:"📝",
      title: `${q.count}× қате жіберілген сұрақ`,
      desc: `«${(q.questionText||"").substring(0,70)}»`,
      hint: q.explanation ? `💡 ${q.explanation}` : "",
      link: `#test/${q.subjectId}/${q.testId}`, action: "Тестті қайталау" });
  });

  return recs;
}

// ── Bindings ──────────────────────────────────────────────────────────────────
function _bindDashboard(user) {

  // Toggle edit section
  function _toggleSection(sectionId, btnId, cancelId) {
    const section = document.getElementById(sectionId);
    const btn     = document.getElementById(btnId);
    const cancel  = document.getElementById(cancelId);
    if (!section) return;
    btn?.addEventListener("click", () => {
      section.style.display = section.style.display === "none" ? "" : "none";
    });
    cancel?.addEventListener("click", () => { section.style.display = "none"; });
  }
  _toggleSection("editProfileSection",  "toggleEditBtn", "cancelEditBtn");
  _toggleSection("changePasswordSection","togglePwBtn",   "cancelPwBtn");

  // Password eye toggles
  document.querySelectorAll(".db-pw-eye").forEach(btn => {
    btn.addEventListener("click", () => {
      const inp = document.getElementById(btn.dataset.target);
      if (!inp) return;
      inp.type = inp.type === "password" ? "text" : "password";
      btn.innerHTML = inp.type === "password" ? DASH_SVG.eye : DASH_SVG.eyeoff;
    });
  });

  // Save profile
  document.getElementById("saveProfileBtn")?.addEventListener("click", async () => {
    const btn = document.getElementById("saveProfileBtn");
    const msg = document.getElementById("editProfileMsg");
    const payload = {
      first_name: document.getElementById("editFirstName")?.value?.trim() || "",
      last_name:  document.getElementById("editLastName")?.value?.trim()  || "",
      grade:      document.getElementById("editGrade")?.value             || "",
    };
    if (!payload.first_name || !payload.last_name) {
      _showMsg(msg, "Аты мен тегін толтырыңыз.", "error"); return;
    }
    btn.disabled = true; btn.textContent = "Сақталуда...";
    const res = await API.updateProfile(payload);
    btn.disabled = false; btn.textContent = "Сақтау";
    if (res.ok) {
      Storage.setUser({ ...Storage.getUser(), ...payload });
      document.getElementById("dbProfileName").textContent =
        [payload.first_name, payload.last_name].join(" ");
      _showMsg(msg, "Профиль жаңартылды!", "ok");
    } else {
      _showMsg(msg, res.data.detail || "Қате орын алды.", "error");
    }
  });

  // Change password
  document.getElementById("savePwBtn")?.addEventListener("click", async () => {
    const btn  = document.getElementById("savePwBtn");
    const msg  = document.getElementById("pwMsg");
    const cur  = document.getElementById("pwCurrent")?.value  || "";
    const nw   = document.getElementById("pwNew")?.value      || "";
    const conf = document.getElementById("pwConfirm")?.value  || "";
    if (!cur || !nw || !conf) { _showMsg(msg,"Барлық өрістерді толтырыңыз.","error"); return; }
    if (nw.length < 8)         { _showMsg(msg,"Кемінде 8 таңба.","error"); return; }
    if (nw !== conf)           { _showMsg(msg,"Құпиясөздер сәйкес келмейді.","error"); return; }
    btn.disabled = true; btn.textContent = "Өзгертілуде...";
    const res = await API.changePassword({ current_password:cur, new_password:nw, confirm_password:conf });
    btn.disabled = false; btn.textContent = "Өзгерту";
    if (res.ok) {
      _showMsg(msg,"Құпиясөз өзгертілді! ✓","ok");
      document.getElementById("pwCurrent").value = "";
      document.getElementById("pwNew").value     = "";
      document.getElementById("pwConfirm").value = "";
    } else {
      _showMsg(msg, res.data.detail||"Қате орын алды.","error");
    }
  });

  // Avatar upload
  document.getElementById("avatarInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5*1024*1024) { alert("5 МБ-тан аспауы керек."); return; }
    const fd = new FormData();
    fd.append("file", file);
    const res = await API.uploadAvatar(fd);
    if (res.ok) {
      Storage.setUser({ ...Storage.getUser(), avatar_url: res.data.avatar_url });
      UI.renderShell(Storage.getUser());
      Router.navigate("#dashboard");
      if (typeof showToast === "function") showToast("Фото жаңартылды! ✅");
    } else {
      alert(res.data.detail || "Жүктеу қатесі.");
    }
  });

  // Remove avatar
  document.getElementById("removeAvatarBtn")?.addEventListener("click", async () => {
    if (!confirm("Фотосуретті жоясыз ба?")) return;
    const res = await API.deleteAvatar();
    if (res.ok) {
      Storage.setUser({ ...Storage.getUser(), avatar_url: "" });
      UI.renderShell(Storage.getUser());
      Router.navigate("#dashboard");
    }
  });
}

function _showMsg(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className   = `db-form-msg db-msg-${type}`;
  el.style.display = "block";
  setTimeout(() => { if (el) el.style.display = "none"; }, 4000);
}

// Legacy aliases kept for safety
function renderDashSubjectCard(s) { return ""; }
function renderResultRow(r)       { return ""; }
function renderDashRecommendations(){ return ""; }
