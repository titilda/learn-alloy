/* app.js — page assembly, hover info boxes, exercises, section tests with cookie persistence */
{
  const C = window.COURSE,
    A = window.Alloy,
    K = window.Checker,
    R = window.Render,
    esc = R.esc;
  const $ = (s, el = document) => el.querySelector(s),
    $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LEVEL = {
    1: ["Warm-up", "●○○"],
    2: ["Practice", "●●○"],
    3: ["Challenge", "●●●"],
  };
  // max points of a test question after 0, 1, 2 or 3 hints; wrong answers earn partial credit up to 90% of the cap
  const HINT_CAPS = [10, 7, 6, 5],
    MAX_HINTS = 3,
    PARTIAL_MAX = 0.9,
    PER_Q = 10,
    TEST_SIZE = 10;

  /* ---------------- storage: cookies (chunked) mirrored to localStorage ---------------- */
  const Store = (() => {
    const secure = location.protocol === "https:";
    // scope cookies to this site's folder (e.g. /alloy-masterclass/ on GitHub Pages) so they never clash with other pages on the same domain
    const base = location.pathname.replace(/[^/]*$/, "") || "/";
    const attrs = `; path=${base}; max-age=${60 * 60 * 24 * 365}; ${secure ? "SameSite=None; Secure" : "SameSite=Lax"}`;
    const rawGet = (name) => {
      const m = document.cookie
        .split("; ")
        .find((c) => c.startsWith(name + "="));
      return m ? m.slice(name.length + 1) : null;
    };
    const cookieGet = (key) => {
      try {
        const n = +rawGet(`am_${key}_n`);
        if (!n) return null;
        let s = "";
        for (let i = 0; i < n; i++) {
          const part = rawGet(`am_${key}_${i}`);
          if (part == null) return null;
          s += part;
        }
        return decodeURIComponent(s);
      } catch (e) {
        return null;
      }
    };
    const cookieDel = (key) => {
      try {
        const n = +rawGet(`am_${key}_n`) || 0;
        for (let i = 0; i < n + 2; i++)
          document.cookie = `am_${key}_${i}=; path=${base}; max-age=0${secure ? "; SameSite=None; Secure" : ""}`;
        document.cookie = `am_${key}_n=; path=${base}; max-age=0${secure ? "; SameSite=None; Secure" : ""}`;
      } catch (e) {
        /* ignore */
      }
    };
    const cookieSet = (key, s) => {
      try {
        cookieDel(key);
        const enc = encodeURIComponent(s),
          size = 3000,
          n = Math.ceil(enc.length / size) || 1;
        for (let i = 0; i < n; i++)
          document.cookie = `am_${key}_${i}=${enc.slice(i * size, (i + 1) * size)}${attrs}`;
        document.cookie = `am_${key}_n=${n}${attrs}`;
        return cookieGet(key) === s;
      } catch (e) {
        return false;
      }
    };
    let cookiesOk = null;
    return {
      get(key) {
        let a = null,
          b = null;
        try {
          a = JSON.parse(cookieGet(key));
        } catch (e) {
          /* none */
        }
        try {
          b = JSON.parse(localStorage.getItem("am_" + key));
        } catch (e) {
          /* none */
        }
        if (a && b) return (a.ts || 0) >= (b.ts || 0) ? a : b;
        return a || b;
      },
      set(key, obj) {
        obj.ts = Date.now();
        const s = JSON.stringify(obj);
        cookiesOk = cookieSet(key, s);
        try {
          localStorage.setItem("am_" + key, s);
        } catch (e) {
          /* ignore */
        }
      },
      del(key) {
        cookieDel(key);
        try {
          localStorage.removeItem("am_" + key);
        } catch (e) {
          /* ignore */
        }
      },
      cookiesWork() {
        if (cookiesOk === null) cookiesOk = cookieSet("probe", '{"ts":1}');
        return cookiesOk;
      },
    };
  })();

  /* ---------------- progress & drafts ---------------- */
  const prog = Store.get("progress") || { solved: [] };
  const solved = new Set(prog.solved);
  const saveProgress = () => Store.set("progress", { solved: [...solved] });
  let drafts = {};
  try {
    drafts = JSON.parse(localStorage.getItem("am_drafts") || "{}") || {};
  } catch (e) {
    drafts = {};
  }
  let draftTimer = 0;
  const saveDrafts = () => {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      try {
        localStorage.setItem("am_drafts", JSON.stringify(drafts));
      } catch (e) {
        /* ignore */
      }
    }, 400);
  };

  /* ---------------- answered exercises and the last activity ---------------- */
  // Every checked exercise is saved with its answer and whether it was right (cookies, mirrored to
  // local storage), and so is the most recent activity, which the "Pick Up Where You Left Off" button uses.
  const answered = (Store.get("answers") || { m: {} }).m;
  for (const id in answered)
    if (drafts[id] == null) drafts[id] = answered[id].a;
  const markLast = (rec) => Store.set("last", rec); // {type: "ex", id} | {type: "test", sid} | {type: "graded", sid, score}

  /* ---------------- grades ---------------- */
  const PASS = 60;
  const GRADE_BANDS = [
    { max: 40, cls: "g-red", label: "Might wanna revise before moving on" },
    { max: 59, cls: "g-pink", label: "Almost there, just a few more things" },
    {
      max: 69,
      cls: "g-yellow",
      label: "You\u2019ve got the concept, can you do better?",
    },
    { max: 89, cls: "g-green", label: "Close to the top, but not quite there" },
    { max: 99, cls: "g-bright", label: "A true expert" },
    { max: 100, cls: "g-gold", label: "Master" },
  ];
  const bandFor = (score) =>
    GRADE_BANDS.find((b) => score <= b.max) ||
    GRADE_BANDS[GRADE_BANDS.length - 1];

  /* ---------------- index of exercises ---------------- */
  const EX = {};
  for (const s of C.sections) {
    for (const c of s.concepts)
      for (const e of c.ex)
        EX[e.id] = Object.assign(e, { sec: s.id, concept: c.id });
    for (const e of s.test)
      EX[e.id] = Object.assign(e, { sec: s.id, isTest: true });
  }
  for (const id in EX)
    EX[id].hints = [EX[id].hint]
      .concat((C.extraHints && C.extraHints[id]) || [])
      .filter(Boolean)
      .slice(0, MAX_HINTS);
  const hintCount = (v) => Math.min(MAX_HINTS, +v || 0); // older saved tests stored true/1 for "hint used"
  const capFor = (n) => HINT_CAPS[hintCount(n)];
  const hintsHTML = (e, n) =>
    e.hints
      .slice(0, n)
      .map((h, i) => `<p><b>Hint ${i + 1}.</b> ${h}</p>`)
      .join("");
  // points for one test answer: full cap if right, else the closeness percentage of the cap (at most 90%), floored
  const pointsFor = (r, nHints) => {
    const cap = capFor(nHints);
    const pct = r.ok ? 1 : Math.min(Math.max(r.score || 0, 0), PARTIAL_MAX);
    return Math.floor(cap * pct + 1e-9);
  };

  /* ---------------- glossary of user-defined preds/funs (from snippets) ---------------- */
  const userDefs = {};
  function collectDefs() {
    for (const s of C.sections)
      for (const c of s.concepts) {
        const tmp = document.createElement("div");
        tmp.innerHTML = c.html;
        for (const p of tmp.querySelectorAll("pre.al")) {
          const re =
            /\b(pred|fun)\s+([A-Za-z_]\w*)\s*(\[[^\]]*\])?(\s*:\s*[^{]+)?/g;
          let m;
          while ((m = re.exec(p.textContent)))
            if (!userDefs[m[2]])
              userDefs[m[2]] = {
                sig: (m[1] + " " + m[2] + (m[3] || "") + (m[4] || "")).trim(),
                kind: m[1],
                a: c.id,
                title: c.title,
              };
        }
      }
  }

  /* ---------------- rendering ---------------- */
  function codeBlock(src, cls = "") {
    return `<div class="code ${cls}"><button class="cp" type="button" aria-label="Copy code">Copy</button><pre class="al hld">${R.highlight(src, userDefs)}</pre></div>`;
  }
  function enhance(root) {
    for (const p of $$("pre.al:not(.hld)", root)) {
      const src = p.textContent;
      const wrap = document.createElement("div");
      wrap.className = "code";
      wrap.innerHTML = `<button class="cp" type="button" aria-label="Copy code">Copy</button><pre class="al hld">${R.highlight(src, userDefs)}</pre>`;
      p.replaceWith(wrap);
    }
    for (const f of $$(".fig[data-fig]", root)) {
      try {
        f.outerHTML = R.fig(f.dataset.fig);
      } catch (e) {
        f.textContent = "Figure failed: " + e.message;
      }
    }
  }

  function exInput(e, value, opts = {}) {
    if (e.kind === "mc") {
      const order = opts.order || e.options.map((_, i) => i);
      return `<div class="opts" role="radiogroup">${order.map((i) => `<label class="opt"><input type="radio" name="${opts.name || "o-" + e.id}" value="${i}" ${String(value) === String(i) ? "checked" : ""}><span>${e.options[i].t}</span></label>`).join("")}</div>`;
    }
    const rows = e.kind === "sig" || e.kind === "para" ? 5 : 2;
    const ph = {
      expr: "Type an Alloy expression, e.g. Me.parent",
      formula: "Type a constraint (formula)",
      para: "Write the paragraph",
      sig: "Write the signature declarations",
    }[e.kind];
    return `<textarea class="ans" id="${opts.tid || "a-" + e.id}" rows="${rows}" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="${ph}" aria-label="Your answer">${esc(value != null ? value : e.starter || "")}</textarea>`;
  }
  function modelBlock(e) {
    if (!e.model || /<pre/.test(e.q)) return "";
    return `<details class="mdl" open><summary>Model</summary>${codeBlock(e.model)}</details>`;
  }
  function exCard(e) {
    const [lv, dots] = LEVEL[e.level];
    return `<div class="ex${solved.has(e.id) ? " ok" : ""}" id="ex-${e.id}" data-id="${e.id}">
<div class="exh"><span class="lv">${lv}</span><span class="dif" aria-label="difficulty ${e.level} of 3">${dots}</span><span class="kd">${{ mc: "multiple choice", expr: "expression", formula: "constraint", para: "predicate / function", sig: "declarations" }[e.kind]}</span><span class="done">Solved</span></div>
<div class="q">${e.q}</div>${modelBlock(e)}
${exInput(e, drafts[e.id])}
<div class="act"><button class="btn chk" type="button">Check answer</button><button class="btn ghost hnt" type="button">Hint 1 of ${e.hints.length}</button><button class="btn ghost sol" type="button" hidden>Show a solution</button>${e.kind !== "mc" ? '<span class="kb">Ctrl + Enter to check</span>' : ""}</div>
<div class="hint" hidden></div>
<div class="fb" hidden aria-live="polite"></div>
<div class="solbox" hidden></div></div>`;
  }
  function feedbackHTML(e, r) {
    let h = `<div class="fbv ${r.ok ? "good" : "bad"}"><b>${esc(r.verdict)}</b></div><ul>${r.msgs
      .filter(Boolean)
      .map((m) => `<li>${m}</li>`)
      .join("")}</ul>`;
    if (e.kind === "mc" && !r.ok && r.explain)
      h += `<p class="muted">${r.explain}</p>`;
    if (!r.ok && e.kind !== "mc" && typeof r.score === "number" && !r.kindErr)
      h += `<p class="close">Closeness to a correct answer: <b>${Math.floor(r.score * 100)}%</b></p>`;
    if (r.inst && r.M) {
      const lbl =
        e.kind === "formula"
          ? r.accept
            ? "This instance should be <b>accepted</b>"
            : "This instance should be <b>rejected</b>"
          : "The instance where your answer differs";
      h += `<div class="cx"><div class="cxl">${lbl}${r.inst.L > 1 ? " (a trace)" : ""}:</div>${R.drawInstance(r.M, r.inst, { mark: r.stateHint })}</div>`;
    }
    return h;
  }
  function solutionHTML(e) {
    if (e.kind === "mc") {
      const i = e.options.findIndex((o) => o.ok);
      return `<b>Answer:</b> ${e.options[i].t}<p>${e.options[i].why || ""}</p>`;
    }
    return `<b>One correct solution</b> (others are accepted too):${codeBlock(e.answer.replace(/ {2}/g, "\n  ").replace(/\{ /, "{\n  ").replace(/ \}$/, "\n}"))}`;
  }
  function readInput(card, e) {
    if (e.kind === "mc") {
      const c = $("input[type=radio]:checked", card);
      return c ? c.value : "";
    }
    return $("textarea", card).value;
  }

  function renderSections() {
    const main = $("#course");
    main.innerHTML = C.sections
      .map(
        (s, si) => `
<section class="sec" id="${s.id}" aria-labelledby="h-${s.id}">
  <div class="sech"><div class="wrap">
    <p class="secn">Section ${si + 1} of ${C.sections.length}</p>
    <h2 id="h-${s.id}">${s.title}</h2>
    <p class="secb">${s.blurb}</p>
    <div class="toc">${s.concepts.map((c) => `<a href="#${c.id}">${c.title}</a>`).join("")}<a href="#test-${s.id}" class="tt">Section test</a></div>
    <div class="sp" data-sp="${s.id}"></div>
  </div></div>
  <div class="wrap">
  ${s.concepts
    .map(
      (
        c,
      ) => `<article class="con" id="${c.id}"><h3>${c.title}</h3><div class="prose">${c.html}</div>
    <div class="exs"><h4>Exercises</h4>${c.ex.map(exCard).join("")}</div></article>`,
    )
    .join("")}
  </div>
  <div class="testband" id="test-${s.id}"><div class="wrap" data-test="${s.id}"></div></div>
</section>`,
      )
      .join("");
    enhance(main);
    for (const s of C.sections) renderTestCard(s.id);
    updateProgress();
  }
  function updateProgress() {
    let tot = 0,
      done = 0;
    for (const s of C.sections) {
      const ids = s.concepts.flatMap((c) => c.ex.map((e) => e.id));
      const d = ids.filter((i) => solved.has(i)).length;
      tot += ids.length;
      done += d;
      const el = $(`[data-sp="${s.id}"]`);
      if (el)
        el.innerHTML = `<div class="bar"><i style="width:${((100 * d) / ids.length).toFixed(0)}%"></i></div><span>${d} of ${ids.length} exercises solved</span>`;
      const nl = $(`#nav a[href="#${s.id}"] small`);
      if (nl) nl.textContent = `${d}/${ids.length}`;
    }
    const g = $("#gprog");
    if (g) g.textContent = `${done} of ${tot} exercises solved`;
  }

  /* ---------------- exercise interactions ---------------- */
  function runCheck(card) {
    const e = EX[card.dataset.id];
    const v = readInput(card, e);
    const r = K.check(e, v);
    answered[e.id] = { a: v, ok: !!r.ok };
    Store.set("answers", { m: answered });
    markLast({ type: "ex", id: e.id });
    renderResume();
    const fb = $(".fb", card);
    fb.hidden = false;
    fb.innerHTML = feedbackHTML(e, r);
    card.classList.toggle("ok", !!r.ok);
    card.classList.toggle("wrong", !r.ok);
    if (r.ok) {
      solved.add(e.id);
      saveProgress();
      updateProgress();
    } else $(".sol", card).hidden = false;
  }
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    const card = t.closest(".ex");
    if (card && t.closest(".chk")) runCheck(card);
    else if (card && t.closest(".hnt")) {
      const e = EX[card.dataset.id],
        h = $(".hint", card),
        btn = t.closest(".hnt");
      const n = Math.min(e.hints.length, (+card.dataset.hints || 0) + 1);
      card.dataset.hints = n;
      h.hidden = false;
      h.innerHTML = hintsHTML(e, n);
      if (n >= e.hints.length) {
        btn.disabled = true;
        btn.textContent = "No more hints";
      } else btn.textContent = `Hint ${n + 1} of ${e.hints.length}`;
    } else if (card && t.closest(".sol")) {
      const b = $(".solbox", card);
      b.hidden = !b.hidden;
      if (!b.innerHTML) b.innerHTML = solutionHTML(EX[card.dataset.id]);
    } else if (t.closest(".cp")) {
      const pre = t.closest(".code").querySelector("pre");
      const btn = t.closest(".cp");
      try {
        navigator.clipboard.writeText(pre.textContent).then(
          () => {
            btn.textContent = "Copied";
            setTimeout(() => {
              btn.textContent = "Copy";
            }, 1200);
          },
          () => {
            btn.textContent = "Select & copy";
          },
        );
      } catch (e) {
        btn.textContent = "Select & copy";
      }
    } else if (t.closest("[data-start]"))
      startTest(t.closest("[data-start]").dataset.start, false);
    else if (t.closest("[data-resume]"))
      openTest(t.closest("[data-resume]").dataset.resume);
    else if (t.closest("[data-new]"))
      startTest(t.closest("[data-new]").dataset.new, true);
  });
  document.addEventListener("input", (ev) => {
    const ta = ev.target;
    if (ta.matches(".ex textarea, .ex input[type=radio]")) {
      const card = ta.closest(".ex");
      drafts[card.dataset.id] = readInput(card, EX[card.dataset.id]);
      saveDrafts();
    }
  });
  document.addEventListener("change", (ev) => {
    if (ev.target.matches(".ex input[type=radio]")) {
      const card = ev.target.closest(".ex");
      drafts[card.dataset.id] = ev.target.value;
      saveDrafts();
    }
  });
  document.addEventListener("keydown", (ev) => {
    const ta = ev.target;
    if (ta.tagName === "TEXTAREA" && ev.key === "Tab" && !ev.shiftKey) {
      ev.preventDefault();
      const s = ta.selectionStart;
      ta.setRangeText("  ", s, ta.selectionEnd, "end");
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (
      ta.tagName === "TEXTAREA" &&
      ev.key === "Enter" &&
      (ev.ctrlKey || ev.metaKey)
    ) {
      const card = ta.closest(".ex");
      if (card) {
        ev.preventDefault();
        runCheck(card);
      }
    }
    if (ev.key === "Escape") hideTip(true);
  });

  /* ---------------- hover info boxes ---------------- */
  const tip = document.createElement("div");
  tip.id = "tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  document.body.appendChild(tip);
  let tipFor = null,
    tipTimer = 0;
  function showTip(el) {
    clearTimeout(tipTimer);
    let html;
    if (el.dataset.g) {
      const g = C.glossary[el.dataset.g];
      if (!g) return;
      const con = C.sections
        .flatMap((s) => s.concepts)
        .find((c) => c.id === g.a);
      html = `<div class="tk-h"><code>${esc(el.dataset.g)}</code></div><p>${esc(g.d)}</p><a href="#${g.a}" class="tk-l">Read more: ${con ? esc(con.title) : "section"} →</a>`;
    } else {
      const u = userDefs[el.dataset.u];
      if (!u) return;
      html = `<div class="tk-h"><code>${esc(u.sig)}</code></div><p>A ${u.kind === "pred" ? "predicate" : "function"} defined in an example.</p><a href="#${u.a}" class="tk-l">Read more: ${esc(u.title)} →</a>`;
    }
    tip.innerHTML = html;
    tip.hidden = false;
    tipFor = el;
    const r = el.getBoundingClientRect(),
      tw = Math.min(320, window.innerWidth - 16);
    tip.style.width = tw + "px";
    let x = r.left + window.scrollX;
    x = Math.max(
      8 + window.scrollX,
      Math.min(x, window.scrollX + window.innerWidth - tw - 8),
    );
    const th = tip.offsetHeight;
    let y = r.bottom + window.scrollY + 8;
    if (r.bottom + th + 12 > window.innerHeight && r.top > th + 12)
      y = r.top + window.scrollY - th - 8;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  function hideTip(now) {
    clearTimeout(tipTimer);
    const h = () => {
      tip.hidden = true;
      tipFor = null;
    };
    if (now) h();
    else tipTimer = setTimeout(h, 220);
  }
  // Mouse: info box on hover. Touch screens can't hover, so a press opens it and a second press (or a press elsewhere) closes it.
  const canHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;
  let lastTouch = 0;
  document.addEventListener(
    "pointerdown",
    (ev) => {
      if (ev.pointerType !== "mouse") lastTouch = Date.now();
    },
    true,
  );
  const touchy = () => !canHover || Date.now() - lastTouch < 800;
  document.addEventListener("mouseover", (ev) => {
    if (touchy()) return;
    const el = ev.target.closest(".tk");
    if (el) {
      if (el !== tipFor) showTip(el);
      else clearTimeout(tipTimer);
    } else if (ev.target.closest("#tip")) clearTimeout(tipTimer);
  });
  document.addEventListener("mouseout", (ev) => {
    if (touchy()) return;
    if (ev.target.closest(".tk") || ev.target.closest("#tip")) hideTip();
  });
  document.addEventListener("focusin", (ev) => {
    const el = ev.target.closest(".tk");
    if (el && el.matches(":focus-visible")) showTip(el);
  });
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest(".tk");
    if (el) {
      ev.preventDefault();
      if (touchy() && el === tipFor && !tip.hidden) hideTip(true);
      else showTip(el);
      return;
    }
    if (!tip.hidden && !ev.target.closest("#tip")) hideTip(true);
  });
  tip.addEventListener("click", (ev) => {
    if (ev.target.closest("a")) {
      hideTip(true);
      closeOverlayForLink(ev);
    }
  });
  // the box is anchored to the page, so it only needs hiding when an inner panel (like the test screen) scrolls
  document.addEventListener(
    "scroll",
    (ev) => {
      if (tipFor && ev.target !== document) hideTip(true);
    },
    true,
  );
  // no right-click menu on the page (answer boxes keep theirs, so paste still works)
  document.addEventListener("contextmenu", (ev) => {
    if (!ev.target.closest("textarea, input")) ev.preventDefault();
  });

  /* ---------------- section tests ---------------- */
  const secById = (id) => C.sections.find((s) => s.id === id);
  function renderTestCard(sid) {
    const s = secById(sid),
      el = $(`[data-test="${sid}"]`),
      st = Store.get("test_" + sid),
      hist = (Store.get("hist_" + sid) || { list: [] }).list;
    const n = Math.min(TEST_SIZE, s.test.length);
    const answered = st
      ? st.ids.filter(
          (i) => st.ans[i] != null && String(st.ans[i]).trim() !== "",
        ).length
      : 0;
    el.innerHTML = `<div class="tc">
  <div><h3>Section test: ${s.title.split(":")[0]}</h3>
  <p>${n} hard questions drawn at random from a pool of ${s.test.length}, so each attempt is different. Every question is worth ${PER_Q} points, and an answer that is wrong but close still earns part of them. Each question has up to ${MAX_HINTS} hints: the first caps it at ${HINT_CAPS[1]} points, the second at ${HINT_CAPS[2]}, the third at ${HINT_CAPS[3]}. Your answers are saved on this device as you type, so you can leave and come back. The test is graded only when you press <b>Hand in</b>.</p>
  ${st ? `<p class="inprog">Test in progress: ${answered} of ${st.ids.length} answered, ${hintTotal(st)} hint${hintTotal(st) === 1 ? "" : "s"} used.</p>` : ""}
  <div class="tbtn">${st ? `<button class="btn big" data-resume="${sid}" type="button">Resume test</button>` : `<button class="btn big" data-start="${sid}" type="button">Start test</button>`}</div></div>
  <div class="hist"><h4>Your past grades</h4>${
    hist.length
      ? `<ol>${hist
          .slice()
          .reverse()
          .map(
            (h) =>
              `<li class="${bandFor(h.score).cls}"><b class="grade-c">${h.score}</b><span>/100</span><em class="grade-c">${bandFor(h.score).label}</em><small>${new Date(h.at).toLocaleDateString()} · ${h.correct}/${h.n} correct · ${h.hints} hint${h.hints === 1 ? "" : "s"}</small></li>`,
          )
          .join("")}</ol>`
      : '<p class="muted">No graded attempts yet.</p>'
  }</div>
</div>`;
  }
  const hintTotal = (st) =>
    Object.values(st.hints || {}).reduce((s, v) => s + hintCount(v), 0);
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function startTest(sid, force) {
    const s = secById(sid);
    if (!force && Store.get("test_" + sid)) return openTest(sid);
    const use = Store.get("use_" + sid) || { c: {} };
    const ids = shuffle(s.test.slice())
      .sort((a, b) => (use.c[a.id] || 0) - (use.c[b.id] || 0))
      .slice(0, Math.min(TEST_SIZE, s.test.length))
      .map((e) => e.id);
    shuffle(ids);
    for (const i of ids) use.c[i] = (use.c[i] || 0) + 1;
    Store.set("use_" + sid, use);
    const ord = {};
    for (const i of ids)
      if (EX[i].kind === "mc") ord[i] = shuffle(EX[i].options.map((_, k) => k));
    Store.set("test_" + sid, {
      sid,
      ids,
      ans: {},
      hints: {},
      ord,
      started: Date.now(),
    });
    renderTestCard(sid);
    openTest(sid);
  }
  const ov = $("#overlay");
  let cur = null,
    saveT = 0;
  function saveTest() {
    if (!cur || cur.done) return; // a handed-in test is never saved again
    Store.set("test_" + cur.sid, cur);
    const saved = $("#ov-saved");
    if (saved)
      saved.textContent =
        "Saved " +
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
    updateTestHead();
  }
  function updateTestHead() {
    const a = cur.ids.filter(
        (i) => cur.ans[i] != null && String(cur.ans[i]).trim() !== "",
      ).length,
      h = hintTotal(cur);
    $("#ov-stat").textContent =
      `${a} of ${cur.ids.length} answered · ${h} hint${h === 1 ? "" : "s"} used`;
  }
  function openTest(sid) {
    cur = Store.get("test_" + sid);
    if (!cur) return startTest(sid);
    markLast({ type: "test", sid });
    const s = secById(sid);
    ov.hidden = false;
    document.body.classList.add("noscroll");
    ov.innerHTML = `<div class="ovh"><div class="wrap ovhi"><div><b>Section test</b> · ${s.title}<div class="ovs"><span id="ov-stat"></span> · <span id="ov-saved">Saved on this device</span>${Store.cookiesWork() ? "" : ' <span class="muted">(cookies are blocked in this view, so progress is kept in browser storage instead)</span>'}</div></div>
<div class="ovb"><button class="btn ghost" id="ov-close" type="button">Save and leave</button><button class="btn" id="ov-hand" type="button">Hand in</button></div></div></div>
<div class="ovc"><div class="wrap" id="ov-body">${cur.ids.map((id, i) => testQ(id, i)).join("")}
<div class="handin"><button class="btn big" id="ov-hand2" type="button">Hand in the test</button></div></div></div>
<div class="dlg" id="dlg" hidden></div>`;
    enhance(ov);
    $$(".tq", ov).forEach(paintHints);
    updateTestHead();
    $("#ov-body").scrollTop = 0;
    ov.querySelector(".ovc").scrollTop = 0;
    $("#ov-close").focus();
  }
  function testQ(id, i) {
    const e = EX[id];
    return `<div class="tq" data-q="${id}"><div class="tqh"><span class="tqn">Question ${i + 1}</span><span class="pts"></span></div>
<div class="q">${e.q}</div>${modelBlock(e)}
${exInput(e, cur.ans[id], { order: cur.ord[id], name: "t-" + id, tid: "t-" + id })}
<div class="thint" hidden></div>
<div class="thr"><button class="btn ghost sm thb" type="button"></button></div>
<div class="tconf" hidden><span></span> <button class="btn sm" data-hy type="button">Show hint</button> <button class="btn ghost sm" data-hn type="button">Cancel</button></div></div>`;
  }
  // refresh a test question's points label, hint list and hint button from the saved hint count
  function paintHints(q) {
    const id = q.dataset.q,
      e = EX[id],
      n = hintCount(cur.hints[id]),
      total = e.hints.length;
    $(".pts", q).textContent = n
      ? `max ${capFor(n)} points · ${n} hint${n === 1 ? "" : "s"} used`
      : `${PER_Q} points`;
    const box = $(".thint", q);
    box.hidden = !n;
    box.innerHTML = hintsHTML(e, n);
    const b = $(".thb", q);
    if (n >= total) {
      b.disabled = true;
      b.textContent = "No more hints";
    } else {
      b.disabled = false;
      b.textContent = `Show hint ${n + 1} of ${total} (max ${capFor(n + 1)} points)`;
    }
  }
  ov.addEventListener("input", (ev) => {
    const q = ev.target.closest(".tq");
    if (!q || !cur) return;
    const id = q.dataset.q,
      e = EX[id];
    cur.ans[id] =
      e.kind === "mc" ? ($("input:checked", q) || {}).value : ev.target.value;
    clearTimeout(saveT);
    saveT = setTimeout(saveTest, 300);
  });
  ov.addEventListener("change", (ev) => {
    if (ev.target.type === "radio") {
      const q = ev.target.closest(".tq");
      cur.ans[q.dataset.q] = ev.target.value;
      saveTest();
    }
  });
  ov.addEventListener("click", (ev) => {
    const t = ev.target,
      q = t.closest(".tq");
    if (t.closest(".thb") && q) {
      const n = hintCount(cur.hints[q.dataset.q]);
      const c = $(".tconf", q);
      $("span", c).textContent =
        `Show hint ${n + 1}? This question will then be worth at most ${capFor(n + 1)} points instead of ${capFor(n)}.`;
      c.hidden = false;
    } else if (t.closest("[data-hy]") && q) {
      const id = q.dataset.q;
      cur.hints[id] = Math.min(
        EX[id].hints.length,
        hintCount(cur.hints[id]) + 1,
      );
      $(".tconf", q).hidden = true;
      paintHints(q);
      saveTest();
    } else if (t.closest("[data-hn]") && q) $(".tconf", q).hidden = true;
    else if (t.closest("#ov-close")) closeTest();
    else if (t.closest("#ov-hand") || t.closest("#ov-hand2")) confirmHandIn();
    else if (t.closest("#dlg-no")) $("#dlg").hidden = true;
    else if (t.closest("#dlg-yes")) handIn();
    else if (t.closest("#res-close")) closeTest();
    else if (t.closest(".rsol")) {
      const b = t.closest(".rq").querySelector(".solbox");
      b.hidden = !b.hidden;
    }
  });
  function closeTest() {
    if (cur && !cur.done) saveTest();
    const sid = cur && cur.sid;
    ov.hidden = true;
    ov.innerHTML = "";
    document.body.classList.remove("noscroll");
    cur = null;
    if (sid) {
      renderTestCard(sid);
      const tb = $("#test-" + sid);
      if (tb) tb.scrollIntoView({ block: "start" });
    }
  }
  function closeOverlayForLink() {
    if (!ov.hidden) closeTest();
  }
  function confirmHandIn() {
    const un = cur.ids.filter(
      (i) => cur.ans[i] == null || String(cur.ans[i]).trim() === "",
    ).length;
    const d = $("#dlg");
    d.hidden = false;
    d.innerHTML = `<div class="dlgc" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h3 id="dlg-t">Hand in the test?</h3><p>${un ? `<b>${un} question${un === 1 ? " is" : "s are"} still unanswered</b> and will score 0. ` : "All questions are answered. "}Once handed in, the test is graded and closed; the next attempt will draw new questions.</p><div class="tbtn"><button class="btn" id="dlg-yes" type="button">Hand in and grade</button><button class="btn ghost" id="dlg-no" type="button">Keep working</button></div></div>`;
    $("#dlg-yes").focus();
  }
  function handIn() {
    clearTimeout(saveT); // drop a pending autosave so it can't bring the graded test back
    $("#dlg").hidden = true;
    const res = cur.ids.map((id) => {
      const e = EX[id],
        a = cur.ans[id];
      const r =
        a == null || String(a).trim() === ""
          ? { ok: false, verdict: "Not answered", msgs: [] }
          : K.check(e, a);
      const nh = hintCount(cur.hints[id]);
      return {
        id,
        e,
        a,
        r,
        nh,
        pts: pointsFor(r, nh),
        noHintPts: pointsFor(r, 0),
      };
    });
    const max = PER_Q * res.length,
      got = res.reduce((s, x) => s + x.pts, 0);
    const score = Math.round((100 * got) / max);
    const band = bandFor(score);
    markLast({ type: "graded", sid: cur.sid, score });
    const correct = res.filter((x) => x.r.ok).length,
      partial = res.filter((x) => !x.r.ok && x.pts > 0).length,
      hints = res.reduce((s, x) => s + x.nh, 0);
    const hk = "hist_" + cur.sid,
      H = Store.get(hk) || { list: [] };
    H.list.push({ score, at: Date.now(), correct, n: res.length, hints });
    H.list = H.list.slice(-6);
    Store.set(hk, H);
    Store.del("test_" + cur.sid);
    cur.done = true;
    const lostHints = res.reduce((s, x) => s + (x.noHintPts - x.pts), 0);
    ov.querySelector(".ovh").innerHTML =
      `<div class="wrap ovhi"><div><b>Results</b> · ${secById(cur.sid).title}</div><div class="ovb"><button class="btn" id="res-close" type="button">Close test</button></div></div>`;
    $("#ov-body").innerHTML =
      `<div class="score"><div class="big grade-c ${band.cls}">${score}<span>/100</span></div><div class="sbars">
<div><span>Correct answers</span><div class="bar"><i style="width:${(100 * correct) / res.length}%"></i></div><b>${correct} of ${res.length}</b></div>
<div><span>Partly right</span><div class="bar p"><i style="width:${(100 * partial) / res.length}%"></i></div><b>${partial} of ${res.length}</b></div>
<div><span>Points lost to hints</span><div class="bar h"><i style="width:${(100 * lostHints) / max}%"></i></div><b>${lostHints} of ${max}</b></div>
<div><span>Points earned</span><div class="bar"><i style="width:${(100 * got) / max}%"></i></div><b>${got} of ${max}</b></div></div>
<p class="grade-l"><span class="grade-c ${band.cls}">${band.label}</span> <span class="muted">${score >= PASS ? "Passed" : "Not passed yet"} · pass mark ${PASS}</span></p></div>
${res
  .map(
    (
      x,
      i,
    ) => `<div class="rq ${x.r.ok ? "good" : x.pts > 0 ? "part" : "bad"}"><div class="tqh"><span class="tqn">Question ${i + 1}</span><span class="pts">${x.pts} / ${PER_Q}${!x.r.ok && x.pts > 0 ? ` · partial credit (${Math.floor(x.r.score * 100)}% close)` : ""}${x.nh ? ` · ${x.nh} hint${x.nh === 1 ? "" : "s"} (max ${capFor(x.nh)})` : ""}</span></div>
<div class="q">${x.e.q}</div>
${x.e.kind === "mc" ? `<p><b>Your answer:</b> ${x.a != null ? x.e.options[+x.a].t : "<i>none</i>"}</p>` : x.a ? `<p><b>Your answer:</b></p>${codeBlock(String(x.a))}` : "<p><b>Your answer:</b> <i>none</i></p>"}
<div class="fb">${feedbackHTML(x.e, x.r)}</div>
${x.r.ok ? "" : `<button class="btn ghost sm rsol" type="button">Show a solution</button><div class="solbox" hidden>${solutionHTML(x.e)}</div>`}</div>`,
  )
  .join("")}
<div class="handin"><button class="btn big" type="button" data-new="${cur.sid}">Start a new attempt</button></div>`;
    ov.querySelector(".ovc").scrollTop = 0;
    renderTestCard(cur.sid);
    renderResume();
  }
  ov.addEventListener(
    "click",
    (ev) => {
      if (ev.target.closest("[data-new]")) {
        const sid = cur.sid;
        ov.hidden = true;
        document.body.classList.remove("noscroll");
        cur = null;
        startTest(sid, true);
        ev.stopPropagation();
      }
    },
    true,
  );

  /* ---------------- pick up where you left off ---------------- */
  const shortTitle = (s) => s.title.split(":")[0];
  function resumeTarget() {
    let last = Store.get("last");
    if (!last) {
      // older visits saved no "last" record: continue after the furthest exercise answered or solved
      const order = C.sections.flatMap((s) =>
        s.concepts.flatMap((c) => c.ex.map((e) => e.id)),
      );
      const done = order.filter((id) => answered[id] || solved.has(id));
      if (!done.length) return null;
      last = { type: "ex", id: done[done.length - 1] };
    }
    if (last.type === "test") {
      const s = secById(last.sid);
      if (!s) return null;
      if (Store.get("test_" + last.sid))
        return {
          test: last.sid,
          label: `Back to your unfinished ${shortTitle(s)} test`,
        };
      return {
        el: "test-" + last.sid,
        label: `The ${shortTitle(s)} section test`,
      };
    }
    if (last.type === "graded") {
      const i = C.sections.findIndex((s) => s.id === last.sid);
      if (i < 0) return null;
      if (last.score >= PASS) {
        const next = C.sections[i + 1];
        return next
          ? { el: next.id, label: `Next: ${next.title}` }
          : {
              el: "test-" + last.sid,
              label:
                "You\u2019ve passed the last section test: see your grades",
            };
      }
      return {
        el: C.sections[i].id,
        label: `Revise ${C.sections[i].title}, then retake its test (you scored ${last.score}, pass mark ${PASS})`,
      };
    }
    const e = EX[last.id];
    if (!e || !e.concept) return null;
    const s = secById(e.sec),
      ci = s.concepts.findIndex((c) => c.id === e.concept),
      c = s.concepts[ci],
      xi = c.ex.findIndex((x) => x.id === e.id);
    if (xi < c.ex.length - 1) {
      const nx = c.ex[xi + 1];
      return {
        el: "ex-" + nx.id,
        ex: true,
        label: `Next: the ${LEVEL[nx.level][0].toLowerCase()} exercise in \u201c${c.title}\u201d`,
      };
    }
    // last exercise of the subsection: first one still unanswered here, else the next subsection or the section test
    const gap = c.ex.find((x) => !answered[x.id] && !solved.has(x.id));
    if (gap)
      return {
        el: "ex-" + gap.id,
        ex: true,
        label: `An exercise you skipped in \u201c${c.title}\u201d`,
      };
    if (ci < s.concepts.length - 1) {
      const nc = s.concepts[ci + 1];
      return { el: nc.id, label: `Next: \u201c${nc.title}\u201d` };
    }
    return {
      el: "test-" + s.id,
      label: `Next: the ${shortTitle(s)} section test`,
    };
  }
  function renderResume() {
    const box = $("#resume");
    if (!box) return;
    const t = resumeTarget();
    box.hidden = !t;
    box.innerHTML = t
      ? `<button class="btn big" type="button" id="resume-btn">Pick Up Where You Left Off</button><span>${esc(t.label)}</span>`
      : "";
  }
  function goResume() {
    const t = resumeTarget();
    if (!t) return;
    if (t.test) return openTest(t.test);
    const el = document.getElementById(t.el);
    if (!el) return;
    el.scrollIntoView({ block: "start" });
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 1800);
    const field = t.ex && el.querySelector("textarea, input");
    if (field) field.focus({ preventScroll: true });
  }
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("#resume-btn")) goResume();
  });

  /* ---------------- nav ---------------- */
  function nav() {
    $("#nav").innerHTML = C.sections
      .map(
        (s) =>
          `<a href="#${s.id}">${s.title.split(":")[0]} <small></small></a>`,
      )
      .join("");
    $("#sec-list").innerHTML = C.sections
      .map(
        (s) =>
          `<li><a href="#${s.id}"><b>${s.title}</b><span>${s.blurb}</span></a></li>`,
      )
      .join("");
  }

  /* ---------------- boot ---------------- */
  // Every visit starts at the top of the page ("Pick Up Where You Left Off" takes you onwards from there):
  // no restoring the old scroll position on reload, and no jumping to a #section left in the address.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  function toTop() {
    if (location.hash)
      history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
  window.addEventListener("load", toTop, { once: true });
  function start(data) {
    if (data && data.drafts) drafts = Object.assign(drafts, data.drafts);
    collectDefs();
    nav();
    renderSections();
    renderResume();
    enhance($("#refs"));
    toTop();
    // reopen a test the viewer had open when the page reloaded
    if (data && data.openTest && Store.get("test_" + data.openTest))
      openTest(data.openTest);
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot)
    hot.snapshot(() => ({
      drafts,
      openTest: cur && !cur.done ? cur.sid : null,
    }));
  if (hot && hot.ready) hot.ready(start);
  else start((hot && hot.data) || {});
}
