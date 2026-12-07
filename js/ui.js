// Qadam Academy – UI shell v5 (top navbar, SVG logo, no sidebar)

const UI = (() => {

  // ── SVG icon helpers ────────────────────────────────────────────────────────
  const SVG = {
    logo: `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="28" height="28" rx="8" fill="#7C3AED"/>
      <path d="M14 7L21 11V17L14 21L7 17V11L14 7Z" fill="white" fill-opacity="0.3"/>
      <path d="M14 7L21 11L14 15L7 11L14 7Z" fill="white"/>
      <path d="M7 11V17L14 21V15L7 11Z" fill="white" fill-opacity="0.7"/>
      <path d="M21 11V17L14 21V15L21 11Z" fill="white" fill-opacity="0.9"/>
    </svg>`,
    user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
    </svg>`,
    profile: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
    </svg>`,
    logout: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>`,
    chevron: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>`,
  };

  function renderShell(user) {
    const displayName = user ? (user.first_name || user.name || "Оқушы") : "Оқушы";
    const initials    = displayName.charAt(0).toUpperCase();
    const avatarUrl   = user && user.avatar_url ? user.avatar_url : "";
    const avatarHTML  = avatarUrl
      ? `<img src="${avatarUrl}" class="qa-avatar qa-avatar-img" alt="${initials}">`
      : `<span class="qa-avatar">${initials}</span>`;

    document.body.innerHTML = `
      <div class="qa-app">

        <!-- ── TOP NAVBAR ───────────────────────────────────────── -->
        <header class="qa-nav" id="qanav">
          <div class="qa-nav-inner">

            <a href="#home" class="qa-logo">
              ${SVG.logo}
              <span class="qa-logo-text">Qadam<span class="qa-logo-accent"> Academy</span></span>
            </a>

            <nav class="qa-nav-links" id="qaNavLinks">
              <a href="#home"      class="qa-link" data-page="home">Басты бет</a>
              <a href="#subjects"  class="qa-link" data-page="subjects">Пәндер</a>
              <a href="#dashboard" class="qa-link" data-page="dashboard">Жеке кабинет</a>
            </nav>

            <div class="qa-nav-right">
              <div class="qa-user-btn" id="qaUserBtn">
                ${avatarHTML}
                <span class="qa-username">${displayName}</span>
                <span class="qa-chevron">${SVG.chevron}</span>

                <div class="qa-dropdown" id="qaDropdown">
                  <a href="#dashboard" class="qa-dd-item">
                    ${SVG.profile}<span>Менің профилім</span>
                  </a>
                  <div class="qa-dd-sep"></div>
                  <button class="qa-dd-item qa-dd-logout" id="qaLogout">
                    ${SVG.logout}<span>Шығу</span>
                  </button>
                </div>
              </div>

              <button class="qa-burger" id="qaBurger" aria-label="Мәзір">
                <span></span><span></span><span></span>
              </button>
            </div>
          </div>

          <nav class="qa-drawer" id="qaDrawer">
            <a href="#home"      class="qa-link" data-page="home">Басты бет</a>
            <a href="#subjects"  class="qa-link" data-page="subjects">Пәндер</a>
            <a href="#dashboard" class="qa-link" data-page="dashboard">Жеке кабинет</a>
            <div class="qa-drawer-sep"></div>
            <a href="#dashboard" class="qa-link">Менің профилім</a>
            <button class="qa-link qa-drawer-logout" id="qaDrawerLogout">Шығу</button>
          </nav>
        </header>

        <!-- ── PAGE CONTENT ─────────────────────────────────────── -->
        <main class="qa-main" id="mainContent">
          <div class="page-loading"><div class="spinner"></div></div>
        </main>

      </div>
    `;

    _bindNav();
    window.addEventListener("hashchange", updateActiveNav);
    updateActiveNav();
  }

  function _bindNav() {
    // Dropdown toggle
    const userBtn  = document.getElementById("qaUserBtn");
    const dropdown = document.getElementById("qaDropdown");
    if (userBtn) {
      userBtn.addEventListener("click", e => {
        e.stopPropagation();
        dropdown.classList.toggle("open");
        userBtn.classList.toggle("open");
      });
      document.addEventListener("click", () => {
        dropdown.classList.remove("open");
        userBtn.classList.remove("open");
      });
    }

    // Logout
    const doLogout = async () => { await Storage.logout(); window.location.reload(); };
    document.getElementById("qaLogout")?.addEventListener("click", doLogout);
    document.getElementById("qaDrawerLogout")?.addEventListener("click", doLogout);

    // Burger
    const burger = document.getElementById("qaBurger");
    const drawer = document.getElementById("qaDrawer");
    if (burger && drawer) {
      burger.addEventListener("click", () => {
        const open = drawer.classList.toggle("open");
        burger.classList.toggle("open", open);
      });
    }
    // Close drawer on link click
    document.querySelectorAll("#qaDrawer .qa-link").forEach(el =>
      el.addEventListener("click", () => {
        drawer?.classList.remove("open");
        burger?.classList.remove("open");
      })
    );
  }

  function updateActiveNav() {
    const hash = window.location.hash.replace(/^#\/?/, "");
    const page = hash.split("/")[0] || "home";
    document.querySelectorAll(".qa-link[data-page]").forEach(el =>
      el.classList.toggle("active", el.dataset.page === page)
    );
  }

  function setTitle(t) { document.title = `${t} | Qadam Academy`; }

  function setContent(html) {
    const m = document.getElementById("mainContent");
    if (m) { m.innerHTML = html; m.scrollTop = 0; }
  }

  function scoreColor(p) { return p >= 80 ? "green" : p >= 50 ? "orange" : "red"; }

  function scoreLabel(p) {
    if (p >= 90) return "Өте жақсы! 🌟";
    if (p >= 75) return "Жақсы! 👍";
    if (p >= 50) return "Орташа 📖";
    return "Жаттығу керек 💪";
  }

  function animateCount(el, end, suffix = "") {
    if (!el) return;
    let n = 0, step = Math.ceil(end / 30) || 1;
    const t = setInterval(() => {
      n = Math.min(n + step, end);
      el.textContent = n + suffix;
      if (n >= end) clearInterval(t);
    }, 30);
  }

  return { renderShell, setTitle, setContent, updateActiveNav,
           scoreColor, scoreLabel, animateCount, SVG };
})();
