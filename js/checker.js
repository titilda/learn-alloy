/* checker.js — grades exercises with the Alloy engine and explains mistakes. */
(function (G) {
  "use strict";
  const A = G.Alloy;
  const cache = new Map();

  function modelOf(ex) {
    const key = "M:" + ex.model;
    if (!cache.has(key)) cache.set(key, A.parseModel(ex.model || ""));
    return cache.get(key);
  }
  function instKey(inst) {
    return (
      inst.loop +
      "#" +
      inst.states
        .map((s) =>
          Object.keys(s)
            .filter((k) => !k.startsWith("__"))
            .sort()
            .map((k) => k + "=" + s[k].key())
            .join(";"),
        )
        .join("/")
    );
  }
  function sizeOf(inst) {
    let n = 0;
    for (const s of inst.states)
      for (const k in s) if (!k.startsWith("__")) n += s[k].size;
    return n + inst.L * 2;
  }
  function defsOf(M, extra) {
    return {
      preds: Object.assign({}, M.preds, extra ? extra.preds : {}),
      funs: Object.assign({}, M.funs, extra ? extra.funs : {}),
    };
  }
  // Pool of small instances: hand-made ones first, then random ones from the model
  function pool(ex) {
    const key = "P:" + ex.id;
    if (cache.has(key)) return cache.get(key);
    const M = modelOf(ex),
      seen = new Set(),
      out = [];
    const add = (i) => {
      if (!i) return;
      const k = instKey(i);
      if (seen.has(k)) return;
      seen.add(k);
      out.push(i);
    };
    for (const h of ex.inst || []) add(A.makeInstance(M, h));
    const tries = ex.tries || 500;
    for (let s = 1; s <= tries && out.length < 260; s++)
      add(A.generate(M, s * 7919 + 13, ex.gen));
    cache.set(key, out);
    return out;
  }

  // closeness scores (0..1) used for partial credit in section tests
  function jaccardAdd(acc, u, r) {
    let common = 0;
    if (u instanceof A.Rel) for (const t of u.tuples) if (r.has(t)) common++;
    const us = u instanceof A.Rel ? u.size : 0;
    acc.inter += common;
    acc.union += us + r.size - common;
  }
  const jaccard = (acc) => (acc.union ? acc.inter / acc.union : 1);
  // balanced agreement on cases that should be accepted vs rejected, rescaled so that guessing (always true / always false) scores 0
  function balanced(tAgree, tTot, fAgree, fTot) {
    const parts = [];
    if (tTot) parts.push(tAgree / tTot);
    if (fTot) parts.push(fAgree / fTot);
    if (!parts.length) return 1;
    const b = parts.reduce((x, y) => x + y, 0) / parts.length;
    return parts.length === 2 ? Math.max(0, (b - 0.5) * 2) : b;
  }

  // Matthews correlation between the learner's and the reference's true/false answers, clipped at 0:
  // not fooled by cases that are easy to agree on (e.g. a guard that rarely holds)
  function mcc(tA, tN, fA, fN) {
    const TP = tA,
      FN = tN - tA,
      TN = fA,
      FP = fN - fA;
    if (!tN || !fN) return balanced(tA, tN, fA, fN);
    const d = Math.sqrt((TP + FP) * (TP + FN) * (TN + FP) * (TN + FN));
    return d ? Math.max(0, (TP * TN - FP * FN) / d) : 0;
  }

  function strip(src) {
    return src
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(\/\/|--(?!>)).*$/gm, "");
  }

  function evalSafe(fn) {
    try {
      return { v: fn() };
    } catch (e) {
      return { e };
    }
  }

  function errResult(e, what) {
    const kind =
      e.kind === "syntax"
        ? "Syntax error"
        : e.kind === "name"
          ? "Unknown name"
          : "Type error";
    return {
      ok: false,
      verdict: kind,
      msgs: [esc(e.message)],
      kindErr: true,
      what,
      score: 0,
    };
  }
  function esc(s) {
    return String(s).replace(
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
  }

  function rulesCheck(ex, src) {
    const msgs = [];
    const s = strip(src);
    for (const r of ex.rules || []) {
      const hit = new RegExp(r.re).test(s);
      if ((r.must && !hit) || (!r.must && hit)) msgs.push(r.msg);
    }
    return msgs;
  }

  function matchMistake(ex, vecFor) {
    for (const m of ex.mistakes || []) {
      const mv = vecFor(m.a);
      if (mv && mv.same) return m.msg;
    }
    return null;
  }

  /* ---- expression exercises ---- */
  function checkExpr(ex, src) {
    const M = modelOf(ex),
      defs = defsOf(M);
    let node;
    try {
      node = A.parseExpr(src);
    } catch (e) {
      return errResult(e);
    }
    const ref = A.parseExpr(ex.answer);
    const P = pool(ex)
      .slice()
      .sort((a, b) => sizeOf(a) - sizeOf(b));
    const refVals = P.map((i) => A.evaluate(ref, i, defs));
    let firstBad = -1,
      userVals = [];
    for (let j = 0; j < P.length; j++) {
      const r = evalSafe(() => A.evaluate(node, P[j], defs));
      if (r.e) return errResult(r.e);
      const v = r.v;
      if (typeof v === "boolean")
        return {
          ok: false,
          verdict: "Not an expression",
          msgs: [
            "Your answer is a formula (it evaluates to true/false). This exercise asks for an <b>expression</b>: a set or relation of atoms.",
          ],
        };
      if (typeof v === "number")
        return {
          ok: false,
          verdict: "Not a set",
          msgs: [
            "Your answer evaluates to an integer. This exercise asks for a set or relation of atoms.",
          ],
        };
      if (v.arity !== refVals[j].arity && !v.isNone) {
        const msgs = [
          `Your expression produces tuples of arity <b>${v.arity}</b>, but the answer is a ${refVals[j].arity === 1 ? "set (arity 1)" : "relation of arity " + refVals[j].arity}. ${v.arity > refVals[j].arity ? "You probably need a join (.) to drop a column." : "You probably joined one time too many, or need a product (->)."}`,
        ];
        const mm = matchMistake(ex, (a) => {
          const mn = A.parseExpr(a);
          let same = true;
          for (let q = 0; q < Math.min(P.length, 60) && same; q++) {
            const r1 = evalSafe(() => A.evaluate(mn, P[q], defs)),
              r2 = evalSafe(() => A.evaluate(node, P[q], defs));
            if (
              r1.e ||
              r2.e ||
              r1.v.key() !== r2.v.key() ||
              r1.v.arity !== r2.v.arity
            )
              same = false;
          }
          return { same };
        });
        if (mm) msgs.unshift(mm);
        return { ok: false, verdict: "Wrong arity", msgs, score: 0 };
      }
      userVals.push(v);
      if (firstBad < 0 && v.key() !== refVals[j].key()) firstBad = j;
    }
    const rule = rulesCheck(ex, src);
    if (firstBad < 0) {
      if (rule.length)
        return { ok: false, verdict: "Almost", msgs: rule, score: 0.9 };
      return {
        ok: true,
        verdict: "Correct",
        score: 1,
        msgs: [
          `Your expression matched the reference on all ${P.length} test instances.`,
        ],
      };
    }
    const inst = P[firstBad],
      exp = refVals[firstBad],
      got = userVals[firstBad];
    const missing = exp.tuples.filter((t) => !got.has(t)),
      extra = got.tuples.filter((t) => !exp.has(t));
    const msgs = [];
    const mm = matchMistake(ex, (a) => {
      const mn = A.parseExpr(a);
      let same = true;
      for (let j = 0; j < P.length && same; j++) {
        const r = evalSafe(() => A.evaluate(mn, P[j], defs));
        if (r.e || r.v.key() !== userVals[j].key()) same = false;
      }
      return { same };
    });
    if (mm) msgs.push(mm);
    msgs.push(
      `On the instance below the result should be <code>${esc(A.relStr(exp))}</code> but your expression gives <code>${esc(A.relStr(got))}</code>.`,
    );
    if (missing.length)
      msgs.push(
        `Missing: <code>${esc(missing.map((t) => t.join("→")).join(", "))}</code>`,
      );
    if (extra.length)
      msgs.push(
        `Should not be there: <code>${esc(extra.map((t) => t.join("→")).join(", "))}</code>`,
      );
    const acc = { inter: 0, union: 0 };
    for (let j = 0; j < P.length; j++) jaccardAdd(acc, userVals[j], refVals[j]);
    return {
      ok: false,
      verdict: "Not quite",
      msgs: msgs.concat(rule),
      inst,
      M,
      score: jaccard(acc),
    };
  }

  /* ---- formula exercises (facts / constraints) ---- */
  function checkFormula(ex, src) {
    const M = modelOf(ex),
      defs = defsOf(M);
    let node;
    try {
      node = A.parseExpr(src);
    } catch (e) {
      return errResult(e);
    }
    const ref = A.parseExpr(ex.answer);
    let P = pool(ex);
    const refVals = P.map((i) => A.evaluate(ref, i, defs));
    // keep a balanced pool: up to 90 where the reference holds and 90 where it fails
    const T = [],
      F = [];
    P.forEach((i, j) => (refVals[j] ? T : F).push(j));
    const idx = T.slice(0, 90)
      .concat(F.slice(0, 90))
      .sort((a, b) => sizeOf(P[a]) - sizeOf(P[b]));
    const uv = {};
    let bad = -1;
    for (const j of idx) {
      const r = evalSafe(() => A.evaluate(node, P[j], defs));
      if (r.e) return errResult(r.e);
      if (typeof r.v !== "boolean") {
        return {
          ok: false,
          verdict: "Not a formula",
          msgs: [
            `Your answer evaluates to ${r.v instanceof A.Rel ? "a set/relation" : "an integer"}, not to true/false. A constraint must be a formula, e.g. <code>some e</code>, <code>no e</code>, <code>a in b</code>, <code>all x: S | …</code>.`,
          ],
        };
      }
      uv[j] = r.v;
      if (bad < 0 && r.v !== refVals[j]) bad = j;
    }
    const rule = rulesCheck(ex, src);
    if (bad < 0) {
      if (rule.length)
        return { ok: false, verdict: "Almost", msgs: rule, score: 0.9 };
      return {
        ok: true,
        verdict: "Correct",
        score: 1,
        msgs: [
          `Your constraint agreed with the reference on all ${idx.length} test instances (${Math.min(T.length, 90)} that should be accepted, ${Math.min(F.length, 90)} that should be rejected).`,
        ],
      };
    }
    const msgs = [];
    const mm = matchMistake(ex, (a) => {
      const mn = A.parseExpr(a);
      let same = true;
      for (const j of idx) {
        const r = evalSafe(() => A.evaluate(mn, P[j], defs));
        if (r.e || r.v !== uv[j]) {
          same = false;
          break;
        }
      }
      return { same };
    });
    if (mm) msgs.push(mm);
    msgs.push(
      refVals[bad]
        ? "Your constraint is <b>too strong</b>: it rejects the instance below, which satisfies the requirement and should be allowed."
        : "Your constraint is <b>too weak</b>: it accepts the instance below, which breaks the requirement and should be rejected.",
    );
    if (ex.explainBad) msgs.push(ex.explainBad);
    let tA = 0,
      tN = 0,
      fA = 0,
      fN = 0;
    for (const j of idx) {
      if (refVals[j]) {
        tN++;
        if (uv[j]) tA++;
      } else {
        fN++;
        if (!uv[j]) fA++;
      }
    }
    return {
      ok: false,
      verdict: "Not quite",
      msgs: msgs.concat(rule),
      inst: P[bad],
      M,
      accept: refVals[bad],
      score: balanced(tA, tN, fA, fN),
    };
  }

  /* ---- paragraph exercises (pred / fun) ---- */
  function checkPara(ex, src) {
    const M = modelOf(ex);
    let U;
    try {
      U = A.parseModel(src);
    } catch (e) {
      return errResult(e);
    }
    if (U.sigs.length)
      return {
        ok: false,
        verdict: "Redeclared signature",
        msgs: [
          "The signatures are already given by the model. Write only the requested " +
            (ex.isFun ? "function" : "predicate") +
            " (and helpers, if you like).",
        ],
      };
    const R = A.parseModel(ex.answer);
    const name = ex.target;
    const isFun = !!R.funs[name];
    const refDef = R.preds[name] || R.funs[name];
    const userDef = (isFun ? U.funs : U.preds)[name];
    if (!userDef) {
      const other = (isFun ? U.preds : U.funs)[name];
      if (other)
        return {
          ok: false,
          verdict: "Wrong paragraph kind",
          msgs: [
            `You wrote <code>${isFun ? "pred" : "fun"} ${name}</code>, but this needs a <b>${isFun ? "fun" : "pred"}</b>: it must ${isFun ? "return a set" : "be true or false"}.`,
          ],
        };
      return {
        ok: false,
        verdict: "Missing " + (isFun ? "function" : "predicate"),
        msgs: [
          `I couldn't find <code>${isFun ? "fun" : "pred"} ${name}[…]</code> in your answer. Check the name.`,
        ],
      };
    }
    const nParams = (d) => d.ps.reduce((s, x) => s + x.names.length, 0);
    if (nParams(userDef) !== nParams(refDef)) {
      return {
        ok: false,
        verdict: "Wrong parameters",
        msgs: [
          `<code>${name}</code> should take ${nParams(refDef)} parameter(s) (${refDef.ps.map((d) => d.names.join(", ") + ": " + A.show(d.bound)).join(", ")}), but yours takes ${nParams(userDef)}.`,
        ],
      };
    }
    const uDefs = defsOf(M, U),
      rDefs = defsOf(M, R);
    const P = pool(ex)
      .slice()
      .sort((a, b) => sizeOf(a) - sizeOf(b));
    let checked = 0,
      first = null;
    let tA = 0,
      tN = 0,
      fA = 0,
      fN = 0;
    const acc = { inter: 0, union: 0 };
    scan: for (const inst of P) {
      for (let t = 0; t < inst.L; t++) {
        const combos = [];
        enumerateParams(refDef.ps, inst, rDefs, t, combos);
        for (const env of combos) {
          const args = flatNames(refDef.ps).map((n) => env[n]);
          const r = evalSafe(() => callWith(name, args, inst, uDefs, t));
          if (r.e) return errResult(r.e);
          const refV = callWith(name, args, inst, rDefs, t);
          checked++;
          let eq;
          if (typeof refV === "boolean") {
            eq = r.v === refV;
            if (refV) {
              tN++;
              if (eq) tA++;
            } else {
              fN++;
              if (eq) fA++;
            }
          } else {
            eq = r.v instanceof A.Rel && r.v.key() === refV.key();
            jaccardAdd(acc, r.v, refV);
          }
          if (!eq && !first) first = { inst, t, args, refV, got: r.v };
          if (checked >= 4000) break scan;
        }
      }
    }
    const score = isFun ? jaccard(acc) : mcc(tA, tN, fA, fN);
    if (first) {
      const { inst, t } = first,
        bad = first;
      const argTxt = `${name}[${bad.args.map((a) => a.tuples.map((x) => x.join("→")).join(" + ") || "none").join(", ")}]`;
      const msgs = [];
      if (isFun)
        msgs.push(
          `Calling <code>${esc(argTxt)}</code>${inst.L > 1 ? ` at state ${t}` : ""} on the instance below should return <code>${esc(A.relStr(bad.refV))}</code> but yours returns <code>${esc(A.relStr(bad.got))}</code>.`,
        );
      else
        msgs.push(
          `On the instance below, <code>${esc(argTxt)}</code>${inst.L > 1 ? ` at state ${t}` : ""} should be <b>${bad.refV}</b> but yours is <b>${bad.got}</b>.`,
        );
      if (ex.explainBad) msgs.push(ex.explainBad);
      const mm = (ex.mistakes || []).find((m) =>
        sameBehaviour(m.a, M, P, name, refDef, uDefs, rDefs),
      );
      if (mm) msgs.unshift(mm.msg);
      return {
        ok: false,
        verdict: "Not quite",
        msgs: msgs.concat(rulesCheck(ex, src)),
        inst,
        M,
        stateHint: inst.L > 1 ? t : null,
        score: Math.min(score, 0.99),
      };
    }
    const rule = rulesCheck(ex, src);
    if (rule.length)
      return { ok: false, verdict: "Almost", msgs: rule, score: 0.9 };
    return {
      ok: true,
      verdict: "Correct",
      score: 1,
      msgs: [
        `Your ${isFun ? "function" : "predicate"} matched the reference in ${checked} test cases over ${P.length} instances.`,
      ],
    };
  }
  function flatNames(ps) {
    const r = [];
    for (const d of ps) for (const n of d.names) r.push(n);
    return r;
  }
  function enumerateParams(ps, inst, defs, t, out) {
    // build {x: S, y: T | true} and walk it, collecting environments
    const flat = flatNames(ps);
    // simple recursive enumeration over bounds (each param is one atom/tuple of its bound)
    const go = (i, env) => {
      if (i === flat.length) {
        out.push(Object.assign({}, env));
        return;
      }
      const d = ps.find((dd) => dd.names.includes(flat[i]));
      const b = A.evaluate(d.bound, inst, defs, envObj(env), t);
      const tuples = b.tuples;
      if (d.mult === "set" || d.mult === "some" || d.mult === "lone") {
        for (let m = 0; m < 1 << Math.min(tuples.length, 8); m++) {
          const sub = tuples.filter((_, j) => m & (1 << j));
          if (d.mult === "some" && !sub.length) continue;
          if (d.mult === "lone" && sub.length > 1) continue;
          env[flat[i]] = new A.Rel(b.arity, sub);
          go(i + 1, env);
        }
      } else
        for (const tp of tuples) {
          env[flat[i]] = new A.Rel(b.arity, [tp]);
          go(i + 1, env);
        }
      delete env[flat[i]];
    };
    go(0, {});
    if (out.length > 400) out.length = 400;
  }
  function envObj(e) {
    const o = Object.create(null);
    for (const k in e) o[k] = e[k];
    return o;
  }
  function callWith(name, args, inst, defs, t) {
    const env = Object.create(null);
    const names = [];
    args.forEach((a, i) => {
      env["__a" + i] = a;
      names.push({ k: "name", n: "__a" + i });
    });
    return A.evaluate(
      { k: "box", e: { k: "name", n: name }, args: names },
      inst,
      defs,
      env,
      t,
    );
  }
  function sameBehaviour(src, M, P, name, refDef, uDefs) {
    let W;
    try {
      W = A.parseModel(src);
    } catch (e) {
      return false;
    }
    const wDefs = defsOf(M, W);
    for (const inst of P.slice(0, 80))
      for (let t = 0; t < inst.L; t++) {
        const combos = [];
        enumerateParams(refDef.ps, inst, wDefs, t, combos);
        for (const env of combos) {
          const args = flatNames(refDef.ps).map((n) => env[n]);
          const a = evalSafe(() => callWith(name, args, inst, wDefs, t)),
            b = evalSafe(() => callWith(name, args, inst, uDefs, t));
          if (a.e || b.e) return false;
          const eq =
            typeof a.v === "boolean"
              ? a.v === b.v
              : a.v instanceof A.Rel &&
                b.v instanceof A.Rel &&
                a.v.key() === b.v.key();
          if (!eq) return false;
        }
      }
    return true;
  }

  /* ---- signature exercises (structure) ---- */
  function checkSig(ex, src) {
    let U;
    try {
      U = A.parseModel(src);
    } catch (e) {
      return errResult(e);
    }
    const E = A.parseModel(ex.answer);
    const why = ex.why || {};
    const msgs = [];
    const ub = {};
    for (const s of U.sigs) ub[s.name] = s;
    const eb = {};
    for (const s of E.sigs) eb[s.name] = s;
    const uf = {};
    for (const s of U.sigs)
      for (const f of s.fields) uf[f.name] = { s: s.name, f };
    const add = (m, key) =>
      msgs.push(
        m + (key && why[key] ? ` <span class="why">${why[key]}</span>` : ""),
      );
    let items = 0,
      good = 0,
      extras = 0;
    const tallyLater = [];
    const tally = (before) => {
      items++;
      if (msgs.length === before) good++;
    };
    for (const s of E.sigs) {
      const u = ub[s.name];
      const before = msgs.length;
      if (!u) {
        add(`Missing signature <code>${s.name}</code>.`, s.name);
        items += 1 + s.fields.length;
        continue;
      }
      if (s.abstract !== u.abstract)
        add(
          `<code>${s.name}</code> should ${s.abstract ? "" : "<b>not</b> "}be <code>abstract</code>.`,
          s.name,
        );
      if ((s.mult || null) !== (u.mult || null))
        add(
          `<code>${s.name}</code> should be declared ${s.mult ? `<code>${s.mult} sig</code>` : "with no multiplicity (plain <code>sig</code>)"}${u.mult ? `, not <code>${u.mult} sig</code>` : ""}.`,
          s.name,
        );
      if ((s.ext || null) !== (u.ext || null))
        add(
          s.ext
            ? `<code>${s.name}</code> should be declared with <code>extends ${s.ext}</code>${u.ext ? ` (not ${u.ext})` : ""}.`
            : `<code>${s.name}</code> should not extend anything.`,
          s.name,
        );
      const ss = (s.sub || []).slice().sort().join("+"),
        us = (u.sub || []).slice().sort().join("+");
      if (ss !== us)
        add(
          ss
            ? `<code>${s.name}</code> should be a subset signature: <code>sig ${s.name} in ${ss}</code>.`
            : `<code>${s.name}</code> should not be declared with <code>in</code>.`,
          s.name,
        );
      if (!!s.isVar !== !!u.isVar)
        add(
          `<code>${s.name}</code> should ${s.isVar ? "" : "not "}be a <code>var</code> signature.`,
          s.name,
        );
      tally(before);
      for (const f of s.fields) {
        const fb = msgs.length;
        const got = uf[f.name];
        if (got) tallyLater.push(fb);
        if (!got) {
          add(
            `Missing field <code>${f.name}</code> in <code>${s.name}</code>.`,
            f.name,
          );
          items++;
          continue;
        }
        if (got.s !== s.name)
          add(
            `Field <code>${f.name}</code> belongs in <code>${s.name}</code>, but you declared it in <code>${got.s}</code>.`,
            f.name,
          );
        const ce = A.canonField(f.type),
          cu = A.canonField(got.f.type);
        if (ce !== cu)
          add(
            `Field <code>${f.name}</code>: expected <code>${f.name}: ${esc(pretty(ce))}</code>, you wrote <code>${f.name}: ${esc(pretty(cu))}</code>.`,
            f.name,
          );
        if (!!f.isVar !== !!got.f.isVar)
          add(
            `Field <code>${f.name}</code> should ${f.isVar ? "" : "not "}be <code>var</code>.`,
            f.name,
          );
        tally(tallyLater.pop());
      }
    }
    for (const s of U.sigs)
      if (!eb[s.name]) {
        add(`Signature <code>${s.name}</code> is not needed here.`);
        extras++;
      }
    const efn = new Set();
    for (const s of E.sigs) for (const f of s.fields) efn.add(f.name);
    for (const n in uf)
      if (!efn.has(n)) {
        add(`Field <code>${n}</code> is not part of the requested model.`);
        extras++;
      }
    if (!msgs.length)
      return {
        ok: true,
        verdict: "Correct",
        score: 1,
        msgs: [
          "Every signature, multiplicity and field matches the specification.",
        ],
      };
    const score = items ? Math.max(0, (good - extras) / items) : 0;
    return {
      ok: false,
      verdict: `${msgs.length} problem${msgs.length > 1 ? "s" : ""} found`,
      msgs,
      score,
    };
  }
  function pretty(c) {
    return c.replace(
      / (\w+)->(\w+) /g,
      (m, l, r) =>
        ` ${l === "set" ? "" : l + " "}->${r === "set" ? " " : " " + r + " "}`,
    );
  }

  function checkMC(ex, choice) {
    if (choice == null || choice === "")
      return {
        ok: false,
        verdict: "No answer",
        msgs: ["Pick an option first."],
      };
    const o = ex.options[+choice];
    const right = ex.options.findIndex((x) => x.ok);
    if (o.ok)
      return {
        ok: true,
        verdict: "Correct",
        score: 1,
        msgs: [o.why || ex.explain || ""].filter(Boolean),
      };
    return {
      ok: false,
      verdict: "Not this one",
      msgs: [o.why || "This option does not satisfy the requirement."],
      right,
      explain: ex.explain,
      score: 0,
    };
  }

  function check(ex, input) {
    try {
      if (ex.kind === "mc") return checkMC(ex, input);
      if (!String(input || "").trim())
        return {
          ok: false,
          verdict: "Empty answer",
          msgs: ["Write your answer in the box first."],
        };
      if (ex.kind === "expr") return checkExpr(ex, input);
      if (ex.kind === "formula") return checkFormula(ex, input);
      if (ex.kind === "para") return checkPara(ex, input);
      if (ex.kind === "sig") return checkSig(ex, input);
    } catch (e) {
      if (e instanceof A.AlloyError) return errResult(e);
      return { ok: false, verdict: "Checker error", msgs: [esc(e.message)] };
    }
    return { ok: false, verdict: "?", msgs: [] };
  }

  G.Checker = { check, pool, modelOf };
})(typeof window !== "undefined" ? window : globalThis);
