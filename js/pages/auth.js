/**
 * auth.js — Login / Registration page for Qadam Academy.
 * Renders a full-page auth screen when no server session exists.
 * After success, calls onComplete(user) to boot the main app.
 */

// UBT direction presets kept for the subject-settings panel (unchanged)
const UBT_PRESETS = [
  { id:"it",       label:"💻 IT / Информатика бағыты",           subjects:["math","informatics","physics","math_lit","reading_lit"] },
  { id:"natural",  label:"🔬 Жаратылыстану бағыты",              subjects:["math","physics","chemistry","biology","math_lit"] },
  { id:"social",   label:"📜 Қоғамдық-гуманитарлық бағыт",       subjects:["history","geography","english","math_lit","reading_lit"] },
  { id:"biology",  label:"🧬 Медицина / Биология бағыты",         subjects:["chemistry","biology","math","math_lit","reading_lit"] },
  { id:"language", label:"🌐 Тіл / Халықаралық бағыт",            subjects:["english","history","reading_lit","math_lit","geography"] },
];

// ── Main auth screen ───────────────────────────────────────────────────────────

function renderAuth(onComplete) {
  document.body.innerHTML = "";

  const wrap = document.createElement("div");
  wrap.className = "auth-wrap";
  wrap.innerHTML = `
    <div class="auth-panel">

      <!-- Left decorative column -->
      <div class="auth-deco">
        <div class="auth-deco-inner">
          <div class="auth-deco-logo">🎓</div>
          <h2 class="auth-deco-title">Qadam Academy</h2>
          <p class="auth-deco-sub">ҰБТ-ға дайындықты бүгін баста!</p>
          <p class="auth-deco-desc">Qadam Academy — сапалы білімге бастайтын сенімді қадам.</p>
          <div class="auth-deco-stats">
            <div class="auth-stat"><span>10</span><small>Пән</small></div>
            <div class="auth-stat"><span>100</span><small>Сабақ</small></div>
            <div class="auth-stat"><span>440</span><small>Сұрақ</small></div>
          </div>
        </div>
      </div>

      <!-- Right form column -->
      <div class="auth-form-col">

        <!-- LOGIN FORM -->
        <div id="loginForm" class="auth-card">
          <h1 class="auth-card-title">Кіру</h1>
          <p class="auth-card-sub">Аккаунтыңызға кіріңіз</p>

          <div class="auth-field">
            <label for="login-email">Электрондық пошта</label>
            <input id="login-email" type="email" placeholder="example@mail.com" autocomplete="email" />
          </div>
          <div class="auth-field">
            <label for="login-password">Құпиясөз</label>
            <div class="password-wrap">
              <input id="login-password" type="password" placeholder="Құпиясөзіңіз" autocomplete="current-password" />
              <button type="button" class="pw-toggle" data-target="login-password">👁</button>
            </div>
          </div>
          <div class="auth-field auth-remember">
            <label class="checkbox-label">
              <input id="login-remember" type="checkbox" />
              <span>Мені есте сақтау</span>
            </label>
          </div>

          <div id="login-error" class="auth-error" style="display:none"></div>
          <button id="login-submit" class="btn btn-primary btn-block auth-submit">Кіру</button>
          <p class="auth-switch">Аккаунтыңыз жоқ па? <a href="#" id="goRegister">Тіркелу</a></p>
        </div>

        <!-- REGISTER FORM -->
        <div id="registerForm" class="auth-card" style="display:none">
          <h1 class="auth-card-title">Тіркелу</h1>
          <p class="auth-card-sub">Жаңа аккаунт жасаңыз</p>

          <div class="auth-fields-row">
            <div class="auth-field">
              <label for="reg-first">Аты <span class="req">*</span></label>
              <input id="reg-first" type="text" placeholder="Аты" maxlength="60" autocomplete="given-name" />
            </div>
            <div class="auth-field">
              <label for="reg-last">Тегі <span class="req">*</span></label>
              <input id="reg-last" type="text" placeholder="Тегі" maxlength="60" autocomplete="family-name" />
            </div>
          </div>
          <div class="auth-field">
            <label for="reg-email">Электрондық пошта <span class="req">*</span></label>
            <input id="reg-email" type="email" placeholder="example@mail.com" autocomplete="email" />
          </div>
          <div class="auth-field">
            <label for="reg-grade">Сынып <span class="req">*</span></label>
            <select id="reg-grade">
              <option value="">— Таңдаңыз —</option>
              <option value="10-сынып">10-сынып</option>
              <option value="11-сынып">11-сынып</option>
              <option value="Мектеп түлегі">Мектеп түлегі</option>
            </select>
          </div>
          <div class="auth-field">
            <label for="reg-password">Құпиясөз <span class="req">*</span></label>
            <div class="password-wrap">
              <input id="reg-password" type="password" placeholder="Кемінде 8 таңба" autocomplete="new-password" />
              <button type="button" class="pw-toggle" data-target="reg-password">👁</button>
            </div>
            <div class="pw-strength" id="pw-strength"></div>
          </div>
          <div class="auth-field">
            <label for="reg-confirm">Құпиясөзді растау <span class="req">*</span></label>
            <div class="password-wrap">
              <input id="reg-confirm" type="password" placeholder="Құпиясөзді қайта енгізіңіз" autocomplete="new-password" />
              <button type="button" class="pw-toggle" data-target="reg-confirm">👁</button>
            </div>
          </div>

          <div id="reg-error" class="auth-error" style="display:none"></div>
          <button id="reg-submit" class="btn btn-primary btn-block auth-submit">Тіркелу</button>
          <p class="auth-switch">Аккаунтыңыз бар ма? <a href="#" id="goLogin">Кіру</a></p>
        </div>

      </div>
    </div>
  `;

  document.body.appendChild(wrap);
  _bindAuthEvents(wrap, onComplete);
}


function _bindAuthEvents(wrap, onComplete) {

  // Toggle between login / register
  wrap.querySelector("#goRegister").addEventListener("click", e => {
    e.preventDefault();
    wrap.querySelector("#loginForm").style.display    = "none";
    wrap.querySelector("#registerForm").style.display = "";
    wrap.querySelector("#reg-first").focus();
  });
  wrap.querySelector("#goLogin").addEventListener("click", e => {
    e.preventDefault();
    wrap.querySelector("#registerForm").style.display = "none";
    wrap.querySelector("#loginForm").style.display    = "";
    wrap.querySelector("#login-email").focus();
  });

  // Password visibility toggles
  wrap.querySelectorAll(".pw-toggle").forEach(btn => {
    btn.addEventListener("click", () => {
      const inp = wrap.querySelector("#" + btn.dataset.target);
      if (!inp) return;
      inp.type = inp.type === "password" ? "text" : "password";
      btn.textContent = inp.type === "password" ? "👁" : "🙈";
    });
  });

  // Password strength indicator
  const pwInput = wrap.querySelector("#reg-password");
  const strength = wrap.querySelector("#pw-strength");
  if (pwInput && strength) {
    pwInput.addEventListener("input", () => {
      const v = pwInput.value;
      let score = 0;
      if (v.length >= 8)  score++;
      if (v.length >= 12) score++;
      if (/[A-Z]/.test(v)) score++;
      if (/[0-9]/.test(v)) score++;
      if (/[^A-Za-z0-9]/.test(v)) score++;
      const labels = ["", "Өте әлсіз", "Әлсіз", "Орташа", "Күшті", "Өте күшті"];
      const colors = ["", "#ef4444", "#f97316", "#eab308", "#22c55e", "#16a34a"];
      strength.textContent = v ? labels[score] || labels[1] : "";
      strength.style.color = v ? colors[score] || colors[1] : "";
    });
  }

  // ── LOGIN submit ────────────────────────────────────────────────────────────
  wrap.querySelector("#login-submit").addEventListener("click", async () => {
    const email      = wrap.querySelector("#login-email").value.trim();
    const password   = wrap.querySelector("#login-password").value;
    const rememberMe = wrap.querySelector("#login-remember").checked;
    const errEl      = wrap.querySelector("#login-error");
    const btn        = wrap.querySelector("#login-submit");

    // Client-side validation
    if (!email || !password) {
      return _showError(errEl, "Барлық міндетті өрістерді толтырыңыз.");
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return _showError(errEl, "Электрондық пошта дұрыс енгізілмеген.");
    }

    _setLoading(btn, true);
    errEl.style.display = "none";

    if (!API.hasBackend()) {
      _setLoading(btn, false);
      return _showError(errEl, "Авторизация тек FastAPI арқылы жұмыс істейді. index.html тікелей ашпаңыз.");
    }

    const res = await API.login({ email, password, remember_me: rememberMe });
    _setLoading(btn, false);

    if (res.ok) {
      const user = res.data.user;
      if (user.role === "admin") {
        window.location.replace("/admin");
        return;
      }
      onComplete(user);
    } else {
      _showError(errEl, res.data.detail || "Электрондық пошта немесе құпиясөз қате.");
    }
  });

  // Enter key on login fields
  ["login-email", "login-password"].forEach(id => {
    wrap.querySelector("#" + id)?.addEventListener("keydown", e => {
      if (e.key === "Enter") wrap.querySelector("#login-submit").click();
    });
  });

  // ── REGISTER submit ─────────────────────────────────────────────────────────
  wrap.querySelector("#reg-submit").addEventListener("click", async () => {
    const firstName = wrap.querySelector("#reg-first").value.trim();
    const lastName  = wrap.querySelector("#reg-last").value.trim();
    const email     = wrap.querySelector("#reg-email").value.trim();
    const grade     = wrap.querySelector("#reg-grade").value;
    const password  = wrap.querySelector("#reg-password").value;
    const confirm   = wrap.querySelector("#reg-confirm").value;
    const errEl     = wrap.querySelector("#reg-error");
    const btn       = wrap.querySelector("#reg-submit");

    // Client-side validation
    if (!firstName || !lastName || !email || !grade || !password || !confirm) {
      return _showError(errEl, "Барлық міндетті өрістерді толтырыңыз.");
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return _showError(errEl, "Электрондық пошта дұрыс енгізілмеген.");
    }
    if (password.length < 8) {
      return _showError(errEl, "Құпиясөз кемінде 8 таңбадан тұруы керек.");
    }
    if (password !== confirm) {
      return _showError(errEl, "Құпиясөздер сәйкес келмейді.");
    }

    _setLoading(btn, true);
    errEl.style.display = "none";

    if (!API.hasBackend()) {
      _setLoading(btn, false);
      return _showError(errEl, "Тіркелу тек FastAPI арқылы жұмыс істейді.");
    }

    const res = await API.register({
      first_name: firstName,
      last_name:  lastName,
      email, grade, password,
      password_confirm: confirm,
    });
    _setLoading(btn, false);

    if (res.ok) {
      const newUser = res.data.user;
      _showSuccess(errEl, res.data.message || "Тіркелу сәтті аяқталды!");
      setTimeout(() => {
        if (newUser.role === "admin") {
          window.location.replace("/admin");
          return;
        }
        onComplete(newUser);
      }, 800);
    } else {
      const detail = res.data.detail;
      if (Array.isArray(detail)) {
        _showError(errEl, detail.map(d => d.msg).join(" "));
      } else {
        _showError(errEl, detail || "Тіркелу қатесі орын алды.");
      }
    }
  });
}

function _showError(el, msg) {
  el.textContent = msg;
  el.className = "auth-error";
  el.style.display = "block";
}
function _showSuccess(el, msg) {
  el.textContent = msg;
  el.className = "auth-success";
  el.style.display = "block";
}
function _setLoading(btn, loading) {
  btn.disabled = loading;
  btn.textContent = loading ? "Жүктелуде..." : (btn.id === "login-submit" ? "Кіру" : "Тіркелу");
}


// ── Subject settings panel (shown from sidebar ⚙️) ───────────────────────────

function renderSubjectSettings() {
  UI.setTitle("Пән таңдау");
  const current = Storage.getSelectedSubjects();

  UI.setContent(`
    <div class="page-header">
      <div class="breadcrumb"><a href="#dashboard">Үлгерім</a> / Пән таңдау</div>
      <h1 class="page-title">🎯 Пәндерді өзгерту</h1>
      <p class="page-subtitle">ҰБТ-ға дайындалатын 5 пәніңізді таңдаңыз</p>
    </div>

    <div class="settings-card">
      <div class="preset-row">
        <span class="preset-label">Дайын үйлесімдер:</span>
        <div class="preset-btns" id="settingsPresets">
          ${UBT_PRESETS.map(p => `
            <button type="button" class="preset-btn" data-preset="${p.id}">${p.label}</button>
          `).join("")}
        </div>
      </div>

      <div class="auth-subjects-grid" id="settingsSubjects">
        ${SUBJECTS.map(s => `
          <label class="subject-checkbox ${["math_lit","reading_lit"].includes(s.id) ? "required-sub" : ""}">
            <input type="checkbox" value="${s.id}"
              ${current.includes(s.id) ? "checked" : ""}
              ${["math_lit","reading_lit"].includes(s.id) ? "disabled" : ""}
            />
            <span class="sub-check-icon">${s.icon}</span>
            <span class="sub-check-name">${s.name}</span>
            ${["math_lit","reading_lit"].includes(s.id) ? '<span class="sub-required-badge">Міндетті</span>' : ""}
          </label>
        `).join("")}
      </div>

      <div id="settings-count-hint" class="subject-count-hint"></div>
      <div id="settings-error" class="auth-error" style="display:none"></div>

      <div style="display:flex;gap:1rem;margin-top:1.5rem">
        <a href="#dashboard" class="btn btn-outline">← Артқа</a>
        <button class="btn btn-primary" id="saveSubjectsBtn">💾 Сақтау</button>
      </div>
    </div>
  `);

  _updateSettingsCount();

  document.getElementById("settingsPresets").addEventListener("click", e => {
    const btn = e.target.closest(".preset-btn");
    if (!btn) return;
    const preset = UBT_PRESETS.find(p => p.id === btn.dataset.preset);
    if (!preset) return;
    document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll("#settingsSubjects input:not([disabled])").forEach(cb => {
      cb.checked = preset.subjects.includes(cb.value);
    });
    _updateSettingsCount();
  });

  document.getElementById("settingsSubjects").addEventListener("change", e => {
    if (!e.target.matches("input") || e.target.disabled) return;
    document.querySelectorAll("#settingsPresets .preset-btn").forEach(b => b.classList.remove("active"));
    const checked = Array.from(document.querySelectorAll("#settingsSubjects input:not([disabled]):checked"));
    if (checked.length > 3) checked[checked.length - 1].checked = false;
    _updateSettingsCount();
  });

  document.getElementById("saveSubjectsBtn").addEventListener("click", () => {
    const optional = Array.from(
      document.querySelectorAll("#settingsSubjects input:not([disabled]):checked")
    ).map(cb => cb.value);
    const selected = ["math_lit","reading_lit", ...optional];
    const err = document.getElementById("settings-error");
    if (selected.length !== 5) {
      err.textContent = `Дәл 5 пән таңдаңыз (қазір ${selected.length}).`;
      err.style.display = "block";
      return;
    }
    err.style.display = "none";
    Storage.setSelectedSubjects(selected);
    const user = Storage.getUser();
    UI.renderShell(user);
    Router.navigate("#dashboard");
    if (typeof showToast === "function") showToast("Пәндер сақталды! ✅");
  });
}

function _updateSettingsCount() {
  const n    = document.querySelectorAll("#settingsSubjects input:not([disabled]):checked").length;
  const hint = document.getElementById("settings-count-hint");
  if (!hint) return;
  hint.textContent = `${n} / 3 таңдалды`;
  hint.className   = "subject-count-hint" + (n === 3 ? " full" : "");
}
