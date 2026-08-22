# 🌟 WonderTales — Complete Project Documentation

> **Version:** 1.0  
> **Last Updated:** April 2026  
> **Status:** Active Development  
> **Purpose:** This document is the single source of truth for the WonderTales project. It is intended for developers, AI agents, and project supervisors to understand exactly what WonderTales is, what has been built, and what is being planned.

---

## Table of Contents

1. [What is WonderTales?](#1-what-is-wondertales)
2. [The Problem We Are Solving](#2-the-problem-we-are-solving)
3. [Our Solution](#3-our-solution)
4. [Target Audience](#4-target-audience)
5. [Project Type & Classification](#5-project-type--classification)
6. [Project Scope](#6-project-scope)
7. [How WonderTales Works — Full User Journey](#7-how-wondertales-works--full-user-journey)
8. [Architecture Overview](#8-architecture-overview)
9. [Database Models (Schema)](#9-database-models-schema)
10. [All Pages & Routes](#10-all-pages--routes)
11. [All API Endpoints](#11-all-api-endpoints)
12. [Feature Breakdown — Detailed](#12-feature-breakdown--detailed)
13. [Tech Stack](#13-tech-stack)
14. [Environment Variables](#14-environment-variables)
15. [Authentication System](#15-authentication-system)
16. [AI Story Engine](#16-ai-story-engine)
17. [Text-to-Speech System](#17-text-to-speech-system)
18. [Gamification System](#18-gamification-system)
19. [Real-Time System (Socket.IO)](#19-real-time-system-socketio)
20. [UI/UX Design Language](#20-uiux-design-language)
21. [Current Build Status](#21-current-build-status)
22. [Functional Requirements](#22-functional-requirements)
23. [Non-Functional Requirements](#23-non-functional-requirements)
24. [Business Model](#24-business-model)
25. [Folder Structure](#25-folder-structure)
26. [Recommended Features (Vibe Code Ready)](#26-recommended-features-vibe-code-ready)

---

## 1. What is WonderTales?

**WonderTales** is a full-stack, AI-powered, child-safe educational web application. It is designed to serve as the **digital first school** for young children between the ages of **3 and 8 years old**. The platform combines the magic of storytelling, structured early-age education, and modern AI technology to create a safe, engaging, and deeply enriching experience for children — all under the full control and supervision of their parents.

WonderTales operates on a **dual-portal system**:

- **Parent Portal** — For parents to sign in with Google, create and manage child profiles, monitor their child's progress, and assign learning missions.
- **Child Portal** — A beautifully designed, colorful, kid-friendly interface where children can read AI-generated stories, learn alphabets and numbers, watch educational cartoons, read digital books, and take mastery quizzes — all completely safely within the platform.

The name "WonderTales" reflects the core vision: a world of **wonder** and **tales** — a magical digital space where every child's imagination and curiosity is nurtured through education and storytelling.

WonderTales is not just a content platform. It is a **parenting tool** — giving mothers and fathers real-time insights into their child's digital learning journey, the ability to assign specific educational tasks, and the reassurance that everything their child is watching, reading, and learning is age-appropriate, safe, and meaningful.

---

## 2. The Problem We Are Solving

In the modern digital age, children are exposed to screens from a very early age. This in itself is not inherently bad — but what children consume on those screens often is. The rise of **short-form video content** (reels, TikToks, YouTube Shorts) has created a generation of children who are addicted to passive, mindless, and often completely unregulated digital content.

### The Core Problems:

**1. Harmful Content Addiction**
Short-form reels and algorithmically-driven video feeds are engineered to be addictive. Children as young as 2 and 3 years old are now spending hours scrolling through content that provides zero educational value. The dopamine loop these platforms create is particularly damaging to developing brains.

**2. Zero Parental Visibility**
When a child picks up a phone or tablet and opens YouTube Kids, Instagram Reels, or TikTok, parents have almost no meaningful control over what the child sees. Recommendation algorithms surface content that keeps the child watching — not content that educates them.

**3. Damage to Attention Span**
Short-form content conditions children to expect stimulation every 15–30 seconds. This destroys the ability to focus, read, or engage in structured learning — skills that are critical for school success.

**4. Cognitive Developmental Harm**
Children aged 3–8 are in the most critical window of language acquisition, literacy development, numeracy, emotional intelligence, and social skills. Passive screen time during this window actively replaces the active learning that should be happening.

**5. No "Digital First School"**
Parents in Pakistan and across South Asia often do not have access to affordable, high-quality early childhood education resources in a digital format. There is no trusted, fully curated platform that acts as a child's first educational digital environment — a concept we call the **"Digital First School."**

**6. Language & Cultural Gap**
Most children's educational platforms are English-only and culturally Western. There is a massive unmet need for platforms that include **Urdu language education**, culturally relevant content, and Islamic moral values integrated naturally into stories and lessons.

### The Result?

Parents are left with a dilemma: give the child a device (because it helps them stay calm and occupied) or restrict screens entirely (because the content is harmful). **There is no middle ground** — until WonderTales.

---

## 3. Our Solution

WonderTales solves every one of these problems:

| Problem | WonderTales Solution |
|---|---|
| Harmful content addiction | 100% curated, pre-screened content — no outside links, no ads |
| Zero parental visibility | Real-time parent dashboard with live activity feed |
| Damage to attention span | Structured learning modules and full-length story reading |
| Cognitive harm | Active learning through quizzes, alphabet lessons, and number lessons |
| No digital first school | WonderTales IS the digital first school |
| Language & cultural gap | Urdu alphabet module built-in; culturally appropriate content |
| No parental control | Parents set up accounts, assign missions, and monitor everything |

WonderTales replaces destructive screen time with **productive screen time** — every minute a child spends on WonderTales is a minute spent learning, growing, and imagining.

---

## 4. Target Audience

### Primary Users (Parents)
- **Age:** 25–45 years old
- **Profile:** Parents of children aged 3–8
- **Location:** Pakistan (primary), South Asia (secondary), Pakistani diaspora worldwide
- **Device:** Desktop / Laptop (parents use browser to set up and monitor)
- **Pain Point:** Worried about what their child is watching; want an educational alternative to YouTube/TikTok
- **Tech Level:** Comfortable with Google Sign-In; no technical expertise required

### End Beneficiaries (Children)
- **Age:** 3–8 years old
- **Reading level:** Pre-reader to early reader
- **Device:** Tablet or laptop (supervised by parent)
- **Attention Span:** Short — interface must be visually engaging, colorful, with big buttons and animations
- **Needs:** Simple login (username + password chosen by parent), visual navigation, audio assistance (TTS)

### Secondary Users (Admin)
- Platform administrators who manage content, user reports, and system health.

---

## 5. Project Type & Classification

| Attribute | Detail |
|---|---|
| **Application Type** | Full-Stack Web Application |
| **Category** | EdTech (Educational Technology) / Child Safety / AI-Powered Learning |
| **Model** | SaaS (Software as a Service) |
| **Access** | Web-based — works on any modern browser |
| **Responsiveness** | Fully responsive (mobile, tablet, desktop) |
| **Language** | TypeScript (frontend + backend) |
| **Rendering Strategy** | Server-Side Rendering + Client-Side Interactivity (Next.js App Router) |
| **Real-Time** | Yes — Socket.IO for live parent feed |
| **AI Integration** | Yes — Groq AI (Llama 3.3 70B) for story generation |

---

## 6. Project Scope

### ✅ In Scope

| Area | Description |
|---|---|
| **Authentication** | Google OAuth (parents) + Username/Password (children) via NextAuth.js |
| **Child Profile Management** | Parents create, manage, and monitor multiple child accounts |
| **AI Story Generation** | Groq LLM generates personalized, age-appropriate stories |
| **Storybook Reader** | Full-page book-style UI with TTS narration |
| **Magic Bookshelf** | Child's personal library of all generated stories |
| **English Learning Module** | Interactive A–Z English alphabet lessons with TTS |
| **Urdu Learning Module** | Interactive الف–ی Urdu alphabet lessons with server-side TTS proxy |
| **Numbers Module** | Interactive 1–20 number learning with visuals and audio |
| **Mastery Quiz** | Gamified quiz system to test learning retention |
| **Digital Books Library** | Curated age-appropriate digital e-books |
| **Cartoons Section** | Safe, pre-screened, educational animated content |
| **Gamification** | XP points, levels, badges, and progress bars |
| **Parent Dashboard** | Overview of all children, stats, and live activity |
| **Assignment System** | Parents assign specific learning modules to children |
| **Real-Time Activity Feed** | Socket.IO-driven live feed of child's activity |
| **Progress Tracking API** | Auto-tracks XP and level on module completion |
| **Text-to-Speech** | English via Web Speech API + Urdu via server-side proxy |

### ❌ Out of Scope (This Version)
- Native mobile applications (iOS / Android)
- Multi-language UI (beyond English/Urdu content)
- Live video tutoring
- Social or multiplayer features between children
- Offline mode / Progressive Web App features

---

## 7. How WonderTales Works — Full User Journey

### Journey A: Parent Setting Up Their Child

1. Parent visits `wondertales.com`
2. Sees the landing page with "Start Magic" and "Sign In" buttons
3. Clicks "Sign In" → lands on `/auth/signin`
4. Selects the "Parents" tab → clicks "Continue with Google"
5. Google OAuth flow completes → parent is authenticated
6. Parent is redirected to `/parent/dashboard`
7. Dashboard shows zero children, a prompt to add the first child
8. Parent navigates to `/parent/children`
9. Clicks "Add Child" → fills in:
   - Child's real name (e.g., "Sara")
   - Magical username (e.g., `sara_star`)
   - Simple password (e.g., `sunshine123`)
   - Avatar emoji (🦁, 🚀, 🎨, etc.)
10. Submits — child account is created in MongoDB with bcrypt-hashed password, linked to parent via `parentId`
11. Parent sees the child card appear on the dashboard and children page
12. Parent can optionally assign a learning mission (e.g., "Complete English Alphabets today")

### Journey B: Child Using WonderTales

1. Parent hands tablet/laptop to child
2. Child visits the site → clicks "Sign In"
3. Child selects the "Kids" tab on `/auth/signin`
4. Enters their username and password
5. NextAuth verifies credentials against MongoDB — bcrypt hash comparison
6. JWT session token issued with `role: "child"`
7. Child is redirected to `/child/dashboard`
8. Child sees their name, avatar, XP bar, and three big adventure cards:
   - 📖 **My Stories** — their personal AI story bookshelf
   - ✨ **Learning Area** — alphabets and numbers
   - ⭐ **Mastery Quiz** — test knowledge
9. Child also sees a "Parent Message" banner showing any assigned mission

### Journey C: AI Story Generation

1. Child navigates to `/child/stories`
2. Sees their magic bookshelf (all previously generated stories)
3. Clicks "Create New Story"
4. Lands on `/child/stories/create`
5. Selects:
   - **World/Theme**: Space 🚀 / Jungle 🌲 / Undersea 🐟 / Candy Land 🍭
   - **Main Character**: Brave Lion / Clever Robot / Magic Fairy / Friendly Dragon
   - **Lesson/Moral**: Kindness / Bravery / Sharing
6. Clicks the giant "TELL ME A STORY!" button
7. A full-screen magical loading overlay appears with spinning animations
8. Behind the scenes: `POST /api/child/stories/generate` is called
9. Next.js API sends a structured prompt to **Groq AI (Llama 3.3 70B)**
10. Groq returns a JSON object: `{ title, content, moralSummary }`
11. Story is saved to MongoDB `Story` collection, linked to the child
12. Child is redirected to `/child/stories/[id]` — the Storybook Reader
13. Child reads the story in a beautiful book-style two-page layout
14. Left page: Story title and theme badge
15. Right page: Full story text with drop-cap first letter + moral box at the bottom
16. Child clicks the speaker button 🔊 → TTS reads the entire story aloud

### Journey D: Learning Modules

1. Child goes to `/child/learn` — the Learning Hub
2. Three giant cards: English ABC / Urdu ABC / Magic Numbers
3. **English ABC Module** (`/child/learn/alphabets/english`):
   - Displays all 26 letters in colorful cards
   - Each letter has an illustration word (A = Apple, B = Ball, etc.)
   - Clicking a letter plays its pronunciation via Web Speech API
   - XP is awarded per letter interaction
4. **Urdu ABC Module** (`/child/learn/alphabets/urdu`):
   - Displays Urdu alphabet (الف to ی) in right-to-left layout
   - Urdu letter names and example words shown
   - Clicking plays audio via the server-side TTS proxy (`/api/tts?lang=ur`)
   - Audio is cached in-browser to avoid repeat API calls
5. **Numbers Module** (`/child/learn/numbers`):
   - Displays numbers 1–20 with visuals
   - Each number is interactive with TTS pronunciation
   - XP awarded per interaction

---

## 8. Architecture Overview

WonderTales is a **monolithic full-stack Next.js 16 application** with a custom Node.js server layer that adds Socket.IO support on top of the standard Next.js server.

```
┌──────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                       │
│  ┌─────────────────┐   ┌──────────────────────────────────┐  │
│  │  Parent Portal  │   │         Child Portal             │  │
│  │  /parent/*      │   │  /child/dashboard                │  │
│  │  - Dashboard    │   │  /child/stories                  │  │
│  │  - Children     │   │  /child/stories/create           │  │
│  │  - History      │   │  /child/stories/[id]             │  │
│  │  - Settings     │   │  /child/learn                    │  │
│  └─────────────────┘   │  /child/learn/alphabets/english  │  │
│                        │  /child/learn/alphabets/urdu     │  │
│  ┌─────────────────┐   │  /child/learn/numbers            │  │
│  │   Auth Page     │   │  /child/quiz                     │  │
│  │  /auth/signin   │   └──────────────────────────────────┘  │
│  └─────────────────┘                                          │
└──────────────────────┬───────────────────────────────────────┘
                       │  HTTPS + WebSocket
┌──────────────────────▼───────────────────────────────────────┐
│              NEXT.JS 16 SERVER (Custom server.ts)             │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  App Router (RSC + Client Components)                   │  │
│  │  API Routes (/api/*)                                    │  │
│  │  NextAuth.js Middleware                                 │  │
│  │  Socket.IO Server (real-time events)                    │  │
│  └─────────────────────────────────────────────────────────┘  │
└──────────┬────────────────────────┬─────────────────────────-─┘
           │                        │
┌──────────▼──────────┐   ┌─────────▼──────────────────────────┐
│   MongoDB Atlas      │   │         External APIs               │
│  ┌────────────────┐ │   │  ┌──────────────────────────────┐   │
│  │ users          │ │   │  │ Google OAuth 2.0              │   │
│  │ children       │ │   │  │ accounts.google.com           │   │
│  │ stories        │ │   │  └──────────────────────────────┘   │
│  │ sessions       │ │   │  ┌──────────────────────────────┐   │
│  └────────────────┘ │   │  │ Groq Cloud API               │   │
└─────────────────────┘   │  │ api.groq.com (Llama 3.3 70B) │   │
                          │  └──────────────────────────────┘   │
                          │  ┌──────────────────────────────┐   │
                          │  │ Web Speech API (Browser)     │   │
                          │  │ + Server TTS Proxy (Urdu)    │   │
                          │  └──────────────────────────────┘   │
                          └───────────────────────────────────-─┘
```

### Key Architectural Decisions

**Why Next.js 16?**
Next.js 16 with the App Router gives us Server-Side Rendering (SSR) for parent pages (fast, SEO-friendly), Client-Side Rendering for interactive child pages, and built-in API Routes for our backend — all in a single codebase.

**Why a Custom Server (`server.ts`)?**
The standard Next.js server does not support Socket.IO (WebSocket upgrade). We created a custom `server.ts` using `tsx` that wraps the Next.js HTTP handler and attaches a Socket.IO server instance to the same port. This enables real-time communication for the parent dashboard's live activity feed.

**Why MongoDB + Mongoose?**
WonderTales has deeply nested and flexible data — children have embedded arrays of story history, learning history, and assignments. MongoDB's document model is perfect for this schema. Mongoose gives us type-safe schemas on top.

**Why Groq AI over OpenAI?**
Groq offers significantly faster inference (LPU-based hardware) for the Llama 3.3 70B model at a lower cost. Story generation needs to feel fast and magical for children — we cannot have 10-second waits. Groq delivers sub-3-second story generation.

---

## 9. Database Models (Schema)

### Model 1: User (Parent)

```typescript
const UserSchema = new Schema({
  email: { type: String, unique: true, required: true },
  name: { type: String },
  image: { type: String },        // Google profile picture URL
  role: {
    type: String,
    enum: ["parent", "admin"],
    default: "parent"
  },
  googleId: { type: String },     // Google sub ID
}, { timestamps: true });
```

**Purpose:** Stores parent accounts. Created automatically on first Google OAuth login via the MongoDB NextAuth adapter. Always has `role: "parent"` unless manually promoted to `admin`.

---

### Model 2: Child

```typescript
const ChildSchema = new Schema({
  parentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },   // bcrypt hashed
  name: { type: String, required: true },
  avatar: { type: String },                      // Emoji string e.g. "🦁"

  progress: {
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    badges: [String],
  },

  assignments: [{
    module: { type: String, required: true },
    title: { type: String },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending"
    },
    assignedAt: { type: Date, default: Date.now },
  }],

  learningHistory: [{
    module: { type: String },         // e.g., "alphabet", "numbers"
    score: { type: Number },
    accuracy: { type: Number },
    completedAt: { type: Date, default: Date.now },
  }],

  storyHistory: [{
    storyId: { type: Schema.Types.ObjectId, ref: "Story" },
    title: { type: String },
    content: { type: String },
    imgUrl: { type: String },
    createdAt: { type: Date, default: Date.now },
  }],

}, { timestamps: true });
```

**Purpose:** Core model for the child user. Contains all learning progress, story history, assignments, and gamification data. Linked to parent via `parentId`.

---

### Model 3: Story

```typescript
const StorySchema = new Schema({
  childId: { type: Schema.Types.ObjectId, ref: "Child", required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  moral: { type: String },          // moralSummary from Groq AI
  theme: { type: String },          // e.g., "Space", "Jungle"
  character: { type: String },      // e.g., "Brave Lion"
  level: {
    type: String,
    enum: ["beginner", "intermediate", "advanced"]
  },
  audioUrl: { type: String },       // Future: pre-generated audio
  imgUrl: { type: String },         // Future: AI-generated cover image
}, { timestamps: true });
```

**Purpose:** A single AI-generated story. Each story belongs to one child. Stores the full story text, its parameters (theme, character, moral, level), and optional audio/image URLs for future enhancement.

---

### Planned Models (Not Yet Created)

**Book Model:**
```typescript
{
  title: String,
  author: String,
  language: "english" | "urdu",
  ageGroup: "3-5" | "5-8",
  topic: String,
  content: String,          // Full book text content
  audioUrl: String,         // Pre-recorded narration
  coverImgUrl: String,
  pages: [{                 // Paginated content
    pageNumber: Number,
    text: String,
    imgUrl: String,
  }]
}
```

**Cartoon Model:**
```typescript
{
  title: String,
  category: "moral" | "science" | "nature" | "islamic",
  videoUrl: String,
  thumbnailUrl: String,
  ageGroup: "3-5" | "5-8",
  duration: Number,          // In seconds
  isEducational: Boolean,
  language: "english" | "urdu",
}
```

**WatchHistory Model:**
```typescript
{
  childId: ObjectId,
  contentId: ObjectId,
  contentType: "book" | "cartoon",
  watchedAt: Date,
  completedPercent: Number,  // 0-100
}
```

---

## 10. All Pages & Routes

### Public Routes

| Route | Page | Description |
|---|---|---|
| `/` | Landing Page | Homepage with "Start Magic" and "Sign In" buttons, feature highlights |
| `/auth/signin` | Sign In | Dual-tab login: Google OAuth for parents, username/password for children |

### Parent Routes (Protected — requires parent session)

| Route | Page | Description |
|---|---|---|
| `/parent/dashboard` | Parent Dashboard | Stats overview (children count, avg XP, stories read, quizzes done), children list, live activity feed |
| `/parent/children` | Manage Kids | Create new child profiles, view all children with XP/level, delete children |
| `/parent/history` | Story History | View all stories generated by all children (pending implementation) |
| `/parent/settings` | Settings | Parent account settings (pending implementation) |

### Child Routes (Protected — requires child session)

| Route | Page | Description |
|---|---|---|
| `/child/dashboard` | Child Dashboard | Avatar display, XP bar, level badge, adventure cards, parent mission banner |
| `/child/stories` | Magic Bookshelf | Grid of all AI-generated stories with creation date and theme tag |
| `/child/stories/create` | Create Story | Story creation wizard — pick theme, character, moral, then generate |
| `/child/stories/[id]` | Storybook Reader | Full-page book UI with title, content, moral, and TTS audio button |
| `/child/learn` | Learning Hub | Three module cards: English ABC, Urdu ABC, Magic Numbers |
| `/child/learn/alphabets/english` | English Alphabets | A–Z interactive alphabet cards with pronunciation |
| `/child/learn/alphabets/urdu` | Urdu Alphabets | الف–ی interactive Urdu letter cards with server-side TTS |
| `/child/learn/numbers` | Magic Numbers | 1–20 number learning with visuals and audio |
| `/child/quiz` | Mastery Quiz | Quiz challenge page (currently placeholder UI) |

---

## 11. All API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET/POST | `/api/auth/[...nextauth]` | NextAuth.js handler — manages Google OAuth and Credentials sign-in/out, session management |

### Child Management

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| GET | `/api/child` | Parent | Returns all children belonging to the authenticated parent |
| POST | `/api/child` | Parent | Creates a new child profile. Body: `{ name, username, password, avatar }`. Hashes password with bcrypt before saving |

### Stories

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| GET | `/api/child/stories` | Child | Returns all stories for the logged-in child (`?childId=...`) |
| GET | `/api/child/stories/[id]` | Child | Returns a single story by its MongoDB `_id` |
| POST | `/api/child/stories/generate` | Child | Calls Groq AI to generate a story. Body: `{ theme, character, moral, level, childId }`. Saves to DB and returns the new story |

### Progress Tracking

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/api/child/progress` | Child | Updates child's XP and level. Calculates level as `Math.floor(xp / 100) + 1`. Body: `{ xp, type }` |

### Text-to-Speech

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| GET | `/api/tts` | None | Server-side TTS proxy for Urdu text. Query: `?text=...&lang=ur`. Returns audio stream via Google Translate TTS API |

---

## 12. Feature Breakdown — Detailed

### Feature 1: Dual-Portal Authentication

WonderTales has two completely separate login experiences on the same page (`/auth/signin`), toggled by a tab interface.

**Parent Tab:**
- Single button: "Continue with Google"
- Triggers `signIn("google", { callbackUrl: "/parent/dashboard" })`
- On first sign-in, MongoDB NextAuth adapter creates a `User` document automatically
- JWT token is issued with `role: "parent"` and `id: user._id`

**Child Tab:**
- Username input field + Password input field
- Triggers `signIn("credentials", { username, password })`
- NextAuth CredentialsProvider checks MongoDB for the child by username
- bcrypt compares the submitted password against the stored hash
- On success, JWT contains `role: "child"`, `id: child._id`, `parentId: child.parentId`
- On failure, shows "Invalid username or password" error

**Route Protection:**
- Parent layout (`/parent/layout.tsx`) calls `getServerSession()` — if no session or role is "child", redirects to `/auth/signin`
- Child dashboard calls `getServerSession()` — if role is not "child", redirects to `/auth/signin`

---

### Feature 2: Child Profile Management

**Creating a Child (Parent Action):**
```
POST /api/child
Body: { name, username, password, avatar }
```
1. Validates parent session and role
2. Checks if `username` already exists in the database (returns 400 if so)
3. Hashes the password with `bcrypt.hash(password, 10)`
4. Creates the Child document with `parentId` set to the authenticated parent's ID
5. Returns the new child document (201 Created)

**Viewing Children:**
- Parent dashboard fetches children via `Child.find({ parentId: session.user.id })`
- Shows each child's avatar emoji, name, level, and XP progress bar
- `/parent/children` page shows detailed cards with level, XP, and status indicator

**Child Avatars:**
Parents choose from 8 emoji avatars at creation time:
`🎨`, `🚀`, `🐱`, `🦁`, `🦖`, `🦄`, `⚽`, `🍦`

---

### Feature 3: AI Story Engine

This is the flagship feature of WonderTales.

**Story Generation Prompt:**
```
You are a children's storyteller for WonderTales.
Design a short, engaging, and age-appropriate story for a child.
The story should be at a {level} level.
Theme: {theme}
Main Character: {character}
Moral: {moral}

Structure the response as a JSON object with:
- title: A catchy title
- content: The story text (length: 150-300 words)
- moralSummary: A one-sentence summary of the moral

Ensure the language is simple, vibrant, and safe.
Avoid any scary or inappropriate themes.
```

**Groq Configuration:**
- Model: `llama-3.3-70b-versatile`
- Response Format: `{ type: "json_object" }` — ensures structured output
- Temperature: `0.7` — balanced creativity without randomness

**Available Themes:** Space, Jungle, Undersea, Candy Land  
**Available Characters:** Brave Lion, Clever Robot, Magic Fairy, Friendly Dragon  
**Available Morals:** Kindness, Bravery, Sharing  
**Available Levels:** beginner, intermediate, advanced

**Storybook Reader UI:**
- Two-page book layout (left page for visual intro, right page for story text)
- Drop-cap first letter styled in red (`first-letter:text-7xl`)
- "The Moral of the Story" box at the bottom of the right page
- TTS button: clicking triggers the `speak()` utility with the full story text
- GSAP animation on load: `scale: 0.8 → 1, opacity: 0 → 1, rotateY: 90 → 0`

---

### Feature 4: Text-to-Speech System

WonderTales has a **dual TTS system** to handle both English and Urdu audio.

**For English (and other languages):**
- Uses the browser's built-in `window.speechSynthesis` API
- `speak(text, voice, "en-US")` creates a `SpeechSynthesisUtterance`
- Rate: `0.9` (slightly slower, better for children)
- Pitch: `1.1` (slightly higher, sounds friendlier)
- Delay of 50ms before speaking (prevents browser race conditions)

**For Urdu:**
- Cannot use browser speech synthesis reliably for Urdu
- Uses a server-side proxy at `GET /api/tts?text=...&lang=ur`
- The proxy fetches audio from Google Translate's TTS service
- Returns the audio as a stream to the browser
- Client creates an `HTMLAudioElement` and plays the audio
- Audio responses are **cached in memory** using a `Map<string, HTMLAudioElement>` — playing the same letter/word again is instant

**Cache Strategy:**
```typescript
const audioCache = new Map<string, HTMLAudioElement>();
// Key format: "ur-{text}"
// Checked before every API call
// Prevents redundant network requests for repeated interactions
```

---

### Feature 5: Learning Modules

#### English Alphabet Module
- Route: `/child/learn/alphabets/english`
- Displays 26 letter cards (A–Z)
- Each card shows the letter in large bold text + an illustration word + a small image icon
- Clicking a card:
  1. Plays the letter pronunciation via TTS (`speak("A is for Apple")`)
  2. Calls `POST /api/child/progress` with `{ xp: 5, type: "alphabet" }`
  3. Visual feedback (card scales up / highlights)
- GSAP animation: cards animate in with stagger on page load

#### Urdu Alphabet Module
- Route: `/child/learn/alphabets/urdu`
- All text is Right-to-Left
- Displays Urdu alphabet (الف, ب, پ, ت, ٹ, ث, ج, چ...) in RTL cards
- Each card shows the Urdu letter + romanized name + an Urdu example word
- Clicking plays Urdu audio via the server-side TTS proxy
- Audio is cached client-side
- XP awarded per interaction

#### Numbers Module
- Route: `/child/learn/numbers`
- Displays numbers 1–20 with visual counting dots/objects
- Clicking a number plays its pronunciation
- XP awarded per interaction

---

### Feature 6: Gamification System

Every child has a `progress` object in their database document:

```typescript
progress: {
  xp: Number,         // Total XP earned lifetime
  level: Number,      // Calculated: Math.floor(xp / 100) + 1
  badges: [String],   // Array of earned badge names
}
```

**XP Earning:**
- Clicking an alphabet letter: +5 XP
- Clicking a number: +5 XP
- Completing a story (reading): +10 XP (planned)
- Completing a quiz: +20 XP (planned)
- Watching a cartoon: +5 XP (planned)
- Reading a book: +10 XP (planned)

**Level Calculation:**
```
Level = Math.floor(totalXP / 100) + 1
```
- Level 1: 0–99 XP
- Level 2: 100–199 XP
- Level 3: 200–299 XP
- And so on...

**XP Progress Bar:**
On the child dashboard, the XP bar fills based on `xp % 100` — showing progress within the current level.

**Badges (Planned):**
- 📚 "Bookworm" — Read 5 stories
- 🔤 "Alphabet Master" — Complete English ABC
- اردو "Urdu Star" — Complete Urdu ABC
- 🔢 "Number Ninja" — Complete Numbers module
- ⭐ "Quiz Champion" — Score 100% on a quiz

---

### Feature 7: Parent Dashboard

The parent dashboard (`/parent/dashboard`) is a **Server Component** that fetches data at render time directly from MongoDB.

**Stats Row (4 cards):**
- 👨‍👩‍👧 **Children** — Live count from `Child.find({ parentId })`
- 📈 **Avg. XP** — Average XP across all children
- 📖 **Stories Read** — Total stories across all children
- ⭐ **Quizzes Done** — Total quiz completions

**Family Members Section:**
- Lists all children with their avatar, name, level, and XP progress bar
- "Manage all" link → `/parent/children`
- If no children, shows an empty state with "Add Child Profile" CTA

**Live Activity Feed:**
- Right sidebar panel
- Green pulsing dot indicator ("Live Activity")
- Shows real-time events when child is using the platform
- Currently a placeholder — designed to receive Socket.IO events

---

### Feature 8: Assignment System

Parents can assign specific learning missions to their children. Each assignment is stored as an embedded subdocument in the `Child` model:

```typescript
{
  module: "alphabet_english",
  title: "Learn English Alphabets A to Z",
  status: "pending",          // or "completed"
  assignedAt: Date
}
```

The child dashboard has a **"Parent Message" banner** at the bottom that displays the latest pending assignment with a "Start Mission" button linking to the relevant module page.

---

### Feature 9: Real-Time System

**Technology:** Socket.IO 4.x  
**Transport:** WebSocket (with HTTP long-polling fallback)  
**Server:** Custom `server.ts` using `tsx`

The custom server (`server.ts`) creates a Node.js HTTP server, attaches the Next.js handler, and attaches a Socket.IO server on the same port.

**Events (Planned):**
- `child:activity` — Emitted when child starts a learning module
- `child:story:generated` — Emitted when a new story is created
- `child:quiz:completed` — Emitted when child completes a quiz
- `child:xp:updated` — Emitted when XP is awarded

**Parent Dashboard** listens for these events and updates the Live Activity Feed in real-time without page refresh.

---

### Feature 10: Books & Cartoons Section (Planned)

**Digital Books Library:**
- Curated e-book collection categorized by:
  - Age group (3–5 years, 5–8 years)
  - Language (English, Urdu)
  - Topic (Animals, Science, Islamic Stories, Adventure)
- Full book reader with paginated content
- TTS narration for each page
- Parents can recommend specific books or restrict others
- XP earned for completing a book

**Cartoons Section:**
- All cartoons pre-screened and age-gated by administrators
- No external links, no advertisements
- Categorized by: Moral Stories, Science & Nature, Islamic Content
- Watch history tracked per child
- Parent can see total watch time on dashboard
- XP earned for watching educational cartoons
- Completion percentage tracked per cartoon

---

## 13. Tech Stack

### Frontend

| Technology | Version | Role |
|---|---|---|
| **Next.js** | 16.1.6 | Full-stack React framework with App Router |
| **React** | 19.2.3 | UI component library |
| **TypeScript** | ^5 | Type-safe development across the full stack |
| **Tailwind CSS** | ^4 | Utility-first CSS framework for styling |
| **GSAP** | ^3.14.2 | Professional-grade animations and transitions |
| **Framer Motion** | ^12.34.0 | Declarative React animations |
| **Lucide React** | ^0.563.0 | Icon library with 500+ consistent icons |
| **Recharts** | ^3.7.0 | Chart library for progress visualization |

### Backend

| Technology | Version | Role |
|---|---|---|
| **Next.js API Routes** | 16.1.6 | RESTful API endpoints (serverless functions) |
| **Custom Node Server** | - | `server.ts` — hosts Next.js + Socket.IO together |
| **tsx** | ^4.21.0 | TypeScript execution engine for the custom server |
| **Socket.IO** | ^4.8.3 | Real-time bidirectional event communication |
| **NextAuth.js** | ^4.24.13 | Authentication framework (Google + Credentials) |
| **bcryptjs** | ^3.0.3 | Password hashing for child accounts |
| **Axios** | ^1.13.5 | HTTP client for API calls in Client Components |

### Database

| Technology | Version | Role |
|---|---|---|
| **MongoDB** | ^7.1.0 (driver) | Primary NoSQL database |
| **Mongoose** | ^9.2.1 | MongoDB ODM for schema modeling and validation |
| **@auth/mongodb-adapter** | ^3.11.1 | NextAuth MongoDB adapter for session persistence |

### AI & External Services

| Service | Role |
|---|---|
| **Groq Cloud API** (Llama 3.3 70B) | AI story generation engine |
| **Google OAuth 2.0** | Parent authentication |
| **Web Speech API** (Browser) | English TTS narration |
| **Google Translate TTS Proxy** | Urdu audio generation (server-side) |

### Form & Validation

| Technology | Version | Role |
|---|---|---|
| **React Hook Form** | ^7.71.1 | Form state management |
| **Zod** | ^4.3.6 | Schema validation |
| **@hookform/resolvers** | ^5.2.2 | Zod integration with React Hook Form |

### Development Tools

| Technology | Role |
|---|---|
| **ESLint** | Code quality and linting |
| **eslint-config-next** | Next.js specific ESLint rules |
| **@types/node, react, react-dom** | TypeScript type definitions |

---

## 14. Environment Variables

The following environment variables are required. Create a `.env` file in the project root by copying `.env.example`.

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/wondertales
# For production use MongoDB Atlas connection string:
# MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/wondertales

# NextAuth Configuration
NEXTAUTH_SECRET=your_nextauth_secret_here
# Generate with: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
# For production: NEXTAUTH_URL=https://yourdomain.com

# Google OAuth (For Parent Login)
# Create credentials at: https://console.cloud.google.com/
# Add authorized redirect URI: http://localhost:3000/api/auth/callback/google
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# Groq AI API (For Story Generation)
# Get API key at: https://console.groq.com/
GROQ_API_KEY=your_groq_api_key_here

# Environment
NODE_ENV=development
```

---

## 15. Authentication System

WonderTales uses **NextAuth.js v4** with a **JWT session strategy** and two providers:

### Provider 1: Google OAuth (Parents)

```
Flow:
Parent → Click "Continue with Google"
       → nextauth redirects to Google
       → Google shows consent screen
       → Google sends auth code to /api/auth/callback/google
       → NextAuth exchanges code for access token
       → NextAuth fetches Google profile (name, email, picture)
       → MongoDB adapter upserts User document
       → JWT token created with: { id, email, name, role: "parent" }
       → Session cookie set
       → Redirect to /parent/dashboard
```

### Provider 2: Credentials (Children)

```
Flow:
Child → Enter username + password → Click "Magical Login"
      → POST /api/auth/callback/credentials
      → NextAuth calls authorize()
      → Child.findOne({ username })
      → bcrypt.compare(submittedPassword, child.password)
      → If match: return { id, name, username, role: "child", parentId }
      → JWT created with role: "child"
      → Redirect to /child/dashboard
```

### JWT Callbacks

```typescript
// jwt callback adds role and id to token
async jwt({ token, user }) {
  if (user) {
    token.role = user.role;
    token.id = user.id;
    if (user.parentId) token.parentId = user.parentId;
  }
  return token;
}

// session callback exposes role and id to client
async session({ session, token }) {
  session.user.role = token.role;
  session.user.id = token.id;
  if (token.parentId) session.user.parentId = token.parentId;
  return session;
}
```

### Route Protection Pattern

```typescript
// Server-side protection (layout.tsx or page.tsx)
const session = await getServerSession(authOptions);
if (!session || session.user.role !== "parent") {
  redirect("/auth/signin");
}
```

---

## 16. AI Story Engine

### Full API Implementation

**Endpoint:** `POST /api/child/stories/generate`

**Request Body:**
```json
{
  "theme": "Space",
  "character": "Brave Lion",
  "moral": "Kindness",
  "level": "beginner",
  "childId": "507f1f77bcf86cd799439011"
}
```

**Processing Steps:**
1. Validate NextAuth session
2. Confirm user is authenticated (any role can generate — parent creates test stories, child creates their own)
3. Connect to MongoDB
4. Build system prompt with theme, character, moral, and level
5. Call `groq.chat.completions.create()` with `response_format: { type: "json_object" }`
6. Parse the JSON response
7. Create Story document in MongoDB
8. Return the new story document

**Groq API Call:**
```typescript
const completion = await groq.chat.completions.create({
  messages: [
    { role: "system", content: systemPrompt },
    { role: "user", content: "Generate the story now." }
  ],
  model: "llama-3.3-70b-versatile",
  response_format: { type: "json_object" },
  temperature: 0.7,
});
```

**Expected Groq Response:**
```json
{
  "title": "Leo's Journey to the Stars",
  "content": "Once upon a time, in a jungle far away...",
  "moralSummary": "Being kind to others always comes back to you."
}
```

---

## 17. Text-to-Speech System

### English TTS (Browser-Native)

```typescript
export const speak = async (text: string, voice = null, lang = "en-US") => {
  if (lang === "ur" || lang === "ur-PK") {
    playUrduTTS(text);  // Route to server proxy
    return;
  }

  window.speechSynthesis.cancel();  // Stop any current speech
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;   // Slightly slow for children
  utterance.pitch = 1.1;  // Friendly higher pitch
  setTimeout(() => window.speechSynthesis.speak(utterance), 50);
};
```

### Urdu TTS (Server Proxy)

```typescript
// Server: GET /api/tts?text=ا&lang=ur
// Fetches from Google Translate TTS and streams back

// Client:
const playUrduTTS = (text: string) => {
  const cacheKey = `ur-${text}`;
  if (audioCache.has(cacheKey)) {
    audioCache.get(cacheKey).play();
    return;
  }
  const audio = new Audio(`/api/tts?text=${encodeURIComponent(text)}&lang=ur`);
  audioCache.set(cacheKey, audio);
  audio.play();
};
```

---

## 18. Gamification System

### XP and Level System

| Action | XP Awarded |
|---|---|
| Click alphabet letter | +5 XP |
| Click number | +5 XP |
| Complete alphabet module | +50 XP (planned) |
| Read a story | +10 XP (planned) |
| Complete a quiz | +20 XP (planned) |
| Watch a cartoon | +5 XP (planned) |
| Read a book | +10 XP (planned) |

**Level Formula:**
```
Level = Math.floor(XP / 100) + 1
```

**Progress Bar Formula:**
```
Fill % = (XP % 100)
```

### Badge System (Planned)

| Badge | Trigger |
|---|---|
| 🌟 First Story | Generate first AI story |
| 📚 Bookworm | Read 5 stories |
| 🔤 English Master | Complete all 26 English letters |
| اردو Urdu Star | Complete Urdu alphabet |
| 🔢 Number Ninja | Complete 1–20 numbers |
| 🏆 Quiz Champion | Score 100% on any quiz |
| 🌈 7-Day Streak | Log in 7 days in a row |
| 👑 Level Up x5 | Reach Level 5 |

---

## 19. Real-Time System (Socket.IO)

### Server Setup (`server.ts`)

```typescript
import { createServer } from "http";
import next from "next";
import { Server as SocketIOServer } from "socket.io";

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => handle(req, res));
  const io = new SocketIOServer(httpServer);

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
  });

  httpServer.listen(3000);
});
```

### Planned Event Architecture

```
Child Action → API Route → io.emit("child:activity", data)
                                      ↓
                           Parent Dashboard (socket.on)
                                      ↓
                           Live Activity Feed Updated
```

**Event Payload Example:**
```json
{
  "event": "child:story:generated",
  "childName": "Sara",
  "data": {
    "storyTitle": "Leo's Journey to the Stars",
    "theme": "Space",
    "timestamp": "2026-04-12T16:30:00Z"
  }
}
```

---

## 20. UI/UX Design Language

WonderTales uses a carefully crafted, child-friendly design system.

### Color Palette

| Color | Hex | Usage |
|---|---|---|
| **WonderRed** | `#E96479` | Primary CTA buttons, accents, active states |
| **WonderYellow** | `#FFD93D` | Secondary accents, badges, highlights |
| **DeepPurple** | `#4D455D` | Primary text color |
| **Warm White** | `#FDF9F0` | Page backgrounds |
| **MidGray** | `#707070` | Secondary text, descriptions |
| **LightGray** | `#F5F5F5` / `#F8F9FA` | Input backgrounds, card backgrounds |
| **Border** | `#E5E5E5` | Card borders, dividers |

### Typography
- **Primary Font:** Tailwind's default sans-serif stack (system UI)
- **Font Weights:** `font-bold` (700), `font-black` (900) — used extensively for child-facing headings
- **Letter Spacing:** `tracking-wider` / `tracking-widest` for labels and badges (uppercase)

### Shape Language
- **Rounded corners everywhere** — `rounded-2xl`, `rounded-3xl`, `rounded-[40px]`, `rounded-[50px]`
- No sharp corners — children's interfaces should feel soft and friendly
- Large padding on cards and buttons

### Animation Strategy
- **GSAP** for complex entrance animations (page load sequences, stagger animations)
- **Framer Motion** for component-level transitions
- **Tailwind CSS Transitions** for hover states, active states
- **CSS Animations** for looping decorative elements (bounce, pulse, spin)

### Interaction Patterns
- `hover:-translate-y-2` / `hover:-translate-y-4` — cards float up on hover
- `active:scale-95` — buttons compress on click (tactile feedback)
- `group-hover:*` — child elements respond to parent hover
- `animate-pulse` — live indicators and loading states
- `animate-bounce` — decorative elements like sparkles and icons

### Child-Specific UX Decisions
- **Large touch targets** — buttons are minimum `py-4 px-8` or larger
- **Emoji-heavy interface** — avatars, badges, and decorative elements use emoji
- **Friendly copy** — "Magical Login", "TELL ME A STORY!", "Mixing Magic Dust..."
- **Audio as default** — Every interactive element can speak its content
- **No text-only navigation** — All nav items have icons alongside text

---

## 21. Current Build Status

### ✅ Completed & Working

| Feature | Status | Path |
|---|---|---|
| Landing page | ✅ Done | `/` |
| Sign-in page (dual tab) | ✅ Done | `/auth/signin` |
| Google OAuth for parents | ✅ Done | NextAuth |
| Child credentials login | ✅ Done | NextAuth |
| JWT session with roles | ✅ Done | NextAuth callbacks |
| bcrypt password hashing | ✅ Done | `bcryptjs` |
| Parent dashboard | ✅ Done | `/parent/dashboard` |
| Manage children page | ✅ Done | `/parent/children` |
| Create child profile API | ✅ Done | `POST /api/child` |
| List children API | ✅ Done | `GET /api/child` |
| Child dashboard | ✅ Done | `/child/dashboard` |
| Magic Bookshelf | ✅ Done | `/child/stories` |
| Story create wizard | ✅ Done | `/child/stories/create` |
| AI story generation API | ✅ Done | `POST /api/child/stories/generate` |
| Storybook reader | ✅ Done | `/child/stories/[id]` |
| Get single story API | ✅ Done | `GET /api/child/stories/[id]` |
| Learning Hub | ✅ Done | `/child/learn` |
| English alphabets module | ✅ Done | `/child/learn/alphabets/english` |
| Urdu alphabets module | ✅ Done | `/child/learn/alphabets/urdu` |
| Numbers module | ✅ Done | `/child/learn/numbers` |
| English TTS (Web Speech API) | ✅ Done | `lib/speech-utils.ts` |
| Urdu TTS (server proxy) | ✅ Done | `/api/tts` |
| XP progress tracking API | ✅ Done | `POST /api/child/progress` |
| Custom Socket.IO server | ✅ Done | `server.ts` |
| MongoDB models (User, Child, Story) | ✅ Done | `models/` |

### ❌ Pending / In Progress

| Feature | Status | Priority |
|---|---|---|
| Mastery Quiz (full logic) | ❌ Placeholder UI only | High |
| Parent assignment sending | ❌ Schema exists, UI/API pending | High |
| Live Activity Feed (real events) | ❌ Placeholder text only | High |
| Story History page for parents | ❌ Not started | Medium |
| Delete child API | ❌ UI button exists, no API | Medium |
| Parent settings page | ❌ Not started | Low |
| Books Library (full feature) | ❌ Not started | High |
| Cartoons Section (full feature) | ❌ Not started | High |
| Badge awarding logic | ❌ Schema exists, no logic | Medium |
| Progress charts (Recharts) | ❌ Library installed, not used | Medium |
| Story image generation | ❌ Field in schema, not implemented | Low |
| Admin panel | ❌ Not started | Low |
| Parent-child watch restrictions | ❌ Not started | Medium |

---

## 22. Functional Requirements

### Parent Module

| ID | Requirement |
|---|---|
| FR-P01 | Parent can sign in using Google OAuth |
| FR-P02 | Parent can create child profiles (name, username, password, avatar) |
| FR-P03 | Parent can view all children with progress (XP, level, status) |
| FR-P04 | Parent can view story history for each child |
| FR-P05 | Parent can assign learning modules to children as missions |
| FR-P06 | Parent dashboard shows live activity feed via Socket.IO |
| FR-P07 | Parent can recommend or restrict specific books for a child |
| FR-P08 | Parent can view total watch time (cartoons) per child |
| FR-P09 | Parent can delete a child profile |
| FR-P10 | Parent can log out securely |

### Child Module

| ID | Requirement |
|---|---|
| FR-C01 | Child can log in using username and password set by parent |
| FR-C02 | Child can view their dashboard with XP bar, level, and avatar |
| FR-C03 | Child can browse their personal AI-generated story library |
| FR-C04 | Child can create a new AI story by choosing theme, character, and moral |
| FR-C05 | Child can listen to any story via text-to-speech audio |
| FR-C06 | Child can access English alphabet learning module |
| FR-C07 | Child can access Urdu alphabet learning module |
| FR-C08 | Child can access numbers learning module (1–20) |
| FR-C09 | Child can take mastery quizzes and earn stars |
| FR-C10 | Child sees parent-assigned missions on their dashboard |
| FR-C11 | Child earns XP for every learning interaction |
| FR-C12 | Child's level updates automatically when enough XP is earned |
| FR-C13 | Child can browse and read age-appropriate digital books |
| FR-C14 | Child can watch safe, educational cartoons within the platform |

### AI Story Engine

| ID | Requirement |
|---|---|
| FR-AI01 | System generates unique personalized stories using Groq AI (Llama 3.3 70B) |
| FR-AI02 | Stories are personalized based on theme, character, moral, and level |
| FR-AI03 | Every story includes a moral/lesson summary |
| FR-AI04 | Stories are 150–300 words — appropriate length for children aged 3–8 |
| FR-AI05 | Stories are saved to the child's personal library in MongoDB |
| FR-AI06 | Story generation takes under 5 seconds (Groq LPU performance) |

### Books & Cartoons

| ID | Requirement |
|---|---|
| FR-B01 | Platform provides a curated digital library of age-appropriate books |
| FR-B02 | Books are categorized by age group, language, and topic |
| FR-B03 | Children can read books with TTS narration |
| FR-B04 | Parents can recommend or restrict specific books |
| FR-B05 | Platform streams safe, educational cartoons with no ads or external links |
| FR-B06 | Cartoons are pre-screened and age-gated by administrators |
| FR-B07 | Watch history is tracked and visible to parents |
| FR-B08 | Children earn XP for completing books and watching cartoons |

### Security & Access Control

| ID | Requirement |
|---|---|
| FR-S01 | Role-based access control enforced on all routes (parent vs child) |
| FR-S02 | Child passwords are hashed using bcrypt (10 salt rounds) |
| FR-S03 | JWT-based session management — sessions expire appropriately |
| FR-S04 | Parents cannot access child portal; children cannot access parent portal |
| FR-S05 | All API routes validate session and role before processing |
| FR-S06 | Children cannot view or access other children's content |

---

## 23. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Performance** | Story generation under 5 seconds. Pages load under 2 seconds on standard connection |
| **Scalability** | MongoDB Atlas scales horizontally. Next.js API routes are serverless-compatible |
| **Availability** | 99.9% uptime target. Hosted on Vercel (auto-scaling, global CDN) |
| **Security** | HTTPS enforced. JWT tokens signed with `NEXTAUTH_SECRET`. No plain-text passwords stored anywhere |
| **Accessibility** | Large touch targets. Audio narration for all educational content. High-contrast colors |
| **Child Safety** | No external links. No advertisements. No user-generated public content. All content curated |
| **Usability** | A 5-year-old must be able to navigate the interface independently after one guided session |
| **Maintainability** | TypeScript enforced across the entire codebase. Mongoose schemas provide structure |
| **Compatibility** | Works on Chrome, Safari, Firefox, Edge. Responsive from 375px mobile to 1920px desktop |

---

## 24. Business Model

### Target Market
- Parents of children aged 3–8 in Pakistan and South Asia
- Estimated 50M+ households with young children in Pakistan alone
- Growing middle-class with smartphones/tablets and increasing digital literacy
- Parents who worry about screen time content but cannot afford private education

### Revenue Streams

| Stream | Description | Estimated Revenue |
|---|---|---|
| **Freemium — Free Tier** | 5 AI stories/month, basic alphabet + numbers modules | $0 |
| **Freemium — Family Premium** | Unlimited stories, all modules, books, cartoons, progress reports | PKR 499–999/month |
| **Annual Plan** | Family Premium billed annually (20% discount) | PKR 4,999/year |
| **School/Institution License** | Bulk accounts, teacher dashboard, curriculum alignment | Custom pricing |
| **Themed Story Packs** | Premium packs: Islamic Stories, Pakistani Folk Tales, Science Adventures | PKR 199 per pack |

### Pricing Tiers

| Plan | Monthly Price | Features |
|---|---|---|
| **Free** | PKR 0 | 5 AI stories, English ABC, basic numbers |
| **Family** | PKR 699 | Unlimited stories, Urdu ABC, books, cartoons, full quizzes, up to 4 children |
| **School** | Custom | Unlimited students, admin panel, curriculum tools, reports |

### Growth & Marketing Strategy

1. **WhatsApp & Facebook Groups** — Pakistani parent communities are highly active in these spaces. Targeted content marketing about child screen time safety.
2. **School Partnerships** — Pilot programs with private schools in Lahore/Karachi as a homework/supplementary learning tool.
3. **Islamic Content Angle** — Offering Quranic stories and Islamic moral tales as premium content — a strong differentiator for Pakistani Muslim families.
4. **Localization** — Urdu interface and Urdu content gives a massive competitive advantage over all English-only competitors (Khan Academy Kids, Epic Books, etc.)
5. **Influencer Parents** — Collaborate with Pakistani parent bloggers and "momfluencers" on Instagram/TikTok to promote the platform.

---

## 25. Folder Structure

```
wonder-tales/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page "/"
│   ├── layout.tsx                # Root layout (html, body, providers)
│   ├── globals.css               # Global CSS + Tailwind imports
│   ├── favicon.ico               # App favicon
│   │
│   ├── auth/
│   │   └── signin/
│   │       └── page.tsx          # Dual-tab sign-in page
│   │
│   ├── parent/                   # Parent portal (protected)
│   │   ├── layout.tsx            # Parent layout with sidebar nav
│   │   ├── dashboard/
│   │   │   └── page.tsx          # Parent dashboard with stats
│   │   └── children/
│   │       └── page.tsx          # Manage children page
│   │
│   ├── child/                    # Child portal (protected)
│   │   ├── dashboard/
│   │   │   └── page.tsx          # Child home dashboard
│   │   ├── stories/
│   │   │   ├── page.tsx          # Magic Bookshelf (list stories)
│   │   │   ├── create/
│   │   │   │   └── page.tsx      # Story creation wizard
│   │   │   └── [id]/
│   │   │       └── page.tsx      # Storybook reader
│   │   ├── learn/
│   │   │   ├── page.tsx          # Learning Hub (module selector)
│   │   │   ├── alphabets/
│   │   │   │   ├── english/
│   │   │   │   │   └── page.tsx  # English A-Z
│   │   │   │   └── urdu/
│   │   │   │       └── page.tsx  # Urdu Alphabet
│   │   │   └── numbers/
│   │   │       └── page.tsx      # Numbers 1-20
│   │   └── quiz/
│   │       └── page.tsx          # Mastery Quiz (placeholder)
│   │
│   └── api/                      # API Routes (Backend)
│       ├── auth/
│       │   └── [...nextauth]/
│       │       └── route.ts      # NextAuth handler
│       ├── child/
│       │   ├── route.ts          # GET + POST /api/child
│       │   ├── progress/
│       │   │   └── route.ts      # POST /api/child/progress
│       │   └── stories/
│       │       ├── route.ts      # GET /api/child/stories
│       │       ├── generate/
│       │       │   └── route.ts  # POST /api/child/stories/generate
│       │       └── [id]/
│       │           └── route.ts  # GET /api/child/stories/[id]
│       └── tts/
│           └── route.ts          # GET /api/tts (Urdu proxy)
│
├── models/                       # Mongoose Schema Definitions
│   ├── User.ts                   # Parent user model
│   ├── Child.ts                  # Child model (with progress, history)
│   └── Story.ts                  # AI story model
│
├── lib/                          # Shared Utilities
│   ├── auth.ts                   # NextAuth configuration & options
│   ├── mongoose.ts               # MongoDB connection utility (singleton)
│   ├── mongodb-client.ts         # MongoDB native client (for NextAuth adapter)
│   ├── socket.ts                 # Socket.IO client utility
│   ├── speech-utils.ts           # TTS utility (English + Urdu)
│   └── constants/
│       └── alphabets.ts          # Alphabet data arrays (English + Urdu)
│
├── components/                   # Shared React Components
│   └── providers/                # Context providers (Session, Socket)
│
├── public/                       # Static assets
│
├── server.ts                     # Custom Node.js server (Next.js + Socket.IO)
├── proxy.ts                      # TTS proxy helper
├── next.config.ts                # Next.js configuration
├── tsconfig.json                 # TypeScript configuration
├── tailwind.config (embedded)    # Tailwind CSS via PostCSS
├── package.json                  # Dependencies and scripts
├── .env                          # Environment variables (gitignored)
├── .env.example                  # Environment variables template
└── wonder-tales.md               # This file — master project documentation
```

---

## 26. Recommended Features (Vibe Code Ready)

The following features are highly recommended for future development. They are ordered by impact and implementation ease, and each is designed to be "vibe coded" — implementable in a focused session.

---

### 🔥 High Impact — Build These First

**1. Mastery Quiz System**
Build a complete quiz engine where children answer questions based on what they've learned. After completing the English Alphabets module, a quiz appears with questions like "Which letter comes after C?" or "What sound does B make?". Each correct answer earns stars (⭐). Track accuracy. Show results screen with celebration animation. Store scores in `learningHistory`.

**2. Digital Books Library**
A curated collection of short illustrated e-books (3–5 pages each). Build a Book model with paginated content. Create a beautiful paginated reader that flips pages with animation. Every page has TTS narration. Filter by age group and language. Parents can mark books as "recommended" for their child.

**3. Cartoons Section**
A safe video gallery of educational cartoons. No external embeds — store video URLs (from your own CDN or YouTube private embeds). Track watch percentage per child. Show a progress ring on each cartoon card. Parents see total watch time on the dashboard. Add a "Watch with me" feature that starts counting as quality family time.

**4. Real-Time Parent Feed (Socket.IO)**
Complete the Socket.IO integration. When a child creates a story, completes a module, or earns a badge, emit an event to the parent's dashboard. Show a scrolling feed with timestamps: "Sara just generated a Space story! 🚀" and "Ali completed English Alphabets! 🎉". Make parents feel connected to their child's learning in real time.

**5. Parent Assignment System (Full)**
Build the complete assignment UI. Parent goes to a child's profile → clicks "Assign Mission" → picks a module or book → adds a motivational message → saves. The child sees the assignment banner on their dashboard with the parent's message. When the child completes it, the status updates to "completed" and the parent gets a Socket.IO notification.

---

### ✨ Medium Impact — Great for Polish

**6. Badge & Achievement System**
Implement the full badge engine. When XP thresholds or specific actions are reached, automatically award badges. Store them in `child.progress.badges`. Create a "My Achievements" page for children that shows all earned badges with sparkle animations. Parents see earned badges on the dashboard.

**7. Progress Analytics (Recharts)**
Recharts is already installed. Build a visual analytics page for parents showing:
- XP earned over time (line chart)
- Module completion rates (bar chart)
- Stories created per week (area chart)
- Quiz accuracy trends
Make parents feel like they have a "learning health report" for their child.

**8. Story Image Generation**
Use Groq or a free image AI API (like Pollinations.AI — it's free) to generate a cover image for each story based on the theme and character. Display the image on the left page of the Storybook Reader instead of the spinning star icon. This makes stories feel 10x more magical.

**9. Delete Child Profile**
The trash icon already exists in the UI on `/parent/children`. Just needs:
- `DELETE /api/child/[id]` API route
- Confirmation modal ("Are you sure you want to remove Sara?")
- Also delete all associated stories from MongoDB

**10. 7-Day Streak Tracker**
Track consecutive daily logins for children. Show a fire emoji 🔥 streak counter on the child dashboard. Reward bonus XP and a special badge for 7-day streaks. Reset if the child misses a day. This drives daily retention dramatically.

---

### 🌐 Language & Content Expansion

**11. Islamic Stories Module**
A dedicated section for age-appropriate Islamic moral stories for Muslim families. Stories of Prophets (simplified for 3–8 year olds), stories from Quran (Surah-based short narratives), and Islamic values stories (honesty, charity, prayer). This is a massive differentiator for the Pakistani market.

**12. Urdu Story Generation**
Extend the AI story engine to generate stories in Urdu. Add a language toggle on the story creation page. Use Groq's Llama model to generate Urdu text (it handles Urdu well). Display with proper Urdu typography (right-to-left, Noto Nastaliq font). This is a killer feature for Pakistan.

**13. Poem & Rhyme Generator**
Add a "Poems" section alongside Stories. Use Groq to generate short nursery rhymes in English or Urdu based on a selected topic (Animals, Colors, Days of the Week). Children can listen to poems with TTS, and the rhythm + repetition helps with language acquisition.

**14. Color & Shape Learning Module**
A new learning module alongside Alphabets and Numbers. Teach colors (Red, Blue, Yellow...) and basic shapes (Circle, Square, Triangle) with interactive visuals. Fully animated, with click-to-hear TTS for each color and shape name. Essential content for the 3–5 age group.

---

### 🎮 Advanced Gamification

**15. Story Collection Goals**
Set monthly goals: "Create 5 stories this month!" Show a progress tracker on the dashboard. When the goal is hit, award a special monthly badge and bonus XP. Send a "Goal Achieved!" notification to the parent. This drives engagement loops.

**16. Learning Leaderboard (Family)**
For families with multiple children, show a friendly leaderboard: "Sara has more XP than Ali this week! 🏆". Make it a gentle, positive competition. Never show global rankings (privacy + age-appropriate). Family-only competition is safe and motivating.

**17. Customizable Avatar Builder**
Instead of picking from 8 emoji avatars, let children build their own avatar using a simple character creator:
- Skin tone selector
- Hair style selector
- Outfit selector (astronaut, superhero, princess, chef)
- Accessory selector (glasses, hat, wand)
Save the avatar configuration and render it as an SVG on the dashboard.

**18. Daily Learning Challenges**
Every day, show a "Daily Challenge" card on the child dashboard: "Today: Learn 3 new Urdu letters!" or "Today: Create a Jungle story!" Completing the challenge gives double XP and a special daily badge. Resets each midnight. This is the single most powerful engagement driver possible.

---

### 👨‍👩‍👧 Parent Experience

**19. Weekly Progress Email**
Every Sunday, automatically send parents a weekly progress summary email:
- Stories created this week: 3
- Modules completed: 2
- XP earned: 150
- Badges earned: 1 (English Master)
- Time spent learning: 45 minutes
Use a free email service like Resend or SendGrid. This keeps parents engaged even when they don't log in.

**20. Admin Content Management Panel**
A separate admin portal for platform administrators to:
- Upload and manage books
- Upload and manage cartoons
- Review and moderate AI-generated story content
- Manage user reports
- View platform-wide analytics (total users, stories generated, active children)
This unlocks the school licensing model.

**21. Parent Onboarding Flow**
First-time parents see a 3-step onboarding wizard:
1. "Welcome! Create your first child's account" 
2. "Assign your child's first mission!"
3. "Watch them learn — your dashboard is ready!"
This dramatically reduces abandonment and helps parents feel set up for success.

---

### 🚀 Technical Excellence

**22. Progressive Web App (PWA)**
Add a `manifest.json` and service worker so WonderTales can be installed on a tablet like a native app. This removes the browser bar, makes the experience fullscreen, and works with limited connectivity. For tablets shared in a household, this is a game-changer.

**23. Content Moderation for Stories**
Before saving a Groq-generated story, run it through a moderation filter (Groq can do this too — ask it to rate the content's safety on a scale of 1–10). If the story scores below 8/10 for child safety, regenerate automatically. Log any failed generations for review.

**24. Voice Input for Story Creation**
On the story creation page, add a microphone button where children can speak their story idea: "I want a story about a dragon who learns to share!". Use the Web Speech API for speech-to-text input, then send the transcribed text as the prompt to Groq. This is magical for pre-readers who cannot type.

**25. Offline Story Reading**
Cache previously generated stories in the browser's `localStorage` or IndexedDB. Children can read their already-created stories even without an internet connection. Show a small 📶 offline badge on the story card if it's cached. Extremely useful for Pakistan's varied internet connectivity.

---

*This document was prepared as the complete technical and product specification for WonderTales. Any developer, AI agent, or supervisor reading this should have a full understanding of the vision, current implementation, and future roadmap of the platform.*

*WonderTales — Built with magic for little explorers. 🌟*
