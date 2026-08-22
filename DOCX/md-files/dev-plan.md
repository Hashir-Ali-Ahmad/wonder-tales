# WonderTales — Development Plan

> **Version:** 1.0
> **Last Updated:** 2026-04-15
> **Status:** Active Development
> **Companion to:** [wonder-tales.md](wonder-tales.md) (product spec)
>
> **Purpose:** This document is the single source of truth for **engineering** on WonderTales. It tracks what is actually built, what is broken, what is missing, and the phased plan to ship the full vision. Read this before writing any code.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current State — What Works Today](#2-current-state--what-works-today)
3. [Recent Fixes (Security, Architecture, UX)](#3-recent-fixes-security-architecture-ux)
4. [Known Bugs & Gaps in Existing Code](#4-known-bugs--gaps-in-existing-code)
5. [Missing Features (Spec vs Reality)](#5-missing-features-spec-vs-reality)
6. [Phased Delivery Plan](#6-phased-delivery-plan)
7. [Phase 1 — Critical Fixes & Data Integrity](#7-phase-1--critical-fixes--data-integrity)
8. [Phase 2 — MVP Completion (Quiz, Assignments, Badges)](#8-phase-2--mvp-completion-quiz-assignments-badges)
9. [Phase 3 — Content Library (Books & Cartoons)](#9-phase-3--content-library-books--cartoons)
10. [Phase 4 — Engagement & Polish](#10-phase-4--engagement--polish)
11. [Phase 5 — Scale, Admin, Monetization](#11-phase-5--scale-admin-monetization)
12. [Technical Debt & Ongoing Concerns](#12-technical-debt--ongoing-concerns)
13. [Testing Strategy](#13-testing-strategy)
14. [Deployment Readiness Checklist](#14-deployment-readiness-checklist)

---

## 1. Executive Summary

WonderTales is approximately **55–60% of the way to the spec promised in `wonder-tales.md`**. The foundation (auth, database, AI story generation, learning modules, real-time parent feed) is solid and recently hardened. However, four major product pillars are not yet built:

- **Quiz system** (dashboard card exists but leads to a placeholder)
- **Parent assignments** (schema exists but no UI/API)
- **Books library** (not started)
- **Cartoons section** (not started)

Additionally, the child dashboard displays **hardcoded XP/level data** instead of live values, and a **brute-force vulnerability** exists on child login. Both must be addressed before any public release.

**Recommended release cadence:**

| Milestone | Target | Scope |
|---|---|---|
| **Internal Alpha** | End of Phase 1 | Critical bugs fixed, data integrity, safe to demo |
| **Private Beta** | End of Phase 2 | Quizzes + Assignments + Badges — feature-complete MVP |
| **Public Launch** | End of Phase 3 | Books library live, paying tier available |
| **v1.5** | End of Phase 4 | Full engagement loop, streaks, analytics |
| **v2.0** | End of Phase 5 | Admin, schools, PWA |

---

## 2. Current State — What Works Today

### Authentication & Access Control
- Google OAuth for parents via NextAuth
- Username/password credentials for children with bcrypt hashing
- JWT sessions with typed `role`, `id`, `parentId`, `avatar`
- Route middleware (`proxy.ts`) protecting `/parent/*` and `/child/*`
- Role verification + ownership checks across all API routes

### Database & Models
- MongoDB Atlas with Mongoose connection caching (HMR-safe)
- `User` model — parents/admins
- `Child` model — with `progress`, `learningHistory` (with `itemId`), `assignments` (schema only)
- `Story` model — with theme, character, moral, level (audioUrl/imgUrl fields unused)

### AI Story Engine
- Groq Cloud (`llama-3.3-70b-versatile`) with JSON response format
- Input allowlists for theme/character/moral/level
- Stories saved to MongoDB linked to `childId`
- Rate limited (5 stories/min/user) to prevent abuse

### Learning Modules (Child Portal)
- **English Alphabets** (A–Z, 26 letters) — TTS, GSAP, progress tracking, completion checkmarks
- **Urdu Alphabets** (الف–ی, 36 letters) — RTL, server-side TTS proxy with audio caching, checkmarks
- **Numbers** (1–10) — TTS, emoji visualization, checkmarks *(spec says 1–20, see Gap #3)*
- XP deduplication per-item per-day (no more farming)

### Storytelling (Child Portal)
- Magic Bookshelf — grid of all generated stories
- Story Creation Wizard — theme/character/moral/level picker
- Storybook Reader — two-page book UI with TTS narration and GSAP animations

### Parent Portal
- Dashboard with **real** stats (children count, avg XP, total stories, total quizzes)
- Manage Kids — create, list, **delete** children (with confirmation modal)
- Live Activity Feed via Socket.IO — real-time events from child actions

### Real-Time (Socket.IO)
- Custom server (`server.ts`) with CORS restricted to env-configured origins
- Parent rooms (`join-parent`) for targeted event delivery
- Child activity emission from story generation and all 3 learning modules
- Live feed renders the last 20 events with relative timestamps

### TTS System
- English via Web Speech API (rate 0.9, pitch 1.1)
- Urdu via authenticated server proxy to Google Translate TTS with client-side audio cache

### Security Hardening (Recently Completed)
- CORS locked to allowlist
- Rate limiting on story generation, TTS, and XP updates
- Authenticated TTS proxy with text length cap
- Input validation via allowlists on story generation
- Role + ownership verification on every API route
- React error boundary wrapping child portal

### TypeScript & Code Hygiene
- Proper NextAuth type extensions (`types/next-auth.d.ts`)
- Zero `as any` casts on session objects
- Unused deps removed (`framer-motion`, `react-hook-form`, `zod`, `@hookform/resolvers`, `recharts`)
- Standardized API error format (`{ error: "..." }` everywhere)

---

## 3. Recent Fixes (Security, Architecture, UX)

The following issues were identified and resolved in recent iterations:

| Fix ID | Issue | Resolution |
|---|---|---|
| 3.1 | Parent dashboard stats were hardcoded | Now computed from MongoDB (avg XP, story count, quiz count) |
| 3.2 | Delete child button did nothing | `DELETE /api/child/[id]` route + confirmation modal |
| 3.3 | Socket.IO set up but unused on client | `LiveActivityFeed` component + `emitChildActivity()` in all child action pages |
| 3.5 | App metadata said "Create Next App" | Updated to WonderTales branding |
| 3.6 | Story level picker hidden | Exposed in UI with emoji, label, description |
| 5.1.1 | CORS wide open (`*`) | Env-aware allowlist |
| 5.1.2 | No rate limiting anywhere | `lib/rate-limit.ts` applied to 3 endpoints |
| 5.1.3 | TTS proxy had no auth | Session + rate limit + 500-char cap |
| 5.1.4 | No input validation on story generation | Allowlists for theme/character/moral/level |
| 5.1.5 | API routes didn't all verify roles | Role + ownership checks everywhere |
| 5.2.1 | No TypeScript session types | `types/next-auth.d.ts` + all `as any` eliminated |
| 5.2.2 | Duplicate story data in Child model | `storyHistory` removed; `itemId` added to `learningHistory` |
| 5.2.3 | No React error boundaries | `components/ErrorBoundary.tsx` + `app/child/layout.tsx` |
| 5.3.1 | Commented-out code in story reader | Cleaned up |
| 5.3.2 | 5 unused dependencies | Uninstalled |
| 5.3.3 | Inconsistent API error format | Standardized to `{ error: "..." }` |
| 5.4.1 | XP spam-click exploit | Per-item-per-day dedup + 30/min rate limit |
| 5.4.2 | No module completion tracking | `visited` Set + green checkmarks + progress counter |
| 5.4.3 | Broken back navigation | All 3 learning pages return to `/child/learn` |
| 5.4.4 | Quiz page was a dead end | Now links to practice modules while quizzes are built |

---

## 4. Known Bugs & Gaps in Existing Code

### 4.1 CRITICAL Bugs (Blockers for Release)

#### Bug C1 — Child Dashboard Shows Hardcoded Data
**File:** [app/child/dashboard/page.tsx](app/child/dashboard/page.tsx)

The child sees:
- `Level 1` hardcoded regardless of actual level
- `120` XP hardcoded regardless of actual XP
- Progress bar hardcoded to 25% (`w-1/4`)
- A fake "You have a new mission!" banner that never reflects real assignments

**Fix:** Fetch the actual child document from MongoDB server-side and render `progress.xp`, `progress.level`, `progress.xp % 100`, and the latest pending assignment (once assignments are implemented).

#### Bug C2 — Child Login Has No Brute-Force Protection
**File:** [lib/auth.ts](lib/auth.ts)

The `CredentialsProvider.authorize` function has no rate limiting. An attacker can submit unlimited username/password attempts. Given children have simple passwords chosen by parents ("sunshine123"), this is a serious risk.

**Fix:** Add rate limiting keyed by username (5 attempts per 15 minutes → temporary lockout). Consider account lockout after 20 failed attempts pending parent unlock.

#### Bug C3 — Quiz Counter Will Always Be Zero
**Files:** [app/parent/dashboard/page.tsx](app/parent/dashboard/page.tsx), [app/child/quiz/page.tsx](app/child/quiz/page.tsx)

The parent dashboard counts `learningHistory` entries where `module === "quiz"`. No code anywhere writes such entries because the quiz system doesn't exist yet. The stat is technically correct but misleading.

**Fix:** Either hide the stat until quizzes ship, or ship quizzes. Covered in Phase 2.

### 4.2 HIGH Severity Bugs

#### Bug H1 — Numbers Module is 1–10, Spec Says 1–20
**File:** [app/child/learn/numbers/page.tsx](app/child/learn/numbers/page.tsx)

The `NUMBERS` constant only has 10 entries. The spec explicitly promises 1–20.

**Fix:** Extend the array to 20 entries with appropriate emoji counts.

#### Bug H2 — Environment Variables Not Validated
**Files:** [lib/auth.ts](lib/auth.ts), [lib/mongoose.ts](lib/mongoose.ts)

Only `MONGODB_URI` is validated at module load. `NEXTAUTH_SECRET`, `GROQ_API_KEY`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` can all be undefined, causing confusing runtime errors at first request.

**Fix:** Create `lib/env.ts` that validates all required env vars at boot (throw clear error with the missing name). Import it in `server.ts` and any API handler that uses third-party services.

#### Bug H3 — `audioUrl` and `imgUrl` in Story Schema Are Dead Fields
**File:** [models/Story.ts](models/Story.ts)

Both fields exist in the schema but are never written anywhere in the codebase. The story reader still renders a static spinning star icon instead of an AI cover image, and TTS is computed on-the-fly every time.

**Fix:** Either remove the fields from the schema or implement them (image generation via Pollinations.AI, audio pre-generation after story creation). Covered in Phase 4.

#### Bug H4 — Middleware Matcher Doesn't Match Actual API Routes
**File:** [proxy.ts](proxy.ts)

The matcher includes `/api/protected/:path*`, but no API route is at `/api/protected/`. All child APIs are at `/api/child/`. API protection currently relies entirely on `getServerSession()` inside each route handler.

**Fix:** Either move sensitive API routes under `/api/protected/` or (simpler) remove the `/api/protected/` matcher and document that each route handles its own auth. Keep current approach and update `proxy.ts` matcher to reflect reality.

### 4.3 MEDIUM Severity Gaps

#### Gap M1 — Dead Navigation Links
**File:** [app/parent/layout.tsx](app/parent/layout.tsx)

Sidebar links to `/parent/history` and `/parent/settings` but neither page exists. Clicking them results in a 404.

**Fix:** Either build the pages (covered in Phase 2/3) or hide the links until they exist.

#### Gap M2 — `assignments` Schema is Dead Code
**File:** [models/Child.ts](models/Child.ts)

The `assignments` array is defined with full structure (module, title, status, assignedAt) but:
- No API route creates assignments
- No API route reads assignments
- No UI lists or creates assignments
- The child dashboard fake-shows a mission banner instead

**Fix:** Build the assignment system in Phase 2.

#### Gap M3 — `progress.badges` is Never Written
**File:** [models/Child.ts](models/Child.ts)

Zero code anywhere awards badges. The gamification system the spec describes doesn't exist.

**Fix:** Build the badge engine in Phase 2 (thresholds and module completion triggers).

#### Gap M4 — No Test Suite
**Project root**

Zero test files, no jest/vitest config, no CI/CD pipeline. The project has no automated quality assurance.

**Fix:** Covered in Phase 1 / ongoing (see §13 Testing Strategy).

#### Gap M5 — Inconsistent `any` Usage in Array Iteration
**Files:** [app/api/child/progress/route.ts](app/api/child/progress/route.ts), [app/parent/dashboard/page.tsx](app/parent/dashboard/page.tsx)

While session casts are cleaned up, arrays like `child.learningHistory.filter((h: any) => ...)` still use `any`. This is because Mongoose subdocument types aren't declared.

**Fix:** Add proper TypeScript interfaces for `LearningHistoryEntry`, `Assignment`, `StoryHistoryEntry` in a new `types/models.ts` file.

### 4.4 LOW Severity / Polish Issues

| ID | Issue | Location |
|---|---|---|
| L1 | No loading skeletons — plain "Loading…" text | Most pages |
| L2 | No logout confirmation dialog | Child and parent portals |
| L3 | No password-strength hint when parent creates child | `/parent/children` |
| L4 | No rate limiting on child creation (spam protection) | `POST /api/child` |
| L5 | `proxy.ts` middleware file name is non-standard; Next.js convention is `middleware.ts` | Project root |
| L6 | No SEO metadata on inner pages (only root layout has it) | All pages |
| L7 | No favicon matching brand colors — still Next.js default | `app/favicon.ico` |
| L8 | `useSession` called on pages that also use `getServerSession` — inconsistent | `/child/stories/*` |
| L9 | No analytics/telemetry (Pos​thog, Plausible, etc.) | Project-wide |
| L10 | Error boundary logs to console but no error reporting (Sentry) | `components/ErrorBoundary.tsx` |

---

## 5. Missing Features (Spec vs Reality)

The product spec ([wonder-tales.md](wonder-tales.md) §21 and §26) lists the following features. Status is reality-checked against the current codebase.

### 5.1 Core MVP Features (from spec §21)

| Feature | Spec Promise | Reality | Priority |
|---|---|---|---|
| **Mastery Quiz** | Full quiz engine with scoring | Placeholder page with practice links | P0 — Phase 2 |
| **Parent Assignment System** | Parent assigns missions, child sees banner | Schema exists, no API/UI | P0 — Phase 2 |
| **Badge Awarding Logic** | Automatic badges on thresholds | Schema field exists, no logic | P1 — Phase 2 |
| **Story History Page (Parent)** | `/parent/history` lists all stories | 404 — page doesn't exist | P1 — Phase 2 |
| **Parent Settings Page** | `/parent/settings` for account prefs | 404 — page doesn't exist | P2 — Phase 4 |
| **Digital Books Library** | Paginated reader, categories, TTS | Not started | P0 — Phase 3 |
| **Cartoons Section** | Safe video gallery with watch tracking | Not started | P0 — Phase 3 |
| **Progress Charts** | XP over time, completion rates | Recharts was removed; no charts | P1 — Phase 4 |
| **Story Image Generation** | AI cover art per story | `imgUrl` field unused | P2 — Phase 4 |
| **Admin Panel** | Content management, user moderation | Not started | P2 — Phase 5 |

### 5.2 Recommended Features (from spec §26)

| # | Feature | Impact | Phase |
|---|---|---|---|
| R1 | Mastery Quiz System | High | Phase 2 |
| R2 | Digital Books Library | High | Phase 3 |
| R3 | Cartoons Section | High | Phase 3 |
| R4 | Real-Time Parent Feed | High | **DONE** |
| R5 | Parent Assignment System | High | Phase 2 |
| R6 | Badge & Achievement System | Medium | Phase 2 |
| R7 | Progress Analytics (Charts) | Medium | Phase 4 |
| R8 | Story Image Generation | Medium | Phase 4 |
| R9 | Delete Child Profile | Medium | **DONE** |
| R10 | 7-Day Streak Tracker | Medium | Phase 4 |
| R11 | Islamic Stories Module | Content | Phase 3 |
| R12 | Urdu Story Generation | Content | Phase 3 |
| R13 | Poem & Rhyme Generator | Content | Phase 3 |
| R14 | Color & Shape Learning | Content | Phase 3 |
| R15 | Story Collection Goals | Gamification | Phase 4 |
| R16 | Family Leaderboard | Gamification | Phase 4 |
| R17 | Customizable Avatar Builder | Gamification | Phase 5 |
| R18 | Daily Learning Challenges | Gamification | Phase 4 |
| R19 | Weekly Progress Email | Parent UX | Phase 5 |
| R20 | Admin Content Management | Backend | Phase 5 |
| R21 | Parent Onboarding Flow | Parent UX | Phase 2 |
| R22 | Progressive Web App (PWA) | Technical | Phase 5 |
| R23 | Content Moderation (AI) | Safety | Phase 3 |
| R24 | Voice Input for Story Creation | Accessibility | Phase 4 |
| R25 | Offline Story Reading | Reliability | Phase 5 |

---

## 6. Phased Delivery Plan

| Phase | Theme | Duration | Key Output |
|---|---|---|---|
| **Phase 1** | Critical Fixes & Data Integrity | 1–2 weeks | Safe, demo-ready app |
| **Phase 2** | MVP Completion | 3–4 weeks | Quiz + Assignments + Badges + History |
| **Phase 3** | Content Library | 4–6 weeks | Books + Cartoons + Urdu stories + Content moderation |
| **Phase 4** | Engagement & Polish | 3–4 weeks | Charts + Streaks + Story images + Daily challenges |
| **Phase 5** | Scale, Admin, Monetization | 4–6 weeks | Admin panel + PWA + Emails + Stripe |

---

## 7. Phase 1 — Critical Fixes & Data Integrity

**Goal:** Eliminate every blocker that would embarrass the team in a demo or expose users to harm. Ship internal alpha.

**Duration:** 1–2 weeks

### 7.1 Deliverables

1. **Fix hardcoded child dashboard** (Bug C1)
   - Convert `app/child/dashboard/page.tsx` to fetch the child from DB using `session.user.id`
   - Render real `progress.xp`, `progress.level`, XP percentage
   - Show real latest pending assignment (or hide banner if none)

2. **Brute-force protection on child login** (Bug C2)
   - Add rate limiting to `authorize()` in `lib/auth.ts` keyed by `credentials.username`
   - 5 attempts per 15 minutes, then 429-like error
   - After 20 failed attempts: set a `lockedUntil` timestamp on the Child document; parent must unlock via a new endpoint

3. **Numbers 1–20** (Bug H1)
   - Extend `NUMBERS` array in `app/child/learn/numbers/page.tsx` to 20 entries

4. **Env validation** (Bug H2)
   - Create `lib/env.ts` using a simple runtime checker (no `zod` — we removed it; use native `if (!process.env.X) throw`)
   - Import at top of `server.ts` and in any route that uses Groq/Google

5. **Clean dead schema fields** (Bug H3)
   - Decide: either remove `audioUrl` / `imgUrl` from Story schema OR implement them (defer implementation to Phase 4; for now, add TODO comments and document they are reserved)

6. **Fix middleware matcher** (Bug H4)
   - Remove the `/api/protected/:path*` matcher from `proxy.ts` since no routes live there
   - Rename `proxy.ts` to `middleware.ts` (Next.js convention)

7. **Model TypeScript interfaces** (Gap M5)
   - Create `types/models.ts` with `LearningHistoryEntry`, `Assignment`, `StoryDocument` interfaces
   - Replace `any` in array iterations

8. **Hide dead nav links** (Gap M1)
   - Comment out or conditionally hide `/parent/history` and `/parent/settings` in `app/parent/layout.tsx` until those pages are built in Phase 2/4

9. **Initial test setup** (Gap M4)
   - Install `vitest` + `@testing-library/react`
   - Write smoke tests for: auth provider config, rate limiter, progress API dedup logic
   - Set up GitHub Actions CI that runs tests on PR

### 7.2 Acceptance Criteria

- Child dashboard shows their actual XP and level
- Brute-force attempt is blocked after 5 tries
- Numbers module shows 1–20
- App refuses to start if any required env var is missing
- `npm test` runs and passes in CI
- Parent sidebar no longer has dead links

---

## 8. Phase 2 — MVP Completion (Quiz, Assignments, Badges)

**Goal:** Ship the three headline features that currently have placeholders or dead schemas. This is the **Private Beta** milestone — the product becomes genuinely useful for the first time.

**Duration:** 3–4 weeks

### 8.1 Mastery Quiz System

**New files:**
- `models/Quiz.ts` — quiz definitions (questions, correct answers, module reference)
- `app/api/child/quiz/route.ts` — GET available quizzes, POST completion with score
- `app/api/child/quiz/[id]/route.ts` — fetch a quiz by ID
- `app/child/quiz/[module]/page.tsx` — quiz runner UI per module
- `app/child/quiz/page.tsx` — replace placeholder with quiz picker (English, Urdu, Numbers)

**Content:**
- Seed 10 questions per module (English ABC, Urdu ABC, Numbers)
- Example question types: "Which letter comes after C?", "What sound does ب make?", "Count the apples"
- Multiple choice (3 options) for 3-8 year olds

**Behaviour:**
- Child picks a module → 5 random questions → celebration screen with stars
- Writes `{ module: "quiz", itemId: quizId, score, accuracy }` to `learningHistory`
- Awards 20 XP per correct answer
- Emits Socket.IO event so parent sees it live

**Bug C3 auto-resolves** — quiz counter will now populate.

### 8.2 Parent Assignment System

**New files:**
- `app/api/child/[id]/assignments/route.ts` — POST create, GET list, PATCH update status
- `app/parent/children/[id]/page.tsx` — child profile detail page with "Assign Mission" UI
- `components/AssignmentBanner.tsx` — reusable banner for child dashboard

**Behaviour:**
- Parent selects a child → picks a module (English, Urdu, Numbers, Quiz) → adds encouragement text
- Child dashboard shows latest pending assignment (replaces fake banner from Bug C1)
- When child completes the assigned module/quiz, mark assignment `completed`, emit Socket.IO event
- Parent gets a live feed notification

### 8.3 Badge & Achievement Engine

**New files:**
- `lib/badges.ts` — badge definitions and award logic (`checkAndAwardBadges(child)` function)
- `app/child/achievements/page.tsx` — "My Achievements" page with sparkle animations
- `components/BadgeGrid.tsx` — renders earned and locked badges

**Badges (from spec):**
| Badge | Trigger |
|---|---|
| First Story | Generate 1st story |
| Bookworm | Generate 5 stories |
| English Master | Visit all 26 English letters |
| Urdu Star | Visit all 36 Urdu letters |
| Number Ninja | Visit all 20 numbers |
| Quiz Champion | Score 100% on any quiz |
| Level 5 | Reach level 5 |

**Integration:**
- Call `checkAndAwardBadges()` at the end of every `/api/child/progress` and `/api/child/quiz` handler
- Push new badges to `child.progress.badges`
- Emit Socket.IO event per new badge

### 8.4 Story History Page for Parents

**New file:** `app/parent/history/page.tsx`

- Paginated list of all stories across all children belonging to this parent
- Filter by child (dropdown), date, theme
- Click story → opens read-only view
- Table columns: child name, title, theme, created date, excerpt

### 8.5 Parent Onboarding Flow (R21)

**New files:**
- `app/parent/onboard/page.tsx` — 3-step wizard
- Logic in root layout to detect first-time parents (no children yet) and redirect to onboarding

**Steps:**
1. "Welcome! Add your first child" — inline child creation form
2. "Assign their first mission" — pick a module
3. "You're ready! Here's your dashboard"

### 8.6 Phase 2 Acceptance Criteria

- A child can complete a full quiz end-to-end, score appears on parent dashboard
- A parent can assign a mission, child sees it, child completes it, parent gets a notification
- Badges appear automatically and are visible on a dedicated child page
- Parent story history page shows real data
- A new parent goes through onboarding on first login

---

## 9. Phase 3 — Content Library (Books & Cartoons)

**Goal:** Add the two big content verticals that differentiate WonderTales from pure AI-generation toys. This is the **Public Launch** milestone.

**Duration:** 4–6 weeks

### 9.1 Digital Books Library

**New models:** `Book`, `ReadHistory`
```ts
Book: {
  title, author, language ("english"|"urdu"),
  ageGroup ("3-5"|"5-8"), topic,
  pages: [{ pageNumber, text, imgUrl }],
  coverImgUrl, audioUrl
}
ReadHistory: { childId, bookId, currentPage, completedAt }
```

**New routes:**
- `app/child/books/page.tsx` — filter by age/language/topic
- `app/child/books/[id]/page.tsx` — paginated reader with GSAP page-flip
- `app/api/child/books/route.ts` (list), `/[id]/route.ts` (detail), `/[id]/progress/route.ts` (save progress)

**Content seed:** 20 short books (5–10 pages each), mixed English/Urdu, across animal/science/moral topics.

### 9.2 Cartoons Section

**New model:** `Cartoon`, `WatchHistory`
```ts
Cartoon: {
  title, category ("moral"|"science"|"nature"|"islamic"),
  videoUrl, thumbnailUrl, ageGroup, duration, language
}
WatchHistory: { childId, cartoonId, watchedAt, completedPercent }
```

**New routes:**
- `app/child/cartoons/page.tsx` — gallery with progress rings
- `app/child/cartoons/[id]/page.tsx` — player with watch tracking
- Admin upload flow (Phase 5 — for now, seed manually)

**Important:** Host videos on Mux/Cloudflare Stream (not YouTube embeds, to keep children within the safe garden). Or use our own CDN.

### 9.3 Urdu Story Generation (R12)

- Add `language` param to `POST /api/child/stories/generate`
- Localize the system prompt to Urdu
- Render stories with `dir="rtl"` and Noto Nastaliq font
- UI toggle on story creation page

### 9.4 Islamic Stories Module (R11)

- Pre-curated collection of age-appropriate Prophet stories and Quranic narratives
- Seeded into the `Book` collection with `topic: "islamic"`
- Featured prominently in the Pakistani market

### 9.5 Poems & Rhymes (R13)

- New AI endpoint: `POST /api/child/poems/generate` — Groq generates short rhymes
- New route: `app/child/poems/page.tsx`
- Language toggle (English/Urdu)

### 9.6 Color & Shape Learning (R14)

- New module: `app/child/learn/colors-shapes/page.tsx`
- 12 colors + 8 basic shapes with TTS, visuals, XP tracking
- Add to Learning Hub

### 9.7 AI Content Moderation (R23)

- Before saving Groq output, pipe it back to Groq with a safety rubric (1–10)
- If score < 8, regenerate (max 3 attempts)
- Log failed generations to a new `ContentModerationLog` collection

### 9.8 Phase 3 Acceptance Criteria

- Child can browse, open, and read a book to completion
- Child can watch a cartoon; parent sees watch time
- Child can generate an Urdu story and read it in proper typography
- All AI content is moderation-scored before being saved

---

## 10. Phase 4 — Engagement & Polish

**Goal:** Transform WonderTales from "functional" to "sticky". Drive daily return visits.

**Duration:** 3–4 weeks

### 10.1 Progress Analytics (R7)

- Reinstall `recharts` (or use `visx` — lighter bundle)
- New route: `app/parent/analytics/page.tsx`
  - Line chart: XP over last 30 days
  - Bar chart: Module completion %
  - Area chart: Stories created per week
  - Pie chart: Time split across modules

### 10.2 7-Day Streak Tracker (R10)

- Add `progress.streak: { current, longest, lastActiveDate }` to Child schema
- Check and update on every progress write
- Display as 🔥 streak counter on child dashboard (once non-blocking; use text alternative too)
- Award "Streak Champion" badge at 7, 30, 100 days

### 10.3 Story Image Generation (R8)

- Add image generation to `/api/child/stories/generate`
- Use Pollinations.AI (free, no API key): `https://image.pollinations.ai/prompt/{prompt}`
- Prompt template: `"children's book illustration, {theme}, {character}, bright colors, cute, safe for kids"`
- Store the URL in `Story.imgUrl` (finally populates Bug H3 field)
- Render on left page of Storybook Reader

### 10.4 Daily Learning Challenges (R18)

- New server-side job: at midnight, compute "Today's Challenge" per child (age-appropriate rotating pool)
- New model: `DailyChallenge { childId, date, module, description, completed }`
- Display on child dashboard as a dedicated card
- Double XP on completion

### 10.5 Family Leaderboard (R16)

- On parent dashboard: "This Week" stat card
- Show each child with their weekly XP delta
- Never show global rankings — family-only
- Friendly framing: "Sara is blazing this week! "

### 10.6 Story Collection Goals (R15)

- Monthly goal: "Create 5 stories this month!"
- Progress tracker on child dashboard
- Monthly badge + bonus XP on completion

### 10.7 Voice Input for Story Creation (R24)

- Add 🎤 button on `/child/stories/create`
- Web Speech API speech-to-text → populate theme/character fields
- Particularly powerful for pre-readers

### 10.8 Loading Skeletons (L1)

- Replace all "Loading..." text with proper skeleton UIs
- Consistent visual language across parent + child portals

### 10.9 Parent Settings Page (Spec)

- New route: `app/parent/settings/page.tsx`
- Email preferences, account deletion, data export (GDPR hygiene)
- Update subscription plan (placeholder until Stripe lands in Phase 5)

### 10.10 Phase 4 Acceptance Criteria

- Parents can see a visual progress report for each child
- Children see streak counters and daily challenges
- Every story has an AI-generated cover image
- Loading states look polished across the app

---

## 11. Phase 5 — Scale, Admin, Monetization

**Goal:** Operationalize the product — make it manageable at 10,000+ users and introduce revenue.

**Duration:** 4–6 weeks

### 11.1 Admin Content Management Panel (R20)

- New role: `admin` (already in User model)
- Admin-only routes under `app/admin/*`
  - Dashboard: platform metrics (total users, stories/day, active children)
  - Content: CRUD for Books, Cartoons
  - Users: search, view, moderate
  - AI Logs: review flagged AI content from Phase 3
  - Reports: user-submitted reports

### 11.2 Customizable Avatar Builder (R17)

- Replace 8-emoji picker with a simple character builder
- Options: skin tone, hair, outfit, accessory
- Save as JSON, render as SVG on dashboard
- Optional: emoji fallback for quick switching

### 11.3 Weekly Progress Email (R19)

- Use Resend or SendGrid (free tier)
- Cron job every Sunday: for each parent, send weekly summary
- Template: stories created, modules completed, XP, badges, time spent

### 11.4 PWA (R22)

- Add `manifest.json`, service worker
- Install prompt on tablets
- Fullscreen kid-mode (removes browser chrome)

### 11.5 Offline Story Reading (R25)

- IndexedDB cache of child's stories
- Service worker intercepts story fetches; falls back to cache when offline
- "📶 Offline" badge on cached stories

### 11.6 Stripe Monetization

- New model: `Subscription { parentId, plan, status, stripeCustomerId, renewsAt }`
- Plans per spec §24:
  - Free: 5 AI stories/month
  - Family Premium: PKR 699/month — unlimited stories, Urdu, books, cartoons
  - Annual: 20% discount
- Gate story generation behind plan checks

### 11.7 School/Institution Licensing

- New `Organization` model
- Bulk child provisioning for teachers
- Teacher dashboard (simplified parent dashboard with class roster)
- Curriculum alignment tagging

### 11.8 Phase 5 Acceptance Criteria

- Admins can manage books and cartoons without a developer
- Parents receive weekly emails reliably
- The app installs as a PWA on iPad
- Stripe billing works end-to-end
- One pilot school has been onboarded

---

## 12. Technical Debt & Ongoing Concerns

### 12.1 Code Quality

- **Inconsistent data fetching**: some pages use `getServerSession` (server-side), others use `useSession` (client-side). Standardize: server components for initial data, client components for interactivity.
- **No central API client**: frontend uses a mix of `fetch` and `axios`. Pick one (suggest `fetch` + a thin wrapper to keep bundle small).
- **`any` in Mongoose callbacks**: add model interfaces (see Gap M5, Phase 1).
- **Comments rot**: some comments describe old behaviour. Purge on each PR.

### 12.2 Infrastructure

- **No staging environment** — only local dev and (eventually) prod. Add a staging Vercel preview from `main` branch.
- **No observability** — add Sentry for errors and Axiom or Datadog for logs before Phase 3 ships.
- **MongoDB indexing** — `Story.childId`, `Child.parentId`, `Child.username` need indexes for scale.
- **Rate limiter is in-memory** — won't scale past 1 server instance. Move to Redis (Upstash) before multi-instance deploy.

### 12.3 Security

- **CSP headers missing** — add Content Security Policy in `next.config.ts`.
- **No CSRF protection on mutation APIs** — NextAuth session cookies are SameSite=Lax by default, which is acceptable, but double-check all POST/DELETE endpoints.
- **Session cookie settings** — ensure `secure: true` in production.
- **Audit dependencies** — run `npm audit` regularly; integrate Dependabot.

### 12.4 Accessibility

- **Screen reader support**: many interactive elements rely on color alone. Add `aria-label` to icon-only buttons.
- **Keyboard navigation**: some modal dialogs don't trap focus.
- **Reduced motion**: GSAP animations don't respect `prefers-reduced-motion`. Wrap in media query checks.

### 12.5 Performance

- **Image optimization**: once AI cover images ship, serve through `next/image` and a CDN.
- **Bundle size**: audit with `@next/bundle-analyzer`. GSAP is heavy — consider lazy-loading per page.
- **Font loading**: Noto Nastaliq for Urdu will be large; use `next/font` with subset preloading.

---

## 13. Testing Strategy

Currently: **zero tests**. Target going into public launch:

### 13.1 Unit Tests (Vitest)

- `lib/rate-limit.ts` — limit behaviour, window reset, concurrency
- `lib/badges.ts` (Phase 2) — each badge threshold
- API handler logic in isolation — mock MongoDB with `mongodb-memory-server`

### 13.2 Integration Tests

- Auth flow: Google OAuth mocked, credentials end-to-end
- Story generation: mock Groq, verify DB write and response shape
- XP dedup: rapid-fire POST to `/api/child/progress` with same `itemId`, assert only one award

### 13.3 E2E Tests (Playwright)

- Parent onboarding flow
- Child completes a quiz
- Parent assigns mission → child sees it → completes it → parent feed updates

### 13.4 CI/CD

- GitHub Actions on every PR:
  - `npm run lint`
  - `npx tsc --noEmit`
  - `npm test`
  - `npm run build`
- Block merges on red

---

## 14. Deployment Readiness Checklist

Before **public launch** (end of Phase 3):

- [ ] All Phase 1 critical bugs fixed (C1, C2, C3, H1–H4)
- [ ] `NEXTAUTH_URL` set to production domain
- [ ] MongoDB Atlas production cluster with indexes
- [ ] Redis for rate limiter (Upstash free tier)
- [ ] Sentry DSN configured
- [ ] Google OAuth production credentials with real domain
- [ ] Groq API key with usage alerts
- [ ] Privacy policy + Terms of Service live (legal requirement for child data)
- [ ] COPPA / GDPR-K compliance review
- [ ] Parental consent flow documented
- [ ] CSP headers + HSTS
- [ ] Automated backups for MongoDB
- [ ] Uptime monitoring (BetterStack or UptimeRobot)
- [ ] Error budget alerting
- [ ] Load test with k6 — target 100 concurrent story generations
- [ ] Content moderation pipeline (Phase 3) running in shadow mode for 2 weeks before enforcement
- [ ] `npm audit` clean
- [ ] Lighthouse score > 90 on landing + signin pages

---

*This plan is a living document. Update it as scope changes, bugs are found, or priorities shift. Every PR that changes scope must update this file in the same commit.*

*WonderTales — engineered with care for little explorers.*
