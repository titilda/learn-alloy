/* content-1.js — Section 1 (signatures & fields) and Section 2 (relations & operators) */
(function (C) {
  const M = C.models;

  /* =================== SECTION 1 =================== */
  C.sections.push({
    id: "sigs",
    title: "Thinking in Alloy: signatures and fields",
    blurb:
      "What a model is, how the Analyzer searches it, and how to declare the sets and relations your world is made of.",
    concepts: [
      {
        id: "intro",
        title: "What Alloy is, and how the Analyzer thinks",
        html: `
<p>Alloy is a language for describing <b>structures</b> (files in folders, people in families, messages in a protocol) and the <b>rules</b> those structures must follow. You don't write steps to execute. You write what must be true, and the <b>Alloy Analyzer</b> searches for examples that satisfy it, or for counterexamples that break a property you expected to hold.</p>
<div class="fig" data-fig="flow"></div>
<p>Three ideas carry the whole language:</p>
<ul>
<li><b>Everything is a relation.</b> A signature like <code>Person</code> is a set of atoms (a relation with one column). A field like <code>parent</code> is a relation with two columns. Even a single variable is a set holding exactly one atom.</li>
<li><b>Analysis is bounded.</b> You give a <i>scope</i>, such as "at most 4 atoms of each kind", and the Analyzer explores every structure within it. It is exhaustive inside the bound and silent outside it.</li>
<li><b>The small-scope hypothesis.</b> Most design bugs show up in small examples. If no counterexample exists with 4 or 5 atoms, there probably isn't one at all, though this is evidence, not proof.</li>
</ul>
<p>Here is a complete model. Hover over any keyword to see what it does.</p>
<pre class="al">abstract sig Person { parent: set Person }
sig Man, Woman extends Person {}

fact NoSelfAncestry { no p: Person | p in p.^parent }

assert NobodyIsOwnGrandparent { no p: Person | p in p.parent.parent }
check NobodyIsOwnGrandparent for 4</pre>
<p>The Analyzer answers a <code>check</code> by trying to build a family of up to 4 people where the fact holds but the assertion fails. It finds none, because a grandparent is also an ancestor. Each answer you get from it is an <b>instance</b>, drawn as a graph like this one:</p>
<div class="fig" data-fig="family"></div>`,
        ex: [
          {
            id: "i1",
            kind: "mc",
            level: 1,
            q: "You write <code>check Safe for 5</code> and the Analyzer reports <i>No counterexample found</i>. What can you conclude?",
            options: [
              {
                t: "The assertion <code>Safe</code> is true for every possible instance.",
                why: "Too strong. The search only covered instances with at most 5 atoms per signature; a counterexample could exist with 6 or more.",
              },
              {
                t: "No instance with at most 5 atoms per signature violates <code>Safe</code>.",
                ok: true,
                why: "Exactly. Inside the scope the search is exhaustive, so the result is a guarantee there, and strong evidence (not proof) beyond it.",
              },
              {
                t: "The model has no instances at all.",
                why: 'That would be a problem with your facts (they contradict each other), and it would indeed make every check pass. But "no counterexample" alone does not tell you that: run a predicate to see whether instances exist.',
              },
              {
                t: "Alloy tested 5 random instances and none failed.",
                why: "Alloy is not random testing: it searches all instances within the scope, using a SAT solver.",
              },
            ],
            hint: 'Think about what "for 5" limits.',
          },
          {
            id: "i2",
            kind: "mc",
            level: 2,
            q: "In Alloy, a quantified variable <code>p</code> in <code>all p: Person | …</code> stands for one person. How is that value represented?",
            options: [
              {
                t: "As a scalar atom, a different kind of value from sets.",
                why: "Alloy has no scalars. This uniformity is why the same dot operator works on single atoms and on whole sets.",
              },
              {
                t: "As a set containing exactly one atom (a unary relation with one tuple).",
                ok: true,
                why: 'Right. A "single value" is a singleton set, so p.parent, Person.parent and (p + q).parent all use the same join.',
              },
              {
                t: "As a pointer to a Person object.",
                why: "Atoms have no identity beyond themselves and no state; there are no objects or pointers in Alloy.",
              },
              {
                t: 'As a string such as "Person0".',
                why: "Person0 is only the label the visualizer shows. Atoms are uninterpreted.",
              },
            ],
            hint: "Recall the first of the three big ideas.",
          },
          {
            id: "i3",
            kind: "mc",
            level: 3,
            q: 'A colleague says: "Bounded checking is useless, real systems have millions of users." Which reply best reflects the reasoning behind Alloy?',
            options: [
              {
                t: "Alloy proves properties for all sizes using induction.",
                why: "Alloy does not do induction; it is a bounded model finder. Theorem provers do proofs.",
              },
              {
                t: "Most flaws in a design have small counterexamples, so an exhaustive search of small scopes finds them quickly, and finds them all within the bound.",
                ok: true,
                why: "This is the small-scope hypothesis: exhaustive over small scopes beats testing a few large cases.",
              },
              {
                t: "You can set the scope to a million to match production.",
                why: "The search space grows exponentially; scopes beyond a few dozen atoms become intractable.",
              },
              {
                t: "Bugs that need large instances don\u2019t matter.",
                why: "They matter; bounded analysis simply can\u2019t promise to find them. It trades completeness for automation.",
              },
            ],
            hint: "The name of the hypothesis is in the text.",
          },
        ],
      },
      {
        id: "signatures",
        title: "Signatures: the sets your world is made of",
        html: `
<p>A <b>signature</b> introduces a set of atoms. Atoms are indivisible and unnamed: the Analyzer labels them <code>Person0</code>, <code>Person1</code>… only so you can read the picture.</p>
<pre class="al">sig Person {}                 -- any number of persons
abstract sig Person {}        -- no atom is "just" a Person
sig Man, Woman extends Person {}   -- disjoint subsets
sig Student in Person {}      -- a subset that may overlap others
one sig Root extends Dir {}   -- exactly one atom
lone sig Admin in Person {}   -- zero or one atom
some sig Server {}            -- at least one atom
enum Color { Red, Yellow, Green }  -- three fixed singletons</pre>
<div class="fig" data-fig="hier"></div>
<p>The difference between <code>extends</code> and <code>in</code> is the one people trip on most:</p>
<ul>
<li><code>extends</code> makes <b>disjoint</b> subsets. A <code>Man</code> can never also be a <code>Woman</code>. If the parent is <code>abstract</code>, the children also <b>cover</b> it: every person is a man or a woman.</li>
<li><code>in</code> makes a plain subset with no disjointness. With <code>sig Student in Person {}</code> and <code>sig Employee in Person {}</code>, the same atom can be both.</li>
</ul>
<p><code>enum Color { Red, Yellow, Green }</code> is shorthand for an abstract <code>Color</code> extended by three <code>one sig</code>s, so these two declarations mean the same thing:</p>
<pre class="al">enum Color { Red, Yellow, Green }

abstract sig Color {}
one sig Red, Yellow, Green extends Color {}</pre>`,
        ex: [
          {
            id: "s1",
            kind: "sig",
            level: 1,
            q: "Declare a signature <code>Animal</code> with two kinds, <code>Dog</code> and <code>Cat</code>. No animal is both, and every animal is one of the two.",
            answer: "abstract sig Animal {} sig Dog, Cat extends Animal {}",
            starter: "sig Animal {}\n",
            why: {
              Animal:
                "Without abstract, an atom could be an Animal that is neither a Dog nor a Cat.",
              Dog: "extends gives disjointness; in would allow an animal to be both.",
              Cat: "extends gives disjointness; in would allow an animal to be both.",
            },
            hint: 'Disjoint = extends. "Every animal is one of the two" = the parent has no atoms of its own.',
          },
          {
            id: "s2",
            kind: "mc",
            level: 2,
            q: 'Given the declarations below, which situation can occur in an instance?<pre class="al">sig Employee {}\nsig Manager in Employee {}\nsig Remote in Employee {}</pre>',
            options: [
              {
                t: "An employee who is both a manager and remote.",
                ok: true,
                why: "Subset signatures declared with in may overlap, so one atom can be in Manager and Remote.",
              },
              {
                t: "A manager who is not an employee.",
                why: "Manager in Employee makes every manager an employee.",
              },
              {
                t: "Nothing else: every employee must be a manager or remote.",
                why: "Coverage only comes from abstract plus extends; with in, an employee can be in neither subset.",
              },
              {
                t: "An atom that is in Remote but also in some other top-level signature.",
                why: "Top-level signatures are disjoint from each other, and Remote lives inside Employee.",
              },
            ],
            hint: "in subsets carry no disjointness constraint.",
          },
          {
            id: "s3",
            kind: "sig",
            level: 3,
            q: "Model traffic-light colours. There are exactly three colours, <code>Red</code>, <code>Yellow</code> and <code>Green</code>, and nothing else is a colour. Also declare a signature <code>Light</code> (no fields yet). Either an <code>enum</code> or explicit signatures is fine.",
            answer:
              "abstract sig Color {} one sig Red, Yellow, Green extends Color {} sig Light {}",
            starter: "",
            why: {
              Color:
                "If Color is not abstract, an extra anonymous colour can appear.",
              Red: 'one sig makes each colour a single atom; a plain sig could have several "reds" or none.',
              Yellow: "Use one sig so there is exactly one Yellow.",
              Green: "Use one sig so there is exactly one Green.",
            },
            hint: "enum Color { … } is exactly abstract sig + one sig … extends.",
          },
        ],
      },
      {
        id: "fields",
        title: "Fields and multiplicities",
        html: `
<p>A <b>field</b> declared inside a signature is a relation whose first column is that signature. <code>sig Dir { contents: set Object }</code> declares a binary relation <code>contents</code> ⊆ <code>Dir</code> × <code>Object</code>.</p>
<pre class="al">abstract sig Object {}
sig File extends Object {}
sig Dir extends Object { contents: set Object }
one sig Root extends Dir {}</pre>
<div class="fig" data-fig="fs"></div>
<p>The keyword before the type says how many targets each atom has:</p>
<div class="fig" data-fig="mult"></div>
<p>If you write no keyword, <code>one</code> is assumed: <code>owner: Person</code> means exactly one owner.</p>
<p>Fields can have more than two columns. Put multiplicities on the arrow to constrain them; reading <code>A m -> n B</code>: each A maps to <i>n</i> Bs and each B is mapped from <i>m</i> As.</p>
<pre class="al">sig Student {}
sig Grade {}
sig Course { grade: Student -> lone Grade }
-- for each course, each student has at most one grade
-- grade is a ternary relation: Course -> Student -> Grade</pre>`,
        ex: [
          {
            id: "f1",
            kind: "sig",
            level: 1,
            q: "Declare <code>Person</code> and <code>Book</code>. Every book has exactly one <code>author</code> (a person) and any number of <code>readers</code> (persons).",
            answer:
              "sig Person {} sig Book { author: one Person, readers: set Person }",
            starter: "sig Person {}\nsig Book {\n  \n}",
            why: {
              author:
                '"Exactly one" is one (also the default if you omit the keyword).',
              readers: '"Any number" (including none) is set.',
            },
            hint: "Fields go inside the braces, separated by commas.",
          },
          {
            id: "f2",
            kind: "sig",
            level: 2,
            q: "A <code>Team</code> has at least one <code>members</code>, exactly one <code>captain</code> and at most one <code>coach</code>, all of them <code>Person</code>s.",
            answer:
              "sig Person {} sig Team { members: some Person, captain: one Person, coach: lone Person }",
            starter: "sig Person {}\n",
            why: {
              members: "At least one = some.",
              captain: "Exactly one = one.",
              coach: "At most one (optional) = lone.",
            },
            hint: "some, one, lone.",
          },
          {
            id: "f3",
            kind: "sig",
            level: 3,
            q: "Each <code>Course</code> records, for every <code>Student</code>, <b>at most one</b> <code>Grade</code> in a field called <code>grade</code>. Declare the three signatures.",
            answer:
              "sig Student {} sig Grade {} sig Course { grade: Student -> lone Grade }",
            starter: "sig Student {}\nsig Grade {}\nsig Course {\n  \n}",
            why: {
              grade:
                "The multiplicity goes on the right of the arrow: Student -> lone Grade means each student maps to at most one grade (per course).",
            },
            hint: "A ternary field: Student -> ? Grade, inside Course.",
          },
        ],
      },
    ],
    test: [
      {
        id: "t1-1",
        kind: "sig",
        q: "File system: an abstract <code>Object</code> is either a <code>File</code> or a <code>Dir</code>. Every directory has a field <code>contents</code> holding any number of objects. There is exactly one root directory <code>Root</code>, which is a directory.",
        answer: M.fs,
        starter: "",
        hint: "Root is a Dir: one sig Root extends Dir {}.",
        why: {
          Root: "Root must be a single atom and a kind of Dir: one sig Root extends Dir.",
          contents: "Directories hold any number of objects: set Object.",
          Object:
            "Every object is a file or a directory, so Object is abstract.",
        },
      },
      {
        id: "t1-2",
        kind: "mc",
        q: "With <code>sig A {}</code>, <code>sig B extends A {}</code> and <code>sig C extends A {}</code> (A is <b>not</b> abstract), which instance is allowed?",
        options: [
          {
            t: "One atom that is an A but neither a B nor a C.",
            ok: true,
            why: "A is not abstract, so it may contain atoms outside every child.",
          },
          {
            t: "One atom that is both a B and a C.",
            why: "Siblings that extend the same parent are disjoint.",
          },
          { t: "A B atom that is not an A.", why: "Every B is an A." },
          { t: "None of these.", why: "The first one is allowed." },
        ],
        hint: "What does abstract add?",
      },
      {
        id: "t1-3",
        kind: "mc",
        q: "<code>sig Person { spouse: lone Person }</code>. Which statement is guaranteed by this declaration alone?",
        options: [
          {
            t: "Marriage is symmetric: if a is b\u2019s spouse, b is a\u2019s spouse.",
            why: "Symmetry needs a fact such as spouse = ~spouse.",
          },
          {
            t: "Each person has zero or one spouse.",
            ok: true,
            why: "That is exactly what lone says, nothing more.",
          },
          {
            t: "Nobody is their own spouse.",
            why: "Needs a fact: no iden & spouse.",
          },
          {
            t: "Each person is the spouse of at most one person.",
            why: "That constrains the other direction; lone only limits how many spouses each person has.",
          },
        ],
        hint: "A multiplicity constrains one direction only.",
      },
      {
        id: "t1-4",
        kind: "mc",
        q: "What is the difference between <code>f: A -> one B</code> and <code>f: A one -> B</code> (as a field of some signature S)?",
        options: [
          {
            t: "They are the same.",
            why: "The side of the arrow the keyword is on changes what is constrained.",
          },
          {
            t: "The first: every A maps to exactly one B. The second: every B is mapped from exactly one A.",
            ok: true,
            why: "Right side constrains targets per source; left side constrains sources per target (per S atom).",
          },
          {
            t: "The first allows several Bs per A.",
            why: "one on the right means exactly one B per A.",
          },
          {
            t: "The second is a syntax error.",
            why: "Multiplicities on the left of an arrow are legal.",
          },
        ],
        hint: 'Read A m -> n B as "each A has n Bs; each B has m As".',
      },
      {
        id: "t1-5",
        kind: "mc",
        q: "Which declaration makes Alloy produce instances with <b>zero or one</b> <code>Admin</code> atoms?",
        options: [
          {
            t: "<code>one sig Admin {}</code>",
            why: "one sig is exactly one.",
          },
          {
            t: "<code>lone sig Admin {}</code>",
            ok: true,
            why: "lone = at most one.",
          },
          {
            t: "<code>some sig Admin {}</code>",
            why: "some sig is at least one.",
          },
          {
            t: "<code>abstract sig Admin {}</code>",
            why: "abstract with no children behaves like a plain sig: any number of atoms.",
          },
        ],
        hint: "Signature multiplicities mirror field multiplicities.",
      },
      {
        id: "t1-6",
        kind: "sig",
        q: "Parking: a single <code>Lot</code> (exactly one) has a field <code>spots</code> with at least one <code>Spot</code>. Each spot has an optional <code>car</code> (a <code>Car</code>).",
        answer:
          "one sig Lot { spots: some Spot } sig Spot { car: lone Car } sig Car {}",
        starter: "",
        hint: "Three signatures, one of them a one sig.",
        why: {
          Lot: "Exactly one lot: one sig.",
          spots: "At least one: some.",
          car: "Optional: lone.",
        },
      },
      {
        id: "t1-7",
        kind: "mc",
        q: "What does <code>sig Vip in Customer + Partner {}</code> declare?",
        options: [
          {
            t: "A subset of the union of Customer and Partner.",
            ok: true,
            why: "in can name a union; Vip atoms may come from either set.",
          },
          {
            t: "A signature that extends both Customer and Partner.",
            why: "extends takes a single parent; this is a subset of a union.",
          },
          {
            t: "The intersection of Customer and Partner.",
            why: "+ is union, not intersection.",
          },
          {
            t: "A syntax error.",
            why: "Subset signatures may name several parents with +.",
          },
        ],
        hint: "+ is union.",
      },
      {
        id: "t1-8",
        kind: "sig",
        q: "Use <code>enum Day</code> with values <code>Mon</code>, <code>Tue</code>, <code>Wed</code>. A <code>Meeting</code> has exactly one <code>day</code>, at least one <code>attendees</code> (Person) and an optional <code>room</code> (Room). Declare <code>Person</code> and <code>Room</code> too.",
        answer:
          "enum Day { Mon, Tue, Wed } sig Person {} sig Room {} sig Meeting { day: one Day, attendees: some Person, room: lone Room }",
        starter: "",
        hint: "one, some, lone.",
        why: {
          day: "Exactly one day.",
          attendees: "At least one: some.",
          room: "Optional: lone.",
        },
      },
      {
        id: "t1-9",
        kind: "mc",
        q: "In <code>sig Dir { contents: set Object }</code>, which set contains the relation <code>contents</code>?",
        options: [
          {
            t: "<code>Object × Object</code>",
            why: "The first column is the declaring signature, Dir.",
          },
          {
            t: "<code>Dir × Object</code>",
            ok: true,
            why: "A field\u2019s first column is always its signature.",
          },
          {
            t: "<code>Object</code>",
            why: "A field always has at least two columns.",
          },
          {
            t: "<code>Dir × Dir</code>",
            why: "Targets are Objects, which include Files.",
          },
        ],
        hint: "Where is the field declared?",
      },
      {
        id: "t1-10",
        kind: "mc",
        q: "An abstract signature that no other signature extends…",
        options: [
          {
            t: "…has no atoms in any instance.",
            why: "Alloy ignores abstract when there are no children, so it can have atoms.",
          },
          {
            t: "…behaves like an ordinary signature.",
            ok: true,
            why: 'abstract only means "no atoms outside the children"; with no children it has no effect.',
          },
          { t: "…is a compile error.", why: "It is accepted." },
          { t: "…has exactly one atom.", why: "That is one sig." },
        ],
        hint: "abstract is a statement about the children.",
      },
      {
        id: "t1-11",
        kind: "sig",
        q: "Social network: a <code>User</code> has <code>follows</code> (any number of users). A <code>Post</code> has exactly one <code>author</code> (User) and any number of <code>likes</code> (User).",
        answer:
          "sig User { follows: set User } sig Post { author: one User, likes: set User }",
        starter: "",
        hint: "Fields can refer to their own signature.",
        why: {
          follows: "Any number of users: set User.",
          author: "Exactly one.",
          likes: "Any number.",
        },
      },
      {
        id: "t1-12",
        kind: "mc",
        q: "<code>sig Shelf { stock: Item -> one Bin }</code>. What does it say?",
        options: [
          {
            t: "Each shelf holds exactly one item.",
            why: "The multiplicity is on the Bin side.",
          },
          {
            t: "For each shelf, every Item is assigned exactly one Bin.",
            ok: true,
            why: "Item -> one Bin: every item maps to exactly one bin (per shelf). This also forces every Item to appear.",
          },
          {
            t: "For each shelf, each Bin holds exactly one item.",
            why: "That would be Item one -> Bin.",
          },
          {
            t: "stock is a binary relation.",
            why: "It is ternary: Shelf -> Item -> Bin.",
          },
        ],
        hint: "Count the columns, then read the right-hand multiplicity.",
      },
      {
        id: "t1-13",
        kind: "sig",
        q: "Library: <code>Book</code> has at least one <code>copies</code> (Copy). A <code>Copy</code> has an optional <code>borrower</code> (Member). <code>Member</code> has no fields. Copies are a kind of <code>Item</code>, and so are <code>Dvd</code>s; nothing is an Item without being one of those two.",
        answer:
          "abstract sig Item {} sig Copy extends Item { borrower: lone Member } sig Dvd extends Item {} sig Book { copies: some Copy } sig Member {}",
        starter: "",
        hint: "Item is abstract; Copy and Dvd extend it.",
        why: {
          Item: '"Nothing is an Item without being one of those two" means abstract.',
          copies: "At least one copy: some.",
          borrower: "Optional: lone.",
        },
      },
      {
        id: "t1-14",
        kind: "mc",
        q: 'You need "every order has one or more lines, and every line belongs to exactly one order". Which declarations capture both halves?',
        options: [
          {
            t: "<code>sig Order { lines: some Line }</code> and <code>sig Line {}</code>",
            why: "A line could belong to two orders or to none.",
          },
          {
            t: "<code>sig Order {}</code> and <code>sig Line { order: one Order }</code>",
            why: "Every line has one order, but an order might have no lines.",
          },
          {
            t: "<code>sig Order { lines: some Line }</code> and <code>sig Line { order: one Order }</code> plus a fact <code>lines = ~order</code>",
            ok: true,
            why: "Both multiplicities plus a fact tying the two fields together.",
          },
          {
            t: "<code>sig Order { lines: one Line }</code>",
            why: "Exactly one line per order, and nothing about lines.",
          },
        ],
        hint: "Each multiplicity speaks about one direction only.",
      },
    ],
  });

  /* =================== SECTION 2 =================== */
  const fam = M.family;
  C.sections.push({
    id: "rels",
    title: "Relations and operators",
    blurb:
      "Atoms, tuples and the relational operators: union, difference, product, the dot join, transpose and closure.",
    concepts: [
      {
        id: "relations",
        title: "Atoms, tuples and relations",
        html: `
<p>Every value in Alloy is a <b>relation</b>: a set of tuples of atoms, all of the same length (the <b>arity</b>). A set like <code>Person</code> is a relation of arity 1; a field like <code>parent</code> has arity 2.</p>
<div class="fig" data-fig="table"></div>
<p>Three built-in constants are always available:</p>
<ul>
<li><code>univ</code>, the set of every atom in the instance;</li>
<li><code>none</code>, the empty set;</li>
<li><code>iden</code>, the binary relation pairing each atom with itself.</li>
</ul>
<p>The rest of this section uses the family model below. Note that <code>parent</code> points <b>from child to parent</b>, and that <code>Me</code> is one particular person (who might be a man or a woman).</p>
<pre class="al">${fam}</pre>
<div class="fig" data-fig="family"></div>`,
        ex: [
          {
            id: "r1",
            kind: "mc",
            level: 1,
            q: "In the family model, what is the arity of <code>parent</code>, and what does a tuple <code>(a, b)</code> in it mean?",
            options: [
              {
                t: "Arity 1: a and b are parents.",
                why: "A field always adds a column for its signature, so it is at least binary.",
              },
              {
                t: "Arity 2: b is a parent of a.",
                ok: true,
                why: "parent is declared in Person: the first column is the child, the second the parent.",
              },
              {
                t: "Arity 2: a is a parent of b.",
                why: "The declaring signature (the child) comes first.",
              },
              {
                t: "Arity 3.",
                why: "Only one arrow is involved: Person × Person.",
              },
            ],
            hint: "The first column of a field is the signature that declares it.",
          },
          {
            id: "r2",
            kind: "expr",
            level: 2,
            model: fam,
            q: "Write an expression for the binary relation that pairs <b>every person with themselves</b>, and nothing else. Use <code>iden</code>.",
            answer: "iden & Person -> Person",
            mistakes: [
              {
                a: "Person -> Person",
                msg: "<code>Person -> Person</code> pairs every person with every person, not only with themselves.",
              },
            ],
            hint: "iden pairs every atom with itself; intersect it with all person-to-person pairs.",
          },
          {
            id: "r3",
            kind: "mc",
            level: 3,
            q: "Which of these expressions is <b>always</b> equal to <code>univ</code> in the family model (no other signatures exist)?",
            options: [
              {
                t: "<code>Person</code>",
                ok: true,
                why: "Person is the only top-level signature, so every atom is a Person.",
              },
              { t: "<code>Man</code>", why: "Women are atoms too." },
              {
                t: "<code>Person.parent</code>",
                why: "That is only the people who are someone\u2019s parent.",
              },
              { t: "<code>Me</code>", why: "Me is one atom." },
            ],
            hint: "univ = union of all top-level signatures.",
          },
        ],
      },
      {
        id: "setops",
        title: "Set operators: + & - in = and ->",
        html: `
<p>Relations of the same arity combine like sets:</p>
<div class="fig" data-fig="venn"></div>
<pre class="al">Man + Woman        -- union: all men and women
Person - Man       -- difference: persons who are not men
Man & Me           -- intersection: Me, if Me is a man; otherwise none
Man -> Woman       -- product: every (man, woman) pair, arity 2</pre>
<p>Two comparison operators turn expressions into <b>formulas</b> (true or false):</p>
<pre class="al">Me in Man          -- subset: Me is a man
Man + Woman = Person   -- equality: same tuples</pre>
<p>Alloy checks arities: <code>Man + parent</code> is a type error, because you cannot unite a set with a binary relation. The arrow <code>-></code> is the way to <i>build</i> wider relations: if <code>A</code> has arity <i>n</i> and <code>B</code> arity <i>m</i>, then <code>A -> B</code> has arity <i>n + m</i>.</p>`,
        ex: [
          {
            id: "o1",
            kind: "expr",
            level: 1,
            model: fam,
            q: "All people who are <b>not</b> men.",
            answer: "Person - Man",
            mistakes: [
              {
                a: "Man - Person",
                msg: "Difference is not symmetric: <code>Man - Person</code> removes everybody, giving none.",
              },
            ],
            hint: "Difference: -.",
          },
          {
            id: "o2",
            kind: "expr",
            level: 2,
            model: fam,
            q: "The binary relation that pairs <b>every man with every woman</b> (man first).",
            answer: "Man -> Woman",
            mistakes: [
              {
                a: "Woman -> Man",
                msg: "The order of columns matters: you produced (woman, man) pairs.",
              },
            ],
            hint: "Product builds pairs.",
          },
          {
            id: "o3",
            kind: "formula",
            level: 3,
            model: M.staff,
            q:
              'In this model <code>Student</code> and <code>Employee</code> are overlapping subsets of <code>Person</code>.<pre class="al">' +
              M.staff +
              "</pre>Write a constraint: <b>nobody is both</b> a student and an employee, <b>and everybody</b> is at least one of the two.",
            answer: "no Student & Employee and Student + Employee = Person",
            mistakes: [
              {
                a: "no Student & Employee",
                msg: 'You covered "nobody is both", but not "everybody is at least one": a person who is neither is still allowed.',
              },
              {
                a: "Student + Employee = Person",
                msg: 'You covered "everybody is at least one", but a person could still be both.',
              },
            ],
            hint: "Two parts joined with and: an emptiness test on the intersection, and an equality on the union.",
          },
        ],
      },
      {
        id: "join",
        title: "The dot join: Alloy\u2019s workhorse",
        html: `
<p>The <b>dot join</b> <code>a.b</code> matches the <i>last</i> column of <code>a</code> with the <i>first</i> column of <code>b</code>, keeps the matching pairs, and drops the column they share. Joining a set with a relation is navigation:</p>
<div class="fig" data-fig="join"></div>
<p>Joining a relation with a relation composes them: <code>parent.parent</code> pairs each person with their grandparents.</p>
<div class="fig" data-fig="join2"></div>
<pre class="al">Me.parent               -- Me's parents
Me.parent.parent        -- Me's grandparents
parent.Me               -- Me's children (people whose parent is Me)
Person.parent           -- everyone who is somebody's parent
parent[Me]              -- box join: same as Me.parent</pre>
<p>The result has arity <i>n + m − 2</i>. That is why joining two plain sets is an error: there is no column left. The <b>box join</b> <code>r[x]</code> means <code>x.r</code>; it binds more loosely than the dot, so <code>a.b[c]</code> is <code>c.(a.b)</code>.</p>`,
        ex: [
          {
            id: "j1",
            kind: "expr",
            level: 1,
            model: fam,
            q: "<code>Me</code>\u2019s parents.",
            answer: "Me.parent",
            mistakes: [
              {
                a: "parent.Me",
                msg: "You navigated backwards: <code>parent.Me</code> gives the people whose parent is Me (Me\u2019s children).",
              },
            ],
            hint: "Start from Me and follow parent.",
          },
          {
            id: "j2",
            kind: "expr",
            level: 2,
            model: fam,
            q: "<code>Me</code>\u2019s grandparents.",
            answer: "Me.parent.parent",
            mistakes: [
              {
                a: "parent.parent.Me",
                msg: "That goes downwards: it gives Me\u2019s grandchildren.",
              },
              {
                a: "Me.parent",
                msg: "Only one step: these are the parents, not the grandparents.",
              },
            ],
            hint: "Follow parent twice.",
          },
          {
            id: "j3",
            kind: "expr",
            level: 3,
            model: fam,
            q: "<code>Me</code>\u2019s siblings: people who share <b>at least one</b> parent with Me, <b>excluding Me</b>.",
            answer: "Me.parent.~parent - Me",
            mistakes: [
              {
                a: "Me.parent.~parent",
                msg: "Close: going up to the parents and back down to their children also reaches Me, so subtract Me.",
              },
              {
                a: "Me.~parent.parent - Me",
                msg: "You went down then up, which gives the other parents of Me\u2019s children, not siblings.",
              },
              {
                a: "parent.Me.parent - Me",
                msg: "You went down then up, which gives the other parents of Me\u2019s children, not siblings.",
              },
            ],
            inst: [
              {
                Man: "Man0 Man1",
                Woman: "Woman0",
                Me: "Man0",
                parent: "Man0->Woman0 Man1->Woman0",
              },
            ],
            hint: "Up to the parents, then down to their children (parent.X or X.~parent), then remove Me.",
          },
        ],
      },
      {
        id: "closure",
        title: "Transpose, closure, restriction and override",
        html: `
<p>Four more operators on binary relations:</p>
<pre class="al">~parent          -- transpose: parent -> child
^parent          -- transitive closure: one or more steps
*parent          -- reflexive transitive closure: zero or more steps (= ^parent + iden)
Man <: parent    -- domain restriction: tuples whose child is a man
parent :> Woman  -- range restriction: tuples whose parent is a woman (mothers)
spouse ++ (a -> b)   -- override: same as spouse, except a now maps only to b</pre>
<div class="fig" data-fig="closure"></div>
<p>Closure is what makes Alloy so good at reachability: <code>Me.^parent</code> is every ancestor, no matter how many generations back. With <code>*</code> the starting point is included too: <code>Me.*parent</code> contains <code>Me</code>.</p>
<p>Override <code>r ++ s</code> keeps <code>s</code> and every tuple of <code>r</code> whose first atom is not mentioned in <code>s</code>. It is how you describe "the same map, with one entry replaced".</p>`,
        ex: [
          {
            id: "c1",
            kind: "expr",
            level: 1,
            model: fam,
            q: "<code>Me</code>\u2019s children, using transpose.",
            answer: "Me.~parent",
            rules: [
              {
                re: "~",
                must: true,
                msg: "The result is right, but this exercise asks you to use transpose (<code>~</code>).",
              },
            ],
            mistakes: [
              {
                a: "Me.parent",
                msg: "That is Me\u2019s parents. Flip the relation first.",
              },
            ],
            hint: "~parent maps parents to children.",
          },
          {
            id: "c2",
            kind: "expr",
            level: 2,
            model: fam,
            q: "All of <code>Me</code>\u2019s ancestors (parents, grandparents, …). Me is not an ancestor of Me, unless the family has a cycle.",
            answer: "Me.^parent",
            mistakes: [
              {
                a: "Me.*parent",
                msg: "<code>*</code> also takes zero steps, so it always includes Me itself. Use <code>^</code>.",
              },
              {
                a: "Me.parent.parent",
                msg: "Only exactly two generations up. Closure follows any number of steps.",
              },
            ],
            hint: "One or more steps of parent.",
          },
          {
            id: "c3",
            kind: "expr",
            level: 3,
            model: fam,
            q: "The <code>parent</code> relation restricted to <b>fathers</b>: the (child, parent) pairs where the parent is a man.",
            answer: "parent :> Man",
            mistakes: [
              {
                a: "Man <: parent",
                msg: "Domain restriction filters the first column: you kept the pairs whose <b>child</b> is a man (sons and their parents).",
              },
              {
                a: "parent.Man",
                msg: "Joining drops the Man column: you get a set of children, not pairs.",
              },
            ],
            hint: "Filter on the second (last) column.",
          },
        ],
      },
    ],
    test: [
      {
        id: "t2-1",
        kind: "expr",
        model: fam,
        q: "People who have <b>no</b> parent recorded in the model.",
        answer: "Person - parent.Person",
        mistakes: [
          {
            a: "Person - Person.parent",
            msg: "<code>Person.parent</code> is the set of people who are parents; you removed parents instead of people who have parents.",
          },
        ],
        hint: "parent.Person = everyone who has some parent.",
      },
      {
        id: "t2-2",
        kind: "expr",
        model: fam,
        q: "The binary relation pairing each person with their <b>grandparents</b>.",
        answer: "parent.parent",
        hint: "Compose parent with itself.",
      },
      {
        id: "t2-3",
        kind: "expr",
        model: fam,
        q: "Women who are somebody\u2019s mother.",
        answer: "Woman & Person.parent",
        mistakes: [
          {
            a: "Woman & parent.Person",
            msg: "<code>parent.Person</code> is the people who have a parent (children), not the people who are parents.",
          },
        ],
        hint: "Person.parent = all parents. Intersect with Woman.",
      },
      {
        id: "t2-4",
        kind: "expr",
        model: fam,
        q: "All of <code>Me</code>\u2019s descendants (children, grandchildren, …).",
        answer: "Me.^~parent",
        mistakes: [
          { a: "Me.^parent", msg: "Those are the ancestors." },
          { a: "Me.*~parent", msg: "<code>*</code> includes Me itself." },
        ],
        hint: "Closure of the transposed relation.",
      },
      {
        id: "t2-5",
        kind: "mc",
        q: "Let <code>r = {(a,b), (b,c)}</code> and <code>s = {(b,x), (c,y), (a,z)}</code>. What is <code>r.s</code>?",
        options: [
          {
            t: "<code>{(a,x), (b,y)}</code>",
            ok: true,
            why: "(a,b) meets (b,x) giving (a,x); (b,c) meets (c,y) giving (b,y).",
          },
          {
            t: "<code>{(a,z)}</code>",
            why: "Join matches r\u2019s last column with s\u2019s first, not first with first.",
          },
          {
            t: "<code>{(a,b,x), (b,c,y)}</code>",
            why: "The matched column is dropped.",
          },
          {
            t: "<code>{x, y}</code>",
            why: "Two binary relations give a binary result.",
          },
        ],
        hint: "Match the last column of r with the first of s.",
      },
      {
        id: "t2-6",
        kind: "expr",
        model: fam,
        q: "The <b>sibling relation</b>: each person paired with every <i>other</i> person who shares at least one parent with them.",
        answer: "parent.~parent - iden",
        mistakes: [
          {
            a: "parent.~parent",
            msg: "Everybody with a parent is paired with themselves too; remove <code>iden</code>.",
          },
          {
            a: "~parent.parent - iden",
            msg: "You went down then up: that pairs co-parents (two people with a common child).",
          },
        ],
        hint: "Up then down, minus the identity.",
      },
      {
        id: "t2-7",
        kind: "mc",
        q: "What does <code>r ++ s</code> contain?",
        options: [
          { t: "All tuples of r and of s.", why: "That is r + s." },
          {
            t: "The tuples of s, plus those tuples of r whose first atom does not appear as a first atom in s.",
            ok: true,
            why: "Override replaces r\u2019s entries for every key that s mentions.",
          },
          { t: "The tuples of r that are not in s.", why: "That is r - s." },
          {
            t: "r if s is empty, otherwise none.",
            why: "When s is empty the result is r, but otherwise it merges both.",
          },
        ],
        hint: 'Think "update a map".',
      },
      {
        id: "t2-8",
        kind: "expr",
        model: M.fs,
        q:
          'In the file-system model, every object that can be reached from <code>Root</code> by going into directories (Root itself excluded).<pre class="al">' +
          M.fs +
          "</pre>",
        answer: "Root.^contents",
        mistakes: [
          { a: "Root.*contents", msg: "<code>*</code> includes Root itself." },
          { a: "Root.contents", msg: "Only Root\u2019s direct children." },
        ],
        hint: "Transitive closure.",
      },
      {
        id: "t2-9",
        kind: "expr",
        model: M.fs,
        q: "Directories that <b>directly</b> contain no files (they may contain directories).",
        answer: "Dir - contents.File",
        mistakes: [
          {
            a: "Dir - contents.Object",
            msg: "You removed every directory with any content, including those holding only directories.",
          },
        ],
        hint: "contents.File is the set of directories that contain some file.",
      },
      {
        id: "t2-10",
        kind: "mc",
        q: "Which statement about <code>*r</code> and <code>^r</code> is correct?",
        options: [
          {
            t: "<code>*r = ^r + iden</code>",
            ok: true,
            why: "Reflexive closure adds every atom related to itself.",
          },
          {
            t: "<code>*r = ^r + r</code>",
            why: "r is already contained in ^r.",
          },
          {
            t: "<code>*r = ^r</code> when r is acyclic.",
            why: "No: *r still contains the identity pairs.",
          },
          { t: "<code>^r = r.r</code>", why: "That is only two steps." },
        ],
        hint: "Zero steps vs one step.",
      },
      {
        id: "t2-11",
        kind: "expr",
        model: fam,
        q: "People who are their <b>own ancestor</b> (only possible if the family has a cycle). Use closure and <code>iden</code>, no quantifiers.",
        answer: "(^parent & iden).Person",
        mistakes: [
          {
            a: "^parent & iden",
            msg: "Right idea, but this is a binary relation of (p, p) pairs; join it with Person to get a set.",
          },
        ],
        hint: "Pairs (p, p) in ^parent are exactly those people. Then turn the relation into a set with a join.",
      },
      {
        id: "t2-12",
        kind: "mc",
        q: "Which expression equals <code>parent[Me]</code>?",
        options: [
          {
            t: "<code>parent.Me</code>",
            why: "Box join puts the argument on the left: r[x] = x.r.",
          },
          {
            t: "<code>Me.parent</code>",
            ok: true,
            why: "Box join: r[x] is x.r.",
          },
          { t: "<code>Me.~parent</code>", why: "That is Me\u2019s children." },
          {
            t: "<code>Me -> parent</code>",
            why: "That is a product of arity 3.",
          },
        ],
        hint: "r[x] = x.r",
      },
      {
        id: "t2-13",
        kind: "expr",
        model: fam,
        q: "<code>Me</code>\u2019s <b>cousins</b>: grandchildren of Me\u2019s grandparents who are neither Me nor Me\u2019s siblings.",
        answer: "Me.parent.parent.~parent.~parent - Me.parent.~parent",
        mistakes: [
          {
            a: "Me.parent.parent.~parent.~parent - Me",
            msg: "Me\u2019s siblings are also grandchildren of the same grandparents; subtract them too.",
          },
        ],
        hint: "Up two, down two, minus everyone reached by up one, down one (that includes Me).",
      },
      {
        id: "t2-14",
        kind: "mc",
        q: "Which expression is a <b>type error</b> in Alloy?",
        options: [
          {
            t: "<code>Me.Man</code>",
            ok: true,
            why: "Joining two sets would leave arity 0.",
          },
          {
            t: "<code>Man -> Me</code>",
            why: "Product of sets is fine (arity 2).",
          },
          {
            t: "<code>parent.Man</code>",
            why: "Binary joined with unary gives a set.",
          },
          {
            t: "<code>~parent.parent</code>",
            why: "Binary joined with binary gives binary.",
          },
        ],
        hint: "Count the arity of the result.",
      },
    ],
  });
})(window.COURSE);
