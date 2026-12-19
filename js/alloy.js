/* alloy.js — a compact Alloy 6 subset: tokenizer, parser, relational evaluator
   (with temporal operators over lasso traces) and a random instance generator.
   It is used to check learners' answers semantically: their expression or
   constraint is evaluated on many small instances and compared with a
   reference solution, the same small-scope idea the Alloy Analyzer relies on. */
(function (G) {
  "use strict";
  const SEP = "\u0001";

  class Rel {
    constructor(arity, tuples, isNone) {
      this.arity = arity;
      this.m = new Map();
      this.isNone = !!isNone;
      if (tuples) for (const t of tuples) this.add(t);
    }
    add(t) {
      this.m.set(t.join(SEP), t);
      return this;
    }
    has(t) {
      return this.m.has(t.join(SEP));
    }
    get tuples() {
      return [...this.m.values()];
    }
    get size() {
      return this.m.size;
    }
    key() {
      return [...this.m.keys()].sort().join("|");
    }
  }

  class AlloyError extends Error {
    constructor(msg, tok, kind) {
      super(msg);
      this.kind = kind || "error";
      if (tok) {
        this.line = tok.line;
        this.col = tok.col;
      }
    }
  }

  /* ---------------- tokenizer ---------------- */
  const SYMS = [
    "<=>",
    "=>",
    "->",
    "++",
    "<:",
    ":>",
    "&&",
    "||",
    "!=",
    "=<",
    ">=",
    "..",
    "=",
    "<",
    ">",
    "!",
    "#",
    "~",
    "^",
    "*",
    ".",
    "+",
    "-",
    "&",
    "(",
    ")",
    "{",
    "}",
    "[",
    "]",
    ",",
    ":",
    "|",
    "'",
    "@",
    "/",
  ];
  const KW = new Set(
    (
      "all some no lone one set disj let in not and or implies iff else sig abstract extends fact pred fun " +
      "assert run check for but exactly open module enum var always eventually after historically once before until " +
      "releases since triggered univ none iden this Int sum steps expect private"
    ).split(" "),
  );
  const MULT = new Set(["one", "lone", "some", "set"]);
  const QUANT = new Set(["all", "some", "no", "lone", "one", "sum"]);
  const PARA = new Set([
    "sig",
    "abstract",
    "fact",
    "pred",
    "fun",
    "assert",
    "run",
    "check",
    "open",
    "module",
    "enum",
    "var",
    "private",
  ]);

  function tokenize(src) {
    const toks = [];
    let i = 0,
      line = 1,
      ls = 0;
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === "\n") {
        line++;
        ls = i + 1;
        i++;
        continue;
      }
      if (/\s/.test(c)) {
        i++;
        continue;
      }
      if (
        (c === "/" && src[i + 1] === "/") ||
        (c === "-" && src[i + 1] === "-" && src[i + 2] !== ">")
      ) {
        while (i < n && src[i] !== "\n") i++;
        continue;
      }
      if (c === "/" && src[i + 1] === "*") {
        i += 2;
        while (i < n && !(src[i] === "*" && src[i + 1] === "/")) {
          if (src[i] === "\n") {
            line++;
            ls = i + 1;
          }
          i++;
        }
        i += 2;
        continue;
      }
      const col = i - ls + 1;
      if (/[A-Za-z_]/.test(c)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++;
        toks.push({ t: "id", v: src.slice(i, j), line, col });
        i = j;
        continue;
      }
      if (/[0-9]/.test(c)) {
        let j = i + 1;
        while (j < n && /[0-9]/.test(src[j])) j++;
        toks.push({ t: "num", v: src.slice(i, j), line, col });
        i = j;
        continue;
      }
      const s = SYMS.find((s) => src.startsWith(s, i));
      if (!s)
        throw new AlloyError(
          `Unexpected character "${c}"`,
          { line, col },
          "syntax",
        );
      toks.push({ t: "sym", v: s, line, col });
      i += s.length;
    }
    toks.push({ t: "eof", v: "<end of input>", line, col: i - ls + 1 });
    return toks;
  }

  /* ---------------- parser ---------------- */
  class Parser {
    constructor(src) {
      this.k = tokenize(src);
      this.i = 0;
    }
    get tok() {
      return this.k[this.i];
    }
    peek(o) {
      return this.k[Math.min(this.i + o, this.k.length - 1)];
    }
    next() {
      return this.k[this.i++];
    }
    is(v, o = 0) {
      const t = this.peek(o);
      return t.t !== "eof" && t.v === v;
    }
    isAny(...vs) {
      return vs.some((v) => this.is(v));
    }
    isMult(o = 0) {
      const t = this.peek(o);
      return t.t === "id" && MULT.has(t.v);
    }
    err(msg) {
      const t = this.tok;
      throw new AlloyError(
        `${msg}, but found "${t.v}" (line ${t.line}, col ${t.col})`,
        t,
        "syntax",
      );
    }
    expect(v) {
      if (!this.is(v)) this.err(`Expected "${v}"`);
      return this.next();
    }
    ident() {
      const t = this.tok;
      if (t.t !== "id") this.err("Expected a name");
      if (KW.has(t.v) && t.v !== "this")
        this.err(`Expected a name ("${t.v}" is a reserved keyword)`);
      return this.next().v;
    }
    nd(k, o, t) {
      o.k = k;
      o.tk = t || this.tok;
      return o;
    }

    formula() {
      return this.pOr();
    }
    pOr() {
      let a = this.pIff();
      while (this.isAny("||", "or")) {
        const t = this.next();
        a = this.nd("or", { a, b: this.pIff() }, t);
      }
      return a;
    }
    pIff() {
      let a = this.pImp();
      while (this.isAny("<=>", "iff")) {
        const t = this.next();
        a = this.nd("iff", { a, b: this.pImp() }, t);
      }
      return a;
    }
    pImp() {
      const a = this.pAnd();
      if (this.isAny("=>", "implies")) {
        const t = this.next();
        const b = this.pImp();
        let c = null;
        if (this.is("else")) {
          this.next();
          c = this.pImp();
        }
        return this.nd("imp", { a, b, c }, t);
      }
      return a;
    }
    pAnd() {
      let a = this.pTemp2();
      while (this.isAny("&&", "and")) {
        const t = this.next();
        a = this.nd("and", { a, b: this.pTemp2() }, t);
      }
      return a;
    }
    pTemp2() {
      let a = this.pUnary();
      while (this.isAny("until", "releases", "since", "triggered")) {
        const t = this.next();
        a = this.nd("t2", { op: t.v, a, b: this.pUnary() }, t);
      }
      return a;
    }
    pUnary() {
      const t = this.tok;
      if (
        (this.is("!") || this.is("not")) &&
        !this.is("in", 1) &&
        !this.is("=", 1)
      ) {
        this.next();
        return this.nd("not", { e: this.pUnary() }, t);
      }
      if (
        this.isAny(
          "always",
          "eventually",
          "after",
          "historically",
          "once",
          "before",
        )
      ) {
        this.next();
        return this.nd("t1", { op: t.v, e: this.pUnary() }, t);
      }
      return this.pCmp();
    }
    pCmp() {
      const a = this.pMult();
      let neg = false;
      const t0 = this.tok;
      if (
        (this.is("!") || this.is("not")) &&
        (this.is("in", 1) || this.is("=", 1))
      ) {
        this.next();
        neg = true;
      }
      if (this.isAny("in", "=", "!=", "<", ">", "=<", ">=")) {
        const t = this.next();
        let op = t.v;
        if (op === "!=") {
          op = "=";
          neg = !neg;
        }
        return this.nd("cmp", { op, neg, a, b: this.pMult() }, t);
      }
      if (neg) {
        this.i--;
      }
      void t0;
      return a;
    }
    quantAhead(o) {
      // after a quantifier keyword at offset o-1: [disj] id (, id)* :
      let j = o;
      if (this.is("disj", j)) return true;
      if (this.peek(j).t !== "id") return false;
      j++;
      while (this.is(",", j) && this.peek(j + 1).t === "id") j += 2;
      return this.is(":", j);
    }
    pMult() {
      if (
        this.isAny("no", "some", "lone", "one", "set") &&
        !this.quantAhead(1)
      ) {
        const t = this.next();
        return this.nd("mult", { op: t.v, e: this.pPlus() }, t);
      }
      return this.pPlus();
    }
    pPlus() {
      let a = this.pCard();
      while (this.isAny("+", "-")) {
        const t = this.next();
        a = this.nd(t.v === "+" ? "union" : "diff", { a, b: this.pCard() }, t);
      }
      return a;
    }
    pCard() {
      if (this.is("#")) {
        const t = this.next();
        return this.nd("card", { e: this.pCard() }, t);
      }
      return this.pOver();
    }
    pOver() {
      let a = this.pInter();
      while (this.is("++")) {
        const t = this.next();
        a = this.nd("over", { a, b: this.pInter() }, t);
      }
      return a;
    }
    pInter() {
      let a = this.pArrow();
      while (this.is("&")) {
        const t = this.next();
        a = this.nd("inter", { a, b: this.pArrow() }, t);
      }
      return a;
    }
    pArrow() {
      let a = this.pRestr();
      for (;;) {
        let lm = "set",
          rm = "set";
        if (this.isMult() && this.is("->", 1)) lm = this.next().v;
        else if (!this.is("->")) break;
        const t = this.expect("->");
        if (this.isMult()) rm = this.next().v;
        a = this.nd("prod", { a, b: this.pRestr(), lm, rm }, t);
      }
      return a;
    }
    pRestr() {
      let a = this.pPost();
      while (this.isAny("<:", ":>")) {
        const t = this.next();
        a = this.nd(t.v === "<:" ? "dres" : "rres", { a, b: this.pPost() }, t);
      }
      return a;
    }
    pPost() {
      let a = this.pPrefix();
      for (;;) {
        if (this.is(".")) {
          const t = this.next();
          a = this.nd("join", { a, b: this.pPrefix() }, t);
          continue;
        }
        if (this.is("[")) {
          const t = this.next();
          const args = [];
          if (!this.is("]")) {
            args.push(this.formula());
            while (this.is(",")) {
              this.next();
              args.push(this.formula());
            }
          }
          this.expect("]");
          a = this.nd("box", { e: a, args }, t);
          continue;
        }
        break;
      }
      return a;
    }
    pPrefix() {
      if (this.isAny("~", "^", "*")) {
        const t = this.next();
        return this.nd("un", { op: t.v, e: this.pPrefix() }, t);
      }
      let a = this.primary();
      while (this.is("'")) {
        const t = this.next();
        a = this.nd("prime", { e: a }, t);
      }
      return a;
    }
    decls() {
      const ds = [];
      for (;;) {
        let disj = false;
        if (this.is("disj")) {
          this.next();
          disj = true;
        }
        const names = [this.ident()];
        while (this.is(",")) {
          this.next();
          names.push(this.ident());
        }
        this.expect(":");
        if (this.is("disj")) {
          this.next();
          disj = true;
        }
        let mult = null;
        if (this.isMult()) mult = this.next().v;
        const bound = this.pPlus();
        ds.push({ names, disj, mult, bound });
        if (this.is(",") && this.quantAhead(1)) {
          this.next();
          continue;
        }
        break;
      }
      return ds;
    }
    block() {
      const t = this.expect("{");
      const list = [];
      while (!this.is("}")) {
        if (this.tok.t === "eof") this.err('Expected "}"');
        list.push(this.formula());
      }
      this.next();
      return this.nd("block", { list }, t);
    }
    primary() {
      const t = this.tok;
      if (t.t === "num") {
        this.next();
        return this.nd("num", { v: +t.v }, t);
      }
      if (this.is("(")) {
        this.next();
        const e = this.formula();
        this.expect(")");
        return e;
      }
      if (this.is("{")) {
        // comprehension {x: S | f}  or block { f ... }
        let j = 1;
        if (this.is("disj", 1)) j = 2;
        let isC = this.peek(j).t === "id" && !KW.has(this.peek(j).v);
        if (isC) {
          j++;
          while (this.is(",", j) && this.peek(j + 1).t === "id") j += 2;
          isC = this.is(":", j);
        }
        if (isC) {
          this.next();
          const ds = this.decls();
          let body;
          if (this.is("|")) {
            this.next();
            body = this.formula();
            this.expect("}");
          } else {
            body = this.block();
            this.expect("}");
          }
          return this.nd("compr", { ds, body }, t);
        }
        return this.block();
      }
      if (t.t === "id") {
        if (QUANT.has(t.v)) {
          this.next();
          const ds = this.decls();
          let body;
          if (this.is("|")) {
            this.next();
            body = this.formula();
          } else if (this.is("{")) body = this.block();
          else this.err('Expected "|" after the quantifier declarations');
          return this.nd("quant", { q: t.v, ds, body }, t);
        }
        if (t.v === "let") {
          this.next();
          const binds = [];
          do {
            const n = this.ident();
            this.expect("=");
            binds.push({ n, e: this.formula() });
          } while (this.is(",") && this.next());
          let body;
          if (this.is("|")) {
            this.next();
            body = this.formula();
          } else body = this.block();
          return this.nd("let", { binds, body }, t);
        }
        if (t.v === "univ" || t.v === "none" || t.v === "iden") {
          this.next();
          return this.nd(t.v, {}, t);
        }
        if (t.v === "Int") {
          this.next();
          return this.nd("intset", {}, t);
        }
        if (t.v === "this") {
          this.next();
          return this.nd("name", { n: "this" }, t);
        }
        if (KW.has(t.v)) this.err(`Unexpected keyword "${t.v}" here`);
        this.next();
        return this.nd("name", { n: t.v }, t);
      }
      if (this.is("@")) {
        this.next();
        const n = this.ident();
        return this.nd("name", { n }, t);
      }
      this.err("Expected an expression or formula");
    }

    /* ---- paragraphs ---- */
    skipLine() {
      const l = this.tok.line;
      while (this.tok.t !== "eof" && this.tok.line === l) this.next();
    }
    params() {
      if (this.is("[") || this.is("(")) {
        const close = this.is("[") ? "]" : ")";
        this.next();
        if (this.is(close)) {
          this.next();
          return [];
        }
        const ds = this.decls();
        this.expect(close);
        return ds;
      }
      return [];
    }
    fieldType() {
      let mult = null;
      const t = this.tok;
      if (this.isMult()) mult = this.next().v;
      if (this.is("disj")) this.next();
      const e = this.pPlus();
      const cols = [],
        arrows = [];
      const flat = (n) => {
        if (n.k === "prod") {
          flat(n.a);
          arrows.push({ l: n.lm, r: n.rm });
          cols.push(n.b);
        } else cols.push(n);
      };
      flat(e);
      return { mult, cols, arrows, tk: t };
    }
    sigDecl(mods) {
      this.expect("sig");
      const names = [this.ident()];
      while (this.is(",")) {
        this.next();
        names.push(this.ident());
      }
      let ext = null,
        sub = null;
      if (this.is("extends")) {
        this.next();
        ext = this.ident();
      } else if (this.is("in")) {
        this.next();
        sub = [this.ident()];
        while (this.is("+")) {
          this.next();
          sub.push(this.ident());
        }
      }
      this.expect("{");
      const fields = [];
      while (!this.is("}")) {
        let isVar = false;
        if (this.is("var")) {
          this.next();
          isVar = true;
        }
        if (this.is("disj")) this.next();
        const fn = [this.ident()];
        while (this.is(",")) {
          this.next();
          fn.push(this.ident());
        }
        this.expect(":");
        const ty = this.fieldType();
        for (const n of fn) fields.push({ name: n, type: ty, isVar });
        if (this.is(",")) this.next();
        else if (!this.is("}"))
          this.err('Expected "," or "}" after a field declaration');
      }
      this.next();
      let fact = null;
      if (this.is("{")) fact = this.block();
      return names.map((n) => ({
        name: n,
        abstract: mods.abstract,
        mult: mods.mult,
        isVar: mods.isVar,
        ext,
        sub,
        fields: fields.map((f) => ({ ...f })),
        fact,
      }));
    }
    model() {
      const M = {
        sigs: [],
        facts: [],
        preds: {},
        funs: {},
        asserts: {},
        order: [],
      };
      while (this.tok.t !== "eof") {
        const t = this.tok;
        if (this.isAny("module", "open")) {
          this.skipLine();
          continue;
        }
        if (
          this.isAny("abstract", "one", "lone", "some", "var", "private", "sig")
        ) {
          const mods = { abstract: false, mult: null, isVar: false };
          while (!this.is("sig")) {
            if (this.is("abstract")) mods.abstract = true;
            else if (this.isMult()) mods.mult = this.tok.v;
            else if (this.is("var")) mods.isVar = true;
            else if (!this.is("private")) this.err('Expected "sig"');
            this.next();
          }
          for (const s of this.sigDecl(mods)) {
            M.sigs.push(s);
            M.order.push({ kind: "sig", name: s.name });
          }
          continue;
        }
        if (this.is("enum")) {
          this.next();
          const name = this.ident();
          this.expect("{");
          const vals = [this.ident()];
          while (this.is(",")) {
            this.next();
            vals.push(this.ident());
          }
          this.expect("}");
          M.sigs.push({
            name,
            abstract: true,
            mult: null,
            ext: null,
            sub: null,
            fields: [],
            isEnum: true,
          });
          for (const v of vals)
            M.sigs.push({
              name: v,
              abstract: false,
              mult: "one",
              ext: name,
              sub: null,
              fields: [],
            });
          continue;
        }
        if (this.is("fact")) {
          this.next();
          let name = null;
          if (this.tok.t === "id" && !KW.has(this.tok.v)) name = this.next().v;
          M.facts.push({ name, body: this.block(), tk: t });
          M.order.push({ kind: "fact", name });
          continue;
        }
        if (this.is("pred")) {
          this.next();
          const name = this.ident();
          const ps = this.params();
          M.preds[name] = { name, ps, body: this.block(), tk: t };
          M.order.push({ kind: "pred", name });
          continue;
        }
        if (this.is("fun")) {
          this.next();
          const name = this.ident();
          const ps = this.params();
          this.expect(":");
          if (this.isMult()) this.next();
          const ret = this.pPlus();
          const bt = this.expect("{");
          const body = this.formula();
          this.expect("}");
          M.funs[name] = { name, ps, ret, body, tk: t };
          void bt;
          M.order.push({ kind: "fun", name });
          continue;
        }
        if (this.is("assert")) {
          this.next();
          const name = this.ident();
          M.asserts[name] = { name, body: this.block(), tk: t };
          M.order.push({ kind: "assert", name });
          continue;
        }
        if (this.isAny("run", "check")) {
          const kind = this.next().v;
          let target = null;
          if (this.is("{")) this.block();
          else if (this.tok.t === "id" && !KW.has(this.tok.v))
            target = this.next().v;
          if (this.is("for")) {
            this.next();
            while (
              this.tok.t !== "eof" &&
              !(
                this.tok.t === "id" &&
                PARA.has(this.tok.v) &&
                this.tok.v !== "one" &&
                this.tok.v !== "lone"
              )
            ) {
              if (
                this.isAny(
                  "pred",
                  "fun",
                  "fact",
                  "assert",
                  "sig",
                  "abstract",
                  "enum",
                  "open",
                  "module",
                )
              )
                break;
              if (["run", "check"].includes(this.tok.v)) break;
              this.next();
            }
          }
          if (this.is("expect")) {
            this.next();
            if (this.tok.t === "num") this.next();
          }
          M.order.push({ kind, name: target });
          continue;
        }
        this.err(
          "Expected a paragraph (sig, fact, pred, fun, assert, run or check)",
        );
      }
      return M;
    }
  }

  function parseExpr(src) {
    const p = new Parser(src);
    if (p.tok.t === "eof")
      throw new AlloyError("The answer is empty", p.tok, "syntax");
    // be forgiving: accept an answer wrapped in fact { } / fact Name { }
    if (p.is("fact")) {
      p.next();
      if (p.tok.t === "id" && !KW.has(p.tok.v)) p.next();
      const b = p.block();
      if (p.tok.t !== "eof") p.err("Unexpected text after the fact");
      return b;
    }
    const e = p.formula();
    if (p.tok.t !== "eof") {
      // several formulas written one per line act as a conjunction (like inside a fact)
      const list = [e];
      while (p.tok.t !== "eof") {
        const before = p.i;
        list.push(p.formula());
        if (p.i === before) p.err("Unexpected text");
      }
      return { k: "block", list, tk: e.tk };
    }
    return e;
  }
  function parseModel(src) {
    return new Parser(src).model();
  }

  /* ---------------- printing (for canonical comparison) ---------------- */
  const OPS = {
    union: "+",
    diff: "-",
    inter: "&",
    over: "++",
    join: ".",
    dres: "<:",
    rres: ":>",
  };
  function show(n) {
    if (!n) return "";
    switch (n.k) {
      case "name":
        return n.n;
      case "num":
        return String(n.v);
      case "univ":
      case "none":
      case "iden":
        return n.k;
      case "union": {
        const parts = [];
        const f = (x) =>
          x.k === "union" ? (f(x.a), f(x.b)) : parts.push(show(x));
        f(n);
        return parts.sort().join("+");
      }
      case "prod":
        return `${show(n.a)} ${n.lm}->${n.rm} ${show(n.b)}`;
      case "un":
        return n.op + show(n.e);
      case "box":
        return `${show(n.e)}[${n.args.map(show).join(",")}]`;
      default:
        if (OPS[n.k]) return `(${show(n.a)}${OPS[n.k]}${show(n.b)})`;
        return "?";
    }
  }
  function canonField(ty) {
    if (!ty.arrows.length) return `${ty.mult || "one"} ${show(ty.cols[0])}`;
    let s = show(ty.cols[0]);
    ty.arrows.forEach((a, i) => {
      s += ` ${a.l}->${a.r} ${show(ty.cols[i + 1])}`;
    });
    return s;
  }

  /* ---------------- instances ---------------- */
  function sigTable(M) {
    const by = {};
    for (const s of M.sigs) by[s.name] = s;
    const kids = {};
    for (const s of M.sigs)
      if (s.ext) (kids[s.ext] = kids[s.ext] || []).push(s.name);
    const fields = {};
    for (const s of M.sigs)
      for (const f of s.fields) fields[f.name] = { owner: s.name, ...f };
    return { by, kids, fields };
  }
  function topSigs(M) {
    return M.sigs.filter((s) => !s.ext && !s.sub).map((s) => s.name);
  }

  // Fill parent sigs (union of children) and derived names for a state map
  function closeState(M, st) {
    const T = sigTable(M);
    const atomsOf = (name) => {
      const own = st[name] ? st[name].tuples.map((t) => t[0]) : [];
      const s = new Set(own);
      for (const k of T.kids[name] || []) for (const a of atomsOf(k)) s.add(a);
      return [...s];
    };
    const out = {};
    for (const s of M.sigs)
      out[s.name] = new Rel(
        1,
        atomsOf(s.name).map((a) => [a]),
      );
    for (const k in st) if (!(k in out)) out[k] = st[k];
    for (const s of M.sigs)
      for (const f of s.fields)
        if (!out[f.name]) out[f.name] = new Rel(1 + f.type.cols.length, []);
    const u = new Set();
    for (const n of topSigs(M)) for (const t of out[n].tuples) u.add(t[0]);
    out.__univ = [...u];
    return out;
  }

  function relFrom(spec, arity) {
    if (spec instanceof Rel) return spec;
    const str = Array.isArray(spec) ? spec.join(" ") : String(spec || "");
    const tuples = str
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((x) => x.split("->"));
    const ar = arity || (tuples[0] ? tuples[0].length : 1);
    return new Rel(ar, tuples);
  }
  function arityOf(M, name) {
    const T = sigTable(M);
    if (T.by[name]) return 1;
    if (T.fields[name]) return 1 + T.fields[name].type.cols.length;
    return null;
  }
  // spec: {Sig: 'a b', field: 'a->b'} or {base:{...}, states:[{...}], loop:k}
  function makeInstance(M, spec) {
    const base = spec.states ? spec.base || {} : spec;
    const states = spec.states ? spec.states : [{}];
    const T = sigTable(M);
    const raw = states.map((s) => {
      const st = {};
      for (const sg of M.sigs)
        if (sg.mult === "one" && !sg.sub && !(T.kids[sg.name] || []).length)
          st[sg.name] = new Rel(1, [[sg.name]]);
      for (const src of [base, s])
        for (const k in src) {
          if (k === "loop") continue;
          st[k] = relFrom(src[k], arityOf(M, k));
        }
      return closeState(M, st);
    });
    return {
      states: raw,
      L: raw.length,
      loop: spec.loop != null ? spec.loop : raw.length - 1,
      hand: true,
    };
  }

  /* ---------------- evaluator ---------------- */
  const BUILTIN = {
    plus: (a, b) => a + b,
    add: (a, b) => a + b,
    minus: (a, b) => a - b,
    sub: (a, b) => a - b,
    mul: (a, b) => a * b,
    div: (a, b) => (b === 0 ? 0 : Math.trunc(a / b)),
    rem: (a, b) => (b === 0 ? a : a % b),
  };

  function Ev(inst, defs) {
    this.I = inst;
    this.D = defs || { preds: {}, funs: {} };
    this.depth = 0;
  }
  const P = Ev.prototype;
  P.nx = function (t) {
    return t + 1 < this.I.L ? t + 1 : this.I.loop;
  };
  P.future = function (t) {
    const r = [];
    for (let j = Math.min(t, this.I.loop); j < this.I.L; j++) r.push(j);
    return r;
  };
  P.seq = function (t) {
    const seen = new Set(),
      r = [];
    let c = t;
    while (!seen.has(c)) {
      seen.add(c);
      r.push(c);
      c = this.nx(c);
    }
    return r;
  };
  P.err = function (n, msg, kind) {
    throw new AlloyError(
      msg + (n && n.tk ? ` (line ${n.tk.line}, col ${n.tk.col})` : ""),
      n && n.tk,
      kind || "type",
    );
  };
  P.rel = function (v, n, what) {
    if (v instanceof Rel) return v;
    if (typeof v === "boolean")
      this.err(
        n,
        `${what || "This operand"} is a formula (true/false), but a set or relation is needed here`,
      );
    if (typeof v === "number")
      this.err(
        n,
        `${what || "This operand"} is an integer, but a set or relation is needed here`,
      );
    this.err(n, "Expected a set or relation");
  };
  P.bool = function (v, n) {
    if (typeof v === "boolean") return v;
    this.err(
      n,
      `Expected a formula (something true or false), but this is ${v instanceof Rel ? `a ${v.arity === 1 ? "set" : "relation of arity " + v.arity}` : "an integer"}. Did you mean "some …", "no …" or a comparison?`,
    );
  };
  P.int = function (v, n) {
    if (typeof v === "number") return v;
    if (v instanceof Rel)
      this.err(
        n,
        "Expected an integer here; use #e to count the tuples of a set",
      );
    this.err(n, "Expected an integer here");
  };
  P.same = function (a, b, n, op) {
    if (a.isNone || b.isNone) return;
    if (a.arity !== b.arity)
      this.err(
        n,
        `"${op}" needs both sides to have the same arity, but the left has arity ${a.arity} and the right has arity ${b.arity}`,
      );
  };
  P.lookup = function (name, env, t, n) {
    if (env && name in env) return env[name];
    const st = this.I.states[t];
    if (st[name]) return st[name];
    const d = this.D;
    if (d.funs[name] || d.preds[name]) return this.call(name, [], env, t, n);
    if (name === "this")
      this.err(n, '"this" only exists inside a signature fact or a receiver');
    const known = Object.keys(st).filter((k) => !k.startsWith("__"));
    this.err(
      n,
      `Unknown name "${name}". Names available here: ${known.concat(Object.keys(d.preds), Object.keys(d.funs)).join(", ")}`,
      "name",
    );
  };
  P.isCallable = function (n, env) {
    return (
      n.k === "name" &&
      !(env && n.n in env) &&
      (this.D.funs[n.n] || this.D.preds[n.n] || BUILTIN[n.n]) &&
      !this.I.states[0][n.n]
    );
  };
  P.call = function (name, argNodes, env, t, n, preEval) {
    const vals = preEval || argNodes.map((a) => this.ev(a, env, t));
    if (BUILTIN[name]) {
      if (vals.length !== 2) this.err(n, `${name}[a, b] takes two integers`);
      return BUILTIN[name](this.int(vals[0], n), this.int(vals[1], n));
    }
    const def = this.D.preds[name] || this.D.funs[name];
    const pnames = [];
    for (const d of def.ps) for (const nm of d.names) pnames.push(nm);
    if (pnames.length !== vals.length)
      this.err(
        n,
        `"${name}" takes ${pnames.length} argument${pnames.length === 1 ? "" : "s"} (${pnames.join(", ") || "none"}) but was given ${vals.length}`,
      );
    if (++this.depth > 60)
      this.err(
        n,
        `"${name}" calls itself too deeply (recursion is not allowed in Alloy)`,
      );
    const e2 = Object.create(null);
    pnames.forEach((p, i) => {
      e2[p] = vals[i];
    });
    try {
      return this.D.preds[name]
        ? this.bool(this.ev(def.body, e2, t), def.body)
        : this.ev(def.body, e2, t);
    } finally {
      this.depth--;
    }
  };
  P.join = function (a, b, n) {
    if (a.arity + b.arity - 2 < 1)
      this.err(
        n,
        `The join "a.b" here combines two sets of arity 1, which would give arity 0. In Alloy at least one side of a dot join must be a relation (arity 2 or more)`,
      );
    const idx = new Map();
    for (const t of b.tuples) {
      const k = t[0];
      if (!idx.has(k)) idx.set(k, []);
      idx.get(k).push(t);
    }
    const r = new Rel(a.arity + b.arity - 2);
    for (const x of a.tuples) {
      const last = x[x.length - 1];
      for (const y of idx.get(last) || [])
        r.add(x.slice(0, -1).concat(y.slice(1)));
    }
    return r;
  };
  P.closure = function (r, n) {
    if (r.arity !== 2)
      this.err(
        n,
        `Transitive closure (^ or *) only applies to binary relations, but this has arity ${r.arity}`,
      );
    let c = new Rel(2, r.tuples);
    for (;;) {
      const s = c.size;
      for (const t of this.join(c, r, n).tuples) c.add(t);
      if (c.size === s) return c;
    }
  };
  P.univ = function (t) {
    return new Rel(
      1,
      this.I.states[t].__univ.map((a) => [a]),
    );
  };
  P.enumerate = function (ds, env, t, cb) {
    // cb(env) returns true to stop
    const flat = [];
    for (const d of ds) for (const nm of d.names) flat.push({ nm, d });
    const go = (i, e) => {
      if (i === flat.length) return cb(e);
      const { nm, d } = flat[i];
      const bound = this.rel(
        this.ev(d.bound, e, t),
        d.bound,
        `The bound of "${nm}"`,
      );
      const choices = [];
      if (!d.mult || d.mult === "one")
        for (const tp of bound.tuples) choices.push(new Rel(bound.arity, [tp]));
      else {
        const tps = bound.tuples;
        if (tps.length > 10)
          this.err(d.bound, "Too many subsets to enumerate in this checker");
        for (let m = 0; m < 1 << tps.length; m++) {
          const sub = tps.filter((_, j) => m & (1 << j));
          if (d.mult === "some" && !sub.length) continue;
          if (d.mult === "lone" && sub.length > 1) continue;
          choices.push(new Rel(bound.arity, sub));
        }
      }
      for (const c of choices) {
        if (d.disj) {
          let clash = false;
          for (const other of d.names) {
            if (other === nm) break;
            const ov = e[other];
            if (ov && c.tuples.some((tp) => ov.has(tp))) {
              clash = true;
              break;
            }
          }
          if (clash) continue;
        }
        const e2 = Object.create(e || null);
        e2[nm] = c;
        if (go(i + 1, e2)) return true;
      }
      return false;
    };
    go(0, env || Object.create(null));
  };
  P.ev = function (n, env, t) {
    const S = this;
    switch (n.k) {
      case "num":
        return n.v;
      case "name":
        return S.lookup(n.n, env, t, n);
      case "univ":
        return S.univ(t);
      case "none":
        return new Rel(1, [], true);
      case "iden":
        return new Rel(
          2,
          S.I.states[t].__univ.map((a) => [a, a]),
        );
      case "intset":
        S.err(
          n,
          "Int atoms are not supported by this checker; count with # instead",
        );
      // eslint-disable-next-line no-fallthrough
      case "union":
      case "diff": {
        const A = S.ev(n.a, env, t),
          B = S.ev(n.b, env, t);
        if (typeof A === "number" && typeof B === "number")
          S.err(
            n,
            `In Alloy "${n.k === "union" ? "+" : "-"}" is a set operator, not arithmetic. For integers write ${n.k === "union" ? "plus[a, b]" : "minus[a, b]"}`,
          );
        const a = S.rel(A, n.a),
          b = S.rel(B, n.b);
        S.same(a, b, n, n.k === "union" ? "+" : "-");
        const ar = a.isNone ? b.arity : a.arity;
        if (n.k === "union") return new Rel(ar, a.tuples.concat(b.tuples));
        return new Rel(
          ar,
          a.tuples.filter((x) => !b.has(x)),
        );
      }
      case "inter": {
        const a = S.rel(S.ev(n.a, env, t), n.a),
          b = S.rel(S.ev(n.b, env, t), n.b);
        S.same(a, b, n, "&");
        return new Rel(
          a.isNone ? b.arity : a.arity,
          a.tuples.filter((x) => b.has(x)),
        );
      }
      case "prod": {
        const a = S.rel(S.ev(n.a, env, t), n.a),
          b = S.rel(S.ev(n.b, env, t), n.b);
        const r = new Rel(a.arity + b.arity);
        for (const x of a.tuples) for (const y of b.tuples) r.add(x.concat(y));
        return r;
      }
      case "join": {
        if (S.isCallable(n.b, env)) return S.call(n.b.n, [n.a], env, t, n);
        return S.join(
          S.rel(S.ev(n.a, env, t), n.a),
          S.rel(S.ev(n.b, env, t), n.b),
          n,
        );
      }
      case "box": {
        if (S.isCallable(n.e, env)) return S.call(n.e.n, n.args, env, t, n);
        if (n.e.k === "join" && S.isCallable(n.e.b, env))
          return S.call(n.e.b.n, [n.e.a].concat(n.args), env, t, n);
        let r = S.rel(S.ev(n.e, env, t), n.e);
        for (const a of n.args) r = S.join(S.rel(S.ev(a, env, t), a), r, n);
        return r;
      }
      case "dres": {
        const s = S.rel(S.ev(n.a, env, t), n.a),
          r = S.rel(S.ev(n.b, env, t), n.b);
        if (s.arity !== 1) S.err(n, "The left side of <: must be a set");
        return new Rel(
          r.arity,
          r.tuples.filter((x) => s.has([x[0]])),
        );
      }
      case "rres": {
        const r = S.rel(S.ev(n.a, env, t), n.a),
          s = S.rel(S.ev(n.b, env, t), n.b);
        if (s.arity !== 1) S.err(n, "The right side of :> must be a set");
        return new Rel(
          r.arity,
          r.tuples.filter((x) => s.has([x[x.length - 1]])),
        );
      }
      case "over": {
        const a = S.rel(S.ev(n.a, env, t), n.a),
          b = S.rel(S.ev(n.b, env, t), n.b);
        S.same(a, b, n, "++");
        const dom = new Set(b.tuples.map((x) => x[0]));
        return new Rel(
          a.arity,
          a.tuples.filter((x) => !dom.has(x[0])).concat(b.tuples),
        );
      }
      case "un": {
        const r = S.rel(S.ev(n.e, env, t), n.e);
        if (n.op === "~") {
          if (r.arity !== 2)
            S.err(
              n,
              `Transpose (~) only applies to binary relations, but this has arity ${r.arity}`,
            );
          return new Rel(
            2,
            r.tuples.map((x) => [x[1], x[0]]),
          );
        }
        const c = S.closure(r, n);
        if (n.op === "*") for (const a of S.I.states[t].__univ) c.add([a, a]);
        return c;
      }
      case "prime":
        return S.ev(n.e, env, S.nx(t));
      case "card":
        return S.rel(S.ev(n.e, env, t), n.e, "The operand of #").size;
      case "mult": {
        if (n.op === "set") S.err(n, '"set" is only allowed in declarations');
        const r = S.rel(S.ev(n.e, env, t), n.e, `The operand of "${n.op}"`);
        const c = r.size;
        return n.op === "no"
          ? c === 0
          : n.op === "some"
            ? c > 0
            : n.op === "one"
              ? c === 1
              : c <= 1;
      }
      case "cmp": {
        const A = S.ev(n.a, env, t),
          B = S.ev(n.b, env, t);
        let res;
        if (typeof A === "boolean" || typeof B === "boolean") {
          if (n.op === "=" && typeof A === "boolean" && typeof B === "boolean")
            S.err(
              n,
              'To say two formulas are equivalent use "<=>" (iff), not "="',
            );
          S.err(
            n,
            `"${n.op}" compares sets or integers, but one side is a formula`,
          );
        }
        if (typeof A === "number" || typeof B === "number") {
          const a = S.int(A, n.a),
            b = S.int(B, n.b);
          res =
            n.op === "="
              ? a === b
              : n.op === "<"
                ? a < b
                : n.op === ">"
                  ? a > b
                  : n.op === "=<"
                    ? a <= b
                    : n.op === ">="
                      ? a >= b
                      : S.err(n, '"in" needs sets, not integers');
        } else {
          const a = S.rel(A, n.a),
            b = S.rel(B, n.b);
          if (["<", ">", "=<", ">="].includes(n.op))
            S.err(
              n,
              `"${n.op}" compares integers; to compare sizes write #a ${n.op} #b`,
            );
          S.same(a, b, n, n.op);
          if (n.op === "in") res = a.tuples.every((x) => b.has(x));
          else res = a.size === b.size && a.tuples.every((x) => b.has(x));
        }
        return n.neg ? !res : res;
      }
      case "not":
        return !S.bool(S.ev(n.e, env, t), n.e);
      case "and":
        return S.bool(S.ev(n.a, env, t), n.a) && S.bool(S.ev(n.b, env, t), n.b);
      case "or":
        return S.bool(S.ev(n.a, env, t), n.a) || S.bool(S.ev(n.b, env, t), n.b);
      case "iff":
        return (
          S.bool(S.ev(n.a, env, t), n.a) === S.bool(S.ev(n.b, env, t), n.b)
        );
      case "imp": {
        const a = S.bool(S.ev(n.a, env, t), n.a);
        if (n.c) {
          if (a) return S.ev(n.b, env, t);
          return S.ev(n.c, env, t);
        }
        return !a || S.bool(S.ev(n.b, env, t), n.b);
      }
      case "block": {
        for (const f of n.list) if (!S.bool(S.ev(f, env, t), f)) return false;
        return true;
      }
      case "t1": {
        const f = (j) => S.bool(S.ev(n.e, env, j), n.e);
        switch (n.op) {
          case "always":
            return S.future(t).every(f);
          case "eventually":
            return S.future(t).some(f);
          case "after":
            return f(S.nx(t));
          case "historically": {
            for (let j = 0; j <= t; j++) if (!f(j)) return false;
            return true;
          }
          case "once": {
            for (let j = 0; j <= t; j++) if (f(j)) return true;
            return false;
          }
          case "before":
            return t > 0 && f(t - 1);
        }
        break;
      }
      case "t2": {
        const fa = (j) => S.bool(S.ev(n.a, env, j), n.a),
          fb = (j) => S.bool(S.ev(n.b, env, j), n.b);
        if (n.op === "until" || n.op === "releases") {
          const sq = S.seq(t);
          if (n.op === "until") {
            for (const j of sq) {
              if (fb(j)) return true;
              if (!fa(j)) return false;
            }
            return false;
          }
          for (const j of sq) {
            if (!fb(j)) return false;
            if (fa(j)) return true;
          }
          return true;
        }
        if (n.op === "since") {
          for (let j = t; j >= 0; j--) {
            if (fb(j)) return true;
            if (!fa(j)) return false;
          }
          return false;
        }
        for (let j = t; j >= 0; j--) {
          if (!fb(j)) return false;
          if (fa(j)) return true;
        }
        return true;
      }
      case "quant": {
        if (n.q === "sum") {
          let s = 0;
          S.enumerate(n.ds, env, t, (e) => {
            s += S.int(S.ev(n.body, e, t), n.body);
            return false;
          });
          return s;
        }
        let cnt = 0,
          res = null;
        S.enumerate(n.ds, env, t, (e) => {
          const v = S.bool(S.ev(n.body, e, t), n.body);
          if (n.q === "all" && !v) {
            res = false;
            return true;
          }
          if (n.q === "some" && v) {
            res = true;
            return true;
          }
          if (n.q === "no" && v) {
            res = false;
            return true;
          }
          if (v) cnt++;
          if (n.q === "one" && cnt > 1) {
            res = false;
            return true;
          }
          if (n.q === "lone" && cnt > 1) {
            res = false;
            return true;
          }
          return false;
        });
        if (res !== null) return res;
        return n.q === "all"
          ? true
          : n.q === "some"
            ? false
            : n.q === "no"
              ? true
              : n.q === "one"
                ? cnt === 1
                : cnt <= 1;
      }
      case "compr": {
        let ar = 0;
        const out = [];
        S.enumerate(n.ds, env, t, (e) => {
          if (S.bool(S.ev(n.body, e, t), n.body)) {
            const tp = [];
            for (const d of n.ds)
              for (const nm of d.names) tp.push(...e[nm].tuples[0]);
            ar = tp.length;
            out.push(tp);
          }
          return false;
        });
        if (!ar) {
          ar = 0;
          for (const d of n.ds) ar += d.names.length;
        }
        return new Rel(ar, out);
      }
      case "let": {
        const e2 = Object.create(env || null);
        for (const b of n.binds) e2[b.n] = S.ev(b.e, e2, t);
        return S.ev(n.body, e2, t);
      }
    }
    S.err(n, "Unsupported construct");
  };

  function evaluate(node, inst, defs, env, t) {
    return new Ev(inst, defs).ev(node, env || null, t || 0);
  }

  /* ---------------- random instance generation ---------------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generate(M, seed, opt) {
    opt = opt || {};
    const R = rng(seed),
      T = sigTable(M),
      max = opt.max || 3;
    const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
    const hasVar = M.sigs.some((s) => s.isVar || s.fields.some((f) => f.isVar));
    const L = hasVar ? ri(opt.minStates || 2, opt.maxStates || 4) : 1;
    const loop = hasVar ? ri(0, L - 1) : 0;
    // atoms
    const own = {};
    const ownCount = (s) => {
      if (s.mult === "one") return 1;
      if (s.abstract && (T.kids[s.name] || []).length) return 0;
      if ((T.kids[s.name] || []).length) return ri(0, Math.max(0, max - 1));
      if (s.mult === "lone") return ri(0, 1);
      const c = R() < 0.08 ? 0 : ri(1, max);
      return s.mult === "some" ? Math.max(1, c) : c;
    };
    for (const s of M.sigs)
      if (!s.sub) {
        const c = ownCount(s);
        own[s.name] =
          s.mult === "one"
            ? [s.name]
            : Array.from({ length: c }, (_, i) => s.name + i);
      }
    const all = (name) => {
      const r = new Set(own[name] || []);
      for (const k of T.kids[name] || []) for (const a of all(k)) r.add(a);
      return [...r];
    };
    for (const s of M.sigs)
      if (s.mult === "some" && !s.sub && all(s.name).length === 0) return null;
    const pick = (arr, p) => arr.filter(() => R() < p);
    const states = [];
    const subsAt = {};
    for (let t = 0; t < L; t++) {
      const st = {};
      for (const s of M.sigs)
        if (!s.sub) {
          let atoms = own[s.name];
          if (s.isVar && atoms.length)
            atoms =
              t > 0 && R() < 0.4
                ? states[t - 1].__own[s.name]
                : pick(atoms, 0.6);
          st[s.name] = new Rel(
            1,
            atoms.map((a) => [a]),
          );
        }
      st.__own = {};
      for (const s of M.sigs)
        if (!s.sub) st.__own[s.name] = st[s.name].tuples.map((x) => x[0]);
      states.push(st);
    }
    // close extends, then 'in' subsets
    const closed = states.map((st, t) => {
      const c = {};
      const allAt = (name) => {
        const r = new Set(st[name] ? st[name].tuples.map((x) => x[0]) : []);
        for (const k of T.kids[name] || []) for (const a of allAt(k)) r.add(a);
        return [...r];
      };
      for (const s of M.sigs)
        if (!s.sub)
          c[s.name] = new Rel(
            1,
            allAt(s.name).map((a) => [a]),
          );
      for (const s of M.sigs)
        if (s.sub) {
          const pool = new Set();
          for (const p of s.sub)
            for (const x of c[p] ? c[p].tuples : []) pool.add(x[0]);
          let chosen;
          if (s.isVar || t === 0 || !subsAt[s.name])
            chosen =
              s.isVar && t > 0 && R() < 0.4
                ? subsAt[s.name].filter((a) => pool.has(a))
                : pick([...pool], 0.5);
          else chosen = subsAt[s.name].filter((a) => pool.has(a));
          if (s.mult === "one")
            chosen = pool.size ? [[...pool][ri(0, pool.size - 1)]] : [];
          if (s.mult === "one" && !chosen.length) return null;
          subsAt[s.name] = chosen;
          c[s.name] = new Rel(
            1,
            chosen.map((a) => [a]),
          );
        }
      return c;
    });
    if (closed.some((c) => c === null)) return null;
    // fields
    const domain = (node, c) => {
      try {
        const tmp = {
          states: [Object.assign({}, c, { __univ: [] })],
          L: 1,
          loop: 0,
        };
        return new Ev(tmp)
          .rel(new Ev(tmp).ev(node, null, 0), node)
          .tuples.map((x) => x[0]);
      } catch (e) {
        return [];
      }
    };
    const genField = (f, c, prev) => {
      const owners = c[f.owner].tuples.map((x) => x[0]);
      const cols = f.type.cols.map((n) => domain(n, c));
      const out = new Rel(1 + cols.length);
      if (prev && R() < 0.4) {
        for (const tp of prev.tuples)
          if (
            owners.includes(tp[0]) &&
            tp.slice(1).every((a, i) => cols[i].includes(a))
          )
            out.add(tp);
        return out;
      }
      const dens = [0.25, 0.45, 0.65][ri(0, 2)];
      for (const o of owners) {
        if (cols.length === 1) {
          const m = f.type.mult || "one";
          const pool = cols[0];
          let ch;
          if (m === "one") {
            if (!pool.length) return null;
            ch = [pool[ri(0, pool.length - 1)]];
          } else if (m === "lone")
            ch = pool.length && R() < 0.6 ? [pool[ri(0, pool.length - 1)]] : [];
          else {
            ch = pick(pool, dens);
            if (m === "some") {
              if (!pool.length) return null;
              if (!ch.length) ch = [pool[ri(0, pool.length - 1)]];
            }
          }
          for (const a of ch) out.add([o, a]);
        } else {
          let prod = [[]];
          for (const col of cols)
            prod = prod.flatMap((p) => col.map((a) => p.concat(a)));
          let ch = pick(prod, dens * 0.7);
          const rm = f.type.arrows[f.type.arrows.length - 1].r;
          if (rm === "lone" || rm === "one") {
            const byPre = new Map();
            for (const p of ch) {
              const k = p.slice(0, -1).join(SEP);
              if (!byPre.has(k)) byPre.set(k, p);
            }
            ch = [...byPre.values()];
            if (rm === "one") {
              let pre = [[]];
              for (const col of cols.slice(0, -1))
                pre = pre.flatMap((p) => col.map((a) => p.concat(a)));
              const last = cols[cols.length - 1];
              for (const p of pre)
                if (!byPre.has(p.join(SEP))) {
                  if (!last.length) return null;
                  ch.push(p.concat(last[ri(0, last.length - 1)]));
                }
            }
          }
          for (const p of ch) out.add([o].concat(p));
        }
      }
      return out;
    };
    for (let t = 0; t < L; t++) {
      for (const fname in T.fields) {
        const f = T.fields[fname];
        const isVar = f.isVar || (T.by[f.owner] && T.by[f.owner].isVar);
        if (t > 0 && !isVar) {
          closed[t][fname] = closed[0][fname];
          continue;
        }
        const r = genField(f, closed[t], t > 0 ? closed[t - 1][fname] : null);
        if (!r) return null;
        closed[t][fname] = r;
      }
    }
    const inst = { states: closed.map((c) => closeState(M, c)), L, loop, seed };
    // model facts and signature facts must hold
    const defs = { preds: M.preds, funs: M.funs };
    try {
      for (const f of M.facts)
        if (!evaluate(f.body, inst, defs, null, 0)) return null;
    } catch (e) {
      return null;
    }
    return inst;
  }

  function relStr(r) {
    if (typeof r === "number" || typeof r === "boolean") return String(r);
    if (!r.size) return "{ }";
    return (
      "{ " +
      r.tuples
        .map((t) => t.join("→"))
        .sort()
        .join(", ") +
      " }"
    );
  }

  G.Alloy = {
    Rel,
    AlloyError,
    tokenize,
    parseExpr,
    parseModel,
    evaluate,
    generate,
    makeInstance,
    sigTable,
    canonField,
    show,
    relStr,
    KW,
  };
})(typeof window !== "undefined" ? window : globalThis);
