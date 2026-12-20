/* content-hints.js — the 2nd and 3rd hint of every exercise (the 1st is the exercise's own `hint`).
   Each hint helps a little more than the one before. The 3rd is a partial solution (a skeleton
   with the key part left as ____) or a worked example from a different case, never the answer. */
window.COURSE.extraHints = {
  /* ---------- Section 1 ---------- */
  i1: [
    "The search is exhaustive, but only up to a bound.",
    "Compare: “no bad hand among all 5-card hands” tells you about 5-card hands only. Pick the option that is careful about the bound in the same way.",
  ],
  i2: [
    "Alloy has no scalars: every value is a relation.",
    "<code>Person</code> and a single person <code>p</code> are the same kind of value; only the number of tuples differs. Which option describes a value of that kind?",
  ],
  i3: [
    "Alloy bets that bugs usually show up in small examples.",
    "Two options misdescribe what Alloy does (proofs by induction, huge scopes). Of the rest, pick the one that explains why small scopes are enough.",
  ],
  s1: [
    "You need one parent signature and two child signatures.",
    "Skeleton: <code>____ sig Animal {}</code> and <code>sig Dog, Cat ____ Animal {}</code>. Two keywords to find.",
  ],
  s2: [
    "<code>in</code> makes a subset of Employee, but says nothing about how subsets relate to each other.",
    "With <code>in</code>, two subsets may share atoms. Only one option needs that sharing.",
  ],
  s3: [
    "“Exactly three colours” means each colour is a single atom.",
    "Skeleton: <code>abstract sig Color {}</code>, then <code>____ sig Red, Yellow, Green ____ Color {}</code>, and a plain <code>sig Light {}</code>.",
  ],
  f1: [
    "“Exactly one” and “any number” are two different multiplicity keywords.",
    "Skeleton: <code>sig Book { author: ____ Person, readers: ____ Person }</code>, plus <code>sig Person {}</code>.",
  ],
  f2: [
    "At least one, exactly one and at most one each have their own keyword.",
    "Skeleton: <code>sig Team { members: ____ Person, captain: ____ Person, coach: ____ Person }</code>.",
  ],
  f3: [
    "The field lives in <code>Course</code> and has two more columns: Student and Grade.",
    "Skeleton: <code>sig Course { grade: Student ____ Grade }</code>. The blank holds an arrow and one multiplicity; think about which side it goes on.",
  ],
  "t1-1": [
    "Object is abstract; File and Dir are its two kinds.",
    "Skeleton: <code>abstract sig Object {}</code>, <code>sig File ____ Object {}</code>, <code>sig Dir ____ Object { contents: ____ Object }</code>, <code>____ sig Root ____ Dir {}</code>.",
  ],
  "t1-2": [
    "A is not abstract, so it may have atoms of its own.",
    "Without <code>abstract</code>, nothing forces an A to be a B or a C. Look for the option that uses that freedom.",
  ],
  "t1-3": [
    "<code>lone</code> limits how many spouses each person has, and nothing else.",
    "For each option, ask: would a fact be needed to guarantee it? Only one is guaranteed by the multiplicity alone.",
  ],
  "t1-4": [
    "The keyword on the right constrains targets per source; on the left, sources per target.",
    "Example: in <code>owns: Person -> one Car</code> every person owns exactly one car; in <code>owns: Person one -> Car</code> every car has exactly one owner.",
  ],
  "t1-5": [
    "Signature multiplicities use the same keywords as fields.",
    "Rule out <code>one</code> (always exactly 1) and <code>some</code> (never 0).",
  ],
  "t1-6": [
    "Lot is a single atom; spots needs “at least one”; car is optional.",
    "Skeleton: <code>____ sig Lot { spots: ____ Spot }</code>, <code>sig Spot { car: ____ Car }</code>, <code>sig Car {}</code>.",
  ],
  "t1-7": [
    "A subset signature can name several parents joined with +.",
    "Read <code>in A + B</code> as “in the set A + B”.",
  ],
  "t1-8": [
    "Declare the enum first, then three fields on Meeting.",
    "Skeleton: <code>enum Day { Mon, Tue, Wed }</code> and <code>sig Meeting { day: ____ Day, attendees: ____ Person, room: ____ Room }</code>, plus Person and Room.",
  ],
  "t1-9": [
    "A field’s first column is always the signature that declares it.",
    "Example: in <code>sig Car { owner: one Person }</code>, owner is a subset of Car × Person. Apply the same rule.",
  ],
  "t1-10": [
    "abstract only says “no atoms outside the children”.",
    "That rule is about the children. With no children, what is left for it to say?",
  ],
  "t1-11": [
    "User has one field, Post has two.",
    "Skeleton: <code>sig User { follows: ____ User }</code> and <code>sig Post { author: ____ User, likes: ____ User }</code>.",
  ],
  "t1-12": [
    "stock has three columns: Shelf, Item, Bin.",
    "Example: <code>sig School { seat: Student -> one Desk }</code> gives every student exactly one desk in each school.",
  ],
  "t1-13": [
    "Item is abstract with two kinds; Copy carries the optional borrower.",
    "Skeleton: <code>abstract sig Item {}</code>, <code>sig Copy ____ Item { borrower: ____ Member }</code>, <code>sig Dvd ____ Item {}</code>, <code>sig Book { copies: ____ Copy }</code>, <code>sig Member {}</code>.",
  ],
  "t1-14": [
    "You need both multiplicities, and something that ties the two fields together.",
    "Rule out every option that constrains only one direction, or that has no link between the two fields.",
  ],
  /* ---------- Section 2 ---------- */
  r1: [
    "parent is declared inside Person, and Person points to Person.",
    "Example: in <code>sig Book { author: one Person }</code>, a tuple (b, p) means p wrote b.",
  ],
  r2: [
    "Two building blocks: <code>iden</code> (every atom with itself) and the product of Person with Person.",
    "You want the pairs that are in both of them. Which set operator keeps exactly those?",
  ],
  r3: [
    "univ is every atom in the instance.",
    "Every atom belongs to some top-level signature. How many top-level signatures does this model have?",
  ],
  o1: [
    "Start from all people and remove a set.",
    "You need the difference operator between two signatures. Which one goes on the left?",
  ],
  o2: [
    "The arrow makes every combination of a left atom and a right atom.",
    "The left operand of the arrow becomes the first column of each pair.",
  ],
  o3: [
    "“Nobody is both” is about the intersection; “everybody is one of them” is about the union.",
    "Skeleton: <code>no ____ and ____ = Person</code>.",
  ],
  j1: [
    "Join Me with the parent relation.",
    "Example: <code>Me.~parent</code> gives Me’s children. Parents go the other way.",
  ],
  j2: [
    "Joining twice goes up two generations.",
    "Example: <code>Me.~parent.~parent</code> gives Me’s grandchildren. Grandparents go the other way.",
  ],
  j3: [
    "Go up to the parents, then come back down to their children.",
    "Skeleton: <code>Me.parent.____ - ____</code>.",
  ],
  c1: [
    "Flip parent with <code>~</code> so it maps parents to children.",
    "Example: <code>Me.parent</code> gives the parents. Transposing the relation flips the direction of the step.",
  ],
  c2: [
    "<code>^</code> follows a relation one or more times; <code>*</code> also includes zero steps.",
    "Example: <code>Me.^~parent</code> gives all of Me’s descendants. Ancestors go the other way.",
  ],
  c3: [
    "<code>r :&gt; S</code> keeps tuples whose last atom is in S; <code>S &lt;: r</code> filters the first.",
    "Example: <code>Woman &lt;: parent</code> keeps the pairs whose <i>child</i> is a woman (daughters). You want to filter the other column, and on another set.",
  ],
  "t2-1": [
    "Subtract the people who do have a parent from Person.",
    "Skeleton: <code>Person - ____</code>, where the blank is “everyone who has some parent”, a join of parent with Person.",
  ],
  "t2-2": [
    "Joining a binary relation with itself composes it.",
    "Example: <code>~parent.~parent</code> pairs each person with their grandchildren.",
  ],
  "t2-3": [
    "<code>Person.parent</code> is the set of everyone who is someone’s parent.",
    "Skeleton: <code>Woman ____ ____</code>: an operator that keeps what two sets share, then the set of all parents.",
  ],
  "t2-4": [
    "Descendants go downwards: transpose, then closure.",
    "Example: <code>Me.^parent</code> is the ancestors. Descendants follow the same relation in the opposite direction.",
  ],
  "t2-5": [
    "Match the last column of r with the first column of s, and drop the shared atom.",
    "(a,b) can only meet tuples of s that start with b, and (b,c) only those that start with c. Look those up in s.",
  ],
  "t2-6": [
    "<code>parent.~parent</code> pairs people who share a parent, including each person with themselves.",
    "Skeleton: <code>parent.~parent - ____</code>.",
  ],
  "t2-7": [
    "Override replaces the entries of r whose key appears in s.",
    "Example: r = {(k1, a), (k2, b)} and s = {(k2, c)} give r ++ s = {(k1, a), (k2, c)}.",
  ],
  "t2-8": [
    "Start at Root and follow contents one or more times.",
    "Example: <code>Root.*contents</code> also includes Root itself. You need the version without the zero-step case.",
  ],
  "t2-9": [
    "Remove from Dir every directory that contains some file.",
    "Skeleton: <code>Dir - ____</code>, where the blank is the directories that contain some file.",
  ],
  "t2-10": [
    "The two differ only by the identity pairs.",
    "Example: for r = {(a, b)}, <code>^r</code> = {(a, b)}, while <code>*r</code> also contains (a, a), (b, b) and every other atom paired with itself.",
  ],
  "t2-11": [
    "Pairs (p, p) in <code>^parent</code> are exactly the people who are their own ancestor.",
    "Skeleton: <code>(____ &amp; iden).Person</code>.",
  ],
  "t2-12": [
    "The box join puts the argument on the left of a dot.",
    "Example: <code>contents[Root]</code> is the same as Root joined with contents.",
  ],
  "t2-13": [
    "Go up two generations and down two, then remove Me and Me’s siblings.",
    "Skeleton: <code>Me.parent.parent.~parent.~parent - ____</code>.",
  ],
  "t2-14": [
    "A join of arity 1 with arity 1 would leave arity 0.",
    "Count the arity of each option’s result: a set joined with a set leaves no columns.",
  ],
  /* ---------- Section 3 ---------- */
  l1: [
    "A self-loop is a pair (n, n) in edges.",
    "Skeleton: <code>no ____ &amp; edges</code>.",
  ],
  l2: [
    "Symmetric means the relation equals its own transpose.",
    "Skeleton: <code>edges = ____</code>.",
  ],
  l3: [
    "Sinks are the nodes not in <code>edges.Node</code>.",
    "Skeleton: <code>some edges implies some ____ else one Node</code>, where the blank is the set of sinks.",
  ],
  q1: [
    "Quantify over every course and ask whether some student takes it.",
    "Example: <code>all p: Prof | some taughtBy.p</code> says every professor teaches some course. Apply the same idea to courses and students.",
  ],
  q2: [
    "For every course, check what you reach by following prereq one or more times.",
    "Skeleton: <code>all c: Course | c not in c.____</code>.",
  ],
  q3: [
    "Use two variables and make sure they are different students.",
    "Skeleton: <code>all ____ s1, s2: Student | ____</code>.",
  ],
  n1: [
    "Count with <code>#s.takes</code> and check both bounds.",
    "Example: <code>all c: Course | #c.prereq =&lt; 2</code> gives courses at most two prerequisites. You need a lower bound as well, on a different relation.",
  ],
  n2: [
    "Build the set with a comprehension over courses; count the students of each course.",
    "Example: <code>{ s: Student | #s.takes &gt; 2 }</code> is the students taking more than two courses. You need it the other way round.",
  ],
  n3: [
    "Doubling a count needs <code>mul</code>, not <code>+</code>.",
    "Example: <code>all s: Student | mul[#s.takes, 3] =&lt; #Course</code> says no student takes more than a third of the courses.",
  ],
  "t3-1": [
    "No node may be related to itself by <code>^edges</code>.",
    "Skeleton: <code>no ____ &amp; ____</code>, where the second blank follows edges one or more times.",
  ],
  "t3-2": [
    "From each node, everything reachable with zero or more steps must be every node.",
    "Skeleton: <code>all n: Node | Node in ____</code>.",
  ],
  "t3-3": [
    "Use a quantifier that means “exactly one”, with a reachability test.",
    "Skeleton: <code>____ r: Node | Node in r.____</code>.",
  ],
  "t3-4": [
    "Three parts: acyclic, at most one incoming edge per node, exactly one node with none.",
    "Skeleton: <code>no iden &amp; ^edges and (all n: Node | ____) and (one n: Node | ____)</code>. Both blanks talk about <code>edges.n</code>.",
  ],
  "t3-5": [
    "The prerequisites of s’s courses must be among s’s courses.",
    "Skeleton: <code>all s: Student | ____ in ____</code>. Mind which side is the subset.",
  ],
  "t3-6": [
    "There must exist a professor whose courses are all the courses.",
    "Example: <code>some s: Student | Course = s.takes</code> says some student takes every course.",
  ],
  "t3-7": [
    "In A each x picks its own y; in B a single y must work for every x.",
    "Example with people: “everyone has a parent” versus “someone is everyone’s parent”. Which one implies the other?",
  ],
  "t3-8": [
    "There is no x at all.",
    "“Every element of the empty set satisfies p” has no counterexample; “some element satisfies p” has no witness.",
  ],
  "t3-9": [
    "Build the set of idle students with a comprehension, then count it.",
    "Example: <code>#{ c: Course | no c.prereq } = 3</code> says exactly three courses have no prerequisites.",
  ],
  "t3-10": [
    "It forbids two different atoms having the same image.",
    "Which property of a function says that different inputs never share an output?",
  ],
  "t3-11": [
    "Quantify over two different courses; if they share a teacher, neither is a direct prerequisite of the other.",
    "Skeleton: <code>all disj c1, c2: Course | ____ implies c2 not in c1.prereq</code>.",
  ],
  "t3-12": [
    "They differ only when no x satisfies p.",
    "Imagine no x satisfies p. Which of the two is then true, and which false?",
  ],
  "t3-13": [
    "Compare the number of students of every other course with this one’s.",
    "Skeleton: <code>one c: Course | all d: Course - c | ____</code>.",
  ],
  "t3-14": [
    "First part: every node with an outgoing edge has exactly one. Wrap it in parentheses.",
    "Skeleton: <code>(all n: Node | some n.edges implies ____) and some n: Node | ____</code>.",
  ],
  /* ---------- Section 4 ---------- */
  fa1: [
    "No directory may have Root among its contents.",
    "Example: <code>no takes.c</code> says nobody takes course c. Apply the same idea to Root and contents.",
  ],
  fa2: [
    "For each object other than Root, count the directories that contain it.",
    "Example: <code>all c: Course | one c.taughtBy</code> says every course has exactly one teacher.",
  ],
  fa3: [
    "Two parts: everything reachable from Root (zero or more steps), and no directory reaching itself.",
    "Skeleton: <code>Object in Root.____ and no d: Dir | d in d.____</code>.",
  ],
  p1: [
    "The predicate is true exactly when d contains nothing: use a multiplicity test.",
    "Example: <code>pred idle[s: Student] { no s.takes }</code> is true for a student taking no course.",
  ],
  p2: [
    "Follow contents one or more times from d, then keep only the files.",
    "Skeleton: <code>fun files[d: Dir]: set File { d.____ &amp; ____ }</code>.",
  ],
  p3: [
    "Two conditions: s is not already taking c, and c’s prerequisites are among s’s courses.",
    "Skeleton: <code>pred canTake[s: Student, c: Course] { c ____ s.takes and c.prereq ____ s.takes }</code>.",
  ],
  a1: [
    "A check shows an instance only when the assertion fails.",
    "Facts always hold in every instance Alloy shows, so the instance must break something else.",
  ],
  a2: [
    "Dir and File share Object’s scope of 3.",
    "Example: with <code>for 4 but exactly 3 Dir</code>, at most 1 File fits.",
  ],
  a3: [
    "A check fails only if some instance breaks the assertion.",
    "If no instance exists at all, how could any check find a counterexample?",
  ],
  "t4-1": [
    "A fun returns an expression: follow parent one or more times from p.",
    "Skeleton: <code>fun ancestors[p: Person]: set Person { p.____ }</code>.",
  ],
  "t4-2": [
    "Two conditions: a and b differ, and their parent sets overlap.",
    "Skeleton: <code>pred siblings[a, b: Person] { a != b and ____ }</code>, where the blank tests that the two parent sets share someone.",
  ],
  "t4-3": [
    "First the courses of p, then the students who take any of them.",
    "Example: <code>fun teachers[s: Student]: set Prof { s.takes.taughtBy }</code> goes the other way, from a student to their professors.",
  ],
  "t4-4": [
    "For each file, some directory must contain it.",
    "Example: <code>all c: Course | some takes.c</code> says every course has a student.",
  ],
  "t4-5": [
    "One of them restricts every instance; the other is a named formula.",
    "Which would you use for “a rule of the world”, and which for “an operation” you call?",
  ],
  "t4-6": [
    "A property you expect to hold is an assertion.",
    "You want Alloy to search for a case where p and q disagree: that is what check does with an assertion.",
  ],
  "t4-7": [
    "An empty block adds no constraint beyond the facts.",
    "An empty predicate is true, so run looks for any instance. Scopes are upper bounds.",
  ],
  "t4-8": [
    "o must be in what you reach from d by one or more contents steps.",
    "Skeleton: <code>pred inside[o: Object, d: Dir] { o in d.____ }</code>.",
  ],
  "t4-9": [
    "The scope of 2 for Dir includes Root.",
    "Example: with <code>but 3 Dir</code>, Root plus at most 2 other directories fit.",
  ],
  "t4-10": [
    "Case one: more than two courses. Case two: some course of s is also a prerequisite of one of s’s courses.",
    "Skeleton: <code>pred overloaded[s: Student] { #s.takes &gt; 2 or some ____ }</code>.",
  ],
  "t4-11": [
    "Contradictory facts leave no instances at all.",
    "With no instances there is nothing a check could show you.",
  ],
  "t4-12": [
    "The directories containing o are those paired with o in contents.",
    "Example: <code>fun teachersOf[c: Course]: set Prof { c.taughtBy }</code>. Here the field points the other way, so join from the other side.",
  ],
  "t4-13": [
    "Two conditions: the edge from a to b exists, and a is not reachable from b.",
    "Skeleton: <code>pred bridge[a, b: Node] { a -&gt; b in edges and a not in ____ }</code>.",
  ],
  "t4-14": [
    "Without “for”, Alloy picks a default bound.",
    "A bare <code>check A</code> still needs a bound: the same small default for every top-level signature.",
  ],
  /* ---------- Section 5 ---------- */
  m1: [
    "The prime always looks one state ahead.",
    "Example: at state 0, <code>Trash'</code> is the value at state 1.",
  ],
  m2: [
    "You need a temporal operator that moves one state forward.",
    "Use that operator followed by an emptiness test on Trash (or put a prime on Trash instead).",
  ],
  m3: [
    "One part is about now, the other about the next state.",
    "Skeleton: <code>no Trash and ____</code>, where the blank uses a prime and a multiplicity test.",
  ],
  tl1: [
    "“Never” means: in every state, not.",
    "Skeleton: <code>____ Light.color != Yellow</code>: one temporal operator in front.",
  ],
  tl2: [
    "“Infinitely often” means: at every point, it will happen again later.",
    "Skeleton: <code>____ ____ Light.color = Green</code>: two temporal operators, and the order matters.",
  ],
  tl3: [
    "Inside an invariant: if red now, then red until green.",
    "Skeleton: <code>always (Light.color = Red implies (____ until ____))</code>.",
  ],
  e1: [
    "Guard: f is not in the trash. Effect: the next trash is the current one plus f.",
    "Skeleton: <code>pred delete[f: File] { f ____ Trash  Trash' = ____ }</code>.",
  ],
  e2: [
    "Guard: f is in the trash. Effect: the next trash is the current one without f.",
    "Skeleton: <code>pred restore[f: File] { f ____ Trash  Trash' = ____ }</code>.",
  ],
  e3: [
    "Two guards, one effect, and a frame condition saying Shared stays the same.",
    "Skeleton: <code>pred delete[f: File] { f not in Trash  f not in Shared  Trash' = ____  ____ }</code>.",
  ],
  "t5-1": [
    "From some point on, forever.",
    "Skeleton: <code>____ ____ Light.color = Red</code>: two temporal operators, in the right order.",
  ],
  "t5-2": [
    "In every state: if yellow, then red in the very next state.",
    "Skeleton: <code>always (Light.color = Yellow implies ____)</code>.",
  ],
  "t5-3": [
    "Compare the next value of the colour with the current one.",
    "Skeleton: <code>____ Light.color' = ____</code>.",
  ],
  "t5-4": [
    "In every state, the current trash must be inside the next one.",
    "Skeleton: <code>always ____ in ____</code>.",
  ],
  "t5-5": [
    "A plain formula for the start, a temporal one for later.",
    "Skeleton: <code>no Trash and ____ some Trash</code>.",
  ],
  "t5-6": [
    "Every trace goes on forever, so a finished system still needs steps.",
    "What does a system do when it has nothing left to do, if the trace must still continue?",
  ],
  "t5-7": [
    "Picture P true, false, true, false, … forever.",
    "That trace satisfies one of the two formulas but not the other. Which one is stronger?",
  ],
  "t5-8": [
    "Two guards, an effect on Shared, and a frame condition on Trash.",
    "Skeleton: <code>pred share[f: File] { f not in Shared  f not in Trash  Shared' = ____  ____ }</code>.",
  ],
  "t5-9": [
    "In every state, for each user online now, some later state has them offline.",
    "Skeleton: <code>always all u: Online | ____</code>.",
  ],
  "t5-10": [
    "Alloy has no implicit frame: anything unconstrained may change.",
    "If restore says nothing about Shared, which values of Shared are allowed in the next state?",
  ],
  "t5-11": [
    "Choose the user first, then require it in every state.",
    "Rule out the options that put <code>always</code> outside the choice of user: those let a different user be online each time.",
  ],
  "t5-12": [
    "Inside an invariant: if nobody is online, someone is online in the next state.",
    "Skeleton: <code>always (____ implies ____)</code>.",
  ],
  "t5-13": [
    "The first state has no previous state.",
    "Does “once” look only at the past, or at the present too?",
  ],
  "t5-14": [
    "In every state: if green, then not red in the next state.",
    "Skeleton: <code>always (Light.color = Green implies ____)</code>.",
  ],
};
