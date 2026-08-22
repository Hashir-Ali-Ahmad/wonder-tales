import fs from 'fs';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

// Helper: heading
const h1 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } });
const h2 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 150 } });
const h3 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 } });

// Helper: plain paragraph
const p = (text) => new Paragraph({
  children: [new TextRun({ text })],
  spacing: { after: 160 },
});

// Helper: bold intro then text
const pbold = (bold, rest) => new Paragraph({
  children: [
    new TextRun({ text: bold, bold: true }),
    new TextRun({ text: rest }),
  ],
  spacing: { after: 120 },
});

// Helper: bullet
const bullet = (text) => new Paragraph({
  children: [new TextRun({ text })],
  bullet: { level: 0 },
  spacing: { after: 80 },
});

// Helper: bullet with bold prefix
const bbullet = (bold, rest) => new Paragraph({
  children: [
    new TextRun({ text: bold, bold: true }),
    new TextRun({ text: rest }),
  ],
  bullet: { level: 0 },
  spacing: { after: 80 },
});

// Helper: centered title
const title = (text) => new Paragraph({
  children: [new TextRun({ text, bold: true, size: 40 })],
  alignment: AlignmentType.CENTER,
  spacing: { before: 400, after: 200 },
});

const subtitle = (text) => new Paragraph({
  children: [new TextRun({ text, italics: true, size: 24 })],
  alignment: AlignmentType.CENTER,
  spacing: { after: 500 },
});

const children = [
  // ===== COVER =====
  title("UML Diagrams — WonderTales Project"),
  subtitle("Complete reference guide to all diagrams, symbols, notation, and cardinalities"),

  // ===== INTRO =====
  h1("Introduction"),
  p("UML (Unified Modeling Language) is the standard notation for drawing software design diagrams. It gives every stakeholder — developers, students, supervisors, and business people — a shared visual vocabulary for describing a system's structure and behaviour."),
  p("This document explains the seven diagrams produced for the WonderTales project. For each diagram it covers (1) the purpose, (2) every symbol used and what it means, (3) the specific content of the WonderTales version of that diagram, and (4) how to read it."),
  p("The seven diagrams are: Methodology Diagram, Use Case Diagram, Activity Diagram, Sequence Diagram, ER Diagram (Chen-style), ER Diagram (Relational / Crow's-foot), and Class Diagram."),

  // ===== METHODOLOGY =====
  h1("1. Methodology Diagram"),

  h2("1.1 Purpose"),
  p("The methodology diagram is a simple flowchart that shows the end-to-end user workflow through the WonderTales platform — from the moment a user opens the site to the moment a child finishes an activity and earns XP. It is not strict UML; it is a communication tool used in project documentation to give a high-level walkthrough of how the system is actually used."),

  h2("1.2 Symbols Used"),
  bbullet("Stick figure (User icon): ", "represents the human user entering the system. In WonderTales this single stick figure stands for any of the three actors (Parent, Child, Admin) depending on the login chosen."),
  bbullet("Rounded rectangle: ", "a process step or page the user reaches. Examples: 'Sign Up/Sign In', 'Parent Onboarding', 'Child Dashboard'."),
  bbullet("Arrow (solid, with classic arrowhead): ", "the direction of the flow. An arrow from box A to box B means 'after A, the user proceeds to B'."),
  bbullet("Serpentine layout (zig-zag rows): ", "the flow reads left-to-right on row 1, right-to-left on row 2, then left-to-right again on row 3. This is a compact way to show a long linear workflow on a single page without making the boxes tiny."),

  h2("1.3 Content in the WonderTales Version"),
  p("The methodology flow has ten steps arranged in three rows:"),
  h3("Row 1 (left → right)"),
  bullet("User — a Parent or Admin arrives at the landing page."),
  bullet("Sign Up / Sign In — Google OAuth for Parent/Admin, username + password for Child."),
  bullet("Parent Onboarding — first-time Parents complete a short setup before they can create a child profile."),
  bullet("Child Profile Creation — Parent creates one or more Child accounts with name, avatar, and credentials."),
  h3("Row 2 (right → left)"),
  bullet("Assign Mission — Parent optionally gives the Child a learning mission (e.g. 'Complete English Alphabet today')."),
  bullet("Child Login — the Child uses the credentials the Parent created."),
  bullet("Child Dashboard — the colourful home screen showing XP, level, daily challenge, and activity tiles."),
  bullet("Select Activity — the Child picks from Stories, Learning modules, Quizzes, Books, Cartoons, Poems, or Games."),
  h3("Row 3 (left → right)"),
  bullet("AI Story / Learning Activity — the Child completes the chosen activity (story reading, quiz, game, etc.)."),
  bullet("Earn XP & Badges — the system awards experience points and unlockable badges."),
  bullet("End — session conclusion."),

  h2("1.4 How to Read It"),
  p("Follow the arrows from left to right on row 1, then down to row 2, then right to left, then down to row 3, then left to right. Each arrow is a 'next step' — there are no branches, no decisions, no loops. It is simply a happy-path walkthrough designed to introduce the project to somebody unfamiliar with it."),

  // ===== USE CASE =====
  h1("2. Use Case Diagram"),

  h2("2.1 Purpose"),
  p("A use case diagram shows what the system does from the user's point of view. It answers three questions at a glance: Who uses the system? What can they do with it? And how do the things they do relate to each other? It is the first diagram usually drawn in any project because it defines the scope."),

  h2("2.2 Symbols Used"),
  bbullet("System boundary rectangle (labelled 'WonderTales'): ", "the big outer box with the system's name on top. Everything inside the box is part of the WonderTales product. Everything outside the box is an external user or external system."),
  bbullet("Actor (stick figure with label): ", "an external entity that interacts with the system. Actors are drawn outside the system boundary. WonderTales has four actors: PARENT, CHILD, ADMIN, and AI ENGINE (the last one is a non-human actor representing the Groq AI service)."),
  bbullet("Use case (ellipse with verb-phrase label): ", "a single capability the system provides, written from the user's point of view, e.g. 'User Register', 'Generate AI Story'. Use cases live inside the system boundary."),
  bbullet("Association (plain solid line between actor and use case): ", "means that actor can invoke or participate in that use case. No arrow — just a line."),
  bbullet("«include» (dashed arrow between two use cases): ", "a stereotyped dependency meaning the base use case always invokes the included use case. Read it as 'the base use case includes the included behaviour every time'. In WonderTales, 'Generate AI Story' includes 'Content Moderation' because every story must be safety-scored before being saved."),
  bbullet("«extend» (dashed arrow between two use cases): ", "optional extension — the extending use case is invoked only in certain conditions. In WonderTales, 'Assign Mission' extends 'Create Child Profile' because mission assignment is not always done when a profile is created."),

  h2("2.3 Actors in the WonderTales Use Case Diagram"),
  bbullet("PARENT: ", "the primary administrative human user. Can register, log in, create child profiles, assign missions, view the live activity feed, and earn-XP reports."),
  bbullet("CHILD: ", "the primary consumer. Logs in with username + password, performs all the learning activities."),
  bbullet("ADMIN: ", "the platform operator. Moderates flagged stories and manages books, cartoons, and users."),
  bbullet("AI ENGINE: ", "external system (Groq Llama 3.3 70B). It generates stories and performs automated content moderation. Non-human actor."),

  h2("2.4 Use Cases (13 ellipses)"),
  bullet("User Register — creating a new account"),
  bullet("User Login — authenticating"),
  bullet("Create Child Profile — Parent creating a kid account"),
  bullet("Assign Mission — Parent giving the Child a specific task"),
  bullet("Generate AI Story — Child asking the AI to create a personalised story"),
  bullet("Content Moderation — AI checks every story for safety"),
  bullet("Read Story with TTS — Child listens to the story being read aloud"),
  bullet("Learn Alphabets & Numbers — interactive learning modules"),
  bullet("Take Quiz — mastery quiz on a module"),
  bullet("Browse Books & Cartoons — curated library content"),
  bullet("Play Games — arcade games (brick-breaker)"),
  bullet("Earn XP & Badges — gamification rewards"),
  bullet("Manage Content & Users — admin operations"),

  h2("2.5 Key Relationships"),
  pbold("«include»: ", "Generate AI Story → Content Moderation (every generation includes a safety check)."),
  pbold("«include»: ", "Take Quiz → Earn XP & Badges (finishing a quiz always awards XP)."),
  pbold("«include»: ", "Learn Alphabets & Numbers → Earn XP & Badges (completing a learning module awards XP)."),
  pbold("«include»: ", "Play Games → Earn XP & Badges (games award XP too)."),
  pbold("«extend»: ", "Assign Mission extends Create Child Profile (mission assignment is optional)."),

  h2("2.6 How to Read It"),
  p("Pick an actor on the edge of the diagram. Follow the lines inwards — every line terminates at an ellipse. That ellipse is a capability the actor has. Dashed arrows between ellipses show extra relationships between capabilities themselves (include/extend)."),

  // ===== ACTIVITY =====
  h1("3. Activity Diagram"),

  h2("3.1 Purpose"),
  p("The activity diagram shows a workflow with decisions, parallel flows, and control-flow — in other words, a flowchart with UML-specific notation. It is richer than the methodology diagram: it supports branching (Yes/No decisions) and parallel execution (forking into multiple simultaneous flows that later rejoin)."),

  h2("3.2 Symbols Used"),
  bbullet("Filled black circle (●): ", "initial node (start state). Every activity diagram begins here."),
  bbullet("Bullseye (circle with filled centre, ◉): ", "final node (end state). The flow terminates here."),
  bbullet("Rounded rectangle: ", "an activity or action (something the system or user does). Labels are verb phrases: 'Open Parent Dashboard', 'Take Mastery Quiz', 'Update Streak'."),
  bbullet("Diamond (◆) with question label: ", "decision node. Multiple outgoing arrows, each labelled with a guard condition (e.g. 'Yes' / 'No')."),
  bbullet("Horizontal black bar: ", "fork (one incoming arrow, multiple outgoing) or join (multiple incoming arrows, one outgoing). Represents parallel execution."),
  bbullet("Guard label on arrow (e.g. 'Yes', 'No'): ", "the condition that must be true for flow to take that branch out of a decision."),
  bbullet("Swimlane (labelled region): ", "in this diagram, the three labelled rectangles 'Parent', 'Child', and 'Admin' that sit below the fork are not literal UML swimlanes — they are activity headers. All actions listed under each header are performed by that actor."),

  h2("3.3 Structure of the WonderTales Activity Diagram"),
  p("The diagram has three phases arranged vertically:"),

  h3("Top — Authentication (sequential)"),
  bullet("Start → User opens WonderTales"),
  bullet("Decision 'Is User a New User?' → Yes: Register; No: Login"),
  bullet("Both paths merge into 'Authenticate & Create Session' → 'Check User Role'"),
  bullet("A horizontal fork bar then splits the flow into three parallel lanes."),

  h3("Middle — Three Parallel Swimlanes"),
  pbold("Parent lane (10 activities + 1 decision): ", "Open Parent Dashboard, View Analytics, Create Child Profile, Assign Mission, View Live Activity Feed, View Story History, Monitor Child Progress, Decision 'Review Content?' → Yes goes to 'View Moderation Log' and merges back, Logout."),
  pbold("Child lane (15 activities + 1 decision): ", "Open Child Dashboard, View Daily Challenge, Generate & Read AI Story, Learn Alphabets (English/Urdu), Learn Numbers, Learn Colors & Shapes, Take Mastery Quiz, Browse Books, Watch Cartoons, Generate Poems, Play Games, View Achievements, Earn XP & Badges, Decision 'Mission Pending?' → Yes goes to 'Mark Mission Complete', Update Streak."),
  pbold("Admin lane (7 activities): ", "Open Admin Dashboard, Manage Books, Manage Cartoons, View Moderation Log, Moderate Flagged Stories, Manage Users, Monitor Platform Activity."),

  h3("Bottom — Join + End"),
  p("All three lanes merge into a horizontal join bar and proceed to the final state (bullseye)."),

  h2("3.4 How to Read It"),
  p("Start at the filled circle. Follow the arrows top-down. At every diamond, only one outgoing arrow is taken — pick the one whose guard matches. At every fork bar, the flow splits into ALL outgoing arrows in parallel (every lane runs concurrently). At every join bar, you wait for ALL incoming flows to arrive before continuing. The diagram ends at the bullseye."),

  // ===== SEQUENCE =====
  h1("4. Sequence Diagram"),

  h2("4.1 Purpose"),
  p("A sequence diagram shows how objects interact over time. It is the best diagram for explaining the runtime behaviour of a single scenario — who calls whom, in what order, and what each call returns. Time flows top-to-bottom. Each object has a vertical 'lifeline' and messages are drawn as horizontal arrows between lifelines."),

  h2("4.2 Symbols Used"),
  bbullet("Lifeline header (rectangle at top): ", "the name of a participant. Could be an actor (stick figure version) or a system component (plain rectangle version)."),
  bbullet("Dashed vertical line: ", "the participant's lifeline, representing its existence over time."),
  bbullet("Solid arrow with filled arrowhead (→): ", "synchronous message / method call. The caller waits for the callee to finish."),
  bbullet("Dashed arrow with open arrowhead (⇠ with dashes): ", "return message / reply. It is a dashed line to visually separate requests from responses."),
  bbullet("alt frame (rectangle with 'alt' tag at top-left): ", "alternative fragment — the system takes one of several branches based on a condition."),
  bbullet("Guard labels inside alt frame (e.g. '[Valid Credentials]', '[Invalid Credentials]'): ", "the condition that selects which branch runs."),
  bbullet("Dashed horizontal line inside alt frame: ", "separates the branches from each other."),
  bbullet("'X' at the bottom of a lifeline: ", "end of participation. The object is gone after this point."),

  h2("4.3 Lifelines in the WonderTales Sequence Diagram"),
  p("Eight lifelines — three actors and five system components:"),
  bullet("Parent (actor stick figure)"),
  bullet("Child (actor)"),
  bullet("Admin (actor)"),
  bullet("WonderTales System — the Next.js server / API routes"),
  bullet("AI Engine — Groq Llama 3.3 70B"),
  bullet("Database — MongoDB via Mongoose"),
  bullet("TTS Service — server-side TTS proxy (for Urdu)"),
  bullet("LiveFeed (Socket.IO) — real-time event broadcaster"),

  h2("4.4 Flows Covered (43 messages in total)"),
  pbold("Register / Login (with alt fragment): ", "Parent → System → DB validates → if valid: redirect to dashboard; if invalid: display error."),
  pbold("Create Child Profile: ", "Parent → System → DB saves hashed password → confirmation back to Parent."),
  pbold("Assign Mission: ", "Parent → System → DB → confirmation."),
  pbold("Child Login: ", "Child → System → DB verifies credentials → child session."),
  pbold("Generate AI Story: ", "Child → System → AI Engine generates → AI Engine moderates → System saves to DB → story is displayed."),
  pbold("Read Story with TTS: ", "Child → System → TTS Service synthesises audio → Child plays audio."),
  pbold("Take Quiz / Learn: ", "Child → System → DB updates XP, badges, streak → System emits activity via LiveFeed → LiveFeed broadcasts to Parent's room → Child sees earned XP."),
  pbold("Mark Mission Complete: ", "Child → System → DB updates assignment status → LiveFeed emits completion."),
  pbold("Admin Manage / Moderate: ", "Admin → System → DB fetches moderation log + content → Admin sees panel."),

  h2("4.5 How to Read It"),
  p("Start at the top, left-most actor. Read messages top-to-bottom. Every solid arrow is an action (something happens). Every dashed arrow is a response or callback. Inside the 'alt' box, only one branch runs at a time — the one whose guard evaluates true. The 'X' at the bottom of every lifeline shows that the scenario ends for everyone."),

  // ===== ER CHEN =====
  h1("5. ER Diagram (Chen-style)"),

  h2("5.1 Purpose"),
  p("An Entity-Relationship (ER) diagram models the data structure of the system — what 'things' the system stores and how those things relate to each other. The Chen-style variant (named after Peter Chen who invented it in 1976) draws every piece of information — entities, attributes, relationships — as separate shapes connected by lines. It is the classic conceptual model used in database-design textbooks."),

  h2("5.2 Symbols Used"),
  bbullet("Rectangle: ", "an entity — a thing that exists in the system and has its own identity. Examples: User, Child, Story."),
  bbullet("Ellipse: ", "an attribute — a piece of information an entity has. Examples: email, username, title. Underlined text inside the ellipse means 'primary key'."),
  bbullet("Rhombus / Diamond: ", "a relationship — a named connection between two entities. Always labelled with a verb, e.g. 'has', 'generates', 'reads'."),
  bbullet("Line (entity → attribute): ", "the attribute belongs to this entity."),
  bbullet("Line (entity → relationship diamond): ", "this entity participates in this relationship."),
  bbullet("Cardinality symbols at each end of a relationship line (|| and |}): ", "how many of each entity can participate. See Section 5.3."),

  h2("5.3 Cardinality Notation (IE / Crow's-foot)"),
  bbullet("|| (double vertical bar): ", "mandatory one — exactly one instance is required."),
  bbullet("|} (bar + crow's foot): ", "mandatory many — one or more instances required."),
  bbullet("o| (circle + bar): ", "optional one — zero or one."),
  bbullet("o} (circle + crow's foot): ", "optional many — zero or more."),
  p("A relationship line has a cardinality symbol at each end (one near each entity). Read them as: 'this entity participates at this cardinality in the relationship'."),

  h2("5.4 Entities in the WonderTales ER Diagram"),
  pbold("User: ", "userId (PK), email, name, role, googleId. Represents the account used by a Parent or Admin."),
  pbold("Child: ", "childId (PK), parentId (FK), username, name, avatar, xp, level. The learner account."),
  pbold("Story: ", "storyId (PK), title, moral, theme, language (and others). Each AI-generated story."),
  pbold("Book: ", "bookId (PK), title, language, ageGroup. Curated library books."),
  pbold("Cartoon: ", "cartoonId (PK), title, category, duration. Curated video content."),
  pbold("Assignment: ", "assignmentId (PK), module, status, assignedAt. A parent-assigned mission for a child."),
  pbold("ModerationLog: ", "logId (PK), score, reason, contentType. A log entry of flagged content."),

  h2("5.5 Relationships"),
  pbold("User || — has — |} Child: ", "one User has one or many Children (1 : N)."),
  pbold("Child || — generates — |} Story: ", "one Child generates zero or many Stories (1 : N)."),
  pbold("Child |} — reads — |} Book: ", "a Child reads many Books, and a Book is read by many Children (M : N). Has relationship attribute 'currentPage'."),
  pbold("Child |} — watches — |} Cartoon: ", "many-to-many with attribute 'watchedPct'."),
  pbold("Child || — receives — |} Assignment: ", "one Child receives many Assignments (1 : N)."),
  pbold("User || — logs — |} ModerationLog: ", "one User (Admin) owns many ModerationLog entries (1 : N)."),

  h2("5.6 How to Read It"),
  p("Pick any entity rectangle. The ellipses attached to it are its attributes (the underlined one is the primary key). The diamonds attached to it are the relationships it participates in. Follow the relationship diamond to the other entity — that tells you what it relates to. Look at the symbols on each end of the relationship line to understand the cardinality."),

  // ===== ER RELATIONAL =====
  h1("6. ER Diagram (Relational / Crow's-foot)"),

  h2("6.1 Purpose"),
  p("The relational ER diagram is the implementation-level counterpart to the Chen diagram. Instead of drawing entities and attributes separately, it shows each entity as a database-style table: a box with the entity name at the top and each column listed inside. Relationships become lines with crow's-foot endpoints. This is the form most DBAs and backend developers use day-to-day because it maps directly onto the actual database schema."),

  h2("6.2 Symbols Used"),
  bbullet("Table box (rectangle with header): ", "one database table, titled with the entity name."),
  bbullet("PK prefix on a column: ", "primary key — uniquely identifies each row. Primary keys are also underlined."),
  bbullet("FK prefix on a column: ", "foreign key — references the PK of another table. The arrow '→ TableName' points to the referenced table."),
  bbullet("Column type: ", "data type of the column (ObjectId, String, Int, Enum, Date, Float, List, Text)."),
  bbullet("Crow's-foot endpoint at 'many' side of a relationship: ", "a three-pronged foot-like shape meaning 'zero or many rows'."),
  bbullet("Single bar at 'one' side: ", "means 'exactly one row'."),
  bbullet("Relationship label (small text on line, e.g. 'parentId'): ", "the FK column that implements this relationship."),

  h2("6.3 Tables in the WonderTales Relational ER Diagram"),
  p("Nine tables (two more than the Chen diagram because the M : N relationships are resolved into explicit junction tables):"),
  bullet("User — userId (PK), email, name, image, role, googleId, createdAt"),
  bullet("Child — childId (PK), parentId (FK → User), username (unique), password (bcrypt), name, avatar, xp, level, badges, streakCount, createdAt"),
  bullet("Story — storyId (PK), childId (FK → Child), title, content, moral, theme, character, level, language, audioUrl, createdAt"),
  bullet("Book — bookId (PK), title, author, language, ageGroup, topic, coverImgUrl, pages"),
  bullet("Cartoon — cartoonId (PK), title, category, videoUrl, ageGroup, duration, language"),
  bullet("ReadHistory (junction) — historyId (PK), childId (FK), bookId (FK), currentPage, percentageRead, completedAt"),
  bullet("WatchHistory (junction) — historyId (PK), childId (FK), cartoonId (FK), percentageWatched, completedAt"),
  bullet("Assignment — assignmentId (PK), childId (FK), module, title, status, assignedAt"),
  bullet("ModerationLog — logId (PK), userId (FK → User/Admin), contentType, content, score (1-10), reason, createdAt"),

  h2("6.4 Relationships (8 crow's-foot lines)"),
  bullet("User 1 → ∞ Child (parentId)"),
  bullet("Child 1 → ∞ Story (childId)"),
  bullet("Child 1 → ∞ ReadHistory (childId), Book 1 → ∞ ReadHistory (bookId) — together resolve Child ↔ Book M:N"),
  bullet("Child 1 → ∞ WatchHistory (childId), Cartoon 1 → ∞ WatchHistory (cartoonId) — resolve Child ↔ Cartoon M:N"),
  bullet("Child 1 → ∞ Assignment (childId)"),
  bullet("User(Admin) 1 → ∞ ModerationLog (userId)"),

  h2("6.5 Chen vs Relational — What Changed?"),
  bullet("Attributes are now columns inside the table instead of floating ellipses."),
  bullet("M:N relationships from Chen become two 1:N relationships via a junction table (ReadHistory, WatchHistory)."),
  bullet("Relationship attributes (like 'currentPage' which was on the Chen 'reads' relationship) become regular columns on the junction table."),
  bullet("FK columns are shown explicitly, with an arrow to the referenced table."),

  h2("6.6 How to Read It"),
  p("Pick a table. Read its columns top-to-bottom: the PK comes first, then any FKs, then the rest. Any line leaving the table connects to another table at a 'one' or 'many' end. The label on the line is the FK column. Combine the line ends and label to build a sentence like 'one User has many Children, linked by parentId'."),

  // ===== CLASS DIAGRAM =====
  h1("7. Class Diagram"),

  h2("7.1 Purpose"),
  p("The class diagram shows the object-oriented structure of the system — the classes that will exist in code, their attributes and methods, and how they are related. Where the ER diagram is about data at rest, the class diagram is about code at compile time."),

  h2("7.2 Class Box Structure"),
  p("Each class is a rectangle split into three compartments stacked vertically, separated by full-width horizontal lines:"),
  bbullet("Top compartment (bold, centred): ", "class name."),
  bbullet("Middle compartment: ", "attributes (the data each instance holds), one per line, formatted as 'visibility name: Type'."),
  bbullet("Bottom compartment: ", "methods (the operations each instance can perform), one per line, formatted as 'visibility name(params): ReturnType'."),

  h2("7.3 Visibility Symbols"),
  bbullet("+ : ", "public — accessible from any other class."),
  bbullet("- : ", "private — only accessible inside the class."),
  bbullet("# : ", "protected (not used in this diagram but listed for completeness)."),

  h2("7.4 Relationship Lines (Arrows)"),
  pbold("Inheritance / Generalisation (solid line ending in a hollow triangle ▷): ", "the subclass inherits everything from the superclass. Used in WonderTales for 'Admin → User' and 'Parent → User'."),
  pbold("Composition (solid line with a filled diamond ♦ at the owner end): ", "strong ownership — the part cannot exist without the whole. Used for 'Parent ♦— Child', 'Child ♦— Progress', 'Child ♦— Assignment'."),
  pbold("Directed Association (solid line with an open arrow ▶ at the target end): ", "one-way knowledge or action. Used for 'Child → Story (creates)', 'AIEngine → Story (generates)', 'BadgeSystem → Progress (awards)', 'LiveFeed → Parent (notifies)'."),
  pbold("Plain Association (solid line, no arrow): ", "bidirectional 'knows about' without ownership. Used for 'User — Login', 'User — Register', 'Child — Book (reads)', 'Child — Cartoon (watches)', 'Child — QuizSystem (takes)'."),

  h2("7.5 Relationship Labels"),
  p("Every association line has a verb label that turns it into a readable sentence:"),
  bullet("manages — 'Parent manages Child'"),
  bullet("has — 'Child has Progress' / 'Child has Assignments'"),
  bullet("creates — 'Child creates Story'"),
  bullet("reads — 'Child reads Book'"),
  bullet("watches — 'Child watches Cartoon'"),
  bullet("takes — 'Child takes QuizSystem'"),
  bullet("generates — 'AIEngine generates Story'"),
  bullet("awards — 'BadgeSystem awards Progress'"),
  bullet("notifies — 'LiveFeed notifies Parent'"),
  bullet("uses — 'User uses Login / Register'"),

  h2("7.6 Cardinality (Multiplicity)"),
  p("Cardinality numbers appear at each end of an association. They answer: 'How many instances of the class at this end can participate with one instance on the other side?'"),
  bbullet("1 : ", "exactly one."),
  bbullet("0..1 : ", "zero or one (optional)."),
  bbullet("0..* : ", "zero or many."),
  bbullet("1..* : ", "one or many."),
  bbullet("* : ", "any number (shorthand for 0..*)."),

  h3("Cardinalities applied in WonderTales"),
  bullet("Parent 1 ♦— 1..* Child — one Parent has one or more Children; each Child has exactly one Parent."),
  bullet("Child 1 ♦— 1 Progress — each Child has exactly one Progress record."),
  bullet("Child 1 ♦— 0..* Assignment — one Child can have zero or many Assignments."),
  bullet("Child 1 — 0..* Story (creates) — a Child creates zero or many Stories."),
  bullet("AIEngine 1 — 0..* Story (generates) — the AIEngine generates any number of Stories."),
  bullet("Child 0..* — 0..* Book (reads) — many-to-many."),
  bullet("Child 0..* — 0..* Cartoon (watches) — many-to-many."),
  bullet("Child 0..* — 0..* QuizSystem (takes) — many-to-many."),
  bullet("LiveFeed 0..* — 1 Parent (notifies) — any number of events sent to exactly one Parent."),

  h2("7.7 The 15 Classes"),
  pbold("Actor / Authentication: ", "User (base), Admin (extends User), Parent (extends User), Login (verifies credentials), Register (creates accounts)."),
  pbold("Core domain: ", "Child (the learner), Progress (XP/level/badges/streak embedded in Child), Assignment (parent-assigned mission)."),
  pbold("Content: ", "Story, Book, Cartoon, QuizSystem."),
  pbold("Services / Systems: ", "AIEngine (Groq wrapper), BadgeSystem (awards badges), LiveFeed (Socket.IO broadcaster)."),

  h2("7.8 How to Read Any Class Diagram"),
  bullet("Look at the box: name → attributes → methods."),
  bullet("Follow the lines: the shape of the line end tells you the kind of relationship — hollow triangle = inheritance, filled diamond = composition, empty diamond = aggregation (not used here), open arrow = directed association, no decoration = plain association."),
  bullet("Read the label: tells you the verb."),
  bullet("Read the cardinality at each end: tells you how many of each can be connected."),
  bullet("Construct a sentence: e.g. 'One Parent manages one or more Children', 'One Child has zero or many Assignments', 'Many Children read many Books'."),

  // ===== CLOSING =====
  h1("Closing Notes"),
  p("Together, these seven diagrams form a complete specification of the WonderTales project from multiple angles: how users interact with it (Use Case), how the workflow actually runs (Methodology, Activity), how runtime scenarios unfold over time (Sequence), how the data is modelled (ER Chen, ER Relational), and how the code is structured (Class). A supervisor or new developer reading this document should be able to understand WonderTales without opening a single source file."),
];

const doc = new Document({
  sections: [{ properties: {}, children }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync('f:/wonder-tales/DOCX/UML.docx', buffer);
  console.log('UML.docx created successfully at DOCX/UML.docx');
});
