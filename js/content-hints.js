/* content-hints.js — the 2nd and 3rd hint of every exercise (the 1st is the exercise's own `hint`).
   Each hint is a little stronger than the one before; the 3rd points almost straight at the answer. */
window.COURSE.extraHints = {
  /* ---------- Section 1 ---------- */
  i1: [
    "The search is exhaustive, but only up to a bound.",
    "The answer is about instances with at most 5 atoms per signature, nothing larger.",
  ],
  i2: [
    "Alloy has no scalars: every value is a relation.",
    'A "single" person is a set that happens to hold exactly one atom.',
  ],
  i3: [
    "Alloy bets that bugs usually show up in small examples.",
    "Pick the reply that mentions small counterexamples and an exhaustive search of small scopes.",
  ],
  s1: [
    "You need one parent signature and two child signatures declared with <code>extends</code>.",
    "Mark <code>Animal</code> as <code>abstract</code>, then declare <code>sig Dog, Cat extends Animal {}</code>.",
  ],
  s2: [
    "<code>in</code> makes a subset of Employee, but says nothing about how subsets relate to each other.",
    "Overlap is allowed: one atom can be in Manager and Remote at once.",
  ],
  s3: [
    '"Exactly three colours" means each colour is a single atom: <code>one sig</code>.',
    "Write <code>abstract sig Color {}</code>, <code>one sig Red, Yellow, Green extends Color {}</code> and <code>sig Light {}</code> (or the <code>enum</code> shorthand).",
  ],
  f1: [
    '"Exactly one" is the multiplicity <code>one</code>; "any number" is <code>set</code>.',
    "<code>sig Book { author: one Person, readers: set Person }</code>, plus <code>sig Person {}</code>.",
  ],
  f2: [
    "At least one = <code>some</code>, exactly one = <code>one</code>, at most one = <code>lone</code>.",
    "<code>sig Team { members: some Person, captain: one Person, coach: lone Person }</code>.",
  ],
  f3: [
    "The field lives in <code>Course</code> and has two more columns: Student and Grade.",
    "Put the multiplicity on the right of the arrow: <code>grade: Student -> lone Grade</code>.",
  ],
  "t1-1": [
    "Object is abstract; File and Dir both extend it.",
    "Dir gets <code>contents: set Object</code>, and Root is <code>one sig Root extends Dir {}</code>.",
  ],
  "t1-2": [
    "A is not abstract, so it may have atoms of its own.",
    'Siblings B and C never overlap, but an atom can be "just an A".',
  ],
  "t1-3": [
    "<code>lone</code> limits how many spouses each person has, and nothing else.",
    "Symmetry, irreflexivity and the reverse direction would all need facts.",
  ],
  "t1-4": [
    "The keyword on the right constrains targets per source; on the left, sources per target.",
    "<code>A -> one B</code>: each A has exactly one B. <code>A one -> B</code>: each B has exactly one A.",
  ],
  "t1-5": [
    "<code>one</code> = exactly one, <code>some</code> = at least one, <code>lone</code> = ?",
    "Zero or one is <code>lone</code>.",
  ],
  "t1-6": [
    'Lot is <code>one sig</code>; spots needs "at least one"; car is optional.',
    "<code>one sig Lot { spots: some Spot }</code>, <code>sig Spot { car: lone Car }</code>, <code>sig Car {}</code>.",
  ],
  "t1-7": [
    "A subset signature can name several parents joined with +.",
    "Vip atoms come from Customer or Partner (or both): a subset of their union.",
  ],
  "t1-8": [
    "Declare the enum first, then three fields on Meeting.",
    "<code>enum Day { Mon, Tue, Wed }</code> and <code>sig Meeting { day: one Day, attendees: some Person, room: lone Room }</code>.",
  ],
  "t1-9": [
    "A field\u2019s first column is always the signature that declares it.",
    "contents goes from directories to objects: Dir × Object.",
  ],
  "t1-10": [
    'abstract only says "no atoms outside the children".',
    "With no children there is nothing to cover, so it behaves like an ordinary signature.",
  ],
  "t1-11": [
    "User has one field, Post has two.",
    "<code>sig User { follows: set User }</code> and <code>sig Post { author: one User, likes: set User }</code>.",
  ],
  "t1-12": [
    "stock has three columns: Shelf, Item, Bin.",
    "<code>Item -> one Bin</code>: per shelf, every Item maps to exactly one Bin.",
  ],
  "t1-13": [
    "Item is abstract with two children; Copy has the optional borrower.",
    "<code>abstract sig Item {}</code>, <code>sig Copy extends Item { borrower: lone Member }</code>, <code>sig Dvd extends Item {}</code>, <code>sig Book { copies: some Copy }</code>, <code>sig Member {}</code>.",
  ],
  "t1-14": [
    "You need both multiplicities, and something that ties the two fields together.",
    "Choose the option with <code>lines: some Line</code>, <code>order: one Order</code> and a fact <code>lines = ~order</code>.",
  ],
  /* ---------- Section 2 ---------- */
  r1: [
    "parent is declared inside Person, and Person points to Person.",
    "Two columns: the child first, then the parent.",
  ],
  r2: [
    "<code>Person -> Person</code> is every pair of people; <code>iden</code> is every atom with itself.",
    "Intersect them: <code>iden &amp; Person -> Person</code> (here <code>iden</code> alone also works, as every atom is a Person).",
  ],
  r3: [
    "univ is every atom in the instance.",
    "Person is the only top-level signature, so it already holds every atom.",
  ],
  o1: ["Start from all people and remove a set.", "<code>Person - Man</code>."],
  o2: [
    "The arrow makes every combination of a left atom and a right atom.",
    "Men first: <code>Man -> Woman</code>.",
  ],
  o3: [
    '"Nobody is both" talks about <code>Student &amp; Employee</code>; "everybody is one of them" talks about <code>Student + Employee</code>.',
    "<code>no Student &amp; Employee and Student + Employee = Person</code>.",
  ],
  j1: ["Join Me with the parent relation.", "<code>Me.parent</code>."],
  j2: [
    "Joining twice goes up two generations.",
    "<code>Me.parent.parent</code>.",
  ],
  j3: [
    "Me.parent gives the parents; <code>~parent</code> walks back down to their children.",
    "<code>Me.parent.~parent - Me</code>.",
  ],
  c1: [
    "Flip parent with <code>~</code> so it maps parents to children.",
    "<code>Me.~parent</code>.",
  ],
  c2: [
    "<code>^</code> follows a relation one or more times; <code>*</code> also includes zero steps.",
    "<code>Me.^parent</code>.",
  ],
  c3: [
    "<code>r :> S</code> keeps tuples whose last atom is in S.",
    "<code>parent :> Man</code>.",
  ],
  "t2-1": [
    "Subtract the people who do have a parent from Person.",
    "<code>Person - parent.Person</code>.",
  ],
  "t2-2": [
    "Joining a binary relation with itself composes it.",
    "<code>parent.parent</code>.",
  ],
  "t2-3": [
    "Person.parent is the set of everyone who is someone\u2019s parent.",
    "<code>Woman &amp; Person.parent</code>.",
  ],
  "t2-4": [
    "Descendants go downwards: use the transpose, then closure.",
    "<code>Me.^~parent</code>.",
  ],
  "t2-5": [
    "(a,b) can only meet tuples of s starting with b; (b,c) only those starting with c.",
    "You get (a,x) and (b,y).",
  ],
  "t2-6": [
    "<code>parent.~parent</code> pairs people who share a parent, including each person with themselves.",
    "<code>parent.~parent - iden</code>.",
  ],
  "t2-7": [
    "Override replaces the entries of r whose key appears in s.",
    "s wins; r keeps only the tuples whose first atom is not a first atom of s.",
  ],
  "t2-8": [
    "Start at Root and follow contents one or more times.",
    "<code>Root.^contents</code>.",
  ],
  "t2-9": [
    "Remove from Dir every directory that contains some file.",
    "<code>Dir - contents.File</code>.",
  ],
  "t2-10": [
    "The two differ only by the identity pairs.",
    "<code>*r = ^r + iden</code>.",
  ],
  "t2-11": [
    "<code>^parent &amp; iden</code> keeps exactly the pairs (p, p) where p is their own ancestor.",
    "Turn those pairs into a set with a join: <code>(^parent &amp; iden).Person</code>.",
  ],
  "t2-12": [
    "The box join puts the argument on the left of a dot.",
    "parent[Me] is the same as <code>Me.parent</code>.",
  ],
  "t2-13": [
    "<code>Me.parent.parent.~parent.~parent</code> reaches all grandchildren of Me\u2019s grandparents.",
    "Then subtract <code>Me.parent.~parent</code>, which holds Me and Me\u2019s siblings.",
  ],
  "t2-14": [
    "A join of arity 1 with arity 1 would leave arity 0.",
    "The type error is the join of two sets: <code>Me.Man</code>.",
  ],
  /* ---------- Section 3 ---------- */
  l1: [
    "A self-loop is a pair (n, n) in edges.",
    "<code>no iden &amp; edges</code>.",
  ],
  l2: [
    "Symmetric means the relation equals its own transpose.",
    "<code>edges = ~edges</code>.",
  ],
  l3: [
    "Sinks are <code>Node - edges.Node</code>.",
    "<code>some edges implies some Node - edges.Node else one Node</code>.",
  ],
  q1: [
    "Quantify over every course c and ask whether some student takes it.",
    "<code>all c: Course | some takes.c</code>.",
  ],
  q2: [
    "For every course c, c must not be in what you reach by following prereq one or more times.",
    "<code>all c: Course | c not in c.^prereq</code>.",
  ],
  q3: [
    "Use two variables and make sure they are different students.",
    "<code>all disj s1, s2: Student | s1.takes != s2.takes</code>.",
  ],
  n1: [
    "Count with <code>#s.takes</code> and check both bounds.",
    "<code>all s: Student | #s.takes >= 1 and #s.takes =&lt; 3</code>.",
  ],
  n2: [
    "Build the set with <code>{ c: Course | … }</code>; count the students of c with <code>#takes.c</code>.",
    "<code>{ c: Course | #takes.c > 2 }</code>.",
  ],
  n3: [
    "Doubling a count needs <code>mul</code>, not <code>+</code>.",
    "<code>all p: Prof | mul[#taughtBy.p, 2] =&lt; #Course</code>.",
  ],
  "t3-1": [
    "No node may be related to itself by <code>^edges</code>.",
    "<code>no iden &amp; ^edges</code>.",
  ],
  "t3-2": [
    "From each n, <code>n.*edges</code> must contain every node.",
    "<code>all n: Node | Node in n.*edges</code>.",
  ],
  "t3-3": [
    "Use <code>one r: Node | …</code> with a reachability test.",
    "<code>one r: Node | Node in r.*edges</code>.",
  ],
  "t3-4": [
    "Three parts: <code>no iden &amp; ^edges</code>, at most one incoming edge per node, exactly one node with none.",
    "<code>no iden &amp; ^edges and (all n: Node | lone edges.n) and (one n: Node | no edges.n)</code>.",
  ],
  "t3-5": [
    "The prerequisites of s\u2019s courses must be a subset of s\u2019s courses.",
    "<code>all s: Student | s.takes.prereq in s.takes</code>.",
  ],
  "t3-6": [
    "There must exist a professor p whose courses are all courses.",
    "<code>some p: Prof | Course = taughtBy.p</code>.",
  ],
  "t3-7": [
    "In A each x picks its own y; in B a single y must work for every x.",
    "B is stronger: it implies A, but not the reverse.",
  ],
  "t3-8": [
    "There is no x at all, so <code>all</code> has nothing to fail on and <code>some</code> has no witness.",
    "The first is true, the second false.",
  ],
  "t3-9": [
    "Build the set of idle students with a comprehension, then count it.",
    "<code>#{ s: Student | no s.takes } = 2</code>.",
  ],
  "t3-10": [
    "It forbids two different atoms having the same image.",
    "That property is injectivity.",
  ],
  "t3-11": [
    "Quantify over two different courses; if they share a teacher, one may not be a direct prerequisite of the other.",
    "<code>all disj c1, c2: Course | c1.taughtBy = c2.taughtBy implies c2 not in c1.prereq</code>.",
  ],
  "t3-12": [
    "They differ only when no x satisfies p.",
    "<code>one</code> needs exactly one witness; <code>lone</code> also accepts none.",
  ],
  "t3-13": [
    "Compare <code>#takes.d</code> with <code>#takes.c</code> for every other course d.",
    "<code>one c: Course | all d: Course - c | #takes.d &lt; #takes.c</code>.",
  ],
  "t3-14": [
    "First part: <code>all n: Node | some n.edges implies one n.edges</code>, in parentheses.",
    "<code>(all n: Node | some n.edges implies one n.edges) and some n: Node | no n.edges</code>.",
  ],
  /* ---------- Section 4 ---------- */
  fa1: [
    "No directory may have Root among its contents.",
    "<code>no contents.Root</code>.",
  ],
  fa2: [
    "For each o in <code>Object - Root</code>, count the directories that contain it.",
    "<code>all o: Object - Root | one contents.o</code>.",
  ],
  fa3: [
    "Reachability: <code>Object in Root.*contents</code>. Acyclicity: no directory in its own <code>^contents</code>.",
    "<code>Object in Root.*contents and no d: Dir | d in d.^contents</code>.",
  ],
  p1: [
    "The body tests whether <code>d.contents</code> is empty.",
    "<code>pred isEmpty[d: Dir] { no d.contents }</code>.",
  ],
  p2: [
    "<code>d.^contents</code> is everything below d; keep only files.",
    "<code>fun files[d: Dir]: set File { d.^contents &amp; File }</code>.",
  ],
  p3: [
    "Guard: <code>c not in s.takes</code>. Requirement: every prerequisite of c is in <code>s.takes</code>.",
    "<code>pred canTake[s: Student, c: Course] { c not in s.takes and c.prereq in s.takes }</code>.",
  ],
  a1: [
    "A check shows an instance only when the assertion fails.",
    "It is a counterexample: the facts hold, the assertion doesn\u2019t.",
  ],
  a2: [
    "Dir and File share Object\u2019s scope of 3.",
    "Exactly 2 Dirs leave room for at most 1 File, 3 Objects in total.",
  ],
  a3: [
    "A check fails only if some instance breaks the assertion.",
    "With no instances at all, the facts must contradict each other, and every check passes vacuously.",
  ],
  "t4-1": [
    "A fun returns an expression: follow parent one or more times from p.",
    "<code>fun ancestors[p: Person]: set Person { p.^parent }</code>.",
  ],
  "t4-2": [
    "Two conditions: a and b differ, and their parent sets overlap.",
    "<code>pred siblings[a, b: Person] { a != b and some a.parent &amp; b.parent }</code>.",
  ],
  "t4-3": [
    "First the courses of p, then the students who take any of them.",
    "<code>fun students[p: Prof]: set Student { takes.(taughtBy.p) }</code>.",
  ],
  "t4-4": [
    "For each file f, some directory must contain it.",
    "<code>all f: File | some contents.f</code>.",
  ],
  "t4-5": [
    "One of them restricts every instance; the other is a named formula.",
    "A fact is always enforced; a predicate only when called or run.",
  ],
  "t4-6": [
    "A property you expect to hold is an assertion, tested with check.",
    "<code>assert Same { all x: S | p[x] iff q[x] }</code>, then <code>check Same</code>.",
  ],
  "t4-7": [
    "An empty block adds no constraint beyond the facts.",
    "Any instance satisfying the facts, with at most 3 atoms per top-level signature.",
  ],
  "t4-8": [
    "o must be in what you reach from d by one or more contents steps.",
    "<code>pred inside[o: Object, d: Dir] { o in d.^contents }</code>.",
  ],
  "t4-9": [
    "The scope of 2 for Dir includes Root.",
    "That leaves at most 1 other directory.",
  ],
  "t4-10": [
    "Case one: <code>#s.takes > 2</code>. Case two: some course of s is also a prerequisite of a course of s.",
    "<code>pred overloaded[s: Student] { #s.takes > 2 or some s.takes &amp; s.takes.prereq }</code>.",
  ],
  "t4-11": [
    "Contradictory facts leave no instances at all.",
    "The check passes vacuously, and nothing warns you.",
  ],
  "t4-12": [
    "The directories containing o are the ones paired with o in contents.",
    "<code>fun parentOf[o: Object]: set Dir { contents.o }</code>.",
  ],
  "t4-13": [
    "Edge test: <code>a -> b in edges</code>. Reachability back: <code>a not in b.*edges</code>.",
    "<code>pred bridge[a, b: Node] { a -> b in edges and a not in b.*edges }</code>.",
  ],
  "t4-14": [
    'Without "for", Alloy picks a default bound.',
    "The default is 3 atoms per top-level signature.",
  ],
  /* ---------- Section 5 ---------- */
  m1: [
    "The prime always looks one state ahead.",
    "At state 2, <code>Trash'</code> is the value at state 3.",
  ],
  m2: [
    "<code>after f</code> evaluates f in the next state.",
    "<code>after no Trash</code> (or <code>no Trash'</code>).",
  ],
  m3: [
    "Now: <code>no Trash</code>. Next state: exactly one file, using a prime.",
    "<code>no Trash and one Trash'</code>.",
  ],
  tl1: [
    "Never = in every state, not.",
    "<code>always Light.color != Yellow</code>.",
  ],
  tl2: [
    '"Infinitely often" = at every point, it will happen again later.',
    "<code>always eventually Light.color = Green</code>.",
  ],
  tl3: [
    "Inside always: if red now, then red until green.",
    "<code>always (Light.color = Red implies (Light.color = Red until Light.color = Green))</code>.",
  ],
  e1: [
    "Guard: <code>f not in Trash</code>. Effect: <code>Trash' = …</code>.",
    "<code>pred delete[f: File] { f not in Trash  Trash' = Trash + f }</code>.",
  ],
  e2: [
    "Guard: <code>f in Trash</code>. Effect: the new trash is the old one without f.",
    "<code>pred restore[f: File] { f in Trash  Trash' = Trash - f }</code>.",
  ],
  e3: [
    "Guards: f not in Trash, f not in Shared. Effect on Trash. Frame: Shared unchanged.",
    "<code>pred delete[f: File] { f not in Trash  f not in Shared  Trash' = Trash + f  Shared' = Shared }</code>.",
  ],
  "t5-1": [
    "First eventually, then always.",
    "<code>eventually always Light.color = Red</code>.",
  ],
  "t5-2": [
    "In every state: if yellow, then red in the next state.",
    "<code>always (Light.color = Yellow implies after Light.color = Red)</code>.",
  ],
  "t5-3": [
    "Compare <code>Light.color'</code> with <code>Light.color</code>.",
    "<code>always Light.color' = Light.color</code>.",
  ],
  "t5-4": [
    "In every state, the current trash must be inside the next one.",
    "<code>always Trash in Trash'</code>.",
  ],
  "t5-5": [
    '<code>no Trash</code> for the start, then a temporal operator for "at some point".',
    "<code>no Trash and eventually some Trash</code>.",
  ],
  "t5-6": [
    "Every trace goes on forever, so a finished system still needs steps.",
    "Stuttering lets a trace repeat its last state forever.",
  ],
  "t5-7": [
    "Picture P true, false, true, false, … forever.",
    'The first is "infinitely often"; the second is "forever from some point", which is stronger.',
  ],
  "t5-8": [
    "Two guards, an effect on Shared and a frame on Trash.",
    "<code>pred share[f: File] { f not in Shared  f not in Trash  Shared' = Shared + f  Trash' = Trash }</code>.",
  ],
  "t5-9": [
    "In every state, for each user online now, some later state has them offline.",
    "<code>always all u: Online | eventually u not in Online</code>.",
  ],
  "t5-10": [
    "Alloy has no implicit frame: anything unconstrained may change.",
    "Restoring a file could also change the shared set.",
  ],
  "t5-11": [
    "Choose the user first, then require it in every state.",
    "<code>some u: User | always u in Online</code>.",
  ],
  "t5-12": [
    "Inside always: if nobody is online, then someone is online in the next state.",
    "<code>always (no Online implies some Online')</code>.",
  ],
  "t5-13": [
    "The first state has no previous state.",
    "<code>before P</code> is false there, and <code>once P</code> is true because it includes now.",
  ],
  "t5-14": [
    "In every state: if green, then not red in the next state.",
    "<code>always (Light.color = Green implies after Light.color != Red)</code>.",
  ],
};
