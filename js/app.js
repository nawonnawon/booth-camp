/* =========================================================================
 * TRANSLATOR BOOT CAMP — 앱 로직
 * 탭 전환 / 사전 검색·필터 / 외운 단어 표시 / 단어 사격(퀴즈) / 뉴스 렌더
 * ======================================================================= */

(function () {
  "use strict";

  /* ----------------------- 저장소 (localStorage) ----------------------- */
  const STORE_LEARNED = "tbc.learned";   // 외운 단어 id 집합
  const STORE_BEST     = "tbc.best";      // 최고 명중률(%)

  const learned = new Set(load(STORE_LEARNED, []));
  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  const catLabel = id => (CATEGORIES.find(c => c.id === id) || {}).label || id;
  const catIcon  = id => (CATEGORIES.find(c => c.id === id) || {}).icon  || "";

  /* ------------------------------ 헬퍼 ------------------------------ */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("show"));
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => (el.hidden = true), 300);
    }, 2200);
  }

  /* --------------------------- 탭 전환 --------------------------- */
  $$(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      $$(".tab").forEach(t => t.classList.remove("is-active"));
      $$(".panel").forEach(p => p.classList.remove("is-active"));
      tab.classList.add("is-active");
      $("#panel-" + tab.dataset.tab).classList.add("is-active");
    });
  });

  /* ===================================================================
   *  사전 (네이버 사전 스타일 리스트)
   * =================================================================== */
  let activeCat = "all";
  let query = "";

  // 카테고리 칩 렌더
  function renderCatbar() {
    const counts = {};
    ALL_TERMS.forEach(t => (counts[t.cat] = (counts[t.cat] || 0) + 1));
    const bar = $("#catbar");
    bar.innerHTML = CATEGORIES.map(c => {
      const n = c.id === "all" ? ALL_TERMS.length : counts[c.id] || 0;
      const on = c.id === activeCat ? " is-active" : "";
      return `<button class="chip${on}" data-cat="${c.id}">${c.icon} ${c.label}<span class="chip__n">${n}</span></button>`;
    }).join("");
    $$(".chip", bar).forEach(ch =>
      ch.addEventListener("click", () => {
        activeCat = ch.dataset.cat;
        renderCatbar();
        renderDict();
      })
    );
  }

  function matches(term) {
    if (activeCat !== "all" && term.cat !== activeCat) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      term.ko.toLowerCase().includes(q) ||
      term.en.toLowerCase().includes(q) ||
      term.def.toLowerCase().includes(q) ||
      term.ex_en.toLowerCase().includes(q) ||
      term.ex_ko.toLowerCase().includes(q)
    );
  }

  function highlight(text) {
    if (!query) return esc(text);
    const q = query.trim();
    if (!q) return esc(text);
    // 정규식 특수문자 이스케이프
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return esc(text).replace(new RegExp(`(${safe})`, "gi"), "<mark>$1</mark>");
  }

  function renderDict() {
    const list = $("#dict-list");
    const items = ALL_TERMS.filter(matches);
    const cnt = $("#result-count");

    cnt.textContent = query
      ? `'${query}' 검색 결과 ${items.length}개`
      : `${catLabel(activeCat)} · ${items.length}개 표현`;

    $("#dict-empty").hidden = items.length !== 0;
    list.hidden = items.length === 0;

    list.innerHTML = items.map(t => {
      const isL = learned.has(t.id);
      return `
      <div class="entry">
        <div class="entry__head">
          <span class="entry__ko">${highlight(t.ko)}</span>
          <span class="entry__pos">${esc(t.pos)}</span>
        </div>
        <span class="entry__catlabel">${catIcon(t.cat)} ${catLabel(t.cat)}</span>
        <div class="entry__en">${highlight(t.en)}<span class="pron">${esc(t.pron)}</span></div>
        <div class="entry__def">${highlight(t.def)}</div>
        <div class="entry__ex">
          <div class="ex-en">“${highlight(t.ex_en)}”</div>
          <div class="ex-ko">${highlight(t.ex_ko)}</div>
        </div>
        <div class="entry__actions">
          <button class="mini-btn${isL ? " is-learned" : ""}" data-learn="${t.id}">
            ${isL ? "🎖️ 외운 단어" : "＋ 외운 단어로 표시"}
          </button>
        </div>
      </div>`;
    }).join("");

    $$("[data-learn]", list).forEach(btn =>
      btn.addEventListener("click", () => toggleLearned(btn.dataset.learn))
    );
  }

  function toggleLearned(id) {
    if (learned.has(id)) {
      learned.delete(id);
    } else {
      learned.add(id);
      toast("🎖️ 외운 단어로 등록! 사격 훈련에서 만나요.");
    }
    save(STORE_LEARNED, [...learned]);
    renderDict();
    renderBadges();
  }

  // 검색 입력
  const searchInput = $("#search");
  const searchClear = $("#search-clear");
  searchInput.addEventListener("input", () => {
    query = searchInput.value.trim();
    searchClear.hidden = !query;
    renderDict();
  });
  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    query = "";
    searchClear.hidden = true;
    renderDict();
    searchInput.focus();
  });

  /* --------------------------- 상단 배지 --------------------------- */
  function renderBadges() {
    $("#badge-terms").textContent = `📚 용어 ${ALL_TERMS.length}개 입고`;
    $("#badge-learned").textContent = `🎖️ 외운 단어 ${learned.size}개`;
    const best = load(STORE_BEST, null);
    $("#badge-best").textContent = best == null ? "🏆 최고 명중률 -" : `🏆 최고 명중률 ${best}%`;
  }

  /* ===================================================================
   *  단어 사격 (퀴즈)
   * =================================================================== */
  const quiz = {
    cat: "learned",   // 'learned' | 'all' | 카테고리 id
    dir: "ko2en",
    mode: "choice",
    count: 10,
    questions: [],
    idx: 0,
    correct: 0,
    answered: false,
    review: [],
  };

  // 셋업: 카테고리 칩 (외운 단어 / 전체 / 직군)
  function renderQuizCatChips() {
    const box = $("#quiz-cat-chips");
    const opts = [
      { id: "learned", label: `🎖️ 외운 단어 (${learned.size})` },
      { id: "all", label: `🌐 전체 (${ALL_TERMS.length})` },
      ...CATEGORIES.filter(c => c.id !== "all").map(c => ({
        id: c.id,
        label: `${c.icon} ${c.label}`,
      })),
    ];
    box.innerHTML = opts.map(o =>
      `<button class="chip${o.id === quiz.cat ? " is-active" : ""}" data-qcat="${o.id}">${o.label}</button>`
    ).join("");
    $$("[data-qcat]", box).forEach(ch =>
      ch.addEventListener("click", () => {
        quiz.cat = ch.dataset.qcat;
        renderQuizCatChips();
      })
    );
  }

  // 일반 셋업 칩 그룹 (단일 선택)
  function bindChipGroup(selector, attr, key, transform) {
    $$(selector + " .chip").forEach(ch =>
      ch.addEventListener("click", () => {
        $$(selector + " .chip").forEach(c => c.classList.remove("is-active"));
        ch.classList.add("is-active");
        quiz[key] = transform ? transform(ch.dataset[attr]) : ch.dataset[attr];
      })
    );
  }
  bindChipGroup("#quiz-dir-chips", "dir", "dir");
  bindChipGroup("#quiz-mode-chips", "mode", "mode");
  bindChipGroup("#quiz-count-chips", "count", "count", v => parseInt(v, 10));

  // 출제 풀 만들기
  function buildPool() {
    if (quiz.cat === "learned") return ALL_TERMS.filter(t => learned.has(t.id));
    if (quiz.cat === "all") return ALL_TERMS.slice();
    return ALL_TERMS.filter(t => t.cat === quiz.cat);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startQuiz() {
    const pool = buildPool();
    if (pool.length < 1) {
      toast("출제할 단어가 없어요. 먼저 사전에서 '외운 단어'를 등록하거나 다른 구역을 골라보세요!");
      return;
    }
    if (quiz.mode === "choice" && pool.length < 4) {
      toast("4지선다는 최소 4개 단어가 필요해요. '직접 입력' 또는 다른 구역을 골라보세요!");
      return;
    }

    const n = quiz.count === 0 ? pool.length : Math.min(quiz.count, pool.length);
    quiz.questions = shuffle(pool).slice(0, n).map(term => {
      const dir = quiz.dir === "mixed"
        ? (Math.random() < 0.5 ? "ko2en" : "en2ko")
        : quiz.dir;
      return { term, dir };
    });
    quiz.idx = 0;
    quiz.correct = 0;
    quiz.review = [];

    $("#quiz-setup").hidden = true;
    $("#quiz-result").hidden = true;
    $("#quiz-run").hidden = false;
    renderQuestion();
  }

  function promptText(q) {
    return q.dir === "ko2en" ? q.term.ko : q.term.en;
  }
  function answerText(q) {
    return q.dir === "ko2en" ? q.term.en : q.term.ko;
  }
  function dirLabel(q) {
    return q.dir === "ko2en" ? "🇰🇷 한국어 → 🇬🇧 영어" : "🇬🇧 영어 → 🇰🇷 한국어";
  }

  function renderQuestion() {
    const q = quiz.questions[quiz.idx];
    quiz.answered = false;

    // 진행바
    $("#quiz-progress-fill").style.width =
      `${(quiz.idx / quiz.questions.length) * 100}%`;
    $("#quiz-counter").textContent = `${quiz.idx + 1} / ${quiz.questions.length}`;
    $("#quiz-score-live").textContent =
      `명중 ${quiz.correct} · 빗나감 ${quiz.idx - quiz.correct}`;

    $("#quiz-card-cat").textContent = `${catIcon(q.term.cat)} ${catLabel(q.term.cat)}`;
    $("#quiz-card-dir").textContent = dirLabel(q);
    $("#quiz-prompt").textContent = promptText(q);

    const feedback = $("#quiz-feedback");
    feedback.hidden = true;
    feedback.className = "quiz-feedback";
    $("#quiz-next").hidden = true;

    const choicesBox = $("#quiz-choices");
    const typingForm = $("#quiz-typing");

    if (quiz.mode === "choice") {
      typingForm.hidden = true;
      choicesBox.hidden = false;
      renderChoices(q, choicesBox);
    } else {
      choicesBox.hidden = true;
      choicesBox.innerHTML = "";
      typingForm.hidden = false;
      $("#quiz-input").value = "";
      $("#quiz-input").disabled = false;
      $("#quiz-input").focus();
    }
  }

  function renderChoices(q, box) {
    const correct = answerText(q);
    // 같은 방향의 오답 후보 모으기
    const distractPool = ALL_TERMS
      .map(t => (q.dir === "ko2en" ? t.en : t.ko))
      .filter(v => v !== correct);
    const wrongs = shuffle([...new Set(distractPool)]).slice(0, 3);
    const options = shuffle([correct, ...wrongs]);
    const keys = ["A", "B", "C", "D"];

    box.innerHTML = options.map((opt, i) =>
      `<button class="choice" data-val="${esc(opt)}">
         <span class="choice__key">${keys[i]}</span><span>${esc(opt)}</span>
       </button>`
    ).join("");

    $$(".choice", box).forEach(btn =>
      btn.addEventListener("click", () => handleChoice(btn, q, correct))
    );
  }

  function handleChoice(btn, q, correct) {
    if (quiz.answered) return;
    quiz.answered = true;
    const picked = btn.dataset.val;
    const ok = picked === correct;

    $$(".choice").forEach(b => {
      b.disabled = true;
      if (b.dataset.val === correct) b.classList.add("is-correct");
      else if (b === btn) b.classList.add("is-wrong");
    });
    finishAnswer(q, ok, picked);
  }

  // 직접 입력 제출
  $("#quiz-typing").addEventListener("submit", e => {
    e.preventDefault();
    if (quiz.answered) return;
    const q = quiz.questions[quiz.idx];
    const val = $("#quiz-input").value.trim();
    if (!val) return;
    const correct = answerText(q);
    const ok = normalize(val) === normalize(correct) ||
               // 영어 답: 슬래시(/)로 구분된 동의어 중 하나만 맞아도 정답
               correct.split(/[\/]/).some(p => normalize(p) === normalize(val));
    quiz.answered = true;
    $("#quiz-input").disabled = true;
    finishAnswer(q, ok, val);
  });

  function normalize(s) {
    return s.toLowerCase().replace(/[\s.·,()'"!?]/g, "").trim();
  }

  function finishAnswer(q, ok, picked) {
    if (ok) quiz.correct++;
    quiz.review.push({ q, ok, picked });

    const feedback = $("#quiz-feedback");
    feedback.hidden = false;
    feedback.classList.add(ok ? "ok" : "no");
    const ex = q.dir === "ko2en"
      ? `예: “${q.term.ex_en}”`
      : `예: ${q.term.ex_ko}`;
    feedback.innerHTML = ok
      ? `🎯 명중! 정확합니다.<span class="fb-ex">${esc(ex)}</span>`
      : `💥 빗나감! 입력: <b>${esc(picked)}</b>
         <span class="fb-answer">정답 → ${esc(answerText(q))}</span>
         <span class="fb-ex">${esc(ex)}</span>`;

    $("#quiz-score-live").textContent =
      `명중 ${quiz.correct} · 빗나감 ${(quiz.idx + 1) - quiz.correct}`;
    $("#quiz-next").hidden = false;
    $("#quiz-next").textContent =
      quiz.idx + 1 >= quiz.questions.length ? "결과 보기 🏁" : "다음 →";
    $("#quiz-next").focus();
  }

  $("#quiz-next").addEventListener("click", () => {
    quiz.idx++;
    if (quiz.idx >= quiz.questions.length) finishQuiz();
    else renderQuestion();
  });

  $("#quiz-start").addEventListener("click", startQuiz);
  $("#quiz-quit").addEventListener("click", () => {
    if (confirm("훈련을 중단하고 셋업으로 돌아갈까요?")) showSetup();
  });

  function showSetup() {
    $("#quiz-run").hidden = true;
    $("#quiz-result").hidden = true;
    $("#quiz-setup").hidden = false;
    renderQuizCatChips();
  }

  function finishQuiz() {
    const total = quiz.questions.length;
    const pct = Math.round((quiz.correct / total) * 100);

    // 최고 기록 갱신
    const best = load(STORE_BEST, 0);
    if (pct > best) { save(STORE_BEST, pct); }
    renderBadges();

    // 계급/등급 산정 (배그 테마)
    let emblem, rank;
    if (pct === 100)      { emblem = "🍗"; rank = "WINNER WINNER, CHICKEN DINNER!"; }
    else if (pct >= 80)   { emblem = "🎖️"; rank = "에이스 통역병"; }
    else if (pct >= 60)   { emblem = "🪖"; rank = "정예 분대원"; }
    else if (pct >= 40)   { emblem = "🥫"; rank = "보급 대기 신병"; }
    else                  { emblem = "🪂"; rank = "재강하 권장"; }

    $("#quiz-run").hidden = true;
    $("#quiz-setup").hidden = true;
    const res = $("#quiz-result");
    res.hidden = false;
    $("#result-emblem").textContent = emblem;
    $("#result-rank").textContent = rank;
    $("#result-score").textContent =
      `${total}발 중 ${quiz.correct}발 명중 · 명중률 ${pct}%` +
      (pct > best ? " · 🏆 신기록!" : "");

    // 오답/리뷰
    const review = $("#result-review");
    review.innerHTML = quiz.review.map(r => {
      const cls = r.ok ? "" : " miss";
      const icon = r.ok ? "🎯" : "💥";
      return `<div class="review-row${cls}">
        <span class="rv-icon">${icon}</span>
        <span>
          <span class="rv-q">${esc(promptText(r.q))}</span>
          <span class="rv-a"> → ${esc(answerText(r.q))}</span>
          ${r.ok ? "" : `<span class="rv-a"> (입력: ${esc(r.picked)})</span>`}
        </span>
      </div>`;
    }).join("");
  }

  $("#result-retry").addEventListener("click", startQuiz);
  $("#result-home").addEventListener("click", showSetup);

  /* ===================================================================
   *  뉴스 (산업 정찰)
   * =================================================================== */
  function renderNews() {
    $("#news-topics").innerHTML = NEWS_TOPICS.map(t => `
      <article class="news-card">
        <span class="news-card__tag">${esc(t.tag)}</span>
        <h4 class="news-card__title">${esc(t.title)}</h4>
        <p class="news-card__summary">${esc(t.summary)}</p>
        <div class="news-card__phrases">
          ${t.phrases.map(([ko, en]) => `
            <div class="phrase">
              <div class="p-ko">${esc(ko)}</div>
              <div class="p-en">${esc(en)}</div>
            </div>`).join("")}
        </div>
        <a class="news-card__link" href="${esc(t.link)}" target="_blank" rel="noopener">관련 매체 보러가기 →</a>
      </article>`).join("");

    $("#news-sources").innerHTML = NEWS_SOURCES.map(s => `
      <a class="source" href="${esc(s.url)}" target="_blank" rel="noopener">
        <div class="source__name">${esc(s.name)}</div>
        <div class="source__desc">${esc(s.desc)}</div>
        <span class="source__go">실시간 헤드라인 →</span>
      </a>`).join("");
  }

  /* 마스코트 클릭 시 응원 멘트 */
  const cheers = [
    "삼뚝 쓰고 단어도 머리에 단단히 쓰자! 🪖",
    "프라이팬은 단어를 막아주지 않아. 외워둬! 🍳",
    "자기장이 좁혀온다… 복습할 시간! 🔵",
    "오늘도 치킨각, 단어각! 🍗",
    "Loot the vocab, win the dinner!",
  ];
  $("#mascot").addEventListener("click", () =>
    toast(cheers[Math.floor(Math.random() * cheers.length)])
  );

  /* ------------------------------ 초기화 ------------------------------ */
  renderCatbar();
  renderDict();
  renderBadges();
  renderQuizCatChips();
  renderNews();
})();
