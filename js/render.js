/* render.js — syntax highlighting with glossary hooks, instance graphs and figures */
(function (G) {
  "use strict";
  const A = G.Alloy;
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  /* ---------- highlighter ---------- */
  const KWS = new Set(
    Object.keys(G.COURSE.glossary)
      .filter((k) => /^[a-z]/i.test(k))
      .concat(["Int", "this", "sum"]),
  );
  const TOK =
    /(\/\*[\s\S]*?\*\/|\/\/.*|--(?!>).*)|([A-Za-z_][A-Za-z0-9_$]*)|(\d+)|(<=>|=>|->|\+\+|<:|:>|&&|\|\||!=|=<|>=|[.~^*+\-&#'=|!\[\]<>])|(\s+|.)/g;
  function highlight(code, userDefs) {
    let out = "",
      m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(code))) {
      const [all, com, id, num, op] = m;
      if (com) out += `<span class="cm">${esc(com)}</span>`;
      else if (id) {
        if (KWS.has(id))
          out += `<span class="kw tk" data-g="${id}" tabindex="0">${id}</span>`;
        else if (userDefs && userDefs[id])
          out += `<span class="fn tk" data-u="${id}" tabindex="0">${id}</span>`;
        else out += esc(id);
      } else if (num) out += `<span class="nm">${num}</span>`;
      else if (op) {
        const g = op === "]" ? null : op === "!=" ? "=" : op;
        if (g && G.COURSE.glossary[g])
          out += `<span class="op tk" data-g="${esc(g)}" tabindex="0">${esc(op)}</span>`;
        else out += `<span class="op">${esc(op)}</span>`;
      } else out += esc(all);
    }
    return out;
  }

  /* ---------- instance graph ---------- */
  const PALETTE = [
    "#bfe3ee",
    "#f3d9b8",
    "#d9e8c4",
    "#e8d3e6",
    "#f1e7a6",
    "#cfd6f2",
  ];
  function sigInfo(M) {
    const T = A.sigTable(M);
    const top = (name) => {
      let s = T.by[name];
      while (s && s.ext) s = T.by[s.ext];
      return s ? s.name : name;
    };
    const tops = M.sigs.filter((s) => !s.ext && !s.sub).map((s) => s.name);
    const subs = M.sigs.filter((s) => s.sub).map((s) => s.name);
    const leaves = M.sigs
      .filter((s) => !s.sub && !(T.kids[s.name] || []).length)
      .map((s) => s.name);
    return { T, top, tops, subs, leaves };
  }
  // returns HTML: one svg per state (lasso shown for traces)
  function drawInstance(M, inst, opt) {
    opt = opt || {};
    const I = sigInfo(M);
    const st0 = inst.states[0];
    // all atoms that ever appear, ordered by leaf signature
    const atoms = [],
      seen = new Set(),
      atomSig = {};
    for (const st of inst.states)
      for (const lf of I.leaves)
        if (st[lf])
          for (const t of st[lf].tuples)
            if (!seen.has(t[0])) {
              seen.add(t[0]);
              atoms.push(t[0]);
              atomSig[t[0]] = lf;
            }
    for (const st of inst.states)
      for (const a of st.__univ)
        if (!seen.has(a)) {
          seen.add(a);
          atoms.push(a);
          atomSig[a] = "?";
        }
    const colorOf = (a) =>
      PALETTE[Math.max(0, I.tops.indexOf(I.top(atomSig[a]))) % PALETTE.length];
    const W = opt.w || (inst.L > 1 ? 300 : 380),
      H = opt.h || (inst.L > 1 ? 210 : atoms.length > 6 ? 300 : 250);
    const pos = {};
    const n = atoms.length,
      cx = W / 2,
      cy = H / 2 + (n === 1 ? 12 : -2),
      R = Math.min(W * 0.35, H * 0.34);
    atoms.forEach((a, i) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(n, 1);
      pos[a] =
        n === 1
          ? [cx, cy]
          : [cx + R * Math.cos(ang) * 1.12, cy + R * Math.sin(ang)];
    });
    const fields = [];
    for (const s of M.sigs) for (const f of s.fields) fields.push(f.name);
    const rx = 36,
      ry = 15;
    const bd = (ux, uy) => 1 / Math.sqrt((ux / rx) ** 2 + (uy / ry) ** 2);
    const svgs = inst.states.map((st, si) => {
      let edges = "",
        labels = "",
        nodes = "";
      const pairCount = {};
      const hl = opt.hl ? opt.hl[si] || opt.hl[0] : null;
      const hlEdges = new Set(),
        hlNodes = new Set();
      if (hl && hl.arity === 2)
        hl.tuples.forEach((t) => hlEdges.add(t[0] + "\u0001" + t[1]));
      if (hl && hl.arity === 1) hl.tuples.forEach((t) => hlNodes.add(t[0]));
      const drawEdge = (a, b, label, cls) => {
        if (!pos[a] || !pos[b]) return;
        const key = [a, b].sort().join("\u0001");
        const k = (pairCount[key] = (pairCount[key] || 0) + 1);
        const [x1, y1] = pos[a],
          [x2, y2] = pos[b];
        if (a === b) {
          const d = `M${x1 - 14},${y1 - ry + 2} C${x1 - 30},${y1 - 52 - k * 8} ${x1 + 30},${y1 - 52 - k * 8} ${x1 + 14},${y1 - ry + 2}`;
          edges += `<path d="${d}" class="${cls}" marker-end="url(#ah${cls === "e hl" ? "h" : ""})"/>`;
          labels += `<text x="${x1}" y="${y1 - 44 - k * 8}" class="el ${cls === "e hl" ? "hlt" : ""}">${esc(label)}</text>`;
          return;
        }
        const dx = x2 - x1,
          dy = y2 - y1,
          L = Math.hypot(dx, dy) || 1,
          ux = dx / L,
          uy = dy / L;
        const off = (a < b ? 1 : -1) * (10 + 14 * (k - 1)) * (a < b ? 1 : 1);
        const mx = (x1 + x2) / 2 - uy * off,
          my = (y1 + y2) / 2 + ux * off;
        const s1 = bd(ux, uy),
          sx = x1 + ux * s1,
          sy = y1 + uy * s1,
          ex = x2 - ux * (s1 + 3),
          ey = y2 - uy * (s1 + 3);
        edges += `<path d="M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}" class="${cls}" marker-end="url(#ah${cls === "e hl" ? "h" : ""})"/>`;
        const lx = 0.25 * sx + 0.5 * mx + 0.25 * ex,
          ly = 0.25 * sy + 0.5 * my + 0.25 * ey;
        labels += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" class="el ${cls === "e hl" ? "hlt" : ""}">${esc(label)}</text>`;
      };
      const extra = [];
      for (const f of fields) {
        const r = st[f];
        if (!r) continue;
        if (r.arity === 2)
          for (const t of r.tuples)
            drawEdge(
              t[0],
              t[1],
              f,
              hlEdges.has(t[0] + "\u0001" + t[1]) && !opt.hlOverlay
                ? "e hl"
                : "e",
            );
        else if (r.arity > 2 && r.size) extra.push(`${f} = ${A.relStr(r)}`);
      }
      if (hl && hl.arity === 2 && opt.hlOverlay)
        for (const t of hl.tuples)
          drawEdge(t[0], t[1], opt.hlLabel || "result", "e hl");
      const present = new Set(st.__univ);
      for (const a of atoms) {
        const [x, y] = pos[a];
        const tags = I.subs.filter((s) => st[s] && st[s].has([a]));
        const gone = !present.has(a);
        const isHl = hlNodes.has(a),
          isFrom = opt.from === a;
        nodes += `<g class="nd${gone ? " gone" : ""}${isHl ? " hl" : ""}${isFrom ? " from" : ""}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${colorOf(a)}"/><text x="${x}" y="${y + 4}">${esc(a)}</text>${tags.length ? `<text x="${x}" y="${y + ry + 13}" class="tag">(${esc(tags.join(", "))})</text>` : ""}</g>`;
      }
      const title =
        inst.L > 1
          ? `<div class="sl">State ${si}${si === inst.L - 1 ? ` <span>→ loops back to state ${inst.loop}</span>` : ""}${opt.mark === si ? " <b>◀ this state</b>" : ""}</div>`
          : "";
      return `<div class="st">${title}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Instance graph${inst.L > 1 ? ", state " + si : ""}">
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="ahd"/></marker><marker id="ahh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="ahh"/></marker></defs>
${edges}${nodes}${labels}${!atoms.length ? `<text x="${W / 2}" y="${H / 2}" class="empty">no atoms (empty instance)</text>` : ""}</svg>${extra.length ? `<div class="xr">${esc(extra.join("  ·  "))}</div>` : ""}</div>`;
    });
    // text listing of relations
    const names = M.sigs.map((s) => s.name).concat(fields);
    const listing = inst.states
      .map(
        (st, si) =>
          (inst.L > 1 ? `<b>State ${si}</b> ` : "") +
          names
            .filter(
              (nm) =>
                st[nm] &&
                (st[nm].size ||
                  M.sigs.some((s) => s.name === nm && !s.ext && !s.sub)),
            )
            .filter((nm) => {
              const sg = M.sigs.find((s) => s.name === nm);
              if (!sg) return true;
              if (sg.mult === "one") return false;
              const kids = M.sigs.filter((k) => k.ext === nm);
              return !(kids.length && kids.every((k) => k.mult === "one"));
            })
            .map((nm) => `${esc(nm)} = ${esc(A.relStr(st[nm]))}`)
            .join(" · "),
      )
      .join("<br>");
    void st0;
    return `<div class="inst${inst.L > 1 ? " trace" : ""}"><div class="sts">${svgs.join("")}</div><div class="lst">${listing}</div></div>`;
  }

  /* ---------- figures ---------- */
  function fig(key) {
    const F = G.COURSE.figs[key];
    if (!F) return "";
    const cap = F.cap ? `<figcaption>${F.cap}</figcaption>` : "";
    switch (F.type) {
      case "inst": {
        const M = A.parseModel(F.model),
          I = A.makeInstance(M, F.inst);
        let hl = null;
        if (F.hl) hl = [A.evaluate(A.parseExpr(F.hl), I)];
        return `<figure>${drawInstance(M, I, { hl, from: F.hlFrom, hlOverlay: hl && hl[0].arity === 2 })}${cap}</figure>`;
      }
      case "steps":
        return `<figure><ol class="steps">${F.items.map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join("")}</ol></figure>`;
      case "tree":
        return `<figure><svg class="tree" viewBox="0 0 420 170" role="img" aria-label="Signature hierarchy">
<path d="M150,50 L90,112 M150,50 L210,112" class="tl"/>
<g class="tb"><rect x="95" y="18" width="110" height="34" rx="8"/><text x="150" y="40">Person</text><text x="150" y="68" class="tn">abstract</text></g>
<g class="tb"><rect x="40" y="112" width="100" height="34" rx="8" fill="#bfe3ee"/><text x="90" y="134">Man</text></g>
<g class="tb"><rect x="160" y="112" width="100" height="34" rx="8" fill="#f3d9b8"/><text x="210" y="134">Woman</text></g>
<text x="150" y="104" class="tn">extends (disjoint)</text>
<g class="tb dash"><rect x="300" y="64" width="96" height="34" rx="17"/><text x="348" y="86">Me</text><text x="348" y="116" class="tn">one sig … in Person</text></g>
</svg>${cap}</figure>`;
      case "mult": {
        const card = (kw, n, dash, note) => {
          const ys = n === 0 ? [] : n === 1 ? [40] : [22, 40, 58];
          return `<div class="mc"><svg viewBox="0 0 120 80" aria-hidden="true"><ellipse cx="22" cy="40" rx="14" ry="10" class="ma"/>${[22, 40, 58].map((y) => `<ellipse cx="98" cy="${y}" rx="12" ry="8" class="mb"/>`).join("")}${ys.map((y, i) => `<path d="M37,40 L84,${y}" class="mar${dash && i > 0 ? " d" : ""}"/>`).join("")}</svg><code>${kw}</code><span>${note}</span></div>`;
        };
        return `<figure><div class="mult">${card("one", 1, false, "exactly one")}${card("lone", 1, true, "zero or one")}${card("some", 3, false, "one or more")}${card("set", 3, true, "any number")}</div></figure>`;
      }
      case "reltable":
        return `<figure><div class="scroll"><table class="rt"><thead><tr><th>Name</th><th>Kind</th><th>Value in an example instance</th></tr></thead><tbody>${F.rows.map((r) => `<tr><td><code>${r[0]}</code></td><td>${r[1]}</td><td><code>${r[2]}</code></td></tr>`).join("")}</tbody></table></div></figure>`;
      case "venn": {
        const panel = (
          title,
          cls,
        ) => `<div class="vp"><svg viewBox="0 0 160 100" aria-hidden="true"><defs><clipPath id="cA${cls}"><circle cx="62" cy="50" r="36"/></clipPath></defs>
${cls === "u" ? '<circle cx="62" cy="50" r="36" class="vf"/><circle cx="98" cy="50" r="36" class="vf"/>' : ""}
${cls === "i" ? `<circle cx="98" cy="50" r="36" class="vf" clip-path="url(#cA${cls})"/>` : ""}
${cls === "d" ? `<circle cx="62" cy="50" r="36" class="vf"/><circle cx="98" cy="50" r="36" class="vbg" clip-path="url(#cA${cls})"/>` : ""}
<circle cx="62" cy="50" r="36" class="vo"/><circle cx="98" cy="50" r="36" class="vo"/><text x="40" y="54">a</text><text x="116" y="54">b</text></svg><code>${title}</code></div>`;
        return `<figure><div class="venn">${panel("a + b", "u")}${panel("a & b", "i")}${panel("a - b", "d")}</div></figure>`;
      }
      case "join": {
        const a = F.a.t,
          b = F.b.t;
        const res = [];
        const used = new Map();
        let c = 0;
        const colors = ["#d6127e", "#a8551b", "#2a7f9e", "#6b5ca5", "#4f7d2d"];
        a.forEach((x, i) =>
          b.forEach((y, j) => {
            if (x[x.length - 1] === y[0]) {
              const col = colors[c++ % colors.length];
              res.push({ t: x.slice(0, -1).concat(y.slice(1)), col });
              used.set("a" + i, used.get("a" + i) || col);
              used.set("b" + j, used.get("b" + j) || col);
            }
          }),
        );
        const tbl = (name, rows, pre) =>
          `<table class="jt"><caption><code>${name}</code></caption>${rows
            .map((r, i) => {
              const col = used.get(pre + i);
              return `<tr${col ? ` style="--jc:${col}" class="on"` : ' class="off"'}>${r.map((v, k) => `<td${(pre === "a" && k === r.length - 1) || (pre === "b" && k === 0) ? ' class="m"' : ""}>${v}</td>`).join("")}</tr>`;
            })
            .join("")}</table>`;
        const rt = `<table class="jt"><caption><code>${F.a.name}.${F.b.name}</code></caption>${res.map((r) => `<tr class="on" style="--jc:${r.col}">${r.t.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("") || "<tr><td>empty</td></tr>"}</table>`;
        return `<figure><div class="join">${tbl(F.a.name, a, "a")}<span class="jo">.</span>${tbl(F.b.name, b, "b")}<span class="jo">=</span>${rt}</div><figcaption>Matching columns are underlined; each colour is one matching pair that produces one result tuple.</figcaption></figure>`;
      }
      case "ltl": {
        const rows = [
          ["always P", "PPPPPP", "every state"],
          ["eventually P", "...P..", "some state, now or later"],
          ["after P", ".P....", "the next state"],
          ["P until Q", "PPPQ..", "Q happens, P holds before it"],
          ["always eventually P", "P.P.P.", "infinitely often"],
          ["eventually always P", "..PPPP", "forever from some point"],
          [
            "once P  (evaluated at the last state)",
            ".P....",
            "some state in the past or now",
          ],
          [
            "historically P  (at the last state)",
            "PPPPPP",
            "every state so far",
          ],
        ];
        return `<figure><div class="ltl">${rows.map(([f, s, note]) => `<div class="lr"><code>${f}</code><div class="dots">${[...s].map((ch, i) => `<i class="${ch === "P" ? "p" : ch === "Q" ? "q" : ""}" title="state ${i}">${ch === "." ? "" : ch}</i>`).join("")}</div><span>${note}</span></div>`).join("")}</div><figcaption>States run left to right from state 0; filled circles mark where P (or Q) holds. Each row shows a trace on which the formula is true (at state 0 unless the row says otherwise).</figcaption></figure>`;
      }
      case "scope":
        return `<figure><svg class="scope" viewBox="0 0 440 210" role="img" aria-label="Search space diagram">
<rect x="6" y="6" width="428" height="198" rx="14" class="s0"/><text x="22" y="30">every possible structure</text>
<rect x="30" y="42" width="380" height="150" rx="12" class="s1"/><text x="46" y="64">within the scope (for 3)</text>
<rect x="54" y="76" width="332" height="104" rx="10" class="s2"/><text x="70" y="98">instances: all facts hold, shown by run</text>
<rect x="230" y="110" width="140" height="56" rx="8" class="s3"/><text x="242" y="134" class="w">counterexamples:</text><text x="242" y="152" class="w">assertion fails (check)</text>
</svg><figcaption>check looks only inside the scope, and only at structures that satisfy the facts.</figcaption></figure>`;
    }
    return "";
  }

  G.Render = { highlight, drawInstance, fig, esc };
})(window);
