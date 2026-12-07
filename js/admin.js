/**
 * admin.js — Qadam Academy Admin Panel (complete, all sections functional)
 */

/* ── Icons ───────────────────────────────────────────────────────────────── */
const A = {
  dashboard:  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  users:      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  subjects:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  lessons:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>`,
  tests:      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  results:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6"  y1="20" x2="6"  y2="14"/></svg>`,
  ai:         `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>`,
  settings:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  logout:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  profile:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`,
  search:     `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  eye:        `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  edit:       `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  archive:    `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>`,
  block:      `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>`,
  unblock:    `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/></svg>`,
  download:   `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  save:       `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
  plus:       `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash:      `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`,
  logo:       `<svg width="20" height="20" viewBox="0 0 28 28" fill="none"><rect width="28" height="28" rx="8" fill="#7C3AED"/><path d="M14 7L21 11V17L14 21L7 17V11L14 7Z" fill="white" fill-opacity="0.3"/><path d="M14 7L21 11L14 15L7 11L14 7Z" fill="white"/><path d="M7 11V17L14 21V15L7 11Z" fill="white" fill-opacity="0.7"/><path d="M21 11V17L14 21V15L21 11Z" fill="white" fill-opacity="0.9"/></svg>`,
  check:      `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
};

/* ── State ───────────────────────────────────────────────────────────────── */
let _admin     = null;
let _page      = "dashboard";
let _csrfToken = "";

function _csrf() {
  if (!_csrfToken) {
    const m = document.cookie.match(/(?:^|;\s*)qa_csrf=([^;]+)/);
    _csrfToken = m ? decodeURIComponent(m[1]) : "";
  }
  return _csrfToken;
}

async function _api(method, path, body) {
  try {
    const mutating = ["POST","PUT","DELETE","PATCH"].includes(method.toUpperCase());
    const headers  = { "Content-Type": "application/json" };
    if (mutating) { const c = _csrf(); if (c) headers["x-csrf-token"] = c; }
    const opts = { method, credentials: "include", headers };
    if (body !== undefined) opts.body = JSON.stringify(body);
    const res  = await fetch(path, opts);
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch(_) {
    return { ok: false, status: 0, data: { detail: "Сервер қолжетімсіз." } };
  }
}

function _toast(msg, type = "ok") {
  const t = document.createElement("div");
  t.className = `adm-toast adm-toast-${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add("show"), 50);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 3000);
}

/* ── Bootstrap ───────────────────────────────────────────────────────────── */
async function init() {
  const res = await _api("GET", "/api/auth/me");
  if (!res.ok) { _renderAccessDenied("Кіру қажет.", "Алдымен жүйеге кіріңіз."); return; }
  if (res.data.role !== "admin") { _renderAccessDenied("Рұқсат жоқ.", "Тек администраторларға арналған."); return; }
  _admin = res.data;
  _csrfToken = document.cookie.match(/(?:^|;\s*)qa_csrf=([^;]+)/)?.[1] || "";
  _renderShell();
  _navigate("dashboard");
}

function _renderAccessDenied(h, p) {
  document.getElementById("admin-app").innerHTML = `
    <div class="adm-access-denied">
      ${A.logo}
      <h1>${h}</h1><p>${p}</p>
      <a href="/" class="adm-btn adm-btn-primary" style="margin-top:1rem">Басты бетке оралу</a>
    </div>`;
}

/* ── Shell ───────────────────────────────────────────────────────────────── */
function _renderShell() {
  const name = [_admin.first_name, _admin.last_name].filter(Boolean).join(" ");
  const init = (_admin.first_name || "A").charAt(0).toUpperCase();
  const navItems = [
    { id:"dashboard", label:"Басқару тақтасы", icon: A.dashboard },
    { id:"users",     label:"Пайдаланушылар",  icon: A.users     },
    { id:"subjects",  label:"Пәндер",           icon: A.subjects  },
    { id:"lessons",   label:"Сабақтар",          icon: A.lessons   },
    { id:"tests",     label:"Тесттер",           icon: A.tests     },
    { id:"results",   label:"Нәтижелер",         icon: A.results   },
    { id:"ai",        label:"ЖИ аналитикасы",    icon: A.ai        },
    { id:"settings",  label:"Баптаулар",          icon: A.settings  },
  ];
  document.getElementById("admin-app").innerHTML = `
    <div class="adm-shell">
      <aside class="adm-sidebar" id="admSidebar">
        <div class="adm-sidebar-logo">
          <span class="adm-logo-icon">${A.logo}</span>
          <span class="adm-logo-text">Qadam<span> Admin</span></span>
        </div>
        <nav class="adm-nav" id="admNav">
          <div class="adm-nav-section"><span class="adm-nav-section-label">Басқару</span></div>
          ${navItems.map(n => `
            <button class="adm-nav-item" data-page="${n.id}" id="navBtn_${n.id}">
              <span class="adm-nav-ico">${n.icon}</span>${n.label}
            </button>`).join("")}
          <div class="adm-nav-section" style="margin-top:.5rem"><span class="adm-nav-section-label">Аккаунт</span></div>
          <button class="adm-nav-item" id="admProfileBtn">${A.profile} Менің профилім</button>
          <button class="adm-nav-item nav-danger" id="admLogoutBtn">${A.logout} Шығу</button>
        </nav>
      </aside>
      <div class="adm-overlay" id="admOverlay"></div>
      <div class="adm-main">
        <header class="adm-topbar">
          <div class="adm-topbar-left">
            <button class="adm-burger" id="admBurger"><span></span><span></span><span></span></button>
            <span class="adm-page-title" id="admPageTitle">Басқару тақтасы</span>
          </div>
          <div class="adm-topbar-right">
            <div class="adm-admin-pill">
              <div class="adm-admin-avatar">${init}</div>
              <span class="adm-admin-name">${name}</span>
            </div>
          </div>
        </header>
        <main class="adm-content" id="admContent"></main>
      </div>
    </div>`;
  _bindShell();
}

function _bindShell() {
  document.getElementById("admNav").addEventListener("click", e => {
    const btn = e.target.closest("[data-page]");
    if (btn) _navigate(btn.dataset.page);
  });
  document.getElementById("admLogoutBtn").addEventListener("click", async () => {
    await _api("POST", "/api/auth/logout");
    window.location.replace("/");
  });
  document.getElementById("admProfileBtn")?.addEventListener("click", _showAdminProfile);
  const burger = document.getElementById("admBurger");
  const sidebar= document.getElementById("admSidebar");
  const overlay= document.getElementById("admOverlay");
  burger.addEventListener("click",  () => { sidebar.classList.toggle("open"); overlay.classList.toggle("show"); });
  overlay.addEventListener("click", () => { sidebar.classList.remove("open"); overlay.classList.remove("show"); });
}

const PAGE_TITLES = {
  dashboard:"Басқару тақтасы", users:"Пайдаланушылар",
  subjects:"Пәндер", lessons:"Сабақтар", tests:"Тесттер",
  results:"Нәтижелер", ai:"ЖИ аналитикасы", settings:"Баптаулар",
};

function _navigate(page) {
  _page = page;
  document.querySelectorAll(".adm-nav-item[data-page]").forEach(b =>
    b.classList.toggle("active", b.dataset.page === page));
  document.getElementById("admPageTitle").textContent = PAGE_TITLES[page] || page;
  document.getElementById("admContent").innerHTML =
    `<div class="adm-loading" style="height:40vh"><div class="adm-spinner"></div></div>`;
  ({
    dashboard: renderAdminDashboard,
    users:     renderAdminUsers,
    subjects:  renderAdminSubjects,
    lessons:   renderAdminLessons,
    tests:     renderAdminTests,
    results:   renderAdminResults,
    ai:        renderAdminAI,
    settings:  renderAdminSettings,
  }[page] || (() => {}))();
}

/* ── Modal helpers ───────────────────────────────────────────────────────── */
function _modal(titleHTML, bodyHTML, footerHTML) {
  const overlay = document.createElement("div");
  overlay.className = "adm-modal-overlay";
  overlay.innerHTML = `
    <div class="adm-modal">
      <div class="adm-modal-title">${titleHTML}</div>
      <div class="adm-modal-body">${bodyHTML}</div>
      <div class="adm-modal-actions">${footerHTML}</div>
    </div>`;
  overlay.addEventListener("click", e => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
  return overlay;
}
function _closeModal() { document.querySelector(".adm-modal-overlay")?.remove(); }

/* ══════════════════════════════════════════════════════════════════════════
   1. DASHBOARD
   ══════════════════════════════════════════════════════════════════════════ */
async function renderAdminDashboard() {
  const res = await _api("GET", "/api/admin/stats");
  if (!res.ok) { document.getElementById("admContent").innerHTML = `<div class="adm-empty">Деректер жүктелмеді.</div>`; return; }
  const s = res.data;
  const cards = [
    { ico: A.users,   cls:"purple", num: s.students,         lbl: "Тіркелген оқушылар"       },
    { ico: A.subjects,cls:"blue",   num: s.subjects,          lbl: "Пәндер саны"               },
    { ico: A.lessons, cls:"green",  num: s.lessons,           lbl: "Сабақтар саны"             },
    { ico: A.tests,   cls:"orange", num: s.tests,             lbl: "Тесттер саны"              },
    { ico: A.results, cls:"pink",   num: s.test_attempts,     lbl: "Тапсырылған тесттер"       },
    { ico: A.ai,      cls:"purple", num: `${s.avg_score}%`,   lbl: "Орташа нәтиже"            },
    { ico: A.dashboard,cls:"green", num: s.active_7d,         lbl: "Белсенді оқушылар (7 күн)" },
  ];
  document.getElementById("admContent").innerHTML = `
    <div class="adm-stats-grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">
      ${cards.map(c => `
        <div class="adm-stat-card">
          <div class="adm-stat-ico ${c.cls}">${c.ico}</div>
          <div><div class="adm-stat-num">${c.num}</div><div class="adm-stat-lbl">${c.lbl}</div></div>
        </div>`).join("")}
    </div>
    <div class="adm-charts-row">
      <div class="adm-card"><div class="adm-card-title">Тіркелулер (соңғы 30 күн)</div>
        <div class="adm-chart-wrap"><canvas id="chartReg"></canvas></div></div>
      <div class="adm-card"><div class="adm-card-title">Белсенділік (соңғы 30 күн)</div>
        <div class="adm-chart-wrap"><canvas id="chartAct"></canvas></div></div>
    </div>`;
  _drawBarChart("chartReg", s.registrations_30d, "#7C3AED");
  _drawBarChart("chartAct", s.activity_30d,       "#22c55e");
}

function _drawBarChart(id, data, color) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.offsetWidth || 400, H = 180;
  canvas.width = W; canvas.height = H;
  if (!data || !data.length) {
    ctx.fillStyle = "#777487"; ctx.font = "12px Montserrat";
    ctx.textAlign = "center"; ctx.fillText("Деректер жоқ", W/2, H/2); return;
  }
  const max = Math.max(...data.map(d => d.cnt), 1);
  const pad = { t:10, r:10, b:36, l:28 };
  const barW = Math.max(2, (W - pad.l - pad.r) / data.length - 2);
  const ch   = H - pad.t - pad.b;
  ctx.clearRect(0, 0, W, H);
  data.forEach((d, i) => {
    const x = pad.l + i * ((W - pad.l - pad.r) / data.length);
    const h = (d.cnt / max) * ch;
    ctx.fillStyle = color + "CC";
    ctx.beginPath();
    ctx.roundRect(x, pad.t + ch - h, barW, h, 3);
    ctx.fill();
  });
  const step = Math.ceil(data.length / 7);
  ctx.fillStyle = "#777487"; ctx.font = "10px Montserrat"; ctx.textAlign = "center";
  data.forEach((d, i) => {
    if (i % step === 0) {
      ctx.fillText((d.day || "").slice(5), pad.l + i * ((W - pad.l - pad.r) / data.length) + barW/2, H - 6);
    }
  });
}

/* ══════════════════════════════════════════════════════════════════════════
   2. USERS
   ══════════════════════════════════════════════════════════════════════════ */
const DIR_LABELS = {
  bio_geo:"Биология — География", bio_chem:"Биология — Химия",
  world_hist_geo:"Дүниежүзі тарихы — География", world_hist_law:"Дүниежүзі тарихы — Құқық негіздері",
  geo_eng:"География — Шет тілі", eng_world_hist:"Шет тілі — Дүниежүзі тарихы",
  kaz_lang_lit:"Қазақ тілі — Қазақ әдебиеті", kaz_rus_lang_lit:"Қазақ/орыс тілі — Қазақ/орыс әдебиеті",
  math_geo:"Математика — География", math_inf:"Математика — Информатика",
  math_phys:"Математика — Физика", rus_lang_lit:"Орыс тілі — Орыс әдебиеті",
  creative:"Шығармашылық емтихан", chem_phys:"Химия — Физика",
};
let _usersData = [], _uSearch = "", _uGrade = "", _uDir = "";

async function renderAdminUsers() {
  document.getElementById("admContent").innerHTML = `
    <div class="adm-card">
      <div class="adm-toolbar">
        <div class="adm-search">${A.search}<input id="uSearch" placeholder="Аты, тегі, email..." type="search"></div>
        <select class="adm-filter-select" id="uGrade">
          <option value="">Барлық сыныптар</option>
          <option>10-сынып</option><option>11-сынып</option><option>Мектеп түлегі</option>
        </select>
        <select class="adm-filter-select" id="uDir" style="max-width:220px">
          <option value="">Барлық бағыттар</option>
          ${Object.entries(DIR_LABELS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}
        </select>
      </div>
      <div id="uTableWrap"><div class="adm-loading" style="height:120px"><div class="adm-spinner"></div></div></div>
    </div>`;
  document.getElementById("uSearch").addEventListener("input", e => { _uSearch = e.target.value; _loadUsers(); });
  document.getElementById("uGrade").addEventListener("change",  e => { _uGrade  = e.target.value; _loadUsers(); });
  document.getElementById("uDir").addEventListener("change",    e => { _uDir    = e.target.value; _loadUsers(); });
  _loadUsers();
}

async function _loadUsers() {
  const wrap = document.getElementById("uTableWrap");
  if (!wrap) return;
  const p = new URLSearchParams();
  if (_uSearch) p.set("search", _uSearch);
  if (_uGrade)  p.set("grade",  _uGrade);
  if (_uDir)    p.set("direction", _uDir);
  const res = await _api("GET", `/api/admin/users?${p}`);
  if (!res.ok) { wrap.innerHTML = `<div class="adm-empty">Деректер жүктелмеді.</div>`; return; }
  _usersData = res.data;
  if (!_usersData.length) { wrap.innerHTML = `<div class="adm-empty">Пайдаланушы табылмады.</div>`; return; }
  wrap.innerHTML = `
    <table class="adm-table">
      <thead><tr><th>Аватар</th><th>Аты-жөні</th><th>Email</th><th>Сынып</th><th>Бағыты</th><th>Тіркелген</th><th>Мәртебесі</th><th>Әрекеттер</th></tr></thead>
      <tbody>${_usersData.map(u => {
        const name = [u.first_name,u.last_name].filter(Boolean).join(" ");
        const init = (u.first_name||"?").charAt(0).toUpperCase();
        const av   = u.avatar_path
          ? `<img src="${u.avatar_path}" class="adm-user-avatar" alt="${init}">`
          : `<div class="adm-user-avatar">${init}</div>`;
        const dir  = DIR_LABELS[u.selected_direction] || (u.selected_direction ? u.selected_direction : "—");
        const badge= u.is_active
          ? `<span class="adm-badge active">Белсенді</span>`
          : `<span class="adm-badge blocked">Блокталған</span>`;
        const blockBtn = u.is_active
          ? `<button class="adm-btn adm-btn-sm adm-btn-danger" onclick="adminBlock(${u.id})">${A.block} Блоктау</button>`
          : `<button class="adm-btn adm-btn-sm adm-btn-success" onclick="adminUnblock(${u.id})">${A.unblock} Ашу</button>`;
        return `<tr>
          <td>${av}</td>
          <td><div class="adm-user-cell"><div><div class="adm-user-name">${name}</div></div></div></td>
          <td><span class="adm-user-email">${u.email}</span></td>
          <td>${u.grade||"—"}</td>
          <td style="max-width:170px;white-space:normal;font-size:.78rem">${dir}</td>
          <td>${(u.created_at||"").slice(0,10)}</td>
          <td>${badge}</td>
          <td style="display:flex;gap:.4rem;flex-wrap:wrap">
            <button class="adm-btn adm-btn-sm adm-btn-outline" onclick="adminViewUser(${u.id})">${A.eye} Көру</button>
            ${blockBtn}
          </td></tr>`;
      }).join("")}</tbody>
    </table>`;
}

async function adminBlock(uid) {
  if (!confirm("Бұл аккаунтты блоктайсыз ба?")) return;
  const r = await _api("POST", `/api/admin/users/${uid}/block`);
  if (r.ok) { _toast("Блокталды."); _loadUsers(); } else _toast(r.data.detail||"Қате","err");
}
async function adminUnblock(uid) {
  const r = await _api("POST", `/api/admin/users/${uid}/unblock`);
  if (r.ok) { _toast("Блоктан шығарылды."); _loadUsers(); } else _toast(r.data.detail||"Қате","err");
}
async function adminViewUser(uid) {
  const r = await _api("GET", `/api/admin/users/${uid}`);
  if (!r.ok) { _toast("Деректер жүктелмеді.","err"); return; }
  const u = r.data;
  const name = [u.first_name,u.last_name].filter(Boolean).join(" ");
  const dir  = DIR_LABELS[u.selected_direction] || (u.selected_direction||"Таңдалмаған");
  _modal(`${name}`,`
    <dl>
      <div class="adm-detail-row"><dt>Email:</dt><dd>${u.email}</dd></div>
      <div class="adm-detail-row"><dt>Сынып:</dt><dd>${u.grade||"—"}</dd></div>
      <div class="adm-detail-row"><dt>Бағыт:</dt><dd>${dir}</dd></div>
      <div class="adm-detail-row"><dt>Тіркелген:</dt><dd>${(u.created_at||"").slice(0,10)}</dd></div>
      <div class="adm-detail-row"><dt>Мәртебесі:</dt><dd>${u.is_active?"Белсенді":"Блокталған"}</dd></div>
      <div class="adm-detail-row"><dt>Аяқт. сабақ:</dt><dd>${u.progress?.lessons_completed??0}</dd></div>
      <div class="adm-detail-row"><dt>Тесттер:</dt><dd>${u.progress?.tests_completed??0}</dd></div>
      <div class="adm-detail-row"><dt>Орт. балл:</dt><dd>${u.progress?.avg_score??0}%</dd></div>
    </dl>
    ${u.test_results?.length?`
    <strong style="font-size:.82rem;color:var(--adm-txt)">Соңғы тесттер:</strong>
    <table class="adm-table" style="margin-top:.4rem">
      <thead><tr><th>Тест</th><th>Нәтиже</th><th>Күні</th></tr></thead>
      <tbody>${u.test_results.slice(0,5).map(res=>`
        <tr>
          <td style="font-size:.76rem">${res.test_title||res.test_id}</td>
          <td><span class="adm-badge ${res.score/res.total>=.8?"active":res.score/res.total>=.5?"":"blocked"}">${Math.round(res.score/res.total*100)}%</span></td>
          <td style="font-size:.74rem">${(res.completed_at||"").slice(0,10)}</td>
        </tr>`).join("")}</tbody>
    </table>`:""}`,
    `<button class="adm-btn adm-btn-outline" onclick="_closeModal()">Жабу</button>`
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   3. SUBJECTS
   ══════════════════════════════════════════════════════════════════════════ */
async function renderAdminSubjects() {
  const res = await _api("GET", "/api/admin/subjects?archived=1");
  if (!res.ok) { document.getElementById("admContent").innerHTML=`<div class="adm-empty">Жүктелмеді.</div>`; return; }
  const subjects = res.data;
  document.getElementById("admContent").innerHTML = `
    <div class="adm-card">
      <div class="adm-card-title" style="margin-bottom:1rem">Пәндер тізімі</div>
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead><tr><th>Иконка</th><th>Пән</th><th>Сипаттама</th><th>Мәртебесі</th><th>Әрекеттер</th></tr></thead>
          <tbody>${subjects.map(s=>`
            <tr>
              <td style="font-size:1.5rem">${s.icon||""}</td>
              <td><strong>${s.name}</strong></td>
              <td style="max-width:260px;font-size:.8rem">${s.description||""}</td>
              <td>${s.is_archived
                ?`<span class="adm-badge blocked">Мұрағат</span>`
                :`<span class="adm-badge active">Белсенді</span>`}</td>
              <td style="display:flex;gap:.4rem">
                <button class="adm-btn adm-btn-sm adm-btn-outline" onclick="editSubject(${s.id},'${s.name.replace(/'/g,"\\'")}','${s.icon}','${s.color}','${(s.description||"").replace(/'/g,"\\'")}')">
                  ${A.edit} Өңдеу
                </button>
                ${s.is_archived
                  ?`<button class="adm-btn adm-btn-sm adm-btn-success" onclick="toggleArchiveSubject(${s.id},false)">${A.unblock} Белсендіру</button>`
                  :`<button class="adm-btn adm-btn-sm adm-btn-danger"  onclick="toggleArchiveSubject(${s.id},true)">${A.archive} Мұрағат</button>`
                }
              </td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>`;
}

function editSubject(id, name, icon, color, desc) {
  const overlay = _modal("Пәнді өңдеу",`
    <div class="adm-form-field"><label>Атауы</label><input class="adm-input" id="eSubName" value="${name}"></div>
    <div class="adm-form-field"><label>Иконка (эмодзи)</label><input class="adm-input" id="eSubIcon" value="${icon}" style="font-size:1.3rem;width:80px"></div>
    <div class="adm-form-field"><label>Түсі</label><input class="adm-input" id="eSubColor" type="color" value="${color}" style="height:36px;padding:2px"></div>
    <div class="adm-form-field"><label>Сипаттамасы</label><textarea class="adm-input" id="eSubDesc" rows="2">${desc}</textarea></div>
    <div id="eSubMsg" style="display:none;font-size:.82rem;color:#dc2626;margin-top:.5rem"></div>`,
    `<button class="adm-btn adm-btn-outline" onclick="_closeModal()">Болдырмау</button>
     <button class="adm-btn adm-btn-primary" onclick="saveSubject(${id})">Сақтау</button>`
  );
}

async function saveSubject(id) {
  const name  = document.getElementById("eSubName")?.value?.trim();
  const icon  = document.getElementById("eSubIcon")?.value?.trim();
  const color = document.getElementById("eSubColor")?.value;
  const desc  = document.getElementById("eSubDesc")?.value?.trim();
  if (!name) { document.getElementById("eSubMsg").textContent="Атауы бос болмауы керек."; document.getElementById("eSubMsg").style.display=""; return; }
  const r = await _api("PUT", `/api/admin/subjects/${id}`, {name,icon,color,description:desc});
  if (r.ok) { _toast("Сақталды ✓"); _closeModal(); renderAdminSubjects(); }
  else { document.getElementById("eSubMsg").textContent=r.data.detail||"Қате"; document.getElementById("eSubMsg").style.display=""; }
}

async function toggleArchiveSubject(id, archive) {
  if (archive && !confirm("Пәнді мұрағаттайсыз ба? Оқушы прогресі сақталады.")) return;
  const r = await _api("POST", `/api/admin/subjects/${id}/${archive?"archive":"unarchive"}`);
  if (r.ok) { _toast(archive?"Мұрағатталды.":"Белсендірілді."); renderAdminSubjects(); }
  else _toast(r.data.detail||"Қате","err");
}

/* ══════════════════════════════════════════════════════════════════════════
   4. LESSONS
   ══════════════════════════════════════════════════════════════════════════ */
let _lessonSubjectId = null;

async function renderAdminLessons() {
  const sr = await _api("GET", "/api/admin/subjects");
  if (!sr.ok) { document.getElementById("admContent").innerHTML=`<div class="adm-empty">Жүктелмеді.</div>`; return; }
  const subjects = sr.data;
  if (!_lessonSubjectId && subjects.length) _lessonSubjectId = subjects[0].id;

  document.getElementById("admContent").innerHTML = `
    <div class="adm-card">
      <div class="adm-toolbar">
        <select class="adm-filter-select" id="lessonSubjectSel">
          ${subjects.map(s=>`<option value="${s.id}" ${s.id===_lessonSubjectId?"selected":""}>${s.name}</option>`).join("")}
        </select>
      </div>
      <div id="lessonsTable"><div class="adm-loading" style="height:120px"><div class="adm-spinner"></div></div></div>
    </div>`;
  document.getElementById("lessonSubjectSel").addEventListener("change", e => {
    _lessonSubjectId = parseInt(e.target.value); _loadLessons();
  });
  _loadLessons();
}

async function _loadLessons() {
  const wrap = document.getElementById("lessonsTable");
  if (!wrap || !_lessonSubjectId) return;
  const r = await _api("GET", `/api/admin/subjects/${_lessonSubjectId}/lessons`);
  if (!r.ok) { wrap.innerHTML=`<div class="adm-empty">Жүктелмеді.</div>`; return; }
  const lessons = r.data;
  if (!lessons.length) { wrap.innerHTML=`<div class="adm-empty">Сабақтар жоқ.</div>`; return; }
  wrap.innerHTML = `
    <table class="adm-table">
      <thead><tr><th>#</th><th>Тақырып</th><th>Мәртебесі</th><th>Жаңартылған</th><th>Әрекеттер</th></tr></thead>
      <tbody>${lessons.map(l=>`
        <tr>
          <td>${l.sort_order}</td>
          <td>${l.title}</td>
          <td>${l.is_published
            ?`<span class="adm-badge active">Жарияланған</span>`
            :`<span class="adm-badge blocked">Жарияланбаған</span>`}</td>
          <td style="font-size:.76rem">${(l.updated_at||"").slice(0,10)}</td>
          <td><button class="adm-btn adm-btn-sm adm-btn-outline" onclick="editLesson(${l.id})">${A.edit} Өңдеу</button></td>
        </tr>`).join("")}
      </tbody>
    </table>`;
}

async function editLesson(lid) {
  const r = await _api("GET", `/api/admin/lessons/${lid}`);
  if (!r.ok) { _toast("Жүктелмеді","err"); return; }
  const l = r.data;
  const overlay = _modal("Сабақты өңдеу",`
    <div class="adm-form-field"><label>Тақырып</label><input class="adm-input" id="eLTitle" value="${l.title.replace(/"/g,"&quot;")}"></div>
    <div class="adm-form-field"><label>Реттілік</label><input class="adm-input" type="number" id="eLOrder" value="${l.sort_order}" style="width:80px"></div>
    <div class="adm-form-field"><label>Мәртебесі</label>
      <select class="adm-input" id="eLPub">
        <option value="1" ${l.is_published?"selected":""}>Жарияланған</option>
        <option value="0" ${!l.is_published?"selected":""}>Жарияланбаған</option>
      </select>
    </div>
    <div class="adm-form-field"><label>Мазмұны (HTML)</label>
      <textarea class="adm-input" id="eLContent" rows="8" style="font-family:monospace;font-size:.78rem">${l.content.replace(/</g,"&lt;")}</textarea>
    </div>
    <div id="eLMsg" style="display:none;font-size:.82rem;color:#dc2626;margin-top:.4rem"></div>`,
    `<button class="adm-btn adm-btn-outline" onclick="_closeModal()">Болдырмау</button>
     <button class="adm-btn adm-btn-primary" onclick="saveLesson(${lid})">Сақтау</button>`
  );
}

async function saveLesson(lid) {
  const title      = document.getElementById("eLTitle")?.value?.trim();
  const sort_order = parseInt(document.getElementById("eLOrder")?.value||"0");
  const is_pub     = parseInt(document.getElementById("eLPub")?.value||"1");
  const raw        = document.getElementById("eLContent")?.value||"";
  const content    = raw.replace(/&lt;/g,"<");
  if (!title) { _showFormMsg("eLMsg","Тақырып бос болмауы керек."); return; }
  const r = await _api("PUT", `/api/admin/lessons/${lid}`, {title,content,sort_order,is_published:is_pub});
  if (r.ok) { _toast("Сабақ сақталды ✓"); _closeModal(); _loadLessons(); }
  else _showFormMsg("eLMsg", r.data.detail||"Қате");
}

/* ══════════════════════════════════════════════════════════════════════════
   5. TESTS
   ══════════════════════════════════════════════════════════════════════════ */
let _testSubjectId = null;

async function renderAdminTests() {
  const sr = await _api("GET", "/api/admin/subjects");
  if (!sr.ok) { document.getElementById("admContent").innerHTML=`<div class="adm-empty">Жүктелмеді.</div>`; return; }
  const subjects = sr.data;
  if (!_testSubjectId && subjects.length) _testSubjectId = subjects[0].id;
  document.getElementById("admContent").innerHTML = `
    <div class="adm-card">
      <div class="adm-toolbar">
        <select class="adm-filter-select" id="testSubjectSel">
          ${subjects.map(s=>`<option value="${s.id}" ${s.id===_testSubjectId?"selected":""}>${s.name}</option>`).join("")}
        </select>
      </div>
      <div id="testsTable"><div class="adm-loading" style="height:120px"><div class="adm-spinner"></div></div></div>
    </div>`;
  document.getElementById("testSubjectSel").addEventListener("change", e => {
    _testSubjectId = parseInt(e.target.value); _loadTests();
  });
  _loadTests();
}

async function _loadTests() {
  const wrap = document.getElementById("testsTable");
  if (!wrap || !_testSubjectId) return;
  const r = await _api("GET", `/api/admin/subjects/${_testSubjectId}/tests`);
  if (!r.ok) { wrap.innerHTML=`<div class="adm-empty">Жүктелмеді.</div>`; return; }
  const tests = r.data;
  if (!tests.length) { wrap.innerHTML=`<div class="adm-empty">Тесттер жоқ.</div>`; return; }
  wrap.innerHTML = `
    <table class="adm-table">
      <thead><tr><th>Тест атауы</th><th>Сұрақтар</th><th>Әрекеттер</th><th>Тапсырылды</th><th>Орт. балл</th></tr></thead>
      <tbody>${tests.map(t=>`
        <tr>
          <td>${t.title}</td>
          <td>${t.stats?.attempts||0} рет</td>
          <td>${t.stats?.avg_pct||0}%</td>
          <td><button class="adm-btn adm-btn-sm adm-btn-outline" onclick="editTest(${t.id})">${A.edit} Өңдеу</button></td>
          <td></td>
        </tr>`).join("")}
      </tbody>
    </table>`;
}

async function editTest(tid) {
  const r = await _api("GET", `/api/admin/tests/${tid}`);
  if (!r.ok) { _toast("Жүктелмеді","err"); return; }
  const t = r.data;
  let qHtml = t.questions.map((q,i) => _questionForm(i, q)).join("");
  const overlay = _modal(`Тестті өңдеу: ${t.title}`,`
    <div class="adm-form-field"><label>Тест атауы</label><input class="adm-input" id="eTTitle" value="${t.title.replace(/"/g,"&quot;")}"></div>
    <div class="adm-form-field"><label>Ұзақтығы (секунд, 0=шексіз)</label><input class="adm-input" type="number" id="eTDur" value="${t.duration_sec}" style="width:120px"></div>
    <div style="margin:1rem 0 .5rem;font-weight:700;font-size:.88rem">Сұрақтар</div>
    <div id="questionsWrap">${qHtml}</div>
    <button class="adm-btn adm-btn-outline" style="margin-top:.5rem" onclick="addQuestionForm()">${A.plus} Сұрақ қосу</button>
    <div id="eTMsg" style="display:none;font-size:.82rem;color:#dc2626;margin-top:.5rem"></div>`,
    `<button class="adm-btn adm-btn-outline" onclick="_closeModal()">Болдырмау</button>
     <button class="adm-btn adm-btn-primary" onclick="saveTest(${tid})">Сақтау</button>`
  );
}

function _questionForm(idx, q = {}) {
  const opts = q.options || ["","","",""];
  const letters = ["A","B","C","D"];
  return `
    <div class="adm-question-block" id="qblock_${idx}">
      <div style="font-size:.8rem;font-weight:700;color:var(--adm-txt2);margin-bottom:.4rem">Сұрақ ${idx+1}
        <button type="button" class="adm-btn adm-btn-sm adm-btn-danger" style="float:right;padding:.15rem .5rem" onclick="removeQuestion(${idx})">${A.trash}</button>
      </div>
      <div class="adm-form-field"><input class="adm-input q-text" placeholder="Сұрақ мәтіні" value="${(q.text||"").replace(/"/g,"&quot;")}"></div>
      ${opts.map((o,i)=>`
        <div style="display:flex;align-items:center;gap:.4rem;margin-bottom:.3rem">
          <label style="width:16px;font-size:.8rem;font-weight:700">${letters[i]}</label>
          <input class="adm-input q-opt" data-oi="${i}" style="flex:1" placeholder="Вариант ${letters[i]}" value="${(o||"").replace(/"/g,"&quot;")}">
          <input type="radio" name="correct_${idx}" value="${i}" ${(q.correct||0)===i?"checked":""} title="Дұрыс жауап">
        </div>`).join("")}
      <div class="adm-form-field"><input class="adm-input q-exp" placeholder="Түсіндірме (міндетті емес)" value="${(q.explanation||"").replace(/"/g,"&quot;")}"></div>
    </div>`;
}

function addQuestionForm() {
  const wrap = document.getElementById("questionsWrap");
  if (!wrap) return;
  const idx = wrap.querySelectorAll(".adm-question-block").length;
  const div = document.createElement("div");
  div.innerHTML = _questionForm(idx);
  wrap.appendChild(div.firstElementChild);
}

function removeQuestion(idx) {
  document.getElementById(`qblock_${idx}`)?.remove();
  // Re-index labels
  const wrap = document.getElementById("questionsWrap");
  if (!wrap) return;
  wrap.querySelectorAll(".adm-question-block").forEach((block, i) => {
    block.id = `qblock_${i}`;
    block.querySelector("div")?.childNodes.forEach(n => {
      if (n.nodeType === 3) { /* skip */ }
    });
  });
}

async function saveTest(tid) {
  const title    = document.getElementById("eTTitle")?.value?.trim();
  const dur      = parseInt(document.getElementById("eTDur")?.value||"0");
  const qBlocks  = document.querySelectorAll("#questionsWrap .adm-question-block");
  if (!title) { _showFormMsg("eTMsg","Тест атауы бос болмауы керек."); return; }
  const questions = [];
  for (const block of qBlocks) {
    const text    = block.querySelector(".q-text")?.value?.trim() || "";
    const options = Array.from(block.querySelectorAll(".q-opt")).map(i => i.value.trim());
    const correct = Array.from(block.querySelectorAll('input[type="radio"]:checked'))[0]?.value;
    const expl    = block.querySelector(".q-exp")?.value?.trim() || "";
    if (text) questions.push({ text, options, correct: parseInt(correct||"0"), explanation: expl });
  }
  const r = await _api("PUT", `/api/admin/tests/${tid}`, {title, duration_sec:dur, is_published:1, questions});
  if (r.ok) { _toast("Тест сақталды ✓"); _closeModal(); _loadTests(); }
  else _showFormMsg("eTMsg", r.data.detail||"Қате");
}

/* ══════════════════════════════════════════════════════════════════════════
   6. RESULTS
   ══════════════════════════════════════════════════════════════════════════ */
let _resultsData = [], _rSubject="", _rDir="", _rFrom="", _rTo="";

async function renderAdminResults() {
  const sr = await _api("GET", "/api/admin/subjects");
  const subjects = sr.ok ? sr.data : [];
  document.getElementById("admContent").innerHTML = `
    <div class="adm-card">
      <div class="adm-toolbar" style="flex-wrap:wrap;gap:.5rem">
        <select class="adm-filter-select" id="rSubject">
          <option value="">Барлық пәндер</option>
          ${subjects.map(s=>`<option value="${s.subject_key}">${s.name}</option>`).join("")}
        </select>
        <select class="adm-filter-select" id="rDir" style="max-width:200px">
          <option value="">Барлық бағыттар</option>
          ${Object.entries(DIR_LABELS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}
        </select>
        <input type="date" class="adm-filter-select" id="rFrom" title="Басталу күні">
        <input type="date" class="adm-filter-select" id="rTo"   title="Аяқталу күні">
        <button class="adm-btn adm-btn-primary" onclick="_loadResults()">${A.search} Іздеу</button>
        <button class="adm-btn adm-btn-outline" onclick="exportResultsCSV()">${A.download} CSV</button>
      </div>
      <div id="resultsTable"><div class="adm-loading" style="height:120px"><div class="adm-spinner"></div></div></div>
    </div>`;
  ["rSubject","rDir","rFrom","rTo"].forEach(id => {
    document.getElementById(id)?.addEventListener("change", e => {
      if (id==="rSubject") _rSubject=e.target.value;
      if (id==="rDir")     _rDir=e.target.value;
      if (id==="rFrom")    _rFrom=e.target.value;
      if (id==="rTo")      _rTo=e.target.value;
    });
  });
  _loadResults();
}

async function _loadResults() {
  _rSubject = document.getElementById("rSubject")?.value||"";
  _rDir     = document.getElementById("rDir")?.value||"";
  _rFrom    = document.getElementById("rFrom")?.value||"";
  _rTo      = document.getElementById("rTo")?.value||"";
  const p = new URLSearchParams();
  if (_rSubject) p.set("subject_id",_rSubject);
  if (_rDir)     p.set("direction",_rDir);
  if (_rFrom)    p.set("date_from",_rFrom);
  if (_rTo)      p.set("date_to",_rTo);
  const r = await _api("GET", `/api/admin/results?${p}`);
  const wrap = document.getElementById("resultsTable");
  if (!r.ok) { wrap.innerHTML=`<div class="adm-empty">Жүктелмеді.</div>`; return; }
  _resultsData = r.data;
  if (!_resultsData.length) { wrap.innerHTML=`<div class="adm-empty">Нәтижелер табылмады.</div>`; return; }
  const total = _resultsData.length;
  const avg   = Math.round(_resultsData.reduce((s,r)=>s+r.score/r.total*100,0)/total);
  wrap.innerHTML = `
    <div style="font-size:.82rem;color:var(--adm-txt2);margin-bottom:.75rem">
      Барлығы: <strong>${total}</strong> нәтиже · Орт. балл: <strong>${avg}%</strong>
    </div>
    <table class="adm-table">
      <thead><tr><th>Оқушы</th><th>Email</th><th>Пән</th><th>Тест</th><th>Нәтиже</th><th>Уақыт</th><th>Күні</th></tr></thead>
      <tbody>${_resultsData.map(r=>`
        <tr>
          <td>${r.first_name||""} ${r.last_name||""}</td>
          <td style="font-size:.76rem">${r.email||""}</td>
          <td style="font-size:.76rem">${r.subject_id||""}</td>
          <td style="font-size:.76rem">${r.test_title||r.test_id}</td>
          <td><span class="adm-badge ${r.score/r.total>=.8?"active":r.score/r.total>=.5?"":"blocked"}">${Math.round(r.score/r.total*100)}%</span></td>
          <td style="font-size:.76rem">${r.time_taken||0}с</td>
          <td style="font-size:.74rem">${(r.completed_at||"").slice(0,10)}</td>
        </tr>`).join("")}
      </tbody>
    </table>`;
}

function exportResultsCSV() {
  if (!_resultsData.length) { _toast("Деректер жоқ","err"); return; }
  const header = ["Аты","Тегі","Email","Пән","Тест","Балл","Барлығы","Пайыз","Уақыт","Күні"];
  const rows   = _resultsData.map(r => [
    r.first_name, r.last_name, r.email, r.subject_id, r.test_title,
    r.score, r.total, Math.round(r.score/r.total*100)+"%", r.time_taken+"с",
    (r.completed_at||"").slice(0,16)
  ]);
  const csv  = [header, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob(["\ufeff"+csv], {type:"text/csv;charset=utf-8;"});
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = `qadam_results_${new Date().toISOString().slice(0,10)}.csv`;
  a.click(); URL.revokeObjectURL(url);
  _toast("CSV жүктелді ✓");
}

/* ══════════════════════════════════════════════════════════════════════════
   7. AI ANALYTICS
   ══════════════════════════════════════════════════════════════════════════ */
async function renderAdminAI() {
  const [statusRes, analyticsRes] = await Promise.all([
    _api("GET", "/api/admin/ai/status"),
    _api("GET", "/api/admin/ai/analytics"),
  ]);
  const status    = statusRes.ok    ? statusRes.data    : {available:false};
  const analytics = analyticsRes.ok ? analyticsRes.data : {subject_stats:[],ai_insight:null,ai_enabled:false};

  document.getElementById("admContent").innerHTML = `
    <!-- Model status -->
    <div class="adm-card" style="margin-bottom:16px">
      <div class="adm-card-title">ЖИ моделі күйі</div>
      <div style="display:flex;align-items:center;gap:.75rem">
        <span class="adm-badge ${status.available?"active":"blocked"}" style="font-size:.85rem;padding:.4rem .9rem">
          ${status.available ? "🟢 Қолжетімді" : "🔴 Қолжетімсіз"}
        </span>
        <span style="font-size:.85rem;color:var(--adm-txt2)">Модель: ${status.model||"—"}</span>
        ${!analytics.ai_enabled?`<span class="adm-badge blocked" style="font-size:.8rem">ЖИ өшірілген</span>`:""}
      </div>
      ${!status.available?`<p style="font-size:.82rem;color:var(--adm-txt2);margin-top:.6rem">
        Ollama қосылмаған. Алгоритмдік нұсқаулар қолданылады.</p>`:""}
    </div>

    <!-- Subject stats -->
    <div class="adm-card" style="margin-bottom:16px">
      <div class="adm-card-title">Пәндер бойынша орташа балл</div>
      ${analytics.subject_stats.length
        ? `<table class="adm-table">
            <thead><tr><th>Пән</th><th>Әрекеттер</th><th>Орт. балл</th><th>Деңгей</th></tr></thead>
            <tbody>${analytics.subject_stats.map(s=>`
              <tr>
                <td>${s.subject_id}</td>
                <td>${s.attempts}</td>
                <td><span class="adm-badge ${s.avg_pct>=80?"active":s.avg_pct>=50?"":"blocked"}">${s.avg_pct}%</span></td>
                <td>
                  <div class="adm-mini-bar"><div style="width:${s.avg_pct}%;background:${s.avg_pct>=80?"#22c55e":s.avg_pct>=50?"#f59e0b":"#ef4444"};height:6px;border-radius:3px"></div></div>
                </td>
              </tr>`).join("")}
            </tbody>
          </table>`
        : `<div class="adm-empty">Тест нәтижелері жоқ.</div>`}
    </div>

    <!-- AI Insight -->
    ${analytics.ai_insight ? `
    <div class="adm-card" style="background:linear-gradient(135deg,#faf8ff,#f3eeff)">
      <div class="adm-card-title" style="display:flex;align-items:center;gap:.5rem">
        ${A.ai} ЖИ ұсыныстары
      </div>
      <div style="font-size:.88rem;line-height:1.6;color:var(--adm-txt);white-space:pre-wrap">${analytics.ai_insight}</div>
      <p style="font-size:.72rem;color:var(--adm-txt2);margin-top:.5rem">
        * Персоналды деректер ЖИ-ге жіберілмеді. Тек жиынтық статистика пайдаланылды.
      </p>
    </div>` : analytics.ai_enabled && analytics.subject_stats.length ? `
    <div class="adm-card"><div class="adm-empty">ЖИ жауабы жоқ. Fallback: ең төмен балл алған пәндерге назар аударыңыз.</div></div>` : ""}
  `;
}

/* ══════════════════════════════════════════════════════════════════════════
   8. SETTINGS
   ══════════════════════════════════════════════════════════════════════════ */
async function renderAdminSettings() {
  const [settingsRes, auditRes] = await Promise.all([
    _api("GET", "/api/admin/settings"),
    _api("GET", "/api/admin/audit"),
  ]);
  const s = settingsRes.ok ? settingsRes.data : {};
  const audit = auditRes.ok ? auditRes.data : [];

  document.getElementById("admContent").innerHTML = `
    <div class="adm-charts-row">
      <div class="adm-card">
        <div class="adm-card-title">Платформа баптаулары</div>
        <div class="adm-form-field"><label>Платформа атауы</label>
          <input class="adm-input" id="sPlatName" value="${(s.platform_name||"").replace(/"/g,"&quot;")}"></div>
        <div class="adm-form-field"><label>Сипаттамасы</label>
          <textarea class="adm-input" id="sPlatDesc" rows="2">${s.platform_description||""}</textarea></div>
        <div class="adm-form-field" style="display:flex;align-items:center;gap:.75rem">
          <label style="margin:0">Тіркелуге рұқсат</label>
          <input type="checkbox" id="sRegEnabled" ${s.registration_enabled==="1"?"checked":""} style="width:18px;height:18px">
        </div>
        <div class="adm-form-field" style="display:flex;align-items:center;gap:.75rem">
          <label style="margin:0">ЖИ ұсыныстарын қосу</label>
          <input type="checkbox" id="sAIEnabled" ${s.ai_enabled==="1"?"checked":""} style="width:18px;height:18px">
        </div>
        <div id="sMsg" style="display:none;font-size:.82rem;margin-top:.5rem"></div>
        <button class="adm-btn adm-btn-primary" style="margin-top:.75rem" onclick="saveSettings()">${A.save} Сақтау</button>
      </div>

      <div class="adm-card">
        <div class="adm-card-title">Соңғы әрекеттер журналы</div>
        ${audit.length
          ? `<table class="adm-table">
              <thead><tr><th>Администратор</th><th>Әрекет</th><th>Нысан</th><th>Уақыт</th></tr></thead>
              <tbody>${audit.slice(0,20).map(a=>`
                <tr>
                  <td style="font-size:.78rem">${a.admin_name||"—"}</td>
                  <td style="font-size:.78rem">${a.action}</td>
                  <td style="font-size:.76rem;color:var(--adm-txt2)">${a.detail||a.target||"—"}</td>
                  <td style="font-size:.72rem">${(a.created_at||"").slice(0,16)}</td>
                </tr>`).join("")}
              </tbody>
            </table>`
          : `<div class="adm-empty">Журнал бос.</div>`}
      </div>
    </div>`;
}

async function saveSettings() {
  const data = {
    platform_name:         document.getElementById("sPlatName")?.value?.trim(),
    platform_description:  document.getElementById("sPlatDesc")?.value?.trim(),
    registration_enabled:  document.getElementById("sRegEnabled")?.checked ? "1" : "0",
    ai_enabled:            document.getElementById("sAIEnabled")?.checked  ? "1" : "0",
  };
  const r = await _api("PUT", "/api/admin/settings", data);
  if (r.ok) { _toast("Баптаулар сақталды ✓"); }
  else { const el=document.getElementById("sMsg"); el.textContent=r.data.detail||"Қате"; el.style.display=""; el.style.color="#dc2626"; }
}

/* ── Profile modal ───────────────────────────────────────────────────────── */
function _showAdminProfile() {
  if (!_admin) return;
  const name   = [_admin.first_name, _admin.last_name].filter(Boolean).join(" ");
  const joined = (_admin.created_at||"").slice(0,10);
  _modal("Менің профилім",`
    <dl>
      <div class="adm-detail-row"><dt>Аты-жөні:</dt><dd>${name}</dd></div>
      <div class="adm-detail-row"><dt>Email:</dt><dd>${_admin.email||"—"}</dd></div>
      <div class="adm-detail-row"><dt>Рөлі:</dt><dd>Администратор</dd></div>
      ${joined?`<div class="adm-detail-row"><dt>Тіркелген:</dt><dd>${joined}</dd></div>`:""}
    </dl>`,
    `<button class="adm-btn adm-btn-outline" onclick="_closeModal()">Жабу</button>`
  );
}

/* ── Helpers ─────────────────────────────────────────────────────────────── */
function _showFormMsg(elId, text) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text; el.style.display = "";
  setTimeout(() => { el.style.display = "none"; }, 4000);
}

/* ── Start ───────────────────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", init);
