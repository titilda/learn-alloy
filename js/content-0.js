/* content-0.js — shared models, glossary (hover info boxes) and figures */
window.COURSE = { sections: [], figs: {}, models: {} };
(function (C) {
  const M = C.models;
  M.family = `abstract sig Person { parent: set Person }
sig Man, Woman extends Person {}
one sig Me in Person {}`;
  M.fs = `abstract sig Object {}
sig File extends Object {}
sig Dir extends Object { contents: set Object }
one sig Root extends Dir {}`;
  M.uni = `sig Prof {}
sig Course { prereq: set Course, taughtBy: one Prof }
sig Student { takes: set Course }`;
  M.graph = `sig Node { edges: set Node }`;
  M.staff = `sig Person {}
sig Student in Person {}
sig Employee in Person {}`;
  M.trash = `sig File {}
var sig Trash in File {}`;
  M.trash2 = `sig File {}
var sig Trash in File {}
var sig Shared in File {}`;
  M.light = `abstract sig Color {}
one sig Red, Yellow, Green extends Color {}
one sig Light { var color: one Color }`;
  M.online = `sig User {}
var sig Online in User {}`;

  /* Glossary: every keyword/operator that gets a hover box in code snippets.
     a = the concept anchor the "Read more" link jumps to. */
  C.glossary = {
    sig: {
      d: "Declares a signature: a set of atoms of one kind, like Person or File. Each atom is an indivisible, unnamed thing.",
      a: "signatures",
    },
    abstract: {
      d: "An abstract signature has no atoms of its own: every atom belongs to one of the signatures that extend it.",
      a: "signatures",
    },
    extends: {
      d: "Declares a subset. Signatures that extend the same parent are disjoint from each other.",
      a: "signatures",
    },
    in: {
      d: "Subset. In a formula, a in b says every tuple of a is also in b. In a declaration, sig A in B makes A a (possibly overlapping) subset of B.",
      a: "setops",
    },
    enum: {
      d: "Shorthand for an abstract signature with one singleton signature per value: enum Color { Red, Green }.",
      a: "signatures",
    },
    one: {
      d: "Exactly one. As a multiplicity (one sig, f: one T), as a test (one e: e has exactly one tuple) or as a quantifier (one x: S | …).",
      a: "fields",
    },
    lone: {
      d: 'Zero or one ("less than or equal to one"). Used in declarations, as a test (lone e) and as a quantifier.',
      a: "fields",
    },
    some: {
      d: "At least one. As a test, some e says e is non-empty; as a quantifier, some x: S | f says f holds for at least one x.",
      a: "quantifiers",
    },
    no: {
      d: "None. As a test, no e says e is empty; as a quantifier, no x: S | f says f holds for no x.",
      a: "quantifiers",
    },
    set: {
      d: "Any number (zero or more). Used in field and parameter declarations: f: set T.",
      a: "fields",
    },
    all: {
      d: "Universal quantifier: all x: S | f holds when f is true for every atom x of S.",
      a: "quantifiers",
    },
    disj: {
      d: "Makes the variables declared together distinct: all disj a, b: S | … only considers a ≠ b.",
      a: "quantifiers",
    },
    fact: {
      d: "A constraint that always holds. The Analyzer only ever shows instances where every fact is true.",
      a: "facts",
    },
    pred: {
      d: "A named, reusable formula with parameters. It is true or false; nothing is enforced until you call it or run it.",
      a: "preds-funs",
    },
    fun: {
      d: "A named expression with parameters that returns a set or relation, like a function in a programming language.",
      a: "preds-funs",
    },
    assert: {
      d: "A property you believe follows from your facts. It is not enforced: you ask the Analyzer to check it.",
      a: "analysis",
    },
    check: {
      d: "Searches for a counterexample to an assertion within the scope. Finding one means the assertion is false.",
      a: "analysis",
    },
    run: {
      d: "Searches for an instance that satisfies the facts (and the predicate, if given) within the scope.",
      a: "analysis",
    },
    for: {
      d: "Starts a scope: the maximum number of atoms per signature, e.g. run show for 3.",
      a: "analysis",
    },
    but: {
      d: "Overrides the default scope for specific signatures: for 3 but 5 File.",
      a: "analysis",
    },
    exactly: {
      d: "Fixes a scope exactly instead of as a maximum: for 4 but exactly 2 Dir.",
      a: "analysis",
    },
    steps: {
      d: "Bounds the length of traces explored in a temporal model: for 3 but 1..10 steps.",
      a: "mutable",
    },
    let: {
      d: "Names a sub-expression to avoid repeating it: let p = x.parent | …",
      a: "cardinality",
    },
    iden: {
      d: "The identity relation: every atom paired with itself.",
      a: "relations",
    },
    univ: { d: "The set of all atoms in the instance.", a: "relations" },
    none: { d: "The empty set.", a: "relations" },
    not: {
      d: "Negation of a formula (also written !). Also used in negated tests: a not in b, a not = b.",
      a: "formulas",
    },
    and: {
      d: "Conjunction (also &&). Formulas on separate lines inside braces are joined with and implicitly.",
      a: "formulas",
    },
    or: { d: "Disjunction (also ||).", a: "formulas" },
    implies: {
      d: "Implication (also =>). a implies b else c is an if-then-else between formulas.",
      a: "formulas",
    },
    else: {
      d: "Used with implies: a implies b else c means (a and b) or (not a and c).",
      a: "formulas",
    },
    iff: {
      d: "If and only if (also <=>): both sides are true or both are false.",
      a: "formulas",
    },
    var: {
      d: "Marks a signature or field as mutable in Alloy 6: its value may change from one state of a trace to the next.",
      a: "mutable",
    },
    always: {
      d: "Temporal: always f holds when f is true now and in every future state.",
      a: "temporal",
    },
    eventually: {
      d: "Temporal: eventually f holds when f is true now or in some future state.",
      a: "temporal",
    },
    after: {
      d: "Temporal: after f holds when f is true in the next state.",
      a: "temporal",
    },
    until: {
      d: "Temporal: a until b holds when b becomes true at some point and a holds in every state before that.",
      a: "temporal",
    },
    releases: {
      d: "Temporal: a releases b means b holds up to and including the first state where a holds (or forever if a never holds).",
      a: "temporal",
    },
    historically: {
      d: "Past temporal: historically f holds when f was true in every state up to now.",
      a: "temporal",
    },
    once: {
      d: "Past temporal: once f holds when f was true in some state up to now.",
      a: "temporal",
    },
    before: {
      d: "Past temporal: before f holds when f was true in the previous state (false in the first state).",
      a: "temporal",
    },
    since: {
      d: "Past temporal: a since b holds when b was true at some point and a has held in every state after it, up to now.",
      a: "temporal",
    },
    plus: {
      d: "Integer addition: plus[a, b] or a.plus[b]. In Alloy + is set union, not addition.",
      a: "cardinality",
    },
    minus: {
      d: "Integer subtraction: minus[a, b]. In Alloy - is set difference.",
      a: "cardinality",
    },
    mul: { d: "Integer multiplication: mul[a, b].", a: "cardinality" },
    div: { d: "Integer division (truncates): div[a, b].", a: "cardinality" },
    open: {
      d: "Imports a module, e.g. open util/ordering[State].",
      a: "events",
    },
    module: { d: "Names the current file as a module.", a: "intro" },
    ".": {
      d: "Dot join: matches the last column of the left relation with the first column of the right and drops both. x.parent = the parents of x.",
      a: "join",
    },
    "[": {
      d: "Box join: r[x] is the same as x.r, but binds more loosely. For predicates and functions it passes arguments: p[a, b].",
      a: "join",
    },
    "->": {
      d: "Arrow (product): A -> B pairs every atom of A with every atom of B. In field types it can carry multiplicities: A -> lone B.",
      a: "setops",
    },
    "~": {
      d: "Transpose: flips a binary relation. ~parent maps each parent to their children.",
      a: "closure",
    },
    "^": {
      d: "Transitive closure: ^r follows r one or more times. x.^parent = all ancestors of x.",
      a: "closure",
    },
    "*": {
      d: "Reflexive transitive closure: *r = ^r + iden, i.e. zero or more steps.",
      a: "closure",
    },
    "+": {
      d: "Union of two sets or relations of the same arity.",
      a: "setops",
    },
    "-": {
      d: "Difference: tuples of the left that are not in the right.",
      a: "setops",
    },
    "&": { d: "Intersection: tuples in both sides.", a: "setops" },
    "++": {
      d: "Override: r ++ s is s, plus the tuples of r whose first atom is not in the domain of s. Handy for updates.",
      a: "closure",
    },
    "<:": {
      d: "Domain restriction: S <: r keeps the tuples of r whose first atom is in S.",
      a: "closure",
    },
    ":>": {
      d: "Range restriction: r :> S keeps the tuples of r whose last atom is in S.",
      a: "closure",
    },
    "#": {
      d: "Cardinality: #e is the number of tuples in e.",
      a: "cardinality",
    },
    "'": {
      d: "Prime: e' is the value of e in the next state of the trace (Alloy 6).",
      a: "mutable",
    },
    "=": {
      d: "Equality of two sets or relations (same tuples), or of two integers.",
      a: "setops",
    },
    "|": {
      d: "Separates quantifier or comprehension declarations from the body: all x: S | f.",
      a: "quantifiers",
    },
  };
  C.glossary["!"] = C.glossary.not;
  C.glossary["&&"] = C.glossary.and;
  C.glossary["||"] = C.glossary.or;
  C.glossary["=>"] = C.glossary.implies;
  C.glossary["<=>"] = C.glossary.iff;

  /* Figures (rendered by app.js) */
  const F = C.figs;
  F.hero = {
    type: "inst",
    model: `abstract sig Person { parent: set Person }
one sig Ann, Bob, Cid, Dee, Eve, Fay extends Person {}`,
    inst: { parent: "Ann->Cid Ann->Dee Bob->Cid Bob->Dee Cid->Eve Dee->Fay" },
  };
  F.flow = {
    type: "steps",
    items: [
      ["Model", "signatures, fields, facts"],
      ["Command", "run a predicate or check an assertion, with a scope"],
      [
        "Analyzer",
        "translates to SAT and searches every structure up to the scope",
      ],
      [
        "Result",
        "an instance (run) or a counterexample (check), drawn as a graph",
      ],
    ],
  };
  F.family = {
    type: "inst",
    model: M.family,
    inst: {
      Man: "Man0 Man1",
      Woman: "Woman0 Woman1",
      Me: "Man0",
      parent: "Man0->Man1 Man0->Woman1 Woman0->Man1 Woman0->Woman1",
    },
    cap: "One possible instance of the family model. Man0 is also <b>Me</b>; arrows are tuples of <code>parent</code> (child → parent).",
  };
  F.hier = {
    type: "tree",
    root: "Person",
    note: "abstract",
    kids: [
      { n: "Man", note: "extends" },
      { n: "Woman", note: "extends" },
    ],
    side: { n: "Me", note: "one sig … in Person" },
    cap: "<code>Man</code> and <code>Woman</code> split <code>Person</code> into disjoint parts with nothing left over (because Person is abstract). <code>Me</code> is a subset that may overlap either.",
  };
  F.fs = {
    type: "inst",
    model: M.fs,
    inst: {
      Dir: "Dir0 Dir1",
      File: "File0 File1",
      contents: "Root->Dir0 Root->File0 Dir0->Dir1 Dir1->File1",
    },
    cap: "A file-system instance. <code>contents</code> is a binary relation from directories to the objects inside them.",
  };
  F.mult = { type: "mult" };
  F.table = {
    type: "reltable",
    rows: [
      ["Person", "unary (arity 1)", "{ (Ann), (Bob), (Cid) }"],
      ["parent", "binary (arity 2)", "{ (Ann, Cid), (Bob, Cid) }"],
      ["Me", "unary, one tuple", "{ (Ann) }"],
      ["grade", "ternary (arity 3)", "{ (Algo, Ann, A), (Algo, Bob, B) }"],
      ["none", "empty", "{ }"],
      ["iden", "binary", "{ (Ann, Ann), (Bob, Bob), (Cid, Cid) }"],
    ],
  };
  F.venn = { type: "venn" };
  F.join = {
    type: "join",
    a: { name: "Me.parent", t: [["Ann"], ["Bob"]] },
    b: {
      name: "parent",
      t: [
        ["Ann", "Cid"],
        ["Bob", "Dee"],
        ["Cid", "Eve"],
        ["Eve", "Fay"],
      ],
    },
  };
  F.join2 = {
    type: "join",
    a: {
      name: "parent",
      t: [
        ["Ann", "Cid"],
        ["Bob", "Dee"],
        ["Cid", "Eve"],
      ],
    },
    b: {
      name: "parent",
      t: [
        ["Ann", "Cid"],
        ["Bob", "Dee"],
        ["Cid", "Eve"],
      ],
    },
  };
  F.closure = {
    type: "inst",
    model: F.hero.model,
    inst: F.hero.inst,
    hl: "Ann.^parent",
    hlFrom: "Ann",
    cap: "Highlighted: <code>Ann.^parent</code>, everyone reachable from Ann by following <code>parent</code> one or more times.",
  };
  F.quant = {
    type: "inst",
    model: M.uni,
    inst: {
      Prof: "Prof0",
      Course: "Course0 Course1 Course2",
      Student: "Student0 Student1",
      prereq: "Course2->Course1 Course1->Course0",
      taughtBy: "Course0->Prof0 Course1->Prof0 Course2->Prof0",
      takes: "Student0->Course0 Student0->Course1 Student1->Course0",
    },
    cap: "A university instance. Try the formulas in the text against it: <code>all s: Student | some s.takes</code> is true here, <code>some c: Course | no takes.c</code> is true too (Course2).",
  };
  F.trace = {
    type: "inst",
    model: M.trash,
    inst: {
      base: { File: "File0 File1" },
      states: [
        { Trash: "" },
        { Trash: "File0" },
        { Trash: "File0 File1" },
        { Trash: "File1" },
      ],
      loop: 1,
    },
    cap: "A trace is an infinite sequence of states, shown as a lasso: after state 3 it loops back to state 1. Only <code>Trash</code> changes; <code>File</code> is constant.",
  };
  F.ltl = { type: "ltl" };
  F.analysis = { type: "scope" };
})(window.COURSE);
