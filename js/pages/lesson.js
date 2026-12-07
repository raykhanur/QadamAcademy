// Qadam Academy – Lesson viewer v4 (API-backed with global fallback)

async function renderLesson(subjectId, lessonId) {
  UI.setTitle("Сабақ жүктелуде...");
  UI.setContent('<div class="page-loading"><div class="spinner"></div></div>');

  // Resolve subject
  const subjects = Storage.getCachedSubjects() ||
                   (typeof SUBJECTS !== "undefined" ? SUBJECTS : []);
  const subject  = subjects.find(s => (s.subject_key||s.id) === subjectId || s.id === subjectId);
  if (!subject) { UI.setContent('<div class="qa-empty">Пән табылмады.</div>'); return; }

  // Resolve lesson content — try API first, fall back to global LESSONS
  let lesson = null;
  const lessonIdNum = parseInt(lessonId);

  if (API.hasBackend() && !isNaN(lessonIdNum)) {
    lesson = await Storage.fetchLessonContent(lessonIdNum);
  }
  if (!lesson && typeof LESSONS !== "undefined") {
    const rawLessons = LESSONS[subjectId] || [];
    const rawLesson  = rawLessons.find(l => l.id === lessonId || l.id === String(lessonId));
    if (rawLesson) lesson = { id: rawLesson.id, lesson_key: rawLesson.id, title: rawLesson.title, content: rawLesson.content };
  }
  if (!lesson) { UI.setContent('<div class="qa-empty">Сабақ табылмады.</div>'); return; }

  UI.setTitle(lesson.title);

  // Get lesson list for navigation
  let allLessons = [];
  if (API.hasBackend()) {
    const res = await API.getLessons(subjectId);
    if (res.ok) allLessons = res.data;
  }
  if (!allLessons.length && typeof LESSONS !== "undefined") {
    allLessons = (LESSONS[subjectId]||[]).map(l => ({ id:l.id, lesson_key:l.id, title:l.title, sort_order:l.order||0 }));
  }

  const idx        = allLessons.findIndex(l => (l.id||l.lesson_key) == lessonId);
  const prevLesson = allLessons[idx - 1];
  const nextLesson = allLessons[idx + 1];
  const isComplete = Storage.isLessonComplete(lessonId) || Storage.isLessonComplete(String(lessonId));

  // Find related test (index-based)
  let relatedTest  = null;
  const allTests   = typeof TESTS !== "undefined" ? (TESTS[subjectId]||[]) : [];
  if (allTests[idx]) relatedTest = { id: allTests[idx].id, title: allTests[idx].title, qCount: allTests[idx].questions?.length };
  // Also try API
  if (!relatedTest && API.hasBackend()) {
    const tres = await API.getSubjectTests(subjectId);
    if (tres.ok && tres.data[idx]) {
      const t = tres.data[idx];
      relatedTest = { id: t.test_key||t.id, title: t.title, qCount: t.question_count };
    }
  }

  UI.setContent(`
    <div class="lesson-layout">
      <div class="lesson-main">
        <div class="breadcrumb">
          <a href="#subjects">Пәндер</a> /
          <a href="#subject/${subjectId}">${subject.name}</a> /
          ${lesson.title}
        </div>
        <div class="lesson-content-card">${lesson.content}</div>
        <div class="lesson-nav-bar">
          ${prevLesson
            ? `<a href="#lesson/${subjectId}/${prevLesson.id||prevLesson.lesson_key}" class="btn btn-outline">← ${prevLesson.title}</a>`
            : "<span></span>"}
          <div class="lesson-nav-center">
            ${!isComplete
              ? `<button class="btn btn-primary" onclick="completeLesson('${subjectId}','${lessonId}')">✅ Аяқтадым</button>`
              : '<span class="complete-badge">✅ Аяқталды</span>'}
          </div>
          ${nextLesson
            ? `<a href="#lesson/${subjectId}/${nextLesson.id||nextLesson.lesson_key}" class="btn btn-outline">${nextLesson.title} →</a>`
            : "<span></span>"}
        </div>
      </div>

      <aside class="lesson-sidebar">
        <div class="info-card">
          <h3>📋 Сабақ мәліметі</h3>
          <div class="info-row"><span>Пән:</span><strong>${subject.name}</strong></div>
          <div class="info-row"><span>Сабақ:</span><strong>${idx+1} / ${allLessons.length}</strong></div>
          <div class="info-row"><span>Күй:</span><strong>${isComplete?"✅ Аяқталды":"⏳ Оқылмады"}</strong></div>
        </div>
        ${relatedTest ? `
          <div class="info-card test-promo-card">
            <h3>✅ Осы сабақ тесті</h3>
            <p>${relatedTest.title}</p>
            <p class="test-promo-meta">${relatedTest.qCount||""} сұрақ</p>
            <a href="#test/${subjectId}/${relatedTest.id}" class="btn btn-primary btn-block">Тест тапсыру →</a>
          </div>` : ""}
        <div class="lesson-toc info-card">
          <h3>📚 Барлық сабақтар</h3>
          ${allLessons.map(l => {
            const lid  = l.id||l.lesson_key;
            const done2= Storage.isLessonComplete(lid)||Storage.isLessonComplete(String(lid));
            const active= String(lid)===String(lessonId);
            return `<a href="#lesson/${subjectId}/${lid}" class="toc-item ${active?"toc-active":""} ${done2?"toc-done":""}">
              ${done2?"✅":"○"} ${l.title}
            </a>`;
          }).join("")}
        </div>
      </aside>
    </div>`);
}

async function completeLesson(subjectId, lessonId) {
  await Storage.markLessonComplete(lessonId, subjectId);
  renderLesson(subjectId, lessonId);
  if (typeof showToast === "function") showToast("Сабақ аяқталды! 🎉");
}

function showToast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add("toast-show"), 50);
  setTimeout(() => { t.classList.remove("toast-show"); setTimeout(() => t.remove(), 400); }, 2500);
}
