/* content-2.js — Sections 3 (logic), 4 (paragraphs & analysis), 5 (time) */
(function (C) {
  const M = C.models;
  const pre = (s) => '<pre class="al">' + s + "</pre>";

  /* =================== SECTION 3 =================== */
  C.sections.push({
    id: "logic",
    title: "Logic: formulas and quantifiers",
    blurb:
      "Turning expressions into constraints: multiplicity tests, connectives, quantifiers, counting and comprehensions.",
    concepts: [
      {
        id: "formulas",
        title: "Formulas, multiplicity tests and connectives",
        html: `
<p>An <b>expression</b> denotes a relation; a <b>formula</b> is true or false. You get formulas from comparisons (<code>in</code>, <code>=</code>) and from <b>multiplicity tests</b> on any expression:</p>
<pre class="al">some e    -- e has at least one tuple
no e      -- e is empty
one e     -- e has exactly one tuple
lone e    -- e has at most one tuple</pre>
<p>Combine formulas with the usual connectives. Each has a word form and a symbol form:</p>
<pre class="al">not f      !f
f and g    f && g
f or g     f || g
f implies g          f => g
f implies g else h   -- if f then g, otherwise h
f iff g    f <=> g</pre>
<p>A few graph properties for <code>sig Node { edges: set Node }</code>, written without quantifiers:</p>
<pre class="al">no iden & edges          -- no self-loops
edges = ~edges           -- symmetric (undirected)
no iden & ^edges         -- acyclic
Node -> Node in *edges   -- strongly connected (every node reaches every node)</pre>
<p>Precedence, from loosest to tightest: <code>||</code>, <code><=></code>, <code>=></code>, <code>&&</code>, <code>!</code>, comparisons, multiplicity tests, then the relational operators. When in doubt, add parentheses.</p>`,
        ex: [
          {
            id: "l1",
            kind: "formula",
            level: 1,
            model: M.graph,
            q: "For <code>sig Node { edges: set Node }</code>: there are <b>no self-loops</b> (no node has an edge to itself).",
            answer: "no iden & edges",
            mistakes: [
              {
                a: "no edges",
                msg: "That forbids every edge, not only self-loops.",
              },
            ],
            hint: "Self-loops are exactly the pairs that edges shares with iden.",
          },
          {
            id: "l2",
            kind: "formula",
            level: 2,
            model: M.graph,
            q: "The graph is <b>undirected</b>: whenever there is an edge from a to b there is also one from b to a.",
            answer: "edges = ~edges",
            mistakes: [
              {
                a: "edges = iden",
                msg: "That forces every node to have exactly a self-loop.",
              },
            ],
            hint: "Compare edges with its transpose.",
          },
          {
            id: "l3",
            kind: "formula",
            level: 3,
            model: M.graph,
            q: "If the graph has <b>any</b> edge, then some node has no outgoing edge (a sink). Otherwise (no edges at all) there must be exactly one node. Use <code>implies … else</code>.",
            answer: "some edges implies some Node - edges.Node else one Node",
            mistakes: [
              {
                a: "some edges implies some Node - edges.Node",
                msg: "You forgot the else part: with no edges, the number of nodes is unconstrained in your version.",
              },
              {
                a: "some edges implies some Node - Node.edges else one Node",
                msg: "<code>Node.edges</code> is the set of nodes with an <b>incoming</b> edge. Sinks are the nodes not in <code>edges.Node</code> (nodes with an outgoing edge).",
              },
            ],
            hint: "edges.Node = nodes that have an outgoing edge.",
          },
        ],
      },
      {
        id: "quantifiers",
        title: "Quantifiers: all, some, no, one, lone",
        html: `
<p>A quantifier binds a variable to each atom of a set in turn:</p>
<pre class="al">all s: Student | some s.takes        -- every student takes a course
some c: Course | no takes.c          -- some course has no students
no c: Course | c in c.^prereq        -- no course requires itself
one p: Prof | Course in taughtBy.p   -- exactly one professor teaches everything
lone s: Student | #s.takes > 3        -- at most one student is overloaded</pre>
<div class="fig" data-fig="quant"></div>
<p>Several variables can share a declaration. Add <code>disj</code> to make them distinct, which is almost always what "two different…" means:</p>
<pre class="al">all disj a, b: Student | a.takes != b.takes   -- no two students take the same set
all a, b: Student | a.takes != b.takes        -- false whenever there is a student! (a = b is included)</pre>
<p>Quantifier order matters. <code>all s: Student | some c: Course | …</code> lets each student pick their own course; <code>some c: Course | all s: Student | …</code> needs one course that works for everybody. And over an empty set, <code>all</code> is trivially true while <code>some</code> is false.</p>
<p>The body extends as far right as possible, so <code>all x: S | p and q</code> means <code>all x: S | (p and q)</code>.</p>`,
        ex: [
          {
            id: "q1",
            kind: "formula",
            level: 1,
            model: M.uni,
            q: "Using the university model (<code>sig Prof {}</code>, <code>sig Course { prereq: set Course, taughtBy: one Prof }</code>, <code>sig Student { takes: set Course }</code>): <b>every course</b> is taken by at least one student.",
            answer: "all c: Course | some takes.c",
            mistakes: [
              {
                a: "all c: Course | some c.takes",
                msg: "<code>c.takes</code> is always empty: <code>takes</code> starts at a Student, not a Course. The students taking c are <code>takes.c</code>.",
              },
              {
                a: "all s: Student | some s.takes",
                msg: "That says every student takes a course, which is the other direction.",
              },
            ],
            hint: "takes.c = students taking c.",
          },
          {
            id: "q2",
            kind: "formula",
            level: 2,
            model: M.uni,
            q: "No course is its own prerequisite, <b>directly or indirectly</b>.",
            answer: "all c: Course | c not in c.^prereq",
            mistakes: [
              {
                a: "all c: Course | c not in c.prereq",
                msg: "This only forbids direct self-prerequisites. A cycle c1 → c2 → c1 is still allowed.",
              },
              {
                a: "all c: Course | c not in c.*prereq",
                msg: "<code>*</code> includes c itself, so this is false for every course.",
              },
            ],
            hint: "Indirectly = closure.",
          },
          {
            id: "q3",
            kind: "formula",
            level: 3,
            model: M.uni,
            q: "Any two <b>different</b> students take different sets of courses.",
            answer: "all disj s1, s2: Student | s1.takes != s2.takes",
            mistakes: [
              {
                a: "all s1, s2: Student | s1.takes != s2.takes",
                msg: "Without <code>disj</code>, s1 and s2 can be the same student, and a student always takes the same courses as themselves: this is false whenever a student exists.",
              },
              {
                a: "no disj s1, s2: Student | some s1.takes & s2.takes",
                msg: 'That forbids any shared course, which is much stronger than "different sets".',
              },
            ],
            hint: "disj, and compare the two sets with !=.",
          },
        ],
      },
      {
        id: "cardinality",
        title: "Counting, integers, let and comprehensions",
        html: `
<p><code>#e</code> counts the tuples of <code>e</code> and gives an integer, which you compare with <code>=</code>, <code><</code>, <code>></code>, <code>=<</code> (note the order) and <code>>=</code>.</p>
<pre class="al">all s: Student | #s.takes =< 4
#Prof > 1
all p: Prof | mul[#taughtBy.p, 2] =< #Course   -- nobody teaches more than half</pre>
<p>Watch out: <code>+</code> and <code>-</code> are set operators. For arithmetic use <code>plus[a, b]</code>, <code>minus[a, b]</code>, <code>mul</code>, <code>div</code>, <code>rem</code>. Integers are bounded (by default from −8 to 7) and overflow silently unless you forbid it in the Analyzer options, so keep the numbers small.</p>
<p><code>let</code> names a sub-expression, and a <b>set comprehension</b> builds a set from a condition:</p>
<pre class="al">let busy = { s: Student | #s.takes > 2 } |
  all s: busy | some s.takes.prereq

{ c: Course | no c.prereq }            -- introductory courses
{ s: Student, c: Course | c in s.takes.prereq }   -- a binary relation</pre>`,
        ex: [
          {
            id: "n1",
            kind: "formula",
            level: 1,
            model: M.uni,
            gen: { max: 4 },
            q: "Every student takes between 1 and 3 courses (inclusive).",
            answer: "all s: Student | #s.takes >= 1 and #s.takes =< 3",
            mistakes: [
              {
                a: "all s: Student | #s.takes > 1 and #s.takes < 3",
                msg: "Inclusive bounds: use <code>>=</code> and <code>=<</code>. Your version only allows exactly 2.",
              },
            ],
            hint: 'Alloy writes "less or equal" as =<.',
          },
          {
            id: "n2",
            kind: "expr",
            level: 2,
            model: M.uni,
            gen: { max: 4 },
            q: "The set of courses taken by <b>more than two</b> students.",
            answer: "{ c: Course | #takes.c > 2 }",
            mistakes: [
              {
                a: "{ c: Course | #takes.c >= 2 }",
                msg: '"More than two" excludes exactly two.',
              },
            ],
            hint: "A comprehension with a # test.",
          },
          {
            id: "n3",
            kind: "formula",
            level: 3,
            model: M.uni,
            gen: { max: 4 },
            q: "<b>No professor teaches more than half</b> of all courses. Remember that <code>+</code> is not addition.",
            answer: "all p: Prof | mul[#taughtBy.p, 2] =< #Course",
            mistakes: [
              {
                a: "all p: Prof | #taughtBy.p < #Course",
                msg: 'That only says "not all of them". Compare twice the count with the total.',
              },
              {
                a: "all p: Prof | mul[#taughtBy.p, 2] < #Course",
                msg: 'Exactly half is allowed ("not more than half"), so use <code>=<</code>.',
              },
            ],
            hint: "2 × (courses of p) ≤ #Course. taughtBy.p is the set of courses taught by p.",
          },
        ],
      },
    ],
    test: [
      {
        id: "t3-1",
        kind: "formula",
        model: M.graph,
        q: "The graph (<code>sig Node { edges: set Node }</code>) is <b>acyclic</b>: no node can reach itself by following one or more edges.",
        answer: "no iden & ^edges",
        mistakes: [
          {
            a: "no iden & edges",
            msg: "That only forbids self-loops; longer cycles remain possible.",
          },
        ],
        hint: "A cycle through n puts (n, n) in ^edges.",
      },
      {
        id: "t3-2",
        kind: "formula",
        model: M.graph,
        q: "The graph is <b>strongly connected</b>: every node can reach every node (itself included, by zero steps).",
        answer: "all n: Node | Node in n.*edges",
        mistakes: [
          {
            a: "all n: Node | Node in n.^edges",
            msg: '<code>^</code> needs at least one step, so a node with no cycle through it can\u2019t "reach itself". The task allows zero steps.',
          },
          {
            a: "all n: Node | some n.edges",
            msg: "Having an outgoing edge is much weaker than reaching every node.",
          },
        ],
        hint: "Reflexive closure from each node must cover Node.",
      },
      {
        id: "t3-3",
        kind: "formula",
        model: M.graph,
        q: "There is <b>exactly one</b> node from which every node is reachable (by zero or more steps).",
        answer: "one r: Node | Node in r.*edges",
        mistakes: [
          {
            a: "some r: Node | Node in r.*edges",
            msg: "You allow several such roots; the task says exactly one.",
          },
        ],
        hint: "one quantifier.",
      },
      {
        id: "t3-4",
        kind: "formula",
        model: M.graph,
        q: "The edges form a <b>forest</b> with a single tree: acyclic, every node has <b>at most one</b> incoming edge, and <b>exactly one</b> node has no incoming edge.",
        answer:
          "no iden & ^edges and (all n: Node | lone edges.n) and (one n: Node | no edges.n)",
        mistakes: [
          {
            a: "no iden & ^edges and (all n: Node | lone n.edges) and (one n: Node | no edges.n)",
            msg: '<code>n.edges</code> is the outgoing edges; "incoming" is <code>edges.n</code>.',
          },
        ],
        hint: "edges.n = nodes pointing to n.",
      },
      {
        id: "t3-5",
        kind: "formula",
        model: M.uni,
        q: "Every student who takes a course also takes <b>all of its direct prerequisites</b>.",
        answer: "all s: Student | s.takes.prereq in s.takes",
        mistakes: [
          {
            a: "all s: Student | s.takes in s.takes.prereq",
            msg: "The subset is the wrong way round.",
          },
        ],
        hint: "s.takes.prereq is the set of prerequisites of s\u2019s courses.",
      },
      {
        id: "t3-6",
        kind: "formula",
        model: M.uni,
        q: "<b>Some</b> professor teaches <b>every</b> course.",
        answer: "some p: Prof | Course = taughtBy.p",
        mistakes: [
          {
            a: "all c: Course | some c.taughtBy",
            msg: "Every course has a teacher already (the field is one). You need one professor for all courses.",
          },
        ],
        hint: "taughtBy.p = courses taught by p.",
      },
      {
        id: "t3-7",
        kind: "mc",
        q: "For a binary relation <code>r</code> on <code>S</code>, what is the difference between (A) <code>all x: S | some y: S | x->y in r</code> and (B) <code>some y: S | all x: S | x->y in r</code>?",
        options: [
          {
            t: "They are equivalent.",
            why: "Swapping all and some changes the meaning.",
          },
          {
            t: "A: every x has some successor. B: one y is a successor of every x. B implies A, but not the reverse.",
            ok: true,
            why: "In A each x chooses its own y.",
          },
          {
            t: "A implies B, but not the reverse.",
            why: "Backwards: a common successor for all is stronger.",
          },
          {
            t: "B is a syntax error.",
            why: "Nested quantifiers in any order are legal.",
          },
        ],
        hint: "Who gets to choose y?",
      },
      {
        id: "t3-8",
        kind: "mc",
        q: "What are the values of <code>all x: none | p[x]</code> and <code>some x: none | p[x]</code>?",
        options: [
          {
            t: "true and false",
            ok: true,
            why: "all over an empty set is vacuously true; some needs a witness.",
          },
          { t: "false and false", why: "all over nothing is true." },
          { t: "true and true", why: "some over nothing is false." },
          {
            t: "An error: you can\u2019t quantify over none.",
            why: "You can.",
          },
        ],
        hint: "Vacuous truth.",
      },
      {
        id: "t3-9",
        kind: "formula",
        model: M.uni,
        q: "<b>Exactly two</b> students take no course at all.",
        answer: "#{ s: Student | no s.takes } = 2",
        mistakes: [
          {
            a: "some disj a, b: Student | no a.takes and no b.takes",
            msg: '"At least two", not "exactly two": a third idle student is still allowed.',
          },
        ],
        hint: "Count a comprehension.",
      },
      {
        id: "t3-10",
        kind: "mc",
        q: "Given <code>sig S { f: one T }</code>, what does <code>no disj a, b: S | a.f = b.f</code> say?",
        options: [
          {
            t: "f is injective: different S atoms map to different T atoms.",
            ok: true,
            why: "No two distinct atoms share an image.",
          },
          {
            t: "f is surjective: every T is used.",
            why: "That would be T in S.f.",
          },
          {
            t: "S has at most one atom.",
            why: "Only if T is very small; in general it says f is injective.",
          },
          {
            t: "Nothing: it is always true.",
            why: "Two atoms mapping to the same T make it false.",
          },
        ],
        hint: "No pair of distinct atoms…",
      },
      {
        id: "t3-11",
        kind: "formula",
        model: M.uni,
        q: "No two <b>different</b> courses taught by the <b>same</b> professor are direct prerequisites of one another.",
        answer:
          "all disj c1, c2: Course | c1.taughtBy = c2.taughtBy implies c2 not in c1.prereq",
        mistakes: [
          {
            a: "all c1, c2: Course | c1.taughtBy = c2.taughtBy implies c2 not in c1.prereq",
            msg: "Without <code>disj</code> you also forbid a course being its own prerequisite. The task is about two different courses.",
          },
        ],
        hint: "Ranging over all ordered pairs with disj covers both directions.",
      },
      {
        id: "t3-12",
        kind: "mc",
        q: "What is the difference between <code>one x: S | p[x]</code> and <code>lone x: S | p[x]</code>?",
        options: [
          {
            t: "one requires exactly one witness; lone allows zero or one.",
            ok: true,
            why: "lone = at most one.",
          },
          {
            t: "They are the same.",
            why: "They differ when no x satisfies p.",
          },
          { t: "lone requires at least one.", why: "That is some." },
          {
            t: "one checks p for one random x.",
            why: "Quantifiers range over all atoms.",
          },
        ],
        hint: "Same words as the multiplicities.",
      },
      {
        id: "t3-13",
        kind: "formula",
        model: M.uni,
        gen: { max: 4 },
        q: "There is a <b>unique most popular</b> course: one course taken by strictly more students than every other course.",
        answer: "one c: Course | all d: Course - c | #takes.d < #takes.c",
        hint: "Quantify over the other courses: Course - c.",
      },
      {
        id: "t3-14",
        kind: "formula",
        model: M.graph,
        q: "Every node with an outgoing edge has <b>exactly one</b> outgoing edge, and at least one node has none.",
        answer:
          "(all n: Node | some n.edges implies one n.edges) and some n: Node | no n.edges",
        mistakes: [
          {
            a: "all n: Node | one n.edges",
            msg: "That forces every node to have an outgoing edge.",
          },
        ],
        hint: "Parenthesise the first quantifier so the second part is not swallowed by its body.",
      },
    ],
  });

  /* =================== SECTION 4 =================== */
  C.sections.push({
    id: "paras",
    title: "Paragraphs: facts, predicates, functions and assertions",
    blurb:
      "Organising constraints into named, reusable pieces and asking the Analyzer the right questions.",
    concepts: [
      {
        id: "facts",
        title: "Facts: constraints that always hold",
        html: `
<p>A <code>fact</code> is a constraint the Analyzer must respect: it will only ever show you instances where every fact is true. Formulas on separate lines inside the braces are joined with <code>and</code>.</p>
${pre(
  M.fs +
    `

fact Tree {
  no contents.Root                        -- the root is in no directory
  all o: Object - Root | one contents.o   -- everything else is in exactly one
  no d: Dir | d in d.^contents            -- no directory contains itself
}`,
)}
<p>A constraint can also be attached to a signature. Inside a <b>signature fact</b>, fields refer implicitly to <code>this</code>:</p>
<pre class="al">sig Dir extends Object { contents: set Object } { this not in contents }
-- same as: fact { all d: Dir | d not in d.contents }</pre>
<p>Facts are powerful and dangerous: a fact that is too strong silently removes the instances that would have shown you a bug. Keep facts for things that are true <i>by definition</i> of the domain, and put the properties you hope for in assertions.</p>`,
        ex: [
          {
            id: "fa1",
            kind: "formula",
            level: 1,
            model: M.fs,
            q:
              "File-system model:" +
              pre(M.fs) +
              "Write a fact: <code>Root</code> is not inside any directory.",
            answer: "no contents.Root",
            mistakes: [
              {
                a: "no Root.contents",
                msg: 'That says the root is empty. You want "nobody contains Root": <code>contents.Root</code>.',
              },
            ],
            hint: "contents.Root = directories containing Root.",
          },
          {
            id: "fa2",
            kind: "formula",
            level: 2,
            model: M.fs,
            q: "Every object <b>except the root</b> is inside <b>exactly one</b> directory.",
            answer: "all o: Object - Root | one contents.o",
            mistakes: [
              {
                a: "all o: Object | one contents.o",
                msg: "You included Root, which then must have a parent too.",
              },
              {
                a: "all o: Object - Root | some contents.o",
                msg: '"Exactly one" rules out objects in two directories; some allows that.',
              },
            ],
            hint: "Quantify over Object - Root.",
          },
          {
            id: "fa3",
            kind: "formula",
            level: 3,
            model: M.fs,
            q: "The file system is <b>rooted and acyclic</b>: every object is reachable from <code>Root</code> (Root itself counts), and no directory contains itself directly or indirectly.",
            answer: "Object in Root.*contents and no d: Dir | d in d.^contents",
            mistakes: [
              {
                a: "Object in Root.^contents and no d: Dir | d in d.^contents",
                msg: "Root is not in <code>Root.^contents</code> unless there is a cycle, so with acyclicity your fact is unsatisfiable. Use <code>*</code>.",
              },
              {
                a: "Object in Root.*contents",
                msg: "Reachability alone still allows cycles.",
              },
            ],
            hint: "Two parts: reachability with *, acyclicity with ^.",
          },
        ],
      },
      {
        id: "preds-funs",
        title: "Predicates and functions",
        html: `
<p>A <code>pred</code> is a named formula with parameters. It is not enforced: it is true or false for each choice of arguments, and you call it like <code>isEmpty[d]</code> or <code>d.isEmpty</code>. A <code>fun</code> is a named <b>expression</b>: it returns a set or relation.</p>
<pre class="al">pred isEmpty[d: Dir] { no d.contents }

fun files[d: Dir]: set File { d.^contents & File }

pred canTake[s: Student, c: Course] {
  c not in s.takes           -- not already taking it
  c.prereq in s.takes        -- has every prerequisite
}

run { some d: Dir | isEmpty[d] and some files[Root] } for 3</pre>
<p><code>run</code> on a predicate asks for an instance where it is true, which is how you explore a model and confirm that your constraints allow the situations you expect.</p>`,
        ex: [
          {
            id: "p1",
            kind: "para",
            level: 1,
            model: M.fs,
            target: "isEmpty",
            q: "Write <code>pred isEmpty[d: Dir]</code>, true when directory <code>d</code> contains nothing.",
            answer: "pred isEmpty[d: Dir] { no d.contents }",
            starter: "pred isEmpty[d: Dir] {\n  \n}",
            mistakes: [
              {
                a: "pred isEmpty[d: Dir] { no contents.d }",
                msg: "You tested whether d is inside another directory, not whether d has contents.",
              },
            ],
            hint: "A multiplicity test on d.contents.",
          },
          {
            id: "p2",
            kind: "para",
            level: 2,
            model: M.fs,
            target: "files",
            q: "Write <code>fun files[d: Dir]: set File</code> returning every file <b>anywhere below</b> <code>d</code> (at any depth).",
            answer: "fun files[d: Dir]: set File { d.^contents & File }",
            starter: "fun files[d: Dir]: set File {\n  \n}",
            mistakes: [
              {
                a: "fun files[d: Dir]: set File { d.contents & File }",
                msg: "Only the files directly in d. Use closure to go deeper.",
              },
              {
                a: "fun files[d: Dir]: set File { d.^contents }",
                msg: "This also returns directories.",
              },
            ],
            hint: "Closure, then intersect with File.",
          },
          {
            id: "p3",
            kind: "para",
            level: 3,
            model: M.uni,
            target: "canTake",
            q: "University model. Write <code>pred canTake[s: Student, c: Course]</code>: s is <b>not already</b> taking c, and s already takes <b>every</b> direct prerequisite of c.",
            answer:
              "pred canTake[s: Student, c: Course] { c not in s.takes and c.prereq in s.takes }",
            starter: "pred canTake[s: Student, c: Course] {\n  \n}",
            mistakes: [
              {
                a: "pred canTake[s: Student, c: Course] { c.prereq in s.takes }",
                msg: "Missing the guard that s is not already taking c.",
              },
              {
                a: "pred canTake[s: Student, c: Course] { c not in s.takes and some c.prereq & s.takes }",
                msg: '"Every prerequisite" is a subset test (<code>in</code>), not "some overlap".',
              },
            ],
            hint: "Two lines: a not in, and an in.",
          },
        ],
      },
      {
        id: "analysis",
        title: "Assertions, run, check and scopes",
        html: `
<p>An <code>assert</code> states a property you believe follows from the facts. <code>check</code> asks the Analyzer to find a <b>counterexample</b>: an instance where all facts hold but the assertion fails.</p>
<pre class="al">assert NoOrphans { all o: Object - Root | o in Root.^contents }
check NoOrphans for 5

run isEmpty for 3 but exactly 2 Dir, 4 File
check NoOrphans for 4 but 6 Object</pre>
<div class="fig" data-fig="analysis"></div>
<p><b>Scopes</b> bound the search. <code>for 3</code> allows up to 3 atoms per top-level signature; <code>but</code> overrides specific signatures; <code>exactly</code> fixes a count. Subsignatures share their parent\u2019s budget.</p>
<p>Two habits of experienced Alloy users:</p>
<ul>
<li><b>Run before you check.</b> If your facts contradict each other, there are no instances, and then every <code>check</code> passes vacuously. A quick <code>run {} for 3</code> shows that instances exist.</li>
<li><b>Check equivalences.</b> To see whether two formulations agree, assert <code>all x: S | p[x] iff q[x]</code> and check it.</li>
</ul>`,
        ex: [
          {
            id: "a1",
            kind: "mc",
            level: 1,
            q: "You <code>check</code> an assertion and the Analyzer shows an instance. What is that instance?",
            options: [
              {
                t: "An example where the assertion holds.",
                why: "check looks for violations.",
              },
              {
                t: "A counterexample: all facts hold and the assertion is false.",
                ok: true,
                why: "So either the design is wrong or the assertion is.",
              },
              {
                t: "An instance where some fact is violated.",
                why: "Facts always hold in every instance shown.",
              },
              {
                t: "A random instance of the model.",
                why: "It is chosen to violate the assertion.",
              },
            ],
            hint: "check = search for a counterexample.",
          },
          {
            id: "a2",
            kind: "mc",
            level: 2,
            q: "With <code>abstract sig Object {}</code>, <code>sig File, Dir extends Object {}</code>, what does <code>run show for 3 but exactly 2 Dir</code> allow?",
            options: [
              {
                t: "Up to 3 Files and exactly 2 Dirs, but at most 3 Objects in total.",
                ok: true,
                why: "Subsignatures share their parent\u2019s scope of 3, so 2 Dirs leave room for at most 1 File.",
              },
              {
                t: "3 Files and 2 Dirs.",
                why: "That is 5 Objects, more than the scope of 3 for Object.",
              },
              {
                t: "Exactly 3 of everything.",
                why: "for 3 is an upper bound.",
              },
              { t: "It is an error.", why: "It is a valid command." },
            ],
            hint: "Children draw from the parent\u2019s budget.",
          },
          {
            id: "a3",
            kind: "mc",
            level: 3,
            q: "All your assertions pass, but <code>run {} for 5</code> says <i>No instance found</i>. What is going on?",
            options: [
              {
                t: "The model is perfect.",
                why: "No instances is a red flag, not a success.",
              },
              {
                t: "The facts contradict each other, so every check passes vacuously.",
                ok: true,
                why: "With no instances there can be no counterexamples. Remove facts until run finds an instance to locate the conflict.",
              },
              {
                t: "The scope is too small for any check.",
                why: "An empty instance would usually still exist; a contradiction is the likely cause.",
              },
              {
                t: "run only works on predicates.",
                why: "run {} is legal and asks for any instance.",
              },
            ],
            hint: "What does a check need in order to fail?",
          },
        ],
      },
    ],
    test: [
      {
        id: "t4-1",
        kind: "para",
        model: M.family,
        target: "ancestors",
        q: "Family model. Write <code>fun ancestors[p: Person]: set Person</code>, returning all of p\u2019s ancestors (not p itself, unless there is a cycle).",
        answer: "fun ancestors[p: Person]: set Person { p.^parent }",
        starter: "fun ancestors[p: Person]: set Person {\n  \n}",
        mistakes: [
          {
            a: "fun ancestors[p: Person]: set Person { p.*parent }",
            msg: "<code>*</code> includes p itself.",
          },
        ],
        hint: "Closure.",
      },
      {
        id: "t4-2",
        kind: "para",
        model: M.family,
        target: "siblings",
        q: "Family model. Write <code>pred siblings[a, b: Person]</code>: a and b are different people who share at least one parent.",
        answer:
          "pred siblings[a, b: Person] { a != b and some a.parent & b.parent }",
        starter: "pred siblings[a, b: Person] {\n  \n}",
        mistakes: [
          {
            a: "pred siblings[a, b: Person] { some a.parent & b.parent }",
            msg: "A person would be their own sibling. Add a != b.",
          },
          {
            a: "pred siblings[a, b: Person] { a != b and a.parent = b.parent }",
            msg: "Equal parent sets is too strict: half-siblings share only one parent.",
          },
        ],
        hint: "Non-empty intersection of parent sets.",
      },
      {
        id: "t4-3",
        kind: "para",
        model: M.uni,
        target: "students",
        q: "University model. Write <code>fun students[p: Prof]: set Student</code>, the students who take at least one course taught by p.",
        answer: "fun students[p: Prof]: set Student { takes.(taughtBy.p) }",
        starter: "fun students[p: Prof]: set Student {\n  \n}",
        hint: "taughtBy.p = p\u2019s courses; takes.X = students taking something in X.",
      },
      {
        id: "t4-4",
        kind: "formula",
        model: M.fs,
        q: "File-system fact: <b>every file</b> is inside at least one directory.",
        answer: "all f: File | some contents.f",
        mistakes: [
          {
            a: "all f: File | some f.contents",
            msg: "Files have no contents field. You want the directories that contain f.",
          },
        ],
        hint: "contents.f",
      },
      {
        id: "t4-5",
        kind: "mc",
        q: "What is the essential difference between a <code>fact</code> and a <code>pred</code>?",
        options: [
          {
            t: "A fact is always enforced; a predicate only constrains when it is called or run.",
            ok: true,
            why: "Predicates are reusable formulas; facts restrict every instance.",
          },
          { t: "Facts can\u2019t use quantifiers.", why: "Both can." },
          {
            t: "Predicates return sets.",
            why: "Functions return sets; predicates are true or false.",
          },
          { t: "There is none.", why: "Enforcement differs." },
        ],
        hint: "Which one is always on?",
      },
      {
        id: "t4-6",
        kind: "mc",
        q: "You want to know whether <code>pred p[x: S]</code> and <code>pred q[x: S]</code> are equivalent. What do you write?",
        options: [
          {
            t: "<code>run { all x: S | p[x] iff q[x] }</code>",
            why: "run only shows that they can agree on some instance.",
          },
          {
            t: "<code>assert Same { all x: S | p[x] iff q[x] }</code> then <code>check Same</code>",
            ok: true,
            why: "A counterexample would be an instance where they differ.",
          },
          {
            t: "<code>fact { all x: S | p[x] iff q[x] }</code>",
            why: "That forces them to agree instead of testing it.",
          },
          {
            t: "<code>check { p = q }</code>",
            why: "Predicates are not values you can compare with =.",
          },
        ],
        hint: "Equivalence is a property to check.",
      },
      {
        id: "t4-7",
        kind: "mc",
        q: "What does <code>run {} for 3</code> show?",
        options: [
          {
            t: "Any instance that satisfies all facts, with at most 3 atoms per top-level signature.",
            ok: true,
            why: "An empty predicate adds nothing beyond the facts.",
          },
          {
            t: "Nothing: the predicate is empty.",
            why: "An empty block is true.",
          },
          {
            t: "Instances that may violate facts.",
            why: "Facts are always respected.",
          },
          {
            t: "Exactly 3 atoms of each signature.",
            why: "Scopes are upper bounds.",
          },
        ],
        hint: "An empty block is the formula true.",
      },
      {
        id: "t4-8",
        kind: "para",
        model: M.fs,
        target: "inside",
        q: "Write <code>pred inside[o: Object, d: Dir]</code>: o is somewhere below d (at any depth, not d itself unless there is a cycle).",
        answer: "pred inside[o: Object, d: Dir] { o in d.^contents }",
        starter: "pred inside[o: Object, d: Dir] {\n  \n}",
        mistakes: [
          {
            a: "pred inside[o: Object, d: Dir] { o in d.contents }",
            msg: "Only direct contents.",
          },
          {
            a: "pred inside[o: Object, d: Dir] { d in o.^contents }",
            msg: "Reversed: this says d is inside o.",
          },
        ],
        hint: "Closure from d.",
      },
      {
        id: "t4-9",
        kind: "mc",
        q: "Model: <code>abstract sig Object {}</code>, <code>sig Dir extends Object {}</code>, <code>one sig Root extends Dir {}</code>, <code>sig File extends Object {}</code>. Command: <code>check A for 4 but 2 Dir</code>. How many non-root directories can an instance have?",
        options: [
          {
            t: "At most 1",
            ok: true,
            why: "Dir has a scope of 2 and Root, a Dir, takes one of them.",
          },
          { t: "At most 2", why: "Root counts toward Dir." },
          {
            t: "Exactly 2",
            why: "Without exactly, scopes are upper bounds; and Root counts.",
          },
          { t: "At most 4", why: "The but clause limits Dir to 2." },
        ],
        hint: "Root is a Dir.",
      },
      {
        id: "t4-10",
        kind: "para",
        model: M.uni,
        gen: { max: 4 },
        target: "overloaded",
        q: "Write <code>pred overloaded[s: Student]</code>: s takes more than two courses, or takes a course together with one of its direct prerequisites.",
        answer:
          "pred overloaded[s: Student] { #s.takes > 2 or some s.takes & s.takes.prereq }",
        starter: "pred overloaded[s: Student] {\n  \n}",
        mistakes: [
          {
            a: "pred overloaded[s: Student] { #s.takes > 2 }",
            msg: "Missing the second case (a course together with its prerequisite).",
          },
        ],
        hint: "Two cases joined with or.",
      },
      {
        id: "t4-11",
        kind: "mc",
        q: "An assertion passes for scope 3, 4 and 5. A colleague adds a fact that is accidentally unsatisfiable together with the others. What happens to the check?",
        options: [
          {
            t: "It still passes, now vacuously, and nothing warns you unless you run something.",
            ok: true,
            why: "This is why you should run before you check (or watch for vacuity).",
          },
          {
            t: "It fails with a counterexample.",
            why: "No instances means no counterexamples.",
          },
          {
            t: "Alloy reports a syntax error.",
            why: "Unsatisfiable is not a syntax problem.",
          },
          { t: "The fact is ignored.", why: "Facts are always applied." },
        ],
        hint: "No instances, no counterexamples.",
      },
      {
        id: "t4-12",
        kind: "para",
        model: M.fs,
        target: "parentOf",
        q: "Write <code>fun parentOf[o: Object]: set Dir</code>, the directories that directly contain o.",
        answer: "fun parentOf[o: Object]: set Dir { contents.o }",
        starter: "fun parentOf[o: Object]: set Dir {\n  \n}",
        mistakes: [
          {
            a: "fun parentOf[o: Object]: set Dir { o.contents }",
            msg: "Backwards: o.contents is what o contains.",
          },
        ],
        hint: "Join from the right.",
      },
      {
        id: "t4-13",
        kind: "para",
        model: M.graph,
        target: "bridge",
        q: "Graph model. Write <code>pred bridge[a, b: Node]</code>: there is an edge from a to b, and b cannot reach a (by any number of steps).",
        answer:
          "pred bridge[a, b: Node] { a -> b in edges and a not in b.*edges }",
        starter: "pred bridge[a, b: Node] {\n  \n}",
        mistakes: [
          {
            a: "pred bridge[a, b: Node] { a -> b in edges and a not in b.edges }",
            msg: "Only rules out a direct edge back; longer paths back are still possible.",
          },
        ],
        hint: "a -> b in edges, plus a reachability test from b.",
      },
      {
        id: "t4-14",
        kind: "mc",
        q: "Which statement about scopes is correct?",
        options: [
          {
            t: 'The default scope of a run or check with no "for" is 3 per top-level signature.',
            ok: true,
            why: "Without for, Alloy uses 3.",
          },
          {
            t: "Scopes bound the number of tuples in each field.",
            why: "Scopes bound atoms per signature; fields are bounded indirectly.",
          },
          {
            t: "A larger scope can never find fewer counterexamples.",
            why: "True in a sense, but irrelevant: the default-scope statement is the precise one.",
          },
          {
            t: "Scopes are lower bounds.",
            why: "They are upper bounds unless you say exactly.",
          },
        ],
        hint: 'What happens with a bare "check A"?',
      },
    ],
  });

  /* =================== SECTION 5 =================== */
  C.sections.push({
    id: "time",
    title: "Time: dynamic models in Alloy 6",
    blurb:
      "Mutable signatures and fields, traces, temporal operators, and modelling events with frame conditions.",
    concepts: [
      {
        id: "mutable",
        title: "Mutable state: var, prime and traces",
        html: `
<p>Since Alloy 6, signatures and fields can be <code>var</code>: their value may change over time. An instance is then a <b>trace</b>, an infinite sequence of states. The Analyzer represents an infinite trace finitely as a <b>lasso</b>: a few states followed by a loop back to an earlier one.</p>
${pre(M.trash)}
<div class="fig" data-fig="trace"></div>
<p>Formulas are evaluated in the <b>current</b> state; a fact with no temporal operator only talks about the <b>first</b> state. The <b>prime</b> <code>e'</code> denotes the value of <code>e</code> in the next state:</p>
<pre class="al">no Trash             -- in the initial state the trash is empty
Trash' = Trash + f   -- in the next state, f has been added
after no Trash       -- in the next state, the trash is empty
run {} for 3 but 1..8 steps</pre>
<p>Non-<code>var</code> parts are constant over the whole trace. Because traces are infinite, a system that "stops" must be modelled as one that keeps stuttering (taking steps where nothing changes).</p>`,
        ex: [
          {
            id: "m1",
            kind: "mc",
            level: 1,
            q: "In <code>var sig Trash in File {}</code>, what does <code>Trash'</code> denote in a formula evaluated at state 2?",
            options: [
              {
                t: "The value of Trash at state 3 (the next state).",
                ok: true,
                why: "Prime looks one step ahead.",
              },
              {
                t: "The value of Trash at state 1.",
                why: "That would be a past operator (before).",
              },
              {
                t: "All files ever in the trash.",
                why: "Prime is one step, not a union over time.",
              },
              {
                t: "A second, unrelated signature called Trash'.",
                why: "In Alloy 6 the prime is an operator.",
              },
            ],
            hint: "Prime = next.",
          },
          {
            id: "m2",
            kind: "formula",
            level: 2,
            model: M.trash,
            q: "<code>sig File {}</code>, <code>var sig Trash in File {}</code>. Write: in the <b>second</b> state (after one step) the trash is empty.",
            answer: "after no Trash",
            mistakes: [
              { a: "no Trash", msg: "That is about the first state." },
              {
                a: "always no Trash",
                msg: "That forces the trash to be empty forever.",
              },
            ],
            hint: "Use after, or a prime.",
          },
          {
            id: "m3",
            kind: "formula",
            level: 3,
            model: M.trash,
            q: "The trash is empty in the <b>initial</b> state, and in the <b>next</b> state it holds <b>exactly one</b> file.",
            answer: "no Trash and one Trash'",
            mistakes: [
              {
                a: "no Trash and after some Trash",
                msg: '"Exactly one", not "at least one".',
              },
              {
                a: "no Trash and eventually one Trash",
                msg: "eventually allows any later state; the task says the next one.",
              },
            ],
            hint: "Two conjuncts: one about now, one with a prime.",
          },
        ],
      },
      {
        id: "temporal",
        title: "Temporal operators",
        html: `
<p>Temporal operators say how formulas evolve along a trace. Future ones look forward from the current state, past ones look back:</p>
<div class="fig" data-fig="ltl"></div>
<pre class="al">always no Trash & Shared                       -- invariant (safety)
always eventually some Online                  -- infinitely often (liveness)
eventually always Light.color = Red            -- from some point on, forever
always (Light.color = Yellow implies after Light.color = Red)
always (Light.color = Red implies (Light.color = Red until Light.color = Green))
always all f: Trash | once f not in Trash   -- past: every trashed file was once outside</pre>
<p>Patterns worth memorising:</p>
<ul>
<li><b>Invariant</b>: <code>always P</code>. Bad things never happen.</li>
<li><b>Liveness</b>: <code>always eventually P</code> or <code>always (Q implies eventually P)</code>. Good things keep happening.</li>
<li><b>Response</b>: <code>always (Request implies eventually Grant)</code>.</li>
</ul>
<p>Unary temporal operators bind like <code>not</code>, so write <code>always (a implies b)</code> with parentheses. The examples use this model:</p>
${pre(M.light)}`,
        ex: [
          {
            id: "tl1",
            kind: "formula",
            level: 1,
            model: M.light,
            q: "Traffic-light model. The light is <b>never</b> yellow.",
            answer: "always Light.color != Yellow",
            mistakes: [
              {
                a: "Light.color != Yellow",
                msg: "Without a temporal operator this is only about the first state.",
              },
              {
                a: "eventually Light.color != Yellow",
                msg: '"Never yellow" must hold in every state: always.',
              },
            ],
            hint: "An invariant.",
          },
          {
            id: "tl2",
            kind: "formula",
            level: 2,
            model: M.light,
            q: "The light is green <b>infinitely often</b>.",
            answer: "always eventually Light.color = Green",
            mistakes: [
              {
                a: "eventually Light.color = Green",
                msg: "That is satisfied by a single green state; infinitely often needs always eventually.",
              },
              {
                a: "eventually always Light.color = Green",
                msg: 'That means "green forever from some point on", which is stronger.',
              },
            ],
            hint: "Two operators, in the right order.",
          },
          {
            id: "tl3",
            kind: "formula",
            level: 3,
            model: M.light,
            q: "Whenever the light is red, it <b>stays red until</b> it becomes green.",
            answer:
              "always (Light.color = Red implies (Light.color = Red until Light.color = Green))",
            mistakes: [
              {
                a: "always (Light.color = Red implies eventually Light.color = Green)",
                msg: "This allows the light to go red, yellow, then green; it must stay red until green.",
              },
              {
                a: "Light.color = Red implies (Light.color = Red until Light.color = Green)",
                msg: '"Whenever" means in every state: wrap it in always.',
              },
            ],
            hint: "always ( … implies ( … until … ))",
          },
        ],
      },
      {
        id: "events",
        title: "Modelling events: guards, effects and frame conditions",
        html: `
<p>Dynamic behaviour is described with predicates for <b>events</b>. Each one has three parts:</p>
<ul>
<li><b>Guard</b>: when the event may happen (about the current state).</li>
<li><b>Effect</b>: what changes (with primes).</li>
<li><b>Frame condition</b>: what does <i>not</i> change. Alloy assumes nothing stays the same unless you say so.</li>
</ul>
${pre(
  M.trash2 +
    `

pred delete[f: File] {
  f not in Trash            -- guard
  Trash' = Trash + f        -- effect
  Shared' = Shared          -- frame
}
pred restore[f: File] {
  f in Trash
  Trash' = Trash - f
  Shared' = Shared
}
pred stutter { Trash' = Trash and Shared' = Shared }

fact Init   { no Trash and no Shared }
fact Traces { always (stutter or some f: File | delete[f] or restore[f]) }

assert Restorable { always all f: Trash | eventually f not in Trash }
check Restorable for 3 but 1..10 steps   -- fails: nothing forces a restore!`,
)}
<p>The <code>Traces</code> fact says every step is one of the events. Forgetting a frame condition is the classic bug: without <code>Shared' = Shared</code>, <code>delete</code> could also change <code>Shared</code> arbitrarily, and checks will show you traces where it does.</p>`,
        ex: [
          {
            id: "e1",
            kind: "para",
            level: 1,
            model: M.trash,
            target: "delete",
            q: "Model: <code>sig File {}</code>, <code>var sig Trash in File {}</code>. Write <code>pred delete[f: File]</code>: f is <b>not</b> in the trash now, and in the next state the trash is the old trash plus f.",
            answer:
              "pred delete[f: File] { f not in Trash  Trash' = Trash + f }",
            starter: "pred delete[f: File] {\n  \n}",
            mistakes: [
              {
                a: "pred delete[f: File] { Trash' = Trash + f }",
                msg: "Missing the guard: deleting a file that is already in the trash should not be allowed.",
              },
              {
                a: "pred delete[f: File] { f not in Trash  f in Trash' }",
                msg: "You said f ends up in the trash, but other files may appear or disappear. State the whole new value: Trash' = Trash + f.",
              },
            ],
            hint: "A guard line and an effect line with a prime.",
          },
          {
            id: "e2",
            kind: "para",
            level: 2,
            model: M.trash,
            target: "restore",
            q: "Write <code>pred restore[f: File]</code>: f is in the trash, and afterwards it is removed from it (nothing else changes in the trash).",
            answer: "pred restore[f: File] { f in Trash  Trash' = Trash - f }",
            starter: "pred restore[f: File] {\n  \n}",
            mistakes: [
              {
                a: "pred restore[f: File] { f in Trash  f not in Trash' }",
                msg: "Other files could also leave or enter the trash. Give the full new value.",
              },
            ],
            hint: "Mirror of delete.",
          },
          {
            id: "e3",
            kind: "para",
            level: 3,
            model: M.trash2,
            target: "delete",
            q:
              "Model with sharing:" +
              pre(M.trash2) +
              "Write <code>pred delete[f: File]</code>: f is neither in the trash nor shared; it is added to the trash; and the set of shared files does <b>not change</b>.",
            answer:
              "pred delete[f: File] { f not in Trash  f not in Shared  Trash' = Trash + f  Shared' = Shared }",
            starter: "pred delete[f: File] {\n  \n}",
            mistakes: [
              {
                a: "pred delete[f: File] { f not in Trash  f not in Shared  Trash' = Trash + f }",
                msg: "Missing the <b>frame condition</b> <code>Shared' = Shared</code>: without it, delete may change which files are shared.",
              },
              {
                a: "pred delete[f: File] { f not in Trash  Trash' = Trash + f  Shared' = Shared }",
                msg: "Missing the guard that f is not shared.",
              },
            ],
            hint: "Two guards, one effect, one frame condition.",
          },
        ],
      },
    ],
    test: [
      {
        id: "t5-1",
        kind: "formula",
        model: M.light,
        q: "Traffic light: the light <b>eventually</b> becomes red and <b>stays red forever</b> from then on.",
        answer: "eventually always Light.color = Red",
        mistakes: [
          {
            a: "always eventually Light.color = Red",
            msg: 'That is "red infinitely often", which allows leaving red again.',
          },
        ],
        hint: "From some point on, forever.",
      },
      {
        id: "t5-2",
        kind: "formula",
        model: M.light,
        q: "Yellow is <b>always immediately followed</b> by red.",
        answer: "always (Light.color = Yellow implies after Light.color = Red)",
        mistakes: [
          {
            a: "always (Light.color = Yellow implies eventually Light.color = Red)",
            msg: '"Immediately" means the next state: after, not eventually.',
          },
          {
            a: "Light.color = Yellow implies after Light.color = Red",
            msg: "Only checks the first state; wrap in always.",
          },
        ],
        hint: "always ( … implies after … )",
      },
      {
        id: "t5-3",
        kind: "formula",
        model: M.light,
        q: "The colour of the light <b>never changes</b>.",
        answer: "always Light.color' = Light.color",
        mistakes: [
          {
            a: "Light.color' = Light.color",
            msg: "Only says the first step changes nothing.",
          },
        ],
        hint: "Compare the next value with the current one, in every state.",
      },
      {
        id: "t5-4",
        kind: "formula",
        model: M.trash,
        q: "Trash model: once a file is in the trash, it <b>stays there forever</b>.",
        answer: "always Trash in Trash'",
        mistakes: [
          { a: "Trash in Trash'", msg: "Only about the first step." },
          {
            a: "always Trash' in Trash",
            msg: "Reversed: this says nothing new enters the trash.",
          },
        ],
        hint: "Every step keeps the current trash.",
      },
      {
        id: "t5-5",
        kind: "formula",
        model: M.trash,
        q: "The trash is empty at the start and becomes non-empty <b>at some point</b>.",
        answer: "no Trash and eventually some Trash",
        mistakes: [
          {
            a: "no Trash and after some Trash",
            msg: '"At some point", not necessarily in the next state.',
          },
          {
            a: "always (no Trash implies eventually some Trash)",
            msg: "You must also require the trash to be empty initially.",
          },
        ],
        hint: "A plain formula for the start, a temporal one for later.",
      },
      {
        id: "t5-6",
        kind: "mc",
        q: "Why do event-based Alloy 6 models usually include a <code>stutter</code> event (a step where nothing changes)?",
        options: [
          {
            t: "Because traces are infinite: without stuttering, a system that has nothing left to do would have no valid trace.",
            ok: true,
            why: 'Stuttering lets a trace "stop" by repeating the final state forever.',
          },
          {
            t: "To make the Analyzer faster.",
            why: "It is about semantics, not speed.",
          },
          {
            t: "Because every pred must be called at least once.",
            why: "No such rule.",
          },
          {
            t: "To model errors.",
            why: 'Stutter means "no change", not failure.',
          },
        ],
        hint: "Every trace goes on forever.",
      },
      {
        id: "t5-7",
        kind: "mc",
        q: "What is the difference between <code>always eventually P</code> and <code>eventually always P</code>?",
        options: [
          {
            t: "The first: P holds infinitely often. The second: from some point on, P holds forever. The second implies the first.",
            ok: true,
            why: "Forever-from-some-point is a special case of infinitely often.",
          },
          {
            t: "They are equivalent.",
            why: "P true, false, true, false… satisfies the first but not the second.",
          },
          { t: "The first implies the second.", why: "Backwards." },
          { t: "Both mean P holds in every state.", why: "That is always P." },
        ],
        hint: "Try an alternating trace.",
      },
      {
        id: "t5-8",
        kind: "para",
        model: M.trash2,
        target: "share",
        q: "Model with sharing (<code>var sig Trash</code>, <code>var sig Shared</code>, both in File). Write <code>pred share[f: File]</code>: f is not shared and not in the trash; it becomes shared; the trash does not change.",
        answer:
          "pred share[f: File] { f not in Shared  f not in Trash  Shared' = Shared + f  Trash' = Trash }",
        starter: "pred share[f: File] {\n  \n}",
        mistakes: [
          {
            a: "pred share[f: File] { f not in Shared  f not in Trash  Shared' = Shared + f }",
            msg: "Missing the frame condition <code>Trash' = Trash</code>.",
          },
        ],
        hint: "Guard, effect, frame.",
      },
      {
        id: "t5-9",
        kind: "formula",
        model: M.online,
        q: "<code>sig User {}</code>, <code>var sig Online in User {}</code>. Every user who is online at some point <b>eventually</b> goes offline afterwards.",
        answer: "always all u: Online | eventually u not in Online",
        mistakes: [
          {
            a: "all u: Online | eventually u not in Online",
            msg: "Only about users online in the first state; wrap in always.",
          },
          {
            a: "always all u: Online | after u not in Online",
            msg: '"Eventually", not necessarily in the next state.',
          },
        ],
        hint: "always, then quantify over the users online now.",
      },
      {
        id: "t5-10",
        kind: "mc",
        q: "In the trash model with sharing, <code>restore</code> is written without <code>Shared' = Shared</code>. What will the Analyzer do?",
        options: [
          {
            t: "It may show traces where restoring a file also changes which files are shared.",
            ok: true,
            why: "Anything not constrained is free to change.",
          },
          {
            t: "Shared stays the same automatically.",
            why: "Alloy has no implicit frame: unspecified var parts may change.",
          },
          {
            t: "It reports a type error.",
            why: "The predicate is well-formed.",
          },
          {
            t: "Shared becomes empty.",
            why: "It can become anything, including empty.",
          },
        ],
        hint: "The frame problem.",
      },
      {
        id: "t5-11",
        kind: "mc",
        q: 'Which formula says "<b>some single user</b> is online in every state" (as opposed to "every state has someone online")?',
        options: [
          {
            t: "<code>some u: User | always u in Online</code>",
            ok: true,
            why: "One user is chosen first, then required to be online forever.",
          },
          {
            t: "<code>always some Online</code>",
            why: "Different users may be online at different times.",
          },
          {
            t: "<code>always some u: User | u in Online</code>",
            why: "Same as always some Online.",
          },
          {
            t: "<code>eventually some Online</code>",
            why: "Only one state is required.",
          },
        ],
        hint: "Order of some and always.",
      },
      {
        id: "t5-12",
        kind: "formula",
        model: M.online,
        q: "Whenever <b>no</b> user is online, <b>someone</b> is online in the next state.",
        answer: "always (no Online implies some Online')",
        mistakes: [
          {
            a: "no Online implies some Online'",
            msg: '"Whenever": wrap in always.',
          },
          {
            a: "always (no Online implies eventually some Online)",
            msg: '"In the next state", not eventually.',
          },
        ],
        hint: "always ( … implies … ' )",
      },
      {
        id: "t5-13",
        kind: "mc",
        q: "At the <b>first</b> state of a trace, what is the value of <code>before P</code> and of <code>once P</code> (where P is true in that first state)?",
        options: [
          {
            t: "before P is false, once P is true.",
            ok: true,
            why: "There is no previous state; once includes the current state.",
          },
          {
            t: "Both true.",
            why: "before needs a previous state, which doesn\u2019t exist.",
          },
          { t: "Both false.", why: "once looks at the current state too." },
          { t: "before P is true, once P is false.", why: "Reversed." },
        ],
        hint: "Does the past include now?",
      },
      {
        id: "t5-14",
        kind: "formula",
        model: M.light,
        q: "Green is <b>never immediately followed</b> by red.",
        answer: "always (Light.color = Green implies after Light.color != Red)",
        mistakes: [
          {
            a: "always (Light.color = Green implies after Light.color = Yellow)",
            msg: "Too strong: this forbids green staying green.",
          },
          {
            a: "always (Light.color = Green implies always Light.color != Red)",
            msg: "Too strong: red can come later, just not immediately.",
          },
        ],
        hint: 'Same shape as "yellow is followed by red", negated.',
      },
    ],
  });
})(window.COURSE);
