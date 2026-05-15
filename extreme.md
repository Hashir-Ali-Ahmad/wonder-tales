# EXTREME — making WonderTales lovable

> Until now WonderTales is a **library**: kids tap, swipe, and read. We've built 30+ modules of beautiful curriculum but the *interaction surface* is still mostly flashcards. This document is the plan to take WonderTales from "static reference" to **"the app my kid begs to open"** — interactive, juicy, full of micro-rewards, and (most importantly) closing the **letters → words → sentences → paragraphs** ladder that's currently missing.
>
> Built around two big ideas:
> 1. **A new "Reading Ladder" pillar** — fills the gap between knowing letters and reading stories.
> 2. **A juice layer** rolled across the whole app — drag-and-drop, snap, jiggle, glow, combo meter, mystery boxes, streaks, the kid's own voice — so every interaction feels alive.

---

## 0 — Diagnosis: the missing rung

What we have today:

| Layer | Status |
|---|---|
| Letters (English, Urdu, Arabic) | ✅ tracing, sounds, recognition |
| Phonics (letter → first sound of a word) | ✅ tap-the-letter |
| **Blending (c + a + t → cat)** | ❌ missing |
| **Word building (active spell)** | ❌ missing |
| **Word families / rhymes** | ❌ missing |
| **Sight words** | ❌ missing |
| **Sentence building** | ❌ missing |
| **Fill-the-blank** | ❌ missing |
| **Read-along mini stories** | ❌ missing |
| Vocab (passive flashcards) | ✅ 7 decks |
| Long-form stories (Islamic, Pakistan, Science) | ✅ paragraph-level |

Pakistani parents who try to teach reading at home walk their kid through *exactly* this missing ladder — they don't jump from "A says ah" to "Once upon a time." WonderTales should mirror that.

---

## 1 — The Reading Ladder pillar (the new pillar)

Two parallel tracks, identical structure: **English Ladder** at `/child/learn/reading/english` and **Urdu Ladder** at `/child/learn/reading/urdu`. Each ladder is 7 progressive modules. Mastery on a module unlocks the next.

### English Ladder

| # | Module | Interaction | Scope |
|---|---|---|---|
| 1 | **Blend & Read** — جوڑ کر پڑھیں | Tap each letter → it pulses + plays its phoneme → letters slide together → blended word is spoken → picture reveals | 50 CVC words across short-a / e / i / o / u (cat, hat, bat · bed, red, pen · sit, big, pig · top, dog, hop · sun, run, cup) |
| 2 | **Word Builder** — لفظ بنائیں | Picture appears → drag scrambled letters from tray into slots → wrong letter bounces back with "uh-uh" sound, right letter snaps in with chime → word jiggles + Wonder Owl claps on completion | 60 words: CVC → CCVC (frog, stop) → CVCC (jump, lamp) |
| 3 | **Word Families** — قافیہ | Stage shows fixed rime (`-at`, `-an`, `-it`...) → kid drags onset letters one at a time → each new word spins + picture morphs ("cat → bat → hat") → "spin meter" tracks how many rhymes built | 15 rime families × ~6 onsets = ~90 words |
| 4 | **Sight Words** — عام الفاظ | Word flashes (500ms) → kid taps the matching word from 4 options → "memorise mode" first (3 slow shows) then "quiz mode" | Top 50 English sight words (Dolch + Fry K/G1) |
| 5 | **Sentence Builder** — جملہ بنائیں | Word bank at bottom (scrambled) → empty slots at top → drag words into right order → correct = sentence jiggles, words pulse together, chime; wrong order = word slides back with gentle wiggle | 40 sentences from 3-word ("I see cat") to 7-word ("The big black cat is sleeping today") |
| 6 | **Fill the Blank** — خالی جگہ پُر کریں | Sentence with 1-3 blanks → 4 option words below → drag option into blank → **correct: blank fills with green glow + whole sentence jiggles + sentence "reads itself" via TTS** → wrong: option bounces back, slot gently shakes | 60 sentences progressing: 1 blank (verb) → 2 blanks (verb + noun) → 3 blanks (full structure) |
| 7 | **Read-Along Mini Stories** — مل کر پڑھیں | 3-5 sentence kid-friendly bilingual story → TTS reads it with **karaoke word highlighting** → after: 2-3 comprehension Qs (drag answer to slot) | 20 mini-stories themed: my family, my pet, my school, my Pakistan, my Allah |

### Urdu Ladder (mirrors English, with Nastaliq-specific challenges)

| # | Module | Urdu Interaction Notes |
|---|---|---|
| 1 | **حروف کو جوڑیں** — Blend & Read | Hard problem: Urdu letters change shape by position (initial / medial / final). Engine must show each letter in **isolated form** while tapping (ا، ب، ت), then **morph to connected form** when blended into the word (با، باب). Start with simple non-junction letters (ا، د، ر، ز، و — these break the join). Then progress to fully-junctioned words. |
| 2 | **لفظ بنائیں** — Word Builder | Drag isolated-form letters into slots → on snap, letter auto-shapes to initial/medial/final form. Words: گھر، ماں، روٹی، چاند، پانی، بلّی |
| 3 | **اردو قافیہ** — Urdu rhymes | چاند/کاند/ماند، بلّی/کلّی/گلّی، روٹی/چوٹی/موٹی |
| 4 | **عام الفاظ** — Urdu sight words | یہ، وہ، ہے، تھا، اور، میں، کیا، کیوں، کب، کہاں — 30 highest-frequency |
| 5 | **جملہ بنائیں** — Urdu sentence builder | RTL drag-and-drop. Word bank on right, slots fill right-to-left. Sample: "بلّی چھت پر ہے۔" |
| 6 | **خالی جگہ پُر کریں** — Urdu fill blank | RTL: "بلّی ___ پر ہے۔" / Options: چھت، گاڑی، چاند، روٹی |
| 7 | **کہانی پڑھیں** — Urdu read-along | Karaoke highlighting, RTL-aware. Stories: میرا گھر، میری امّی، میرا پاکستان، میرا اللّٰہ |

---

## 2 — The juice layer (cross-app)

These are **not** new modules — they're behaviours that get sprinkled across every existing module and every new Reading Ladder module. Each one is small to build individually; together they transform the feel.

### 2.1 — Drag-and-drop with magnetic snap
The headline interaction for the whole Reading Ladder + future quiz modes. Built on **Pointer Events** (works on touch + mouse). Each draggable item:
- Lifts off when held (scale 1.1, shadow grows)
- Follows finger smoothly
- Within 40px of a valid slot → **magnet effect** pulls it in, slot glows
- Snap = `chime.wav` + 1-frame scale-bounce
- Wrong slot = gentle `pop` sound + back to start with arc tween
- Locked-in (correct) item turns slightly green-tinted so kid sees progress

### 2.2 — Celebration vocabulary (replaces confetti-only)
A library of celebration animations, picked contextually:
- **Sentence Jiggle** (user-requested) — whole sentence rotates ±2° with bounce-out easing on correct fill. CSS: `@keyframes jiggle { 0%, 100% { transform: rotate(0) } 25% { rotate(-2deg) } 50% { rotate(2deg) } 75% { rotate(-1deg) } }`
- **Letter Pulse** — letters bounce one at a time when sounded out (like *cat: c! a! t!*)
- **Word Glow** — `box-shadow: 0 0 24px rgba(34,197,94,0.6); animation: pulse 600ms`
- **Star Rain** — 12 gold stars rain from top of card (canvas particles)
- **Sticker Drop** — already exists, expand variety
- **Wonder Owl reaction** — owl pops up bottom-right with mood (clap / dance / proud / wow) — randomised so kid never sees same reaction twice in a row
- **Background Flash** — entire card background pulses theme-gold for 200ms on milestone (every 5 correct)
- **Word Levitation** — correct word floats up 20px, settles back with spring-bounce
- **Confetti Burst** — already exists, keep for module-completion only

### 2.3 — Combo meter & streak
- **Combo meter** — top of card, fills as kid gets correct answers in a row → at 3-combo: small sparkle; 5-combo: gold burst; 10-combo: full confetti + mystery box
- **Daily streak** — fire emoji + day count on dashboard (1🔥 → 7🔥 → 30🔥 with bigger flames)
- **Streak shield** — earning daily for a week = 1 "shield" that lets you skip a day without breaking streak (forgiving, Pakistani parents have busy days)

### 2.4 — Mystery boxes
- Every 10 correct answers, a wooden chest icon drops into the card
- Tap to open → reveals one of: sticker, star coins, owl outfit, "good kid" certificate
- Big reveal animation (chest opens with light beam + item bursts out)

### 2.5 — Wonder Owl as a real pet
Currently the owl is a mascot. Upgrade it to a **pet that follows the kid**:
- Owl has moods that match the kid's session: sleepy in the morning, hungry if streak broken, proud on milestone, dancing on perfect score
- Owl appears in corner of every page (not just done modals)
- Owl can be **dressed up** with earned items: Pakistani flag scarf (14-Aug), white prayer cap (Islamic modules), graduation cap (level up), Eid lights (seasonal)
- Kid can tap owl anywhere → owl flies around screen + plays a quick sound
- Long-press owl → owl says (TTS) a quick encouragement: "you're amazing!"

### 2.6 — Star bank & shop
- Every correct answer = 1-3 stars
- Stars accumulate in HUD (top right, golden coin counter)
- **Star Shop** at `/child/shop`:
  - Owl outfits (10-50 stars)
  - Background themes for the kid's profile (Pakistani truck art, jungle, space, Mosque-of-Lights)
  - Sticker albums (collect themed packs)
- Spending stars feels like Pokémon — *earning* feels good, *spending* feels even better

### 2.7 — Sound design overhaul
Currently we have `playChime` + `playFanfare` only. Expand:
- `playSnap` — drag-drop satisfaction (a "click" + soft chime)
- `playWhoosh` — card transitions
- `playPop` — wrong answer (NOT a harsh buzzer — a gentle "uh-uh")
- `playLevelUp` — major milestone
- `playSparkle` — stars earning
- `playCombo` — combo meter ticks
- Background ambient soundscapes (optional toggle): library-quiet, garden-birds, mosque-soft-azan, jungle-light

### 2.8 — Seasonal modes (auto-activated)
The app **looks different** during seasonal weeks:
- **Ramadan** (auto-detect via Hijri date) — moon icons everywhere, dates appear on the dashboard, Wonder Owl wears a prayer cap, sehri/iftar countdown widget
- **Eid al-Fitr / Adha** — lights, balloons, "Eid Mubarak!" banner
- **14 August** — green-white background gradient, mili naghmay banner top, Wonder Owl with flag pin
- **23 March (Pakistan Day)** — Minar-e-Pakistan silhouette in background
- **Iqbal Day (9 Nov)** — quote of Iqbal banner
- **Quaid Day (25 Dec)** — Quaid quote banner
- **Kid's birthday** — full takeover, big cake screen, "Happy Birthday [name]!" with confetti

---

## 3 — Extended interaction patterns (beyond Reading Ladder)

These same interaction patterns can be reused to **add new modules across other pillars** without much new code:

| Pattern | New modules unlocked |
|---|---|
| Drag-to-slot | Numbers: drag numerals into order · Pakistan: drag provinces onto map · Islamic: drag Salah positions into rakat order · Math: drag operands into a sum |
| Fill the blank | Hadith memorisation (kid fills missing word in a hadith) · Surah memorisation (fill missing ayah word) · Math word problems |
| Sentence-jiggle | Vocab quizzing · Hadith quizzing |
| Karaoke read-along | Surah recitation (already partial in v4.7) — extend with verse-by-verse highlight · Mili Naghmay singing along |
| Pop-the-odd-one-out | Halal/Haram quick quiz · 4 words, pick the rhyme · 4 numbers, pick the prime |
| Spin-the-wheel | Daily quest randomiser · "Word of the day" reveal · Pahaday random table picker |
| Sequence ordering | Story re-telling (drag story cards into chronological order) · Wudu steps · Salah positions · Prophets' chronology |

---

## 4 — Lovable-tier ideas (the "wow" features)

Bigger lifts but each one would make a kid show the app to a friend:

### 4.1 — Voice features
- **Read-it-yourself** — after Blend & Read, the kid can tap a mic and read the word themselves; the app records → plays back → kid hears their own voice
- **Pronunciation match** — kid says the word; we compare audio (using a basic speech-to-text confidence check via Whisper API in dev, or just length/volume signal in MVP) and give 1-3 stars
- **Parent voice studio** (already in roadmap §v7) — parent records "Apple", "Bismillah", "Pakistan" in their own voice; the app uses Mama/Papa's voice for that kid's lessons. **Massive emotional pull.**
- **Send a voice note to parent** — kid records "I learnt Surah Ikhlas today!" → appears in parent dashboard
- **Mama said it** badge — when a lesson uses the parent's voice, a tiny "Mama said this 💜" tag appears

### 4.2 — AR / Camera (later)
- **Letter hunt** — point camera at the world, app finds letters in the surroundings (signs, books). Already in v8 roadmap.
- **Snap-a-real-thing** — kid takes photo of an apple → app names it ("Apple · سیب") and adds it to their personal vocab album. Feels magical.

### 4.3 — Mini-games as rewards (not punishments)
- **Maze runner** — guide Wonder Owl through a maze. Only unlocks after completing 3 lessons.
- **Word race** — fall from top of screen, tap the falling letter to spell the word before it hits the ground
- **Pop the bubble** — bubbles float up with letters, pop the one that matches the sound
- These are NOT *the lesson* — they're the **reward** that pulls the kid through the lesson.

### 4.4 — Personal "About Me" book
- Generated automatically: photo, name, age, favourite letters earned, favourite mili naghma, favourite prophet, favourite Pakistani city, etc.
- Updates as the kid learns more
- Sharable as PDF to dadi / nani — "look what I learnt this month"

### 4.5 — Sibling / two-player mode
- Same device, split screen — two kids race on phonics or matching
- Settles the "but he's been on the phone longer!" fight by making it a shared experience

### 4.6 — Story-mode quest line
- Kid is on a journey ("Find all 5 lost ducklings of Pakistan")
- Each duckling is unlocked by completing a lesson in a different province
- Big map screen with progress
- Pure narrative motivation — Pakistani kids LOVE quest stories

---

## 5 — What technically needs to be built

### 5.1 — New components
| Component | Purpose | Reusable in |
|---|---|---|
| `<DragDropArea>` | Generic Pointer-Events drag/drop with magnetic snap, snap sound, wrong-bounce | Reading Ladder, future quizzes, Pakistan map |
| `<LetterBlender>` | Tap-each-letter → blend into word with sound + visual fuse | Reading Ladder M1 |
| `<WordSlots>` | Empty slots that accept dragged letters/words | Reading Ladder M2, M5, M6 |
| `<KaraokeText>` | Render text with per-word/per-syllable highlight as TTS speaks | Reading Ladder M7, Surahs, Naghmay |
| `<ComboMeter>` | Persistent meter that fills, sparks at thresholds | Cross-app |
| `<StreakHud>` | Top-of-app fire icon + day count, manages localStorage + server sync | Dashboard |
| `<MysteryBox>` | Chest that drops, opens with reveal animation | Cross-app reward |
| `<OwlCompanion>` | Persistent Wonder Owl in corner with moods + outfits | Every page |
| `<StarHud>` | Star coin counter top-right of every page | Cross-app |
| `<JigglePulse>` | Wrapper that applies jiggle/pulse/glow animation on trigger prop | Anywhere |

### 5.2 — Data files
- `lib/learn/reading/english/blend-words.ts` — CVC words tagged by vowel
- `lib/learn/reading/english/word-builder.ts` — pictures + words for active-spell
- `lib/learn/reading/english/word-families.ts` — rimes + onsets
- `lib/learn/reading/english/sight-words.ts` — top 50
- `lib/learn/reading/english/sentences.ts` — sentence-builder bank
- `lib/learn/reading/english/blanks.ts` — fill-the-blank sentences with options
- `lib/learn/reading/english/stories.ts` — read-along mini-stories
- Same set under `lib/learn/reading/urdu/` (with `letter-shapes.ts` for Nastaliq position morphing)

### 5.3 — Engine work
- **Urdu Nastaliq shape engine** — given a sequence of isolated letters, return the connected ligature using OpenType GSUB-aware shaping. This is the same problem flagged in v2.5b (deferred). MVP: use a font that auto-shapes (`Noto Nastaliq Urdu`) and just render the letters joined as text — the browser does the shaping. Stretch: bespoke morphing animation.
- **Pointer-events drag layer** — already-existing tracing code uses Pointer Events; extract into a reusable hook `useDragSlot(slotRef, opts)`.
- **TTS + karaoke timing** — use Web Speech API onboundary event for word boundaries (fallback: manually time per-character if onboundary doesn't fire).

### 5.4 — Mastery / scoring schema
- Each Reading Ladder module gets its own mastery prefix: `read_blend:`, `read_build:`, `read_fam:`, `read_sight:`, `read_sent:`, `read_blank:`, `read_story:` (English) and `read_blend_ur:` etc. (Urdu)
- API route already namespace-aware — just adds 14 new prefixes to `inferLearningModule()`
- "Reading level" — derived from how far up the ladder the kid has reached, shown on parent dashboard

---

## 6 — Build order (recommended)

Ship in this sequence so each release feels meaningful:

| Wave | What ships | Why this order |
|---|---|---|
| **v6.0** | `<DragDropArea>` + `<LetterBlender>` + Reading Ladder English M1 (Blend & Read) | Proves the interaction shape; one new module that's instantly lovable |
| **v6.1** | Reading Ladder English M2 (Word Builder) + M3 (Word Families) | Extends the drag-drop pattern; cheap to build once M1 is done |
| **v6.2** | Reading Ladder English M5 (Sentence Builder) + M6 (Fill the Blank) | The user-requested sentence interactions |
| **v6.3** | Reading Ladder English M7 (Read-Along) + `<KaraokeText>` | Closes the English ladder |
| **v6.4** | Reading Ladder Urdu M1-M3 | Urdu blend + builder + families; Nastaliq engine MVP |
| **v6.5** | Reading Ladder Urdu M4-M7 | Completes the Urdu ladder |
| **v6.6** | **Juice pass v1** — `<ComboMeter>`, sentence-jiggle, snap sound, mystery boxes, Wonder Owl reactions (random) — rolled across the *whole app* | One big feel-good release that every existing module benefits from |
| **v6.7** | **Star bank + shop** — earn / spend, Wonder Owl outfits, theme unlocks | Adds gamification spine |
| **v6.8** | **Daily streak + seasonal modes** — fire counter, Ramadan/Eid/14-Aug auto-skins | Cyclic retention |
| **v7.0** | **Voice features** — record-your-voice + parent voice studio | Emotional moat |
| **v7.5** | **Mini-game rewards** — maze, word-race, bubble-pop | The "carrot" |

Realistic estimate: **v6.0-v6.3 in ~1 week** (it's all the same drag-drop pattern), **v6.4-v6.5 Urdu in ~3-4 days** (Nastaliq shape engine adds risk), **juice pass + gamification in ~1 week**, **voice + mini-games in ~1 week**. End-to-end: ~3-4 weeks of focused build.

---

## 7 — Design language for the juice layer

### 7.1 — Easing curves (not linear — kids hate linear)
- Snap-in: `cubic-bezier(0.34, 1.56, 0.64, 1)` — overshoots slightly, settles (the "boing")
- Jiggle: `cubic-bezier(0.68, -0.55, 0.265, 1.55)` — back-out
- Float-up: `cubic-bezier(0.4, 0, 0.2, 1)` — Material-style ease-out
- All transitions ≥ 200ms ≤ 600ms — slower than adult UIs, kids need to *see* the motion

### 7.2 — Sound rules
- **Every** correct = chime (varied so it's not boring — use 3 chime variants randomly)
- **Every** wrong = soft "uh-uh" (NEVER a harsh buzzer)
- **Every** snap = click + sparkle (haptic if available via `navigator.vibrate(10)`)
- Background music: OFF by default, opt-in (some parents hate it)
- Calm mode: all sounds dimmed to 30% volume + animations dimmed to "subtle" variants

### 7.3 — Colour rules
- Correct = our green `#16A34A` with a glow
- Wrong = NEVER red — use **soft amber** `#F59E0B` to mean "try again", with a gentle pulse not a slam
- Reward = gold `#FFD93D` with sparkle particles
- Combo meter = gradient `#FFD93D → #FB923C → #E11D48` (cool → hot)

### 7.4 — Mascot rules
- Wonder Owl is ALWAYS visible somewhere on screen (corner if not card)
- Owl reactions are **randomised within a mood bucket** — never see the same exact reaction twice in a row
- Owl never criticises — only celebrates or quietly encourages
- Owl says max 1 thing per minute (TTS) — silence-by-default, sparingly used

### 7.5 — Difficulty rules
- Every module has **3 difficulty stages** that auto-unlock as kid masters previous
- Never punish failure: third wrong = "let me show you" → app demonstrates correct → kid imitates
- Adaptive: if kid is 5/5 in a row, mid-session bump up difficulty; if 0/3 in a row, bump down

---

## 8 — Risks & open questions

| Risk | Mitigation |
|---|---|
| Urdu Nastaliq drag-and-drop is technically hard (letters morph on join) | MVP uses `Noto Nastaliq Urdu` font and renders joined string as plain text (browser handles GSUB shaping). Stretch goal: bespoke morph animation per letter. |
| Juice can become **overstimulating** — sensitive kids get overwhelmed | Calm-mode (already built) dampens all juice automatically. Add "Quiet Mode" preference in parent dashboard that's stricter than calm-mode. |
| Drag-and-drop on small phones is fiddly for tiny fingers | Slot targets must be ≥ 60px on every device; drag handles ≥ 44px (Apple HIG); magnetic snap range 40px |
| Star economy inflation — kid earns too many too fast and shop is meaningless | Stars earned scale with module difficulty; expensive items (themes, outfits) cost 100-500 stars; rare items 1000+ |
| Speech recognition for kids is unreliable | MVP just records + plays back (the "I read it!" experience without grading); pronunciation grading is v7 stretch with Whisper |
| TTS pronunciation of Urdu words varies by browser | Default to Web Speech API `lang: "ur-PK"` where available; fall back to pre-recorded audio for top 200 Urdu words |
| Seasonal modes auto-activating could break in unexpected ways | All seasonal logic gated behind a feature flag with manual override in parent dashboard |
| "Pet system" (owl outfits) could feel pay-to-win if we add IAP later | Keep all owl items earnable through star play; never IAP-only |

---

## 9 — How this changes WonderTales

Today: "a beautiful Pakistani-family curriculum app."

After Reading Ladder + juice layer: **"the app my kid begs to open."**

The library doesn't go away — Islamic, Pakistan, Science modules stay exactly as they are, but **wrapped in the juice layer** they suddenly feel alive (combo meter ticks as you tap Asma-ul-Husna names, sentence-jiggle on Hadith fill-blank, mystery box drops after 10 cards, Wonder Owl claps).

And kids who couldn't read words before opening WonderTales will be able to read **bilingual mini-stories** by the end of the Reading Ladder — the single most important real-world outcome any Pakistani parent wants from an early-learning app.

---

## 10 — One-line summary

> Fix the missing rung between letters and stories with a 7-module Reading Ladder in both English and Urdu, built around drag-and-drop with magnetic snap and sentence-jiggle on correct; then sprinkle a juice layer (combo meter, mystery boxes, Wonder Owl as living pet, star bank + shop, daily streak, seasonal skins, voice recording, mini-game rewards) across the whole app — so WonderTales feels like *a place* the kid lives, not a textbook they tap through.
