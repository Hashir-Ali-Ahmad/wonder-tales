# WonderTales — Pro Feature Roadmap

> Living plan for turning WonderTales into a complete bilingual early-learning platform for Pakistani families with kids aged **3–8 (KG to Class 3)**. Covers English, Urdu, Math, Islamic Studies, General Knowledge, Science, Life Skills, and Creativity. Tracing is one foundation; the full curriculum sits on top of it.

---

## Build progress

Status legend: ✅ shipped · 🚧 in progress · (blank) queued

### Currently building
- 🚧 **Pivoted to [extreme.md](extreme.md) build plan.** The profeature.md curriculum waves (Science wave 3, Hajj/Eid, Parent Voice Studio) are paused; the new focus is the **Reading Ladder pillar** + cross-app **juice layer** (drag-and-drop with magnetic snap, combo meter, Wonder Owl as pet, star bank, daily streak, seasonal skins, voice features). The app has 30+ reference modules but the *interaction surface* is still mostly flashcards — extreme.md fixes that. New build log lives under §11 below; profeature.md curriculum waves resume after the Reading Ladder ships.
- ⏭️ **Next (extreme.md v6.7):** Star bank + shop — earn / spend stars, Wonder Owl outfits, theme unlocks. Builds on the v6.6 combo + mystery-box infrastructure. Then v6.8 streak + seasonal modes, v7.0 voice features.
- (**Three pillars** now substantially shipped: **Islamic Studies at 15 modules** (Qaida, Six Kalimas, 12 Daily Duas, Asma-ul-Husna 99 Names, Wudu trainer, Salah positions, Namaz Recitations, Surah Memoriser, Iman & Arkan, Akhlaq & Adab, Hadith for Kids, Foundations, Halal & Haram, Tajweed Basics, **Qisas-ul-Anbiya**); **Pakistan / GK at 8 modules** (Flag with symbolism, National Symbols, Provinces & Capitals, Heroes incl. Bachay ki Dua, Mili Naghmay, Independence Day story, Currency & Money, Famous Cities); **Science at 6 modules** (My Body, 5 Senses, Solar System, Animals & Habitats, Plants, Weather & Seasons). All Islamic content from authentic primary sources, all Pakistan content from Pakistan Studies Class 1-3 syllabus + Government of Pakistan official designations + State Bank of Pakistan banknote series, all Science content from standard NASA-aligned + Class 1-3 syllabus.)

### Deferred (revisit at end of project)
- ⏸ **v2.5b — proper Urdu Nastaliq tracing**. Blocked on external work: requires commissioned stroke-order path data from a Pakistani type designer / Urdu educator (per §15's risk note). Runtime font-glyph extraction can't apply OpenType GSUB shaping, so any extracted path is the unshaped base glyph rather than the Nastaliq calligraphic form the browser renders; hand-authored centre-lines also don't reflect real Pakistani stroke order. v2.5a's letter **recognition** flow (all 37 letters with proper Nastaliq display + audio + sticker mastery) covers the recognition pillar in the meantime — we'll evaluate at the end of the project whether commissioning Nastaliq path data is in scope.

### Build log (chronological)
| Phase | What shipped | Files |
|---|---|---|
| ✅ **v1.1 Tracing engine — proof-of-concept** | Path-matching algorithm (sample / hit-test / direction / score), letter "A" (upper + lower) authored with multi-stroke arrow hints, `<TraceCanvas>` (Canvas + Pointer Events + glow trail + per-stroke locking), `<TraceFeedback>` (1/2/3 stars + Wonder Owl mood + retry/next + confetti on perfect), `<TraceArrowPreview>` (GSAP draw-on + arrow ride along path + calm-mode static fallback), internal tuning page at `/child/learn/trace-test` (letter picker, ghost-path toggle, "Show me" replay, "Say it" TTS), "Trace Letters" entry card on the Learning Hub. | `lib/learn/path-matching.ts`, `lib/learn/letter-paths/english.ts`, `components/learn/TraceCanvas.tsx`, `components/learn/TraceFeedback.tsx`, `components/learn/TraceArrowPreview.tsx`, `app/child/learn/trace-test/{page,layout}.tsx`, `app/child/learn/page.tsx` |
| ✅ **v1.1 polish pass (same phase)** | DPR coordinate-system fix (drawn ink lands precisely under the cursor), shared `rectRef` for pointer→viewBox + viewBox→pixel math, last-stroke now flips to "completed" yellow (incremented `strokeIdx` past final on success), removed numbered stroke-order badges (dotted ghost + arrow preview suffice), result panel converted to centered modal via portal, responsive canvas size (220 → 380 px adaptive), 100 vh layout lock with single-column vertical stack, ChromeAwareMain + FinishBar updated to treat `/child/learn/trace-test` as a no-chrome hub route, age-band tuning picker removed (locked to "3-4" loose default). | same set + `components/screen-safety/ChromeAwareMain.tsx`, `components/FinishBar.tsx` |
| ✅ **v1.2 Mass-author A–Z + 0–9 path data** | All 26 uppercase letters authored with multi-stroke definitions following formal handwriting curriculum (top-down, left-right). All 26 lowercase letters authored with proper x-height / ascender / descender zones. All 10 digits authored with standard Pakistani-school stroke order. Category-switcher tabs on the trace-test page (A–Z / a–z / 0–9) with horizontal-scrollable letter picker. Each letter ships with phonetic hint, example word, and example emoji ready for TTS / sticker book later. Total: 62 tracable glyphs. | `lib/learn/letter-paths/english.ts` (full alphabet), `lib/learn/letter-paths/numbers.ts` (new), `app/child/learn/trace-test/page.tsx` (category tabs + scroll picker) |
| ✅ **v1.3 Mastery tracking + grid integration** | Schema: `progress.letterAttempts: Map<glyph, {attempts, bestScore, bestStars, sessionsAtTwoStars, lastAt, masteredAt?}>` + flat `progress.masteredLetters: string[]` cache. API: `POST /api/child/learn/trace-attempt` records each session and flips `masteredAt` after 3 sessions ≥ 2 stars (idempotent on the badge). `GET` returns current mastery state. New `<TraceLetterModal>` component wraps `<TraceCanvas>` + `<TraceArrowPreview>` + `<TraceFeedback>` for embedded use. Existing `/child/learn/alphabets/english` and `/child/learn/numbers` pages now open the trace modal on letter tap (replacing the static "say-the-letter" modal), record attempts to the API, render a green ✓ on mastered cells, show a per-page mastery progress bar, and the result modal's "Next letter" jumps to the next un-mastered glyph. Standalone `/child/learn/trace-test` route kept for internal QA but removed from the Learning Hub card lineup. | `models/Child.ts` (+ schema fields), `app/api/child/learn/trace-attempt/route.ts` (new), `components/learn/TraceLetterModal.tsx` (new), `app/child/learn/alphabets/english/page.tsx` (rewritten), `app/child/learn/numbers/page.tsx` (rewritten), `app/child/learn/page.tsx` (Learning Hub badge updates) |
| ✅ **v1.3 hardening pass** | Atomic `$set + $addToSet` MongoDB updates (Mongoose Map `save()` was silently dropping mastery writes). Mastery threshold lowered 2 stars → 1 star (matches `passed`, kid sees ✓ the moment "Next" appears). Alphabet/Small tab toggle on `/child/learn/alphabets/english` so lowercase has its own tracked grid. Linear `Next` advance (A → B → … → Z) instead of skip-mastered (which fell through to closing the modal once the kid had a few greens). Position-based `isLast` flips Next → green Finish on Z/z/9. X close on result overlay (was undismissable except by tapping outside). Solid backdrop instead of `backdrop-filter: blur` on the trace modal (the blur was forcing FinishBar shelf re-rasterization on every canvas pointer-move — the "vibrating line" the user saw). Body scroll lock so iOS-style scrollbar toggling can't shift the page edge mid-trace. Result feedback split into its own `createPortal` (parent CSS could no longer make `position:fixed` render inline below the canvas). Lowercase x-height centring via per-letter `verticalShift` on `LetterPath` (a, c, e, i, m, n, o, r, s, t, u, v, w, x, z) — applied as SVG `<g translate>` AND inverse offset in pointer mapping + canvas drawing so reference samples stay un-shifted (zero scoring impact). Web Audio AudioContext one-shot unlock on first `pointerdown`/`click`/`keydown` — first chime/fanfare actually plays now (was silent until the 2nd onward). 50ms `setTimeout` removed from `speak()` so TTS fires the moment a card is tapped. Tap-target rule for sub-15-unit strokes (the dot of `i`/`j`) — single sample at midpoint so a tap = 100 % hit. Letter color contrast fixes (11 English + 8 Urdu + 3 digits at <2:1 contrast on white pulled up to ≥3:1). LetterPath `exampleWord` made the single source of truth for both card noun and TTS (data drift was making "K" card say "Kite" while audio said "Key" — half the alphabet was inconsistent). | `app/api/child/learn/trace-attempt/route.ts`, `components/learn/{TraceCanvas,TraceLetterModal,TraceFeedback,TraceArrowPreview}.tsx`, `lib/learn/path-matching.ts`, `lib/learn/letter-paths/english.ts`, `lib/sounds.ts`, `lib/speech-utils.ts`, `lib/constants/alphabets.ts`, `app/child/learn/alphabets/english/page.tsx`, `app/child/learn/numbers/page.tsx`, `app/child/learn/trace-test/page.tsx` |
| ✅ **v1.4 Sticker book** | Sticker album page at `/child/achievements/stickers` rendering 62 sticker slots across 3 grouped sections (Capital A–Z, Small a–z, Magic Numbers 0–9). Earned slots show example emoji + glyph; locked slots show ghosted glyph + lock icon. Per-group + overall progress bars. Drop-in cutscene fires on the attempt that JUST crosses the mastery threshold — emoji free-falls into a sticker tile above the stars in the result panel, taps through to the album. New `sticker-drop` keyframe in `globals.css`. Trace API already returned `justMastered: true`; wired end-to-end through page → modal → feedback. Album entry promo card on the Achievements page (gradient, live X/62 count). | `lib/stickers.ts` (new — sticker data layer), `components/StickerSlot.tsx` (new), `components/learn/RowCompleteCelebration.tsx` (new — full-row confetti), `app/child/achievements/stickers/page.tsx` (new), `app/child/achievements/page.tsx` (promo card), `app/globals.css` (sticker-drop keyframe), `components/learn/TraceLetterModal.tsx` (justMastered prop), `components/learn/TraceFeedback.tsx` (sticker drop tile), `app/child/learn/alphabets/english/page.tsx` + `app/child/learn/numbers/page.tsx` (justMastered state) |
| ✅ **v1.4 add-ons** | (1) Tap-an-earned-sticker → re-trace modal. New `<StickerAlbumClient>` is a client island that owns the interactive grid + tap-to-retrace; locked stickers stay disabled. Re-traces still hit `recordAttempt` so parent dashboard + badge engine see them, but `justMastered` doesn't fire (already mastered). (2) Full-row celebration overlay — fires once when the last glyph in the active list is mastered; portal at z-9400, confetti, fanfare, "View sticker book" CTA + "Keep practising" close. Wired on alphabet (Capital + Small tabs) and numbers. Gated by "just-mastered glyph belongs to current list AND every glyph in list is now mastered" so it can't false-fire after switching tabs. (3) Recently Earned row — top of album shows last 6 unlocks (newest first); insertion order comes free from `$addToSet` on `progress.masteredLetters`. | `components/StickerAlbumClient.tsx` (new), `components/learn/RowCompleteCelebration.tsx`, `app/child/achievements/stickers/page.tsx`, `app/child/learn/alphabets/english/page.tsx`, `app/child/learn/numbers/page.tsx` |
| ✅ **v1.5 Phonics + writing depth** | (1) **Letter Sounds** at `/child/learn/phonics` — 10-question round, kid hears example word ("Apple") and taps the letter it starts with from 4 options. Honest first-try-vs-eventual scoring. Capital/Small tab toggle. Round-complete summary with confetti for ≥80 %. Single-row 4-col grid on tablet+, 2×2 on phone. Logs to `/api/child/progress` so parent TodaySnapshot picks it up. (2) **Match the Pairs** at `/child/learn/case-match` — memory pair flip game, 6 pairs (12 cards) of uppercase ↔ lowercase. Multi-sensory (letter is spoken on each flip). h-full grid + responsive cols (3×4 phone, 4×3 tablet, 6×2 desktop) so 12 cards always fit in 100 vh. (3) **Spot the Difference** at `/child/learn/confusables` — 10 confusable groups (b/d, p/q, m/n, u/n, a/o, h/n, l/I, g/q, 6/9, S/5) × 10 questions = each group exactly once per round, no repeats possible. Audio uses example words ("Moon" not "muh") because TTS mangles phoneme strings. (4) **Free Draw** at `/child/learn/free-draw` — `TraceCanvas` with `showGhostPath: false` so the kid recalls from memory; "Reveal guide" toggle for self-rescue. 4 new gradient cards on the Learning Hub (Letter Sounds, Match the Pairs, Spot the Difference, Free Draw) following the dashboard's bold-gradient pattern. | `components/learn/PhonemeQuestion.tsx` (new), `app/child/learn/phonics/page.tsx` (new), `app/child/learn/case-match/page.tsx` (new), `app/child/learn/confusables/page.tsx` (new), `app/child/learn/free-draw/page.tsx` (new), `app/child/learn/page.tsx` (4 new hub cards), `app/globals.css` (sticker-shake keyframe) |
| ✅ **v2 English vocabulary v1** | Seven topic decks (Animals, Fruits, Vegetables, Colors, Shapes, Body Parts, Family) totalling 71 vocab items, each with emoji + word + example sentence + theme color. New shared catalog at `lib/learn/vocab/` (one TS file per topic + index registry — same pattern as letter-paths, Mongo promotion deferred to v2.5 when Urdu lands). Two-stage flow per topic: **flashcards** stage with auto-TTS on each card, prev/next nav, listen-again, sentence-audio, progress dots; then **matching** stage — 8-question round, kid hears the word, taps the matching emoji card from 4 options, first-attempt-only scoring, wrong → red shake + reveal correct + advance, round summary with stars + confetti. Family deck includes Pakistani kinship terms (chacha, mamu, khala, phupho) English-only decks miss. Vocab progress flows through existing `/api/child/progress` (type=`vocab_<topic>`, itemId=`vocab:<topic>:<id>`) — zero new API code, parent dashboard's TodaySnapshot + XP/level + badge engine all see vocab attempts for free. New `/child/learn/vocab` index page (3-col tile grid, gradient cards matching hub language) and `/child/learn/vocab/[topic]` dynamic route. New "Word Adventures" tile on the Learning Hub. Two new card-slide-in keyframes for the flashcard transitions. Sentence-completion + spelling modes deferred to v3 — flashcard + match cover the §3.2 acquisition loop on their own. | `lib/learn/vocab/{types,animals,fruits,vegetables,body,colors,shapes,family,index}.ts` (new), `components/learn/{FlashCardDeck,VocabMatchGame}.tsx` (new), `app/child/learn/vocab/page.tsx` (new — index), `app/child/learn/vocab/[topic]/page.tsx` (new — dynamic topic), `app/child/learn/page.tsx` (Word Adventures tile), `app/globals.css` (card-slide keyframes) |
| ✅ **v6.6a Juice pass cross-app sweep + per-module combo scoping** | **Two follow-up fixes to v6.6.** (1) **Combo persistence bug** — combo state was leaking across hub navigations (e.g. `🔥 15` from Reading M1 showed on `/child/learn` hub, on Islamic Hadith, everywhere within `/child/learn/*`). Fixed by adding `usePathname()` watch to JuiceProvider: when pathname changes, combo + queued one-shots (star rain / mystery box / owl reaction) reset. Combo is now **per-module / per-page** — kid gets a 5-streak on Sight Words, walks back to the hub, combo resets to 0 (badge hidden). This matches Duolingo / Brilliant convention where combos are scoped to an activity, and unblocks the v6.8 daily-streak design later (which needs to be separate from combo). (2) **Cross-app `recordCorrect` rollout** — the v6.6 ship hooked only 7 modules (English Reading Ladder). v6.6a sweeps the same 5-line hookup across **all remaining 36 learning modules**: Urdu Reading M1-M7 (7), Islamic Studies (15: Qaida, Kalimas, Duas, Asma-ul-Husna, Wudu, Salah, Namaz Recitations, Surahs, Iman-Arkan, Akhlaq-Adab, Hadith, Foundations, Halal-Haram, Tajweed, Prophets), Pakistan/GK (8: Flag, Symbols, Provinces, Heroes, Naghmay, Independence, Currency, Cities), Science (6: Body, Senses, Solar, Animals, Plants, Weather). Per-module pattern: `import { ComboMeter, useJuice } from "@/components/juice"`, `const { recordCorrect } = useJuice()`, `recordCorrect({ color: card.color })` right after `playChime()`/`playFanfare()` in the success handler, `rightSlot={<ComboMeter color={card.color} />}` on the PageHeader. Every learning module across the whole app now fires combo events — kid gets star-rain at combo-5 and mystery-box at combo-10 regardless of which pillar they're in. **Special cases handled in Islamic**: Qaida uses `active?.color ?? "#0F766E"` since `active` can be null (modal target), Halal-Haram uses derived `themeColor` (green for halal, red for haram) since items don't have a `.color` property, Kalimas hooked into final `finish()` (no per-card mastery — entire deck is one event), Asma-ul-Husna uses `stage.color` (per-set theme) since `active` is the per-name modal target. **Typecheck clean** across all 51 files touched (1 provider + 7 English Reading + 7 Urdu Reading + 15 Islamic + 8 Pakistan + 6 Science + 7 misc). | `components/juice/JuiceProvider.tsx` (pathname-based reset added), 36 learning-module pages across `app/child/learn/{reading/urdu, islamic, pakistan, science}/*` (4-edit standard hookup each), `profeature.md` (this entry) |
| ✅ **v6.6 Juice pass v1 — combo meter + owl companion + star rain + mystery boxes (extreme.md §2)** | The headline "make WonderTales lovable" payoff. The library of 50+ modules built over v4-v6.5 was beautiful but mostly tap-tap-tap; v6.6 layers in **persistent celebration mechanics** so the kid feels their own progress build across the session. **New global juice layer** at `components/juice/` mounted via `app/child/learn/layout.tsx` — every learn-pillar page automatically inherits the layer without per-module code changes. **`<JuiceProvider>`** — React context tracking `combo` (consecutive-correct streak), `totalCorrect`, `totalWrong`, owl reaction one-shots, star-rain one-shots, mystery-box one-shots. Modules call `recordCorrect({ color })` from their "mark learnt" handler and `recordWrong()` from wrong-answer paths; the provider broadcasts events the overlays subscribe to. **`<OwlCompanion>`** — Wonder the Owl as a persistent pet in the bottom-right corner of every learn page (not just done modals). Owl reacts to every correct answer with a randomly-picked mood from `["celebrating", "proud", "waving"]` for 1.6s; tappable for a manual wave; shows a `🔥×N` combo badge when streak ≥ 2. Position uses `env(safe-area-inset-bottom)` so it sits above iOS home-indicator zones. **`<ComboMeter>`** — small inline HUD chip slotted into PageHeader's `rightSlot` on each module. Renders nothing for combo < 2, then shows `🔥×N` chip; tints amber → orange → red as the streak climbs (warm/hot/blazing milestones). **`<StarRain>`** — fires at every 5-correct combo: 14 gold-star ⭐ emoji rain from the top of viewport via new `wt-star-fall` keyframe (CSS-only, no canvas), each with deterministic-pseudorandom horizontal offset / fall duration / spin. **`<MysteryBox>`** — at every 10-correct combo, a glowing gift 🎁 floats in the bottom-left corner with a `wt-bounce` ease. Kid taps it → big modal pops with a randomly-picked reward (Sparkle Boost · Gold Star · Good Kid Badge · Owl Outfit Hint · Bonus Sticker · Surprise Gift), 3-sparkle celebration, "Keep going!" dismiss. Visual-only rewards for v6.6 — real star economy lands in v6.7. **Calm-mode honoured everywhere** — all four overlays set `data-calm-hide` and the new `body.calm-mode [data-calm-hide]` rule in globals.css hides them outright. New `wt-star-fall` and `wt-bounce` keyframes also gated under `body.calm-mode [style*="..."]`. **Hooked across all 7 English Reading Ladder modules** as proof-of-pattern (M1 Blend & Read · M2 Word Builder · M3 Word Families · M4 Sight Words · M5 Sentence Builder · M6 Fill the Blank · M7 Read-Along Stories). Each module just imports `{ ComboMeter, useJuice }`, destructures `recordCorrect`, calls it in the existing success handler, and adds `<ComboMeter color={card.color}>` to the PageHeader rightSlot — total per-module footprint ~5 lines. **Cross-app rollout note**: Urdu Reading Ladder (M1-M7) + Islamic 15 + Pakistan 8 + Science 6 + alphabets / vocab / math / etc. all inherit the global owl + star rain + mystery box automatically. Their per-module `recordCorrect` wire-up is a mechanical follow-up wave — same 5-line pattern. Modules can opt out by passing `<JuiceLayer hideOwl>` if their own UI competes for that corner. | `components/juice/JuiceProvider.tsx` (new — context + combo state + event broadcasting), `components/juice/OwlCompanion.tsx` (new — persistent corner owl with mood cycling + combo badge + tap-to-wave), `components/juice/ComboMeter.tsx` (new — HUD chip), `components/juice/StarRain.tsx` (new — CSS-only star particles), `components/juice/MysteryBox.tsx` (new — chest + reveal modal with deterministic reward picker), `components/juice/index.tsx` (new — `<JuiceLayer>` provider+overlays wrapper), `app/child/learn/layout.tsx` (wrap all learn pages in JuiceLayer), `app/globals.css` (wt-star-fall + wt-bounce keyframes + universal `data-calm-hide` rule), 7 Reading Ladder pages updated to call `recordCorrect` + mount `<ComboMeter>` (`english/{blend,builder,families,sight,sentence,blanks,stories}/page.tsx`) |
| ✅ **v6.5 Urdu Reading Ladder M4-M7 — Sight Words + Sentence Builder + Fill the Blank + Read-Along Stories (extreme.md pillar §1)** | **Urdu Reading Ladder closed.** Both ladders (English 7/7 + Urdu 7/7) are now live; a Pakistani kid can ride the full bridge from "tap-each-letter" to "read a 3-sentence Urdu story with karaoke" in either language. **KaraokeText extended** with a `lang` prop — when `lang="ur"`, switches from Web Speech API + onboundary to **server-side TTS proxy via `speak()` from speech-utils** + time-based highlight only (proxy audio doesn't expose word boundaries, so always-time-based, default 460ms per word — slightly slower than English's 320 to track typical Nastaliq reading pace). Container flips to `direction: rtl` + `font-urdu` + bigger font (`clamp(1.3rem, 5.5vw, 1.9rem)`) when in Urdu mode. **M4 Sight Words** at `/child/learn/reading/urdu/sight` — 30 highest-frequency Urdu words: pronouns (یہ، وہ، میں، ہم، تم)، particles (سے، پر، کو، کا، کی، کے، تو، بھی، ہی)، interrogatives (کیا، کیوں، کب، کہاں، کون، کیسے)، and copulas (ہے، تھا، اور). Same UX as English M4: hear the word via Urdu TTS + see it big + tap matching word from 4 options. Distractor picker biased to different-first-character. Mastery via `read_sight_ur:{n}`. **M5 Sentence Builder** at `/child/learn/reading/urdu/sentence` — 25 sentences from 3 to 6 words, linear progression. Slot row uses `direction: rtl` so slot 0 sits visually on the right (matching Urdu reading order). Deterministic seeded scramble for the tray. All correct → sentence does `wt-jiggle` + Urdu TTS + English translation reveal. Pakistani-Muslim family flavour: ماں / ابّو / اللّٰہ / پاکستان / قائدِ اعظم / بسم اللّٰہ threaded through ~half the deck. Mastery via `read_sentence_ur:{n}`. **M6 Fill the Blank** at `/child/learn/reading/urdu/blanks` — 30 cloze sentences across 2 stages (20 single-blank + 10 two-blank). Inline rendering uses `direction: rtl` on the wrapping flex container — text spans + inline DropZones flow right-to-left naturally. Word options tray below also RTL. Correct fills lock green; all-correct triggers `wt-jiggle` on whole sentence + Urdu TTS reads completed line + English translation. Mastery via `read_blank_ur:{n}`. **M7 Read-Along Stories** at `/child/learn/reading/urdu/stories` — 5 culturally-themed mini-stories: میری ماں / میری بلّی / ہمارا پاکستان / بسم اللّٰہ / عید کا چاند. Each story flows: intro (big emoji + Urdu title + کہانی-پڑھیں button) → reading (sentence-by-sentence with KaraokeText Urdu karaoke highlighting + English translation below) → questions (2 comprehension Qs per story in Urdu, 4 RTL options, ماشاءاللّٰہ celebration if all correct) → complete. Mastery via `read_story_ur:{n}`. **API**: 4 new `read_*_ur:` prefixes wired (sight / sentence / blank / story). **Urdu hub**: M4-M7 unlocked + progress chips X/30, X/25, X/30, X/5. **The full Reading Ladder pillar is now complete** — 14 modules across English + Urdu, ~600+ unique items total. Fully responsive throughout — RTL layouts on every Urdu drag interaction, Nastaliq font everywhere, all tap targets ≥ 44px, sentences wrap properly on phones. **TTS quality note**: Urdu TTS goes through the existing server-side proxy (`playProxyTTS` from speech-utils); quality depends on proxy backend reachability. | `components/learn/reading/KaraokeText.tsx` (added `lang` prop with Urdu pathway: speak() via proxy + always-time-based highlight + RTL container), `lib/learn/reading/urdu/sight-words.ts` (new — 30 sight words + Urdu-aware distractor picker), `app/child/learn/reading/urdu/sight/page.tsx` (new — Urdu listen-and-pick with RTL options), `lib/learn/reading/urdu/sentences.ts` (new — 25 sentences with bilingual + seeded scramble), `app/child/learn/reading/urdu/sentence/page.tsx` (new — RTL pill drag-drop), `lib/learn/reading/urdu/blanks.ts` (new — 30 RTL cloze sentences across 2 stages), `app/child/learn/reading/urdu/blanks/page.tsx` (new — inline RTL parts + DropZone blanks), `lib/learn/reading/urdu/stories.ts` (new — 5 stories with bilingual sentences + Urdu comprehension Qs), `app/child/learn/reading/urdu/stories/page.tsx` (new — 4-phase Urdu story flow with karaoke), `app/child/learn/reading/urdu/page.tsx` (M4-M7 unlocked + progress chips extended), `app/api/child/learn/trace-attempt/route.ts` (4 new read_*_ur: prefix mappings) |
| ✅ **v6.4 Urdu Reading Ladder M1-M3 — Blend & Read + Word Builder + Word Families (extreme.md pillar §1)** | **First non-Latin Reading Ladder**, parallel to the English column. The big technical bet — Nastaliq positional shaping (letters morph by position when joined) — handled entirely by **Noto Nastaliq Urdu's built-in OpenType GSUB tables**. We render isolated letters as separate spans during the tap phase, then render the connected word as a single string — the browser shapes initial / medial / final / isolated forms automatically. **M1 Blend & Read** at `/child/learn/reading/urdu/blend` — 30 short kid-vocabulary words (آم، گھر، ماں، چاند، پانی، روٹی، بلّی، پھول، کتاب، آنکھ…) across 3 stages: 2-3 letter / 4 letter common / 4-5 letter harder. New **`<UrduLetterBlender>`** component (`components/learn/reading/UrduLetterBlender.tsx`) mirrors the English LetterBlender but with `direction: rtl` layout and `font-urdu` rendering — kid taps each isolated letter (in Nastaliq isolated form), watches them slide inward + fade, then sees the connected word pop in with full ligature shaping. TTS speaks the word via `ur-PK` lang code (server-side proxy). Mastery via `read_blend_ur:{n}`. **M2 Word Builder** at `/child/learn/reading/urdu/builder` — 30 words across same 3 stages. Slot row uses `direction: rtl` so **slot 0 sits visually on the right** (matching Urdu reading order: first letter of word is rightmost on screen). Deterministic seeded scramble for the tray. Slot accepts only the correct letter for that position. All-filled → connected word displays in big Nastaliq + TTS + emoji + English meaning + Urdu-flavoured "say it again" replay. Mastery via `read_build_ur:{n}`. **M3 Word Families** at `/child/learn/reading/urdu/families` — 10 classic Urdu rime families × 4-5 onsets each = ~45 rhymes (ـام: آم/جام/کام/نام/دام · ـال: بال/جال/سال/لال · ـات: رات/بات/ہات/لات · ـاب: آب/خواب/گلاب/کتاب · ـار: بار/کار/نار/غار · ـان: کان/خان/جان/نان/مان · ـول: پھول/گول/بول/جھول · ـوٹی: روٹی/چوٹی/موٹی/سوٹی · ـاند: چاند/ماند/باند/کاند · ـانی: پانی/رانی/دانی/نانی/جانی). Builder row uses RTL so onset slot sits to the right of the rime tile (forming the connected Urdu word in correct reading order). Garden of built rhymes shows below; provider-remount-on-drop pattern from English M3 reused. Mastery via `read_family_ur:{n}`. **New Urdu hub** at `/child/learn/reading/urdu` lists all 7 rungs (M1-M3 live, M4-M7 locked for v6.5). Live progress chips per module. **Reading pillar hub** updated — Urdu tile no longer locked. **API**: `read_blend_ur:` + `read_build_ur:` + `read_family_ur:` prefixes wired (mapped to `reading_urdu_*` module IDs for the badge/dashboard layer). Fully responsive — Urdu letter tiles `clamp(64px, 20vw, 110px)` (slightly bigger than English because Nastaliq glyphs are visually denser), RTL drag layouts on every slot row + tray. **Pakistani-Muslim culturally curated** word list (no rare letters in early stages; words a kid hears at home: ماں / باپ / گھر / روٹی / چاند). | `lib/learn/reading/urdu/blend-words.ts` (new — 30 words with isolated-letter arrays + bilingual + roman transliteration), `components/learn/reading/UrduLetterBlender.tsx` (new — RTL blender with Nastaliq font), `app/child/learn/reading/urdu/blend/page.tsx` (new — keyed CardBody pattern), `lib/learn/reading/urdu/word-builder.ts` (new — 30 builder words + seeded scramble), `app/child/learn/reading/urdu/builder/page.tsx` (new — RTL slot row + Nastaliq drag letters), `lib/learn/reading/urdu/word-families.ts` (new — 10 rime families × 4-5 onsets), `app/child/learn/reading/urdu/families/page.tsx` (new — RTL builder row with rime+onset combination), `app/child/learn/reading/urdu/page.tsx` (new — 7-rung Urdu hub), `app/child/learn/reading/page.tsx` (Urdu tile no longer disabled + footer copy updated), `app/api/child/learn/trace-attempt/route.ts` (3 new read_*_ur: prefix mappings) |
| ✅ **v6.3 Reading Ladder M4 + M7 — Sight Words + Read-Along Stories (extreme.md pillar §1)** | **English Reading Ladder is now complete — all 7 rungs live.** A kid can climb from "tap c-a-t and hear cat" (M1) all the way to "read a 4-sentence story with karaoke highlight and answer comprehension questions" (M7). **M4 Sight Words** at `/child/learn/reading/english/sight` — 50 top Dolch + Fry sight words (the, a, is, was, said, of, you, what, your, will…). UX: TTS speaks the word once on card-mount + the kid sees it big in the centre, then taps the matching word from a 4-option grid (target + 3 deterministically-chosen distractors picked to differ on first letter where possible, so the task can't be solved by just matching shape). Auto-replay button (big circular speaker tile). Wrong picks shake amber, right picks turn green + reveal the example sentence ("The cat sits on the mat."). Mastery via `read_sight:{n}`. **M7 Read-Along Stories** at `/child/learn/reading/english/stories` — 10 Pakistani-Muslim-family-themed mini-stories (3-5 sentences each): My Family, My Cat, The Hen, Mom's Tea, My School, The Big Mango, Our Flag, My Friend Ali, The Bird, Bismillah. Each story flows in 4 phases: **intro** (big emoji + title + "Read story" button) → **reading** (sentences played one at a time with **`<KaraokeText>` karaoke word-highlighting** + Urdu translation beneath) → **questions** (2 comprehension questions per story, 4-option tap, wrong picks shake amber, right picks advance) → **complete** (mastered if every question correct). Mastery via `read_story:{n}`. **New `<KaraokeText>` component** at `components/learn/reading/KaraokeText.tsx` — renders text as space-separated word spans + walks an active-word highlight across them in sync with TTS. Two timing sources tried in order: (1) **Web Speech API `onboundary` event** for near-perfect sync when supported (Chrome / Edge / Firefox); (2) **time-based fallback** at ~320 ms per word for Safari / proxy TTS / browsers whose voice doesn't surface boundaries. Falls back automatically if no boundary event arrives in the first 500 ms after `speak()` starts. Active word scales 1.12 + gets a coloured background; read-already words go grey-ink; un-read words sit in dim grey. Callback ref for `onComplete` so mid-utterance parent re-renders don't restart the timing logic. **API**: `read_sight:` + `read_story:` prefixes wired. **Hub**: M4 + M7 unlocked, progress chips show X/50 + X/10. The Reading Ladder English column is fully shipped (7/7 modules, ~225 unique items across the ladder). Fully responsive — KaraokeText font `clamp(1.1rem, 4.8vw, 1.6rem)`, sight-word target `clamp(2.5rem, 12vw, 4.5rem)`, all tap targets ≥ 44 px. | `lib/learn/reading/english/sight-words.ts` (new — 50 sight words + seeded distractor picker), `app/child/learn/reading/english/sight/page.tsx` (new — listen → tap-the-matching-word card), `lib/learn/reading/english/stories.ts` (new — 10 stories with bilingual sentences + 2 questions each), `components/learn/reading/KaraokeText.tsx` (new — Web Speech onboundary + time-fallback karaoke), `app/child/learn/reading/english/stories/page.tsx` (new — 4-phase story flow: intro / reading / questions / complete with keyed QuestionView for clean reset), `app/child/learn/reading/english/page.tsx` (M4 + M7 unlocked + progress config extended), `app/api/child/learn/trace-attempt/route.ts` (read_sight: + read_story: prefix routing) |
| ✅ **v6.2 Reading Ladder M5 + M6 — Sentence Builder + Fill the Blank (extreme.md pillar §1)** | The **user-requested fill-the-blank module** ships, plus its sibling sentence-builder. Reading Ladder English is now at **5/7 modules live**. **New DragDropArea variant**: `size="pill"` — auto-width rounded pill (`minWidth: clamp(48px, 14vw, 72px)`, height `clamp(36px, 9vw, 48px)`, padding scales with viewport) for word tokens that can't fit in fixed-size letter tiles. Both Draggable + DropZone honour the new variant. **M5 Sentence Builder** at `/child/learn/reading/english/sentence` — 40 sentences from 3-word ("I see cat") to 7-word ("The big black cat is sleeping today"). Linear difficulty progression with theme colour scaling by length (3w green → 4w sky → 5w amber → 6w purple → 7w red). Each card: empty slot row at top, scrambled word bank at bottom, kid drags each word into position. Slot N accepts only `card.words[N]`, so even duplicate words (e.g. two "the"s in "The big black cat is sleeping today") work — each tray item has a unique id but slot-acceptance is by payload. All-slots-filled-correctly → `wt-jiggle` on the whole sentence + Urdu translation reveal + TTS reads the sentence + auto-advance. Mastery via `read_sentence:{n}` keys. Deterministic Fisher-Yates scramble seeded by sentence number so the puzzle stays consistent across refreshes but each sentence shuffles differently. **M6 Fill the Blank** at `/child/learn/reading/english/blanks` — 60 cloze sentences across 3 stages: Stage 1 (30 sentences, 1 blank), Stage 2 (20 sentences, 2 blanks), Stage 3 (10 sentences, 3 blanks). Sentences rendered **inline** — `parts` array interleaves literal text spans with `{blank: N}` markers that become inline DropZones via the new `pill` variant. Word options sit in a tray below. Kid drags each option into its matching blank; correct fills lock green + glow, wrong drops bounce back. All-blanks-correct → entire sentence does the `wt-jiggle` celebration + TTS reads the completed sentence (template + answers stitched together) + Urdu translation reveal. Mastery via `read_blank:{n}` keys. Pakistani-Muslim cultural framing throughout: "We pray to Allah", "Pakistan is my home", "We say Bismillah before food", "Allah loves all kind hearts", "We read Surah Fatiha in our prayer", "Quaid is our leader", "Iqbal wrote famous poems". **API**: `read_sentence:` + `read_blank:` prefixes wired. **Hub**: M5 + M6 unlocked, progress chips show X/40 + X/60. Fully responsive — pill widths scale with viewport, inline sentence wraps on narrow screens, tray pinned to bottom of card so kid never has to scroll. | `components/learn/reading/DragDropArea.tsx` (added `pill` size variant + `whitespace-nowrap` + dynamic className based on size), `lib/learn/reading/english/sentences.ts` (new — 40 sentences with bilingual + deterministic scramble), `app/child/learn/reading/english/sentence/page.tsx` (new — keyed SentenceCard subcomponent), `lib/learn/reading/english/blanks.ts` (new — 60 cloze sentences with parts/answers/options structure), `app/child/learn/reading/english/blanks/page.tsx` (new — inline-text-with-DropZones rendering), `app/child/learn/reading/english/page.tsx` (M5/M6 unlocked + progress config extended), `app/api/child/learn/trace-attempt/route.ts` (read_sentence: + read_blank: prefix routing) |
| ✅ **v6.1 Reading Ladder M2 + M3 — Word Builder + Word Families (extreme.md pillar §1)** | The first **drag-and-drop interactions** ever in WonderTales — shifts the app from "tap-only flashcards" to active manipulation. **New engine**: `components/learn/reading/DragDropArea.tsx` ships `<DragDropProvider>` + `<Draggable>` + `<DropZone>` primitives on Pointer Events (works identically with touch + mouse + stylus). Headline behaviours: draggable lifts off when held (scale 1.12 + shadow grow), follows finger via `position: fixed`, hover-glow on the matching slot, chime + green-tint lock on accepted drop, soft pop + bounce-back on rejected drop. Document-level pointer listeners only attached during active drag (zero idle cost). Slot tracking via `slotsRef` Map + `getBoundingClientRect` per move so reflow / resize is handled correctly. **M2 Word Builder** at `/child/learn/reading/english/builder` — 60 words across 3 difficulty stages: Stage 1 CVC (30 words: cat, hat, bed, pin, hot, sun…), Stage 2 CCVC (15 words with consonant blends: frog, stop, drum, flag…), Stage 3 CVCC (15 words with end-blends: jump, lamp, milk, hand…). Kid sees an emoji clue + empty slot row + scrambled-letter tray below → drags each letter into its correct slot → only the right letter for each position is accepted (others bounce back) → all-letters-placed triggers a `wt-jiggle` celebration on the word + TTS + Urdu translation reveal + auto-advance. Letters scrambled deterministically by word number (a refresh keeps the same puzzle; each word in the deck shuffles differently). Stage chip selector with per-stage X/N progress + 30/15/15 dots strip. Mastery via `read_build:{n}` keys. **M3 Word Families** at `/child/learn/reading/english/families` — 15 rime families × 6 onsets = 90 rhyming words. Each card: fixed rime tile on right ("-at", "-an", "-ip"…), drop slot on left, tray of 6 onset letters below. Kid drags an onset → forms a real word (cat, bat, hat, mat, rat, pat) → word jiggles + TTS speaks it + emoji appears + entry added to a "🌸 Rhyme Garden" at the bottom → onset removed from tray → drop slot resets (provider remount key bumps every drop so the same slot can accept different onsets sequentially). All 6 onsets placed → family mastered. 15 families covering -at -an -ap -ag -ed -en -ig -ip -in -ot -og -un -ug -ill -all. Family-level mastery via `read_family:{n}` keys (15 total, not 90). **Hub updated**: M2 + M3 unlocked, locked "Soon" chips removed, generalised live-count fetcher shows per-tile progress (X/50 for M1, X/60 for M2, X/15 for M3). **API**: `read_build:` → `reading_english_builder`, `read_family:` → `reading_english_families`. Fully responsive — letter / onset tiles `clamp()` size 48-90 px, slot tiles 60-110 px, tap targets ≥ 44 px, vowel + stage chips horizontally-scrollable on narrow screens via `.no-scrollbar`. All juice (wt-pop-in, wt-jiggle, wt-glow-pulse) gated behind `body.calm-mode`. | `components/learn/reading/DragDropArea.tsx` (new — provider + Draggable + DropZone primitives, ~280 lines), `lib/learn/reading/english/word-builder.ts` (new — 60 words, 3 stages, deterministic scramble helper), `app/child/learn/reading/english/builder/page.tsx` (new — keyed BuilderCard subcomponent for per-word state reset), `lib/learn/reading/english/word-families.ts` (new — 15 rimes × 6 onsets), `app/child/learn/reading/english/families/page.tsx` (new — keyed FamilyCard with rhyme garden + provider-remount-on-drop trick), `app/child/learn/reading/english/page.tsx` (M2/M3 unlocked + generalised progress chips), `app/api/child/learn/trace-attempt/route.ts` (read_build: + read_family: prefix routing) |
| ✅ **v6.0 Reading Ladder M1 — Blend & Read (extreme.md pillar §1)** | **New pillar** at `/child/learn/reading`. Closes the bridge between knowing letters and reading stories. Module 1: **Blend & Read** at `/child/learn/reading/english/blend` — 50 CVC words across 5 short-vowel groups (10 each: short-a / e / i / o / u). Each word: kid taps c → a → t one at a time → each letter pulses, plays its name via TTS, and earns a green tick → once all letters are tapped, the LetterBlender auto-runs a 900ms "fuse" animation (letters slide inward + scale-down + opacity dip) → a single full-word tile pops in via `wt-pop-in` keyframe with TTS speaking the blended word → emoji + Urdu translation reveal underneath. Mastery via `read_blend:{n}` keys with 50-word completion certificate. Vowel-group selector chips at top (with per-group X/10 progress), per-group dot strip, "Say it again" replay button, "I read it!" mark-learnt that auto-advances. Pakistani-Muslim culturally curated word list (e.g. *pig* deliberately replaced with *kit* in the short-i group). Full-width responsive — `clamp()` letter sizes scale 60-110 px from phones to tablets, all tap targets ≥ 44 px, vowel chips horizontally-scrollable on narrow screens via new `.no-scrollbar` utility, reveal section stacks vertically below the blender on phones / inline on tablets. Pillar hub `/child/learn/reading` splits English (live) vs Urdu (coming soon). English ladder hub shows all 7 rungs M1..M7 with M1 live + M2..M7 locked with "Soon" chips so kids see the journey ahead. Main `/child/learn` hub gets a new READ tile (red→orange→amber gradient, BookText icon) as the **first** tile so it's the first thing kids see. New CSS keyframes added to `globals.css`: `wt-pop-in` (back-out scale entrance), `wt-jiggle` (correct-answer wiggle, queued for M5/M6), `wt-glow-pulse` (snap success), all gated behind `body.calm-mode` for sensory-sensitive kids. Mastery prefix `read_blend:` → `reading_english_blend` wired in API route. | `lib/learn/reading/english/blend-words.ts` (new — 50 CVC words with Urdu + emoji + vowel-group helpers), `components/learn/reading/LetterBlender.tsx` (new — 3-phase tap → blending → done state machine, responsive `clamp()` sizing, plays letter-name TTS on tap + full word on blend), `app/child/learn/reading/english/blend/page.tsx` (new — vowel-group chip selector + dot strip + LetterBlender + reveal panel + done modal), `app/child/learn/reading/english/page.tsx` (new — 7-rung ladder hub showing live M1 + locked M2-M7), `app/child/learn/reading/page.tsx` (new — pillar hub: English live + Urdu coming-soon), `app/child/learn/page.tsx` (READ tile inserted as first module), `app/api/child/learn/trace-attempt/route.ts` (read_blend: prefix routing), `app/globals.css` (wt-pop-in / wt-jiggle / wt-glow-pulse keyframes + `.no-scrollbar` utility) |
| ✅ **v5.6 Qisas-ul-Anbiya — Stories of the Prophets (Islamic Studies §6)** | Fifteenth Islamic Studies module at `/child/learn/islamic/prophets` — the biggest unfilled gap in the Islamic pillar finally closed. **7-card deck of the most-told prophets in Pakistani Sunni households**, with every story sourced directly from the Qur'an + Sahih hadith and Israeliyat (Jewish/Christian folkloric additions) deliberately avoided per Pakistani Sunni tradition. **(1) Adam AS** — first human, creation from clay, prostration of angels + refusal of Iblis, the tree, tawbah and Allah teaching the words of repentance. Sources: Al-Baqarah 2:30-37, Al-A'raf 7:11-25, Taha 20:115-122. **(2) Nuh AS** — 950 years of dawah, the Ark on dry land, the great flood, animals two-by-two, cleaned-up Earth. Sources: Surah Nuh 71, Hud 11:25-49, Al-Qamar 54:9-15. **(3) Ibrahim AS (Khalilullah)** — breaking the idols + Namrood's fire ("O fire, be cool and safe upon Ibrahim" — Qur'an 21:69) + sacrifice of Ismail AS (replaced by ram → why we do Qurbani every Eid al-Adha) + building the Ka'bah. Sources: Al-An'am 6:74-83, Al-Anbiya 21:51-70, As-Saffat 37:99-111, Al-Baqarah 2:124-129 + Sahih Bukhari 3364. **(4) Yusuf AS** — *Ahsanul Qasas*, the entire Surah Yusuf (12:1-111): the dream of 11 stars, jealous brothers, the well, slavery in Egypt, Zulaikha, prison, king's dream of 7 cows, minister of Egypt, family reunion, "no blame on you today" (12:92). **(5) Musa AS (Kalimullah)** — baby in the Nile basket → Pharaoh's palace → Madyan → Mount Sinai → Allah's direct speech → staff-to-snake + glowing-hand miracles → confrontation with Pharaoh → splitting of the Red Sea. Sources: Taha 20:9-98, Al-Qasas 28:3-46, Ash-Shu'ara 26:10-68. **(6) Isa AS (Jesus)** — miraculous birth to Maryam AS by "Be!" (3:47), speaking from the cradle (19:30), clay birds + healing + raising the dead with Allah's permission, **never crucified — Allah raised him to the heavens** (Qur'an 4:157-158 explicit clarification distinct from Christian belief), will return as a Muslim before Day of Judgement. Sources: Aal Imran 3:42-59, Maryam 19:16-36, An-Nisa 4:157-158, Al-Ma'idah 5:46-47/5:75 + Sahih Muslim 155. **(7) Muhammad ﷺ** — Year of the Elephant 570 CE, *Al-Amin* before prophethood, Cave of Hira + first revelation "Iqra" (Qur'an 96:1) at age 40, Hijrah 622 CE, 23 years of prophethood, *Khaatamun-Nabiyyeen* (Qur'an 33:40), *Rahmatan lil-Alameen* (Qur'an 21:107), passed away 632 CE Madinah, ﷺ on every mention. Sources: Al-Alaq 96:1-5, Al-Ahzab 33:40, Al-Anbiya 21:107 + Sahih Bukhari 3 + Sahih Muslim 2278. Every card carries an Arabic name block in Naskh + English-with-honorific (AS / ﷺ) + Urdu-with-honorific (علیہ السلام / ﷺ) + era anchor chip + scene emoji (ark, fire, well, ocean, etc. — **never a face of the prophet**, per Pakistani Sunni norm) + bilingual story + key lesson + **visible source-citation chips with every Qur'an surah:ayah range and hadith number** so the kid + parent + content reviewer can verify each story directly. Mastery via `prophet:{n}` keys. Hub adds ANBIYA tile (teal-amber gradient, 📜). **Content review pending** — even with authentic primary sources, a qualified Islamic educator should verify the kid-language Urdu summaries before final client release. Translations cross-referenced with Hafiz Ibn Kathir's *Qisas al-Anbiya*, Mufti Taqi Usmani's *Qasas al-Qur'an*, Maulana Ashraf Ali Thanvi's *Anbiya ki Kahaaniyan*, and *Bahishti Zewar*. | `lib/learn/islamic/prophets.ts` (new — 7 prophet stories with full Qur'an citation arrays + Sahih hadith citations + sourcing rules), `app/child/learn/islamic/prophets/page.tsx` (new — flashcard with Arabic-name Naskh display + scene-emoji + sources-chip row), `app/child/learn/islamic/page.tsx` (15th hub tile), `app/api/child/learn/trace-attempt/route.ts` (prophet: prefix → islamic_prophets mapping) |
| ✅ **v5.5 Pakistan / GK — Second Wave: Naghmay + Independence + Currency + Cities (cultural-identity pillar §7)** | Four more Pakistan modules ship — pillar now at **8 tiles**, finally matching the depth Islamic Studies has. **(1) Mili Naghmay** at `/child/learn/pakistan/naghmay` — 5-card flashcard deck of Pakistan's most-sung patriotic anthems: **Pakistan Ka Matlab Kya** (Asghar Sodai 1944 — the founding slogan), **Sohni Dharti** (Shehnaz Begum + Sohail Rana + Masroor Anwar, 1971 — Pakistan's most-beloved post-anthem song), **Dil Dil Pakistan** (Vital Signs / Junaid Jamshed 1987 — ranked #3 in the world by BBC 2003), **Jeevay Jeevay Pakistan** (PTV Children's Chorus + Sohail Rana + Jameeluddin Aali, 1965 — written during the Indo-Pak war), and **Aye Watan Pyare Watan** (1970s PTV classic — *bedaagh chaman* line). Each card carries Urdu lyrics in Nastaliq + roman transliteration kids can sing + English meaning + artist/lyricist/composer/year metadata chips + a kid-friendly "about this song" block. Mastery via `pk_naghma:{n}` keys. **(2) Independence Day** at `/child/learn/pakistan/independence` — 6-card chronological story: Allama Iqbal's Allahabad Address (29 Dec 1930 — first dream), Lahore Resolution / Pakistan Day (23 Mar 1940 — Minar-e-Pakistan grounds, A.K. Fazlul Huq moved the resolution), Quaid's 7-year struggle (1940-1947 — "Ittehad, Yaqeen, Tanzeem"), **14 August 1947** (the day Pakistan was born — fell on 27th Ramadan / Laylatul Qadr), How We Celebrate (flag-hoisting, mosques in green, Mili Naghmay, Pakistan Zindabad), and What it Means for Us (Pakistan as *amanat* — a trust). Each card carries an authentic date chip + kid-friendly Urdu/English story + sourced fun fact. Mastery via `pk_indep:{n}` keys. **(3) Pakistani Currency** at `/child/learn/pakistan/currency` — 7-card walkthrough of the State Bank of Pakistan banknote series and how money works: The Rupee (PKR/Rs/₨ — State Bank issues, Quaid on every note), Coins (Rs 1/2/5/10 — Rs 10 coin has crescent + star), Small Notes (Rs 10 green / Bab-e-Khyber, Rs 20 orange / Mohenjo-Daro 5000-year civilisation, Rs 50 purple / K-2 the world's 2nd-tallest mountain), Big Notes (Rs 100 red / Ziarat Residency, Rs 500 deep-green / Badshahi Mosque, Rs 1000 blue / Islamia College Peshawar), Biggest Note (Rs 5000 / Faisal Mosque — gift from King Faisal), **What Money Is For** (Spend · Save · Share — Islamic *Sadaqa*/*Zakat* framing with **Sahih Bukhari 1419** on "best charity given when you have little"), and Counting Rupees (math practice + lakh/crore vs million/billion). Mastery via `pk_money:{n}` keys. **(4) Famous Cities** at `/child/learn/pakistan/cities` — 8 iconic locations complementing the Provinces module: **Lahore** (Mughal capital, Badshahi Mosque, Minar-e-Pakistan, *"Jine Lahore nai vekhya o jamya nai"*), **Karachi** (largest city, port, Mazar-e-Quaid, City of Lights), **Faisalabad** (Manchester of Pakistan, textile capital, 8-bazaar Ghanta Ghar), **Multan** (City of Saints / Madinat-ul-Awliya, Anwar Ratol mangoes, Bahauddin Zakariya + Shah Rukn-e-Alam shrines), **Sialkot** (world's football capital — made FIFA World Cup 2014/18/22 balls + Allama Iqbal's birthplace 1877), **Rawalpindi** (Pindi — Army GHQ, twin-city of Islamabad), **Murree & Hill Stations** (Galiyat, Naran, Kaghan, Hunza — longevity valley), **Gwadar** (deep-sea port, CPEC, bought from Oman 1958). Mastery via `pk_city:{n}` keys. All 4 modules use the established themed-scrollbar + sticker-X done-modal patterns. Hub gets 4 new tiles. | `lib/learn/pakistan/{naghmay,independence,currency,cities}.ts` (4 new data files), `app/child/learn/pakistan/{naghmay,independence,currency,cities}/page.tsx` (4 new flashcard pages — Naghmay page has a custom lyrics-display block with bilingual Nastaliq+roman+English layout, Currency page surfaces denomination labels in the chip, Cities page surfaces the province as the chip), `app/child/learn/pakistan/page.tsx` (4 new tiles + subtitle/footer updated), `app/api/child/learn/trace-attempt/route.ts` (pk_naghma: + pk_indep: + pk_money: + pk_city: prefix routing) |
| ✅ **v5.4 Science — Second Wave: Plants + Weather (curriculum pillar §8)** | Two more Science modules ship — pillar now at **6 tiles**. **(1) Plants** at `/child/learn/science/plants` — 6-card primer covering the Class 1-3 plant syllabus: Parts of a Plant (roots/stem/leaves/flower/fruit/seed), What Plants Need to Grow (sunlight + water + air + good soil — the 4 essentials), Life Cycle (seed → sprout → plant → flower → fruit → seed again), Types of Plants (trees · shrubs · herbs · climbers · creepers), How Plants Make Food (kid-friendly photosynthesis: sunlight + water + CO₂ = sugar + oxygen, "thank a plant when you breathe"), and **Plants of Pakistan** — the agricultural pillar (wheat as roti, rice, cotton for clothes, mango as national fruit with Sindhri/Chaunsa/Anwar Ratol callouts, sugarcane, maize, jasmine as national flower). Pakistan-specific facts throughout: world's 5th largest mango grower, banyan trees spreading like a small forest, deepest-root fun fact. Mastery via `sci_plant:{n}` keys. **(2) Weather & Seasons** at `/child/learn/science/weather` — 7-card primer covering weather phenomena + Pakistan's seasonal calendar: The Sun (light + heat + drives all weather), Clouds (how vapour becomes a cloud — a cloud's weight in elephants), Rain (water from clouds — paired with the **authentic rain dua "Allahumma sayyiban naafi'an"** from Sahih Bukhari 1032), Wind (warm-air-rises explanation + 408 km/h record), Snow (Pakistani highlands: Murree · Naran · Hunza · Skardu · Khunjerab Pass — Skardu's −20 °C colder than your freezer), Thunder & Lightning (light-faster-than-sound + lightning hotter than the Sun's surface — paired with the **authentic thunder dua "Subhanalladhi yusabbihur-ra'du bi-hamdihi"** from Muwatta Malik), and **Seasons in Pakistan** — Pakistan has 5 seasons not 4 because of the monsoon: Bahar (Feb-Mar), Garmi (Apr-Jun), Mausam-e-Barsat (Jul-Sep), Khazaan (Oct-Nov), Sardiyaan (Dec-Jan). Karachi 40°C vs Skardu 20°C on the same summer day fact. Mastery via `sci_weather:{n}` keys. Both modules use the established themed-scrollbar + sticker-X done-modal patterns. Hub gets PLANTS tile (green-lime gradient, 🌱) + WEATHER tile (sky-amber gradient, 🌦️). | `lib/learn/science/plants.ts` (new — 6 cards with Pakistani agricultural framing), `lib/learn/science/weather.ts` (new — 7 cards incl. rain + thunder duas from Bukhari/Muwatta + Pakistan's 5-season framing), `app/child/learn/science/plants/page.tsx` (new — flashcard), `app/child/learn/science/weather/page.tsx` (new — flashcard), `app/child/learn/science/page.tsx` (PLANTS + WEATHER tiles, subtitle expanded), `app/api/child/learn/trace-attempt/route.ts` (sci_plant: + sci_weather: prefix routing) |
| ✅ **v5.3 Science — First Wave (curriculum pillar §8)** | **Second new pillar** shipped — `/child/learn/science`. 4 foundational Class 1-3 science modules covering the §0 promise of complete curriculum breadth. **(1) My Body** at `/science/body` — 10 cards on body parts: Head, Eyes, Ears, Nose, Mouth & Tongue, Teeth, Hands, Legs & Feet, Heart, Lungs. Each card surfaces what it does, how to care for it, and a "Did you know" fun fact (e.g. brain has 86 billion neurons, heart beats 100,000 times a day, lungs would cover a tennis court if spread flat). **(2) 5 Senses** at `/science/senses` — Sight, Hearing, Smell, Taste, Touch with their primary organs (eyes, ears, nose, tongue, skin), how each works, and a "Try this" experiment per card (close one eye to catch a ball, smell-test blindfolded, etc.). **(3) Solar System** at `/science/solar` — 10 cards: Sun, Mercury, Venus, Earth, Moon, Mars, Jupiter, Saturn, Uranus, Neptune. Each renders a **big circular planet visual** via radial-gradient + inset shadow (gives a 3D sphere look without needing image assets), plus NASA-grade facts (Mercury 88-day year, Jupiter has 95+ moons, Saturn would float in water, Neptune winds 2000 km/h). Pluto omitted (IAU 2006 dwarf planet reclassification). **(4) Animals & Habitats** at `/science/animals` — 7 habitats: Farm, Jungle, Ocean, Desert, Sky, Polar, Pets at Home. Each card renders a **2-3 column grid of 4-5 animals** with emoji + English+Urdu names + one-line fact per animal, then habitat detail. Pakistani-specific notes throughout (Thar Desert, Khunjerab snow leopards, Karachi sea coast, Bukhari 2363 on kindness to pets). All 4 modules use the established themed-scrollbar + sticker-X done-modal patterns. Mastery via `sci_body:` / `sci_sense:` / `sci_solar:` / `sci_animal:` prefixes. **Main learn hub** gets a SCIENCE tile (indigo-emerald gradient, Microscope icon). | `lib/learn/science/{body,senses,solar,animals}.ts` (new — 4 data files, ~30 total cards), `app/child/learn/science/page.tsx` (new — section hub), `app/child/learn/science/{body,senses,solar,animals}/page.tsx` (4 new flashcard pages — solar uses radial-gradient sphere render, animals uses sub-grid of habitat occupants), `app/api/child/learn/trace-attempt/route.ts` (4 new sci_* prefix mappings), `app/child/learn/page.tsx` (SCIENCE tile next to PAKISTAN tile) |
| ✅ **v5.2 Pakistan / GK — First Wave (cultural-identity pillar §7)** | **First new pillar** outside Islamic — `/child/learn/pakistan`. 4 foundational modules covering the §0 promise of Pakistani-family-app cultural content. **(1) Pakistan Flag** — 5-card walkthrough with **inline SVG flag** that highlights the focused area in colour and desaturates the rest, so each card visually shows which part of the flag it's describing: Our Flag (adopted 11 Aug 1947 by Syed Amir-uddin Kedwaii), Green Field (Muslim majority), White Stripe (non-Muslim minorities), Crescent (progress + Muslim Ummah), 5-Pointed Star (light + knowledge). **(2) National Symbols** — 5 cards on Government-of-Pakistan-declared symbols: Markhor (national animal — spiral-horned wild goat, "snake-eater"), Jasmine / چنبیلی (national flower), Deodar / دیودار (national tree — Himalayan cedar), Shaheen / شاہین (national bird — peregrine falcon, fastest animal on Earth, Iqbal's symbol of Muslim youth), Hockey (national sport — Pakistan won 4 Hockey World Cups). Each card carries a kid-friendly "Did you know" fun fact. **(3) Provinces & Capitals** — 7 cards covering Pakistan's full administrative geography: Islamabad (federal capital), Punjab (Lahore — 110M people, "Land of Five Rivers"), Sindh (Karachi — Mohenjo-Daro, ancient Indus Valley), Khyber Pakhtunkhwa (Peshawar — Khyber Pass), Balochistan (Quetta — largest by area, Gwadar port), Gilgit-Baltistan (Gilgit — K2, Hunza), Azad Jammu & Kashmir (Muzaffarabad — Neelum Valley). Each shows a big colour-coded capital pill + famous-for chip. **(4) Heroes of Pakistan** — 3 cards: Quaid-e-Azam Muhammad Ali Jinnah (founder, 25 Dec 1876–11 Sep 1948, motto "Unity, Faith, Discipline"), Allama Muhammad Iqbal (national poet + Mufakkir-e-Pakistan, 9 Nov 1877–21 Apr 1938, with his famous "Khudi" verse), and the **full text of Bachay ki Dua** from Iqbal's *Bang-e-Dara* (1924) — every Pakistani schoolchild memorises this. Card pattern matches Islamic flashcards (themed scrollbar, sticker-X done modal, "Pakistan Zindabad!" celebration with WonderOwl). Mastery via `pk_flag:` / `pk_sym:` / `pk_prov:` / `pk_hero:` prefixes. **Main learn hub** gets a new PAKISTAN tile (green-white flag gradient, Flag icon). | `lib/learn/pakistan/{flag,symbols,provinces,heroes}.ts` (new — 4 data files), `app/child/learn/pakistan/page.tsx` (new — section hub), `app/child/learn/pakistan/{flag,symbols,provinces,heroes}/page.tsx` (4 new flashcard pages + inline SVG `<PakistanFlag>` component with focus-area highlighting), `app/api/child/learn/trace-attempt/route.ts` (4 new prefix mappings), `app/child/learn/page.tsx` (PAKISTAN tile next to ISLAMIAT tile) |
| ✅ **v5.1 Halal & Haram + Tajweed Basics** | Two more Islamic Studies modules — hub at **14 tiles**. **(1) Halal & Haram** at `/child/learn/islamic/halal-haram` — 12-card flashcard deck (6 halal + 6 haram) covering everyday food/drink rulings every Pakistani Sunni kid needs to internalise: halal-slaughtered meat (Bismillah/Bukhari 5499), fish (Qur'an 5:96), fruits & vegetables (Qur'an 2:168), milk & dairy (Qur'an 16:66), eggs, halal sweets — vs pork (Qur'an 5:3, 6:145, 16:115), alcohol & intoxicants (Qur'an 5:90), carrion (Qur'an 5:3), blood (Qur'an 5:3), animals with fangs/talons (Sahih Muslim 1933-1934), non-halal gelatin candy. Each card surfaces a huge **status pill** ("Halal · حلال" in green with check icon, or "Haram · حرام" in red with X icon) so the kid sees the verdict instantly, then a kid-friendly "why" in Urdu + English plus the source-citation chip. Theme colour switches per card (green for halal cards, red for haram). Mastery via `hh:{n}` keys. **(2) Tajweed Basics** at `/child/learn/islamic/tajweed` — 5-card primer on the 4 fundamental Tajweed rules with **colour-coded examples pulled directly from the Surah Memoriser surahs** the kid already knows: **Intro** (teal) explaining what Tajweed is, **Madd** (red) elongation with example "الْعَالَمِيْنَ" from Surah al-Fatiha 1:2, **Ghunnah** (green) nasal sound with example "اِنَّا" from Surah al-Kauthar 108:1 (shaddah on noon), **Shaddah** (blue) doubled consonant with example "الرَّحْمٰنِ" from Surah al-Fatiha 1:3, **Qalqalah** (purple) bouncing sound with example "وَقَبَ" from Surah al-Falaq 113:3. Colours match the Madinah Mushaf Tajweed edition (Dar al-Maarifah Damascus) — the standard Tajweed-coloured Qur'an printed in Pakistan. Each example renders the full phrase with the rule's part highlighted in the rule's theme colour + bold via a `<ColoredArabic>` component. Done modal links to the Surah Memoriser so the kid can immediately practice spotting the rules on full surahs. Mastery via `tjwd:{n}` keys. Hub adds HALAL tile (green-coral gradient, ✅) + TAJWEED tile (multi-colour Madinah Mushaf gradient, 🎨). | `lib/learn/islamic/halal-haram.ts` (new — 12 items with sources), `app/child/learn/islamic/halal-haram/page.tsx` (new — flashcard with huge halal/haram status pill), `lib/learn/islamic/tajweed.ts` (new — 5 rules with hand-picked examples from existing Surah Memoriser surahs), `app/child/learn/islamic/tajweed/page.tsx` (new — flashcard + ColoredArabic component for highlighted Tajweed examples), `app/child/learn/islamic/page.tsx` (13th + 14th hub tiles), `app/api/child/learn/trace-attempt/route.ts` (hh: + tjwd: prefix routing) |
| ✅ **v5.0 Foundations of Iman + Namaz Rakats (with Nafl)** | Twelfth Islamic Studies module under `/child/learn/islamic/foundations`. 13-card bundle: **4 famous Angels** (Jibrail · Mikail · Israfil · Izrail), **4 Heavenly Books** (Tawrah → Musa AS; Zaboor → Dawud AS; Injeel → Isa AS; Qur'an → Muhammad ﷺ), and **5 Daily Prayers with full Hanafi rakat breakdowns including Nafl**: Fajr 2 Sunnah + 2 Fard = **4 total** (no Nafl — Makruh time); Zuhr 4 Sunnah + 4 Fard + 2 Sunnah + 2 Nafl = **12 total** (10 emphasized); Asr 4 Sunnah Ghair + 4 Fard = **8 total** (4 emphasized — no Nafl, Makruh time); Maghrib 3 Fard + 2 Sunnah + 2 Nafl = **7 total** (5 emphasized); Isha 4 Sunnah Ghair + 4 Fard + 2 Sunnah + 2 Nafl + 3 Witr Wajib + 2 Nafl-after-Witr = **17 total** (9 emphasized). Custom **RakatTable** component renders each prayer's full breakdown as a row of mini-pills in standard recitation order; emphasized segments (Sunnah Muakkadah / Fard / Witr) render with solid white background, optional segments (Sunnah Ghair Muakkadah / Nafl) render with **dashed border** so the kid visually distinguishes "must-pray" vs "recommended". Empty segments are hidden (Asr's card shows just 2 pills, Isha's shows 6). Two totals printed below the pills: "Must-pray: N" (emphasized) and "Full: N" (full Hanafi count). Each prayer card also surfaces its time window (Urdu + English). Sources cross-referenced with *Bahishti Zewar* Namaz chapter + Mufti Taqi Usmani's *Namaz ke Masaa'il*. Mastery via `fdn:{n}` keys. Hub adds BASICS tile (cyan-blue gradient, 📚 emoji). | `lib/learn/islamic/foundations.ts` (new — 13 cards with rakats: sunnahBefore/sunnahGhairBefore/fard/sunnahAfter/nafl/witr/naflAfterWitr/totalEmphasized/totalFull), `app/child/learn/islamic/foundations/page.tsx` (new — flashcard deck + RakatTable with emphasized/optional visual distinction), `app/child/learn/islamic/page.tsx` (12th hub tile), `app/api/child/learn/trace-attempt/route.ts` (fdn: prefix routing) |
| ✅ **v4.9 Hadith for Kids — 20 authenticated short hadith** | Eleventh Islamic Studies module under `/child/learn/islamic/hadith`. 20-card deck bundling the most-taught short hadith for Pakistani Sunni kids, every single one **authenticated against the highest-authority Sunni collections**: Sahih Bukhari, Sahih Muslim, the four Sunan (Abi Dawud / Tirmidhi / Nasai / Ibn Majah), Muwatta Malik, with one Hasan-graded entry from Tabarani (al-Albani's Silsilah Sahihah 426). **No weak (Da'if) hadith ship in the deck** — every card carries a Sahih or Hasan grade chip visible to the kid + parent + content reviewer. 4 categories × 5 cards: **Iman / Faith & Worship** (Cleanliness is half of faith — Muslim 223 · Prayer is light — Muslim 223 · Dua is the essence of worship — Tirmidhi 2969 · Religion is easy — Bukhari 39 · Modesty is from faith — Bukhari 9), **Akhlaq / Character** (Your smile is charity — Tirmidhi 1956 · Best is best to family — Tirmidhi 3895 · Mercy to young + respect to elders — Tirmidhi 1920 · Speak good or stay silent — Bukhari 6018 · Show mercy on earth, receive it from heaven — Tirmidhi 1924), **Adab / Daily Life** (Spread the salam — Muslim 54 · Eat with right hand — Muslim 2020 · Drink in three sips — Bukhari 5631 · Miswak purifies — Nasai 5 · Giving hand better than receiving — Bukhari 1429), **Hikmah / Wisdom** (Seeking knowledge is obligation — Ibn Majah 224 · Be mindful of Allah He protects — Tirmidhi 2516 · Best people benefit others — Tabarani 5787 · No harm to self or others — Ibn Majah 2340 · Three signs of hypocrite — Bukhari 33). Every card carries: full Arabic with tashkeel (Amiri Naskh), roman, Urdu translation, English translation, **kid-friendly context block** ("بچوں کے لیے" / "What this means for me" — concrete examples of how to live it), source citation chip with hadith number + narrating Sahabi RA, and the Sahih/Hasan grade chip. Translations cross-referenced with Imam Nawawi's *Riyad-us-Saliheen* + *Bahishti Zewar*. Mastery via `hadith:{n}` keys. Hub adds HADITH tile (teal-gold gradient, 📜). | `lib/learn/islamic/hadith.ts` (new — 20 hadith with authenticity grades + categorisation), `app/child/learn/islamic/hadith/page.tsx` (new — flashcard deck with grade chip), `app/child/learn/islamic/page.tsx` (11th hub tile), `app/api/child/learn/trace-attempt/route.ts` (hadith: prefix routing) |
| ✅ **v4.8 Akhlaq & Adab — character and manners** | Tenth Islamic Studies module under `/child/learn/islamic/akhlaq-adab`. 12-card flashcard deck bundling Islam's two-fold ethics framework: **Akhlaq** (inner virtues, 8 cards — Kindness/Rifq, Truthfulness/Sidq, Honesty/Amanah, Respect for Parents/Birr al-Walidain, Patience/Sabr, Gratitude/Shukr, Sharing, Forgiveness/Afw) + **Adab** (outer manners, 4 cards — Adab-e-Salam how to greet, Adab-e-Khaana eating manners with Umar ibn Abi Salama's hadith on Bismillah/right-hand/eat-from-near, Adab-e-Masjid entry+exit duas with right/left foot, Adab-e-Sona sleep dua + right-side Sunnah). Every card carries: big emoji, Urdu title, English title + short definition, **short authentic Arabic Hadith/Qur'an quote** in Amiri Naskh with Urdu translation (so the kid memorises one direct phrase per virtue — *Innallaha yuhibbur-rifq* for Kindness, *Innas-sidqa yahdee ilal-birr* for Truthfulness, *Innallaha ma'as-sabireen* for Patience, etc.), kid-friendly "why this matters" explainer in both languages, and a **source-citation chip**: Sahih Bukhari 6927 + Muslim 2593 (Aisha RA, kindness), Bukhari 6094 + Muslim 2607 (Ibn Mas'ud RA, truthfulness), Abu Dawud 3535 + Tirmidhi 1264 (Abu Hurairah RA, honesty), Qur'an 17:23-24 + Bukhari 5971 (parents), Qur'an 2:153 (patience), Qur'an 14:7 + Abu Dawud 4811 (gratitude), Bukhari 13 + Muslim 45 (Anas RA, sharing), Qur'an 2:237 (forgiveness), Bukhari 6234 + Muslim 2160 (salam), Bukhari 5376 + Muslim 2022 (eating), Muslim 713 (mosque), Bukhari 6314 + Muslim 2710 (sleep). Source meanings cross-referenced with Imam Nawawi's *Riyad-us-Saliheen*, Mufti Taqi Usmani's *Islami Akhlaq*, and *Bahishti Zewar*. Category-aware progress dots + section chip ("Akhlaq 3 of 8" / "Adab 2 of 4") so the kid sees they're moving from inner virtues to outer manners. Mastery via `akhlaq:{n}` keys. Hub adds AKHLAQ tile (pink gradient, 💝 emoji). | `lib/learn/islamic/akhlaq-adab.ts` (new — 12 teachings + sources), `app/child/learn/islamic/akhlaq-adab/page.tsx` (new — flashcard deck), `app/child/learn/islamic/page.tsx` (10th hub tile), `app/api/child/learn/trace-attempt/route.ts` (akhlaq: prefix routing) |
| ✅ **v4.7 Surah Memoriser + Iman & Arkan** | Two more Islamic Studies modules — hub now at **9 tiles**. **(1) Surah Memoriser** at `/child/learn/islamic/surahs` — the standard Pakistani-school short surah set every kid memorises in KG to Class 2: Fatiha (#1, 7 ayahs), Ikhlas (#112, 4 ayahs), Falaq (#113, 5 ayahs), Naas (#114, 6 ayahs), Kafirun (#109, 6 ayahs), Asr (#103, 3 ayahs), Kauthar (#108, 3 ayahs) — 7 surahs in pedagogical order (Fatiha first because it's recited every rakat, Kauthar last because it's the shortest 3-ayah closer). Arabic text rendered from the **Mushaf Madinah** standard rasm in Amiri Naskh with full tashkeel. Per-ayah structure: each ayah shown with its number badge, full Arabic, and roman transliteration underneath. Below the ayah block: full Urdu translation + full English translation + a "Why this surah" callout citing the specific Hadith proof (Sahih Bukhari 756 for Fatiha's centrality, Bukhari 5013 for Ikhlas = 1/3 of Qur'an, Tirmidhi 2902 for Mu'awwidhatan as protection surahs, Muslim 726 for Kafirun in Fajr sunnah, Imam Shafi'i's saying for Asr). Gallery layout (2-col tile grid) → tap → portal modal with the full ayah-by-ayah deck → "I memorised this surah!" CTA → auto-advance to next un-mastered surah. Mastery via `surah:{n}` keys (n = Qur'anic surah number). **(2) Iman & Arkan** at `/child/learn/islamic/iman-arkan` — the foundational creed bundled: **5 Pillars of Islam** (Shahadah → Salah → Zakat → Saum → Hajj) + **6 Articles of Faith** (belief in Allah → Angels → Books → Messengers → Day of Judgement → Qadr). 11-card flashcard deck following Kalimas/Duas pattern. Source: **Hadith of Jibril** (Sahih Bukhari 50 / Sahih Muslim 8 — Jibreel AS asked the Prophet ﷺ to define Islam, Iman, and Ihsan); the Pillars' "Islam is built on five" comes from Sahih Bukhari 8 / Muslim 16 (Ibn Umar RA). Each card: big emoji, Urdu title (e.g. شہادت / نماز / زکات / روزہ / حج / اللہ پر ایمان / فرشتوں پر ایمان…), English title + short definition, Arabic phrase where applicable (Shahadah text rendered in Amiri Naskh), Urdu + English "what to do / what to believe" explainer, **source citation chip** so the kid + parent see this isn't invented. After all 11 → done modal shows the **Iman-e-Mufassal recitation** (the standard one-sentence Pakistani-Madrasa Arabic statement combining all 6 articles) as the celebration moment with Urdu translation. Mastery via `iman:{n}` keys. Hub additions: SURAH tile (teal gradient, 📖) and AQAID tile (blue gradient, ✨). API route adds `surah:` → `islamic_surah` and `iman:` → `islamic_iman`. | `lib/learn/islamic/surahs.ts` (new — 7 surahs, ayah-by-ayah, translations + per-surah Hadith proofs), `app/child/learn/islamic/surahs/page.tsx` (new — gallery + ayah-by-ayah modal), `lib/learn/islamic/iman-arkan.ts` (new — 11 teachings + Iman-e-Mufassal recitation, Hadith of Jibril sourced), `app/child/learn/islamic/iman-arkan/page.tsx` (new — flashcard deck + Iman-e-Mufassal done modal), `app/child/learn/islamic/page.tsx` (8th + 9th hub tiles), `app/api/child/learn/trace-attempt/route.ts` (surah: + iman: prefix routing) |
| ✅ **v4.6.1 Namaz Recitations + Salah illustration swap** | Seventh Islamic Studies module + visual upgrade to module 6. **(1) Namaz Recitations** at `/child/learn/islamic/namaz-recitations` — 11-item flashcard deck covering **every Arabic phrase** a Pakistani Sunni kid recites in a single rakat, in order: Sana (Subhanaka), Ta'awwuz, Tasmiya, Ruku tasbeeh, Tasmee + Tahmeed (Qaumah), Sajda tasbeeh, Jalsa dua, **full Tashahhud (At-Tahiyyat)** with all four clauses, **Durood-e-Ibrahimi** (both salli and barik halves), **Dua after Durood** (Abu Bakr Siddiq RA's dua taught by the Prophet ﷺ — *Allahumma inni zalamtu nafsi…*), and Salam. Each card carries the hadith citation as a visible footer chip — kid (and parent reviewing) sees this isn't invented: Sahih Bukhari 831 + Muslim 402 for Tashahhud, Bukhari 3370 + 6357 for Durood, Bukhari 834 for Abu Bakr's dua, Abu Dawud 776 / Tirmidhi 243 for Sana, etc. Each card also shows a "In: {position}" badge cross-referencing the Salah Positions module so the kid knows WHEN in the rakat each phrase is said. Mastery via `recite:{n}` keys (route updated). Card pattern matches Kalimas/Duas: prev/next nav with persistent Home button, progress dots, auto-advance, column-stacked ماشاءاللہ done modal with pink section-escape. Translations cross-referenced with Mufti Taqi Usmani's *Namaz ke Masaa'il* + *Bahishti Zewar*. **(2) Salah Positions illustration swap** — the v4.6 hand-drawn SVG silhouettes (Sajda blob, floating Ruku rectangle — they didn't read as humans) replaced with **commissioned PNG illustrations** in `public/illustrations/salah/`: Takbir, Qiyam, Ruku, Qaumah, Sajdah, Tashahhud, Salam. Bumped from 6 → **7 positions** (added Qaumah, the brief stand-up between Ruku and Sajda where the worshipper says Sami'Allahu liman hamidah / Rabbana lakal hamd — pedagogically essential, was missing from v4.6). Each illustration sits inside a soft radial halo tinted with the position's theme colour. Hub now has 7 tiles. | `lib/learn/islamic/namaz-recitations.ts` (new — 11 hadith-sourced recitations + source citations), `app/child/learn/islamic/namaz-recitations/page.tsx` (new — flashcard deck with position cross-reference + source-citation chip), `lib/learn/islamic/salah.ts` (rewrite — 7 positions, image filenames replace `figure` key), `app/child/learn/islamic/salah/page.tsx` (PNG `<Image>` with radial-halo container; ~250 lines of SVG figure code stripped), `app/child/learn/islamic/page.tsx` (7th hub tile — RECITE, amber gradient, 📿), `app/api/child/learn/trace-attempt/route.ts` (recite: prefix routing) |
| ✅ **v4.6 Wudu trainer + Salah position cards** | Two more Islamic Studies modules shipped — hub now at 6 tiles. **(1) Wudu trainer** at `/child/learn/islamic/wudu` — the **standard Hanafi 9-step sequence** (niyyah → hands → mouth → nose → face → arms → head wipe → ears → feet) walked through one card at a time. Sources cross-referenced with Mufti Taqi Usmani's *Islami Zindagi*, Mufti Muhammad Shafi's *Ma'arif-ul-Quran* (wudu chapters), and the *Bahishti Zewar* wudu manual. Each step card carries a fiqhi-status badge (`FARD` red pill / `SUNNAH` teal pill) so the kid (and parent reading along) sees which acts are obligatory vs recommended. Step-progress dots up top show all 9 — current highlighted, completed get a green check, future steps locked with a lock badge (kid can't skip ahead). Card content: big emoji (👐 💧 👃 😊 💪 ☝️ 👂 🦶) wreathed in a decorative SVG water-ripple (3 concentric circles + 4 droplets matching the step's theme colour), Urdu instruction block in Nastaliq, English instruction, "I did this step" CTA. Repeat counts shown next to each title ("3 times each" for arms/feet, "Once" for head/ears). Auto-advances on tap. After all 9 done → portal modal fires with **WonderOwl** + ماشاءاللہ + the **authentic post-wudu dua** (Sahih Muslim 234 long version + Tirmidhi 55 "Allahumma j'alni minat-tawwabeen…" supplement) in big Amiri Naskh with Urdu translation. **(2) Salah position cards** at `/child/learn/islamic/salah` — **6 rakat positions** (the user asked for 4 but we added Takbeer-e-Tahreema and Salam so a complete prayer cycle reads end-to-end). For each position the card shows: a **custom-drawn SVG silhouette** of a child in the correct posture (cream prayer mat + white prayer cap + coloured robe matching the position's theme; 6 unique poses — hands raised to ears for Takbeer, folded below navel Hanafi-style for Qiyam, 90° bend for Ruku, curled hump with forehead on mat for Sajda, sitting on folded legs with index finger pointing for Qa'da, head turned right with motion lines for Salam), the **authentic Arabic tasbeeh / phrase** recited in that position with full tashkeel (Allahu Akbar / Bismillah-Fatiha / Subhana Rabbiyal Azeem / Subhana Rabbiyal A'laa / At-tahiyyat / Assalamu alaikum wa rahmatullah), Urdu meaning + English meaning, and a "how to" instruction block. Flashcard pattern matches Kalimas/Duas — prev/next nav, "I learnt this!" CTA, auto-advance, progress dots, Home button in nav row, column-stacked done modal with pink section-escape. Mastery via `salah:{n}` keys. Hub additions: WUDU tile (cyan-aqua gradient, 💧 emoji) and SALAH tile (red gradient, 🕌 emoji). API route adds `wudu:` → `islamic_wudu` and `salah:` → `islamic_salah` namespace routing. | `lib/learn/islamic/wudu.ts` (new — 9 Hanafi steps + authentic post-wudu dua), `lib/learn/islamic/salah.ts` (new — 6 positions + authentic tasbeehat), `app/child/learn/islamic/wudu/page.tsx` (new — step-by-step trainer with SVG water-ripple + WonderOwl dua modal), `app/child/learn/islamic/salah/page.tsx` (new — flashcard deck + 6 custom SVG stick-figure components: FigureTakbeer/Qiyam/Ruku/Sajda/Qada/Salam, all rendering on a shared PrayerMat base), `app/child/learn/islamic/page.tsx` (5th + 6th hub tiles), `app/api/child/learn/trace-attempt/route.ts` (wudu: + salah: prefix routing) |
| ✅ **v4.5 Asma-ul-Husna — 99 Names of Allah** | Fourth Islamic Studies module under `/child/learn/islamic/asma-ul-husna`. Source: **Tirmidhi narration (Jami` at-Tirmidhi 3507)** — the standard 99-Names list taught in Pakistani Sunni schools and printed at the back of most Madani Qaida / Islamiat textbooks. Urdu meanings cross-referenced with Mufti Taqi Usmani's *Asma-e-Husna Sharah* (Maktaba Ma'arif-ul-Quran) — the most widely circulated Pakistani Urdu commentary. **Progressive unlock UX**: the 99 names are split into 9 stages of 11 — kid only sees one stage at a time so the 99-tile wall never overwhelms. Stage tabs at the top of the page (9 colour-coded chips) show the journey: current is highlighted with its gradient, completed stages get a green check, locked stages are dimmed with a lock badge. Tapping an unlocked stage jumps to it; the page auto-routes to the first incomplete stage on entry so re-opening doesn't dump the kid back at Set 1. Each tile shows the Arabic name (Amiri Naskh with full tashkeel), the Urdu meaning underneath, and the position number 1..99 in the stage's theme colour. Tap a tile → portal modal with the big Arabic, romanised pronunciation, Urdu meaning block, English meaning block, and an "I learnt this!" CTA that records mastery and auto-advances to the next un-mastered name in the stage. When all 11 in a stage are mastered → stage-complete celebration with WonderOwl + Mashallah (Urdu script) + Continue / Back-to-section column-stacked buttons. When all 99 are mastered → grand celebration modal with 5 sparkles + "Review the names" + Back-to-section. Mastery flows through the existing `/api/child/learn/trace-attempt` endpoint with `asma:{n}` keys (n = 1..99) — namespace prevents digit collisions with the "numbers" module, route updated to map the prefix to `islamic_asma` for the badge engine. Hub tile added (purple-pink gradient, ASMA badge, ✨ emoji). | `lib/learn/islamic/asma-ul-husna.ts` (new — 99 names + 9 stages + masteryKey helper, Tirmidhi list), `app/child/learn/islamic/asma-ul-husna/page.tsx` (new — stage tabs + 11-tile grid + 3 portal modals: learn / stage-done / all-done), `app/child/learn/islamic/page.tsx` (4th tile), `app/api/child/learn/trace-attempt/route.ts` (asma: prefix → islamic_asma module mapping) |
| ✅ **v4 Islamic Studies — first wave** | Three Islamic Studies modules launched under a new `/child/learn/islamic` hub. Added **Noto Naskh Arabic** webfont via `next/font/google` (`--font-arabic` / `.font-arabic` Tailwind utility) — Naskh is the standard Qaida / Qur'anic typeface; Nastaliq (used for Urdu) would feel wrong here. **(1) Arabic Qaida** at `/child/learn/islamic/qaida` — 29 Arabic letters (ا..ي + ء hamza) in standard Madani Qaida order. Grid renders RTL like a real Qaida book; tap a letter → portal modal with the big Naskh glyph, romanised name (Alif, Ba, Ta…), Listen button (Urdu-language TTS pronouncing the letter name), and "I learnt this!" CTA. Mastery flows through existing `/api/child/learn/trace-attempt` (3 stars, 100 score) so the same sticker book / parent dashboard / badge engine rails light up. Auto-advances to the next un-mastered letter. Confetti on first mastery flip. **(2) Six Kalimas** at `/child/learn/islamic/kalimas` — flashcard deck with: Kalima Tayyab, Shahadat, Tamjeed, Tauheed, Astaghfar, Rad-e-Kufr. Each card shows English title + Urdu title (کلمہ طیّبہ etc), Arabic text with full tashkeel (diacritics), romanised pronunciation, Urdu translation, English translation. Two Listen pills per card: yellow "Listen — Arabic" (recites the Arabic), pink اردو (reads the Urdu meaning). Progress dots, prev/next nav, "I learnt them all!" CTA on the last card → records mastery for all 6. **(3) Daily Duas** at `/child/learn/islamic/duas` — 12 most-used in a Pakistani household: before/after eating, before sleeping, after waking, going out, entering home, before studying, for parents, before travel, after drinking, sneezing, for goodness. Each card opens with the "when to say it" moment emoji (🍽️ 🌙 ☀️ 🚪…) + English + Urdu title, then Arabic + roman + meanings + Listen buttons. Per-dua "I learnt this!" auto-advances. Celebrates after all 12 learnt. Hub footer disclaimer: content review by qualified educator recommended before classroom use. "Islamic Studies" tile added to Learning Hub (teal-gold gradient, اسلامیات badge). **Content review pending**: §15 high-risk note — widely-accepted standard versions used, but a qualified Pakistani Sunni educator should review before final client release. Surah memoriser + Wudu/Salah trainer + Prophets' stories + Asma-ul-Husna 99 Names queued v4.5. | `app/layout.tsx` (Noto Naskh Arabic webfont), `app/globals.css` (--font-arabic var + .font-arabic utility), `lib/learn/islamic/qaida.ts` (new — 29 letters), `lib/learn/islamic/kalimas.ts` (new — 6 Kalimas), `lib/learn/islamic/duas.ts` (new — 12 duas), `app/child/learn/islamic/page.tsx` (new — hub), `app/child/learn/islamic/qaida/page.tsx` (new — 29-tile recognition flow), `app/child/learn/islamic/kalimas/page.tsx` (new — flashcard deck), `app/child/learn/islamic/duas/page.tsx` (new — flashcard deck), `app/child/learn/page.tsx` (Islamic Studies tile) |
| ✅ **v3.5c Math — number sense + Urdu integration** | Three more math modules added — math pillar now at 13 tiles. **(1) Counting in Urdu** at `/child/learn/math/urdu-counting` — Urdu number names 1-20 via the v2 vocab-style flashcard pattern. 20-tile learn grid (tap any number to hear its Urdu pronunciation: ek, do, teen, chaar, paanch, chha, saat, aath, nau, das, gyaarah, baarah, terah, chaudah, pandrah, solah, satrah, atharah, unees, bees) + 10-question quiz where the kid hears an Urdu number and picks the matching digit. New `lib/learn/math/urdu-numbers.ts` data file with `urdu` (Nastaliq), `roman` (pronunciation hint), and `tts` (Urdu TTS text — uses Western digits for the spoken side so the do-chashmi he in "آٹھ" doesn't get mispronounced as "aaah", same v3 chant fix). **(2) Number Line** at `/child/learn/math/number-line` — visual position drill, 3 levels: 0..10 (every-1 ticks), 0..20 (every-1 ticks), 0..100 (every-5 ticks with every-10 labelled — the realistic Class 2 estimate-between-marked-numbers practice). SVG number line with adaptive tick density, downward yellow chevron arrow with vertical dashed guide line to the target, kid picks the value from 4 options. **(3) Skip Counting** at `/child/learn/math/skip-count` — pattern completion in 2s, 5s, 10s. 5-cell sequence with one cell hidden as "?", kid finds the missing number. "+step" hints between cells reinforce the rhythm. Missing position is random (not always last) so the kid actually has to read the pattern direction. Distractors include adjacent-cell value (very tempting), off-by-step, off-by-one. All three: vertical-centred on mobile/tablet, portal-modal done screens with reset-on-leave, Play again + Change level/step + Back to Math buttons. | `lib/learn/math/urdu-numbers.ts` (new — 20 Urdu number records), `app/child/learn/math/urdu-counting/page.tsx` (new — learn grid + quiz), `app/child/learn/math/number-line/page.tsx` (new — SVG number line renderer), `app/child/learn/math/skip-count/page.tsx` (new — sequence strip with missing cell), `app/child/learn/math/page.tsx` (3 new tiles) |
| ✅ **v3.5b Math depth completion** | Three more math modules added to bring the math pillar to 10 tiles total. **(1) Tick Tock Clock** at `/child/learn/math/clock` — three levels (whole hours / half hours / quarter hours). Renders a real SVG analog clock with proper tick marks, hour numbers, and TWO hands: hour hand offset proportionally to the minute so 3:30 shows the hour hand half-way between 3 and 4 (real-clock behaviour kids need to learn). Kid sees the clock, picks the matching digital time from 4 options. Distractors: hour/minute swap, off-by-one hour, same hour different minute — the realistic kid mistakes. **(2) Roti Fractions** at `/child/learn/math/fractions` — visual fraction recognition using a Pakistani **roti** (round flatbread every kid knows from dinner) instead of a generic pizza. SVG circle divided into N equal sectors with the filled portion shaded golden-brown (`#D4A574`) over an outer crust ring; unfilled slices shown in off-white dough colour. Three levels: halves only / quarters / thirds-fifths-sixths-eighths. Kid identifies the visible fraction; distractors include inverted (5/4 instead of 4/5) and off-by-one numerator/denominator. **(3) Block Numbers** at `/child/learn/math/place-value` — Pakistani-school MAB-style place-value blocks. Hundreds = 10×10 flat squares (purple), tens = vertical bars of 10 cubes (blue), ones = single cubes (yellow) — three distinct colours so kids associate each column with its place-value identity. Place-value labels (Hundreds · Tens · Ones) shown under the blocks with the digit count. Three levels: 2-digit (tens+ones), 3-digit (h+t+o), tricky-zeros (305, 410, 700 — the case where kids forget the empty column). Distractors include digit-swap (247 → 274) and missing-zero compression (305 → 35). All three modules: vertical-centred on mobile/tablet, portal-modal done screens with reset-on-leave (`setDone(false); setStage("picker")` to avoid the v3.5 modal-overlay-on-picker bug), Play again + Change level + Back to Math buttons in the done modal. Math hub now shows 10 tiles. | `app/child/learn/math/clock/page.tsx` (new — SVG analog clock renderer), `app/child/learn/math/fractions/page.tsx` (new — roti pie chart renderer), `app/child/learn/math/place-value/page.tsx` (new — MAB block renderer), `app/child/learn/math/page.tsx` (3 new tiles) |
| ✅ **v3.5 hardening** | (1) **Even/Odd intro stage** — drill previously went straight to "Is N even or odd?" assuming the concept was known; bad UX for first-timer kids. New explainer cards show paired-dot visualisations for evens (2/4/6, all dots pair up) vs orphan-dot for odds (1/3/5, one red leftover), plus a "Quick trick: last digit is 0·2·4·6·8 → even" hint, then an "I'm ready!" CTA into the drill. Mid-drill "Help me" button in the header returns to the intro. (2) **Even/Odd done text fix** — "Pair-finder pro!" was off-topic for the drill name; replaced with "Even-Odd expert!" / "Great work!" / "Almost — try once more!" by star tier. (3) **Back to Math** button added to every math drill's done modal — Pahaday, Add, Subtract, Money now have 3-button rows (Play again · Change level · Back to Math); Count, Compare, Even/Odd have 2 (Play again · Back to Math). (4) **Modal-overlay-on-picker bug** — Add/Subtract/Money's "Change level" was setting stage to "picker" but not resetting `done`, so the done modal stayed mounted on top of the picker until a new level was tapped. Fix: `setDone(false)` BEFORE `setStage("picker")` in the same callback (also fires correctly when the kid taps the X close or the modal backdrop, since both routes call the same `onChangeLevel`). | `app/child/learn/math/even-odd/page.tsx` (intro stage + done copy), `app/child/learn/math/{pahaday,add,subtract,money,count,compare}/page.tsx` (Back to Math buttons), `app/child/learn/math/{add,subtract,money}/page.tsx` (modal-close fix) |
| ✅ **v3.5 Math depth — first wave** | Four new math modules added to `/child/learn/math` alongside the v3 trio. **(1) Adding Magic** at `/child/learn/math/add` — three-level addition drill: easy (1-digit + 1-digit, no carry), medium (2-digit + 1-digit, sometimes carry), hard (2-digit + 2-digit with carry). Visual dot-clusters on easy so kids can literally count the addends; digits-only on medium/hard. 10 questions per round, 4 multiple-choice options with realistic kid-mistake distractors (off-by-one, place-value swap, sum-vs-product confusion). Picker → playing → portal-modal done screen. **(2) Take Away Time** at `/child/learn/math/subtract` — companion drill mirroring Addition's UX. Subtraction-specific distractor: includes `a + b` (catches kids who accidentally add instead of subtract). Easy mode visualises with "struck-out" dots (red × overlay on each subtracted dot) so the take-away concept is concrete. **(3) Rupee Magic** at `/child/learn/math/money` — Pakistani currency module (unique-to-Pakistan per profeature.md §0 + §5.3). Two levels: Easy (single note or coin → identify denomination), Medium (2-4 notes/coins → total). Renders ₨10 / ₨20 / ₨50 / ₨100 / ₨500 / ₨1000 / ₨5000 notes as colour-keyed pills matching the real SBP note colours (₨10 green, ₨20 orange, ₨50 purple, ₨100 red, ₨500 olive, ₨1000 blue, ₨5000 yellow) so pre-readers can identify denominations from colour alone — same way they'd handle real notes at home. Coins (₨1/₨2/₨5/₨10) rendered as gold rounds with subtle radial-gradient highlight for a "real coin" feel. **(4) Even or Odd?** at `/child/learn/math/even-odd` — quick win drill, 1-99 range. For numbers ≤ 20 renders paired-dots visualisation (every other dot a slightly different shade so pairs are obvious; the orphan dot on odd numbers flips red); for numbers > 20 the kid has to apply the rule (last digit). 10 questions, big EVEN/ODD button pair. All four modules: vertical-centred on mobile/tablet (same pattern as v3 hardening), portal-modal done screens, progress logged via `/api/child/progress` with per-level itemIds (`add_easy`, `subtract_hard`, `money_medium`, `even_odd`), star summary by accuracy ≥90/60. Math hub now shows 7 tiles. Place value, time, fractions, word problems queued v3.5b. | `app/child/learn/math/add/page.tsx` (new), `app/child/learn/math/subtract/page.tsx` (new), `app/child/learn/math/money/page.tsx` (new — includes SBP note colour map + coin gradient renderer), `app/child/learn/math/even-odd/page.tsx` (new), `app/child/learn/math/page.tsx` (4 new tiles) |
| ✅ **v3 hardening** | (1) **Pahaday chant timing** — replaced the brittle `setTimeout(line.length × 100ms)` advance with `speakAndWait()` that subscribes to the speech-state pub/sub (`subscribeSpeaking`) and resolves on the actual `speaking: true → false` transition. TTS lines (especially Urdu over the proxy with variable network latency) now play to completion before the chant advances; 350 ms breath between rows matches classroom cadence. Safety timeouts (12 s + 1.5 s never-started) prevent stalls. (2) **English-auto + Urdu-on-demand chant flow** — removed the language toggle on the learn view. Auto-play is always English (the kid-listening baseline); each row now shows both English and Urdu chant lines, with a pink اردو pill button next to the Urdu line that plays just that row in Pakistani-school rhythm on demand. Mixing the two cadences in one auto-loop sounded chaotic. (3) **All "done" screens to portal modals** — pahaday `DoneView`, count `DoneScreen`, compare `DoneScreen` refactored from inline `<div>` blocks to `createPortal` modals at z-9300 (same backdrop + pattern as `TraceLetterModal`). Backing game screens stay mounted underneath so the modal reads as an overlay on the just-completed round. (4) **Vertical centring on mobile + tablets** — all three math drills switched from `h-full overflow-y-auto` (content top-aligned with big empty space below) to `h-full overflow-hidden flex flex-col` with the game canvas in a `flex-1 min-h-0 flex items-center justify-center` wrapper. Picker keeps top-aligned scroll. (5) **Urdu TTS pronunciation fixes for the chant data** — Google's Urdu TTS was reading "چَوکا" as "choka" (the explicit zabar mark threw off vowel inference) and "آٹھ" as "aaah" (the do-chashmi he ھ was getting dropped — same bug as ننھا in v2). Two systemic fixes: removed all diacritics from the multiplier words (Pakistani everyday writing omits them anyway and the TTS reads context correctly); switched products from spelled-out Urdu words ("آٹھ", "اَٹھائیس", "ایک سَو آٹھ") to Western digits ("8", "28", "108") which the Urdu TTS reads cleanly as "aath", "atthais", "ek sau aath" without any per-product diacritic tuning. Dropped the ~120-entry `URDU_PRODUCT_NAME` lookup table entirely. | `app/child/learn/math/pahaday/page.tsx` (speakAndWait + chant flow restructure + DoneView portal + vertical centring), `app/child/learn/math/count/page.tsx` (DoneScreen portal + vertical centring), `app/child/learn/math/compare/page.tsx` (DoneScreen portal + vertical centring), `lib/learn/math/tables.ts` (URDU_PRODUCT_NAME removed, multiplier diacritics stripped, products emitted as digits) |
| ✅ **v3 Math foundation — first wave** | Three math modules wired into the Learning Hub under a new `/child/learn/math` index. **(1) Pahaday memoriser** at `/child/learn/math/pahaday` — flagship feature, multiplication tables 2-15 with the AUTHENTIC Pakistani-school chant ("dو دونا چار" = "do duna chaar" for 2×2=4, etc.). Three stages: 14-tile picker → chant-along learn view → 10-question quiz. Learn view auto-plays each row via TTS in either Urdu (the genuine school rhythm "<table> <multiplier-word> <product>" with 12 distinct multiplier words: ekka, duna, tia, chauka, panja, chhakka, saata, aatha, nawa, das, gyara, bara) OR English ("two times two is four"), language toggle, play/pause/prev/next, 12-dot progress, big visual layout (table × factor = product). Quiz view: 10 randomised questions, 4 multiple-choice options with plausible near-misses pulled from the same table's products, first-attempt scoring, honest reveal on wrong, shake animation, advance. All Urdu lines use explicit zer/zabar/pesh diacritics so Google Translate's Urdu TTS pronounces the numerals correctly (v2.5a learning carried over). **(2) Count With Me** at `/child/learn/math/count` — KG-level tap-and-count: target number + emoji shown, kid taps objects on a grid, running count spoken aloud, success on exact match, auto-reset on overshoot. 10 rounds with random targets 1-10 and rotating emoji pools (apples, stars, hearts, balloons, fish…). **(3) Bigger or Smaller** at `/child/learn/math/compare` — 2-number comparison drill (1-99), 10 questions per round, mode randomised between "which is bigger?" / "which is smaller?" each question, first-try scoring, star summary. All three log progress through existing `/api/child/progress` (type=`pahada` / `count` / `compare`) so parent dashboard + XP + badge engine pick them up. New "Math Magic" tile on the Learning Hub. Addition / subtraction / place value / currency / time queued v3.5. | `lib/learn/math/tables.ts` (new — 14 tables × 12 rows = 168 chant lines with full Urdu + English text), `app/child/learn/math/page.tsx` (new — hub index), `app/child/learn/math/pahaday/page.tsx` (new — flagship), `app/child/learn/math/count/page.tsx` (new), `app/child/learn/math/compare/page.tsx` (new), `app/child/learn/page.tsx` (Math Magic tile) |
| ✅ **v2.5a Urdu letter recognition** | All 37 Urdu Nastaliq letters wired into a learn-by-recognition flow at `/child/learn/alphabets/urdu`. Each letter renders in proper workbook Nastaliq via the Noto Nastaliq Urdu webfont (self-hosted through `next/font/google` in `app/layout.tsx`, so every device — macOS, Linux, phones — gets real calligraphy instead of system serif fallback). Grid renders RTL so letters read right-to-left like a Pakistani workbook. Tap a letter → portal modal opens with the big Nastaliq glyph, romanised name, example word + emoji, two "Listen" buttons (letter audio + word audio via the Urdu TTS proxy), and an "I learnt this!" CTA. Tapping the CTA POSTs to existing `/api/child/learn/trace-attempt` with stars=3, score=100 — same trail every other letter mastery uses, so the existing sticker book, mastery grid, parent dashboard, and badge engine all light up identically. Auto-advances to the next un-mastered letter on tap. Confetti burst on first-mastery flip. New "اردو حروف" sticker book group (4th group after Capital / Small / Numbers, all 37 letters — 99 stickers total). `StickerSlot` auto-applies `font-urdu` to non-Latin glyphs. Learning Hub Urdu tile labeled "LEARN" (not "TRACE") — sets honest parent expectations. **Why recognition, not tracing**: runtime font-glyph extraction can't apply OpenType GSUB shaping, so any extracted path is the unshaped base glyph not the Nastaliq calligraphic form the browser actually renders — kids ended up tracing a "C with dot" instead of the real letter. Hand-authored centre-lines also can't capture real Pakistani stroke order without input from a type designer / Urdu educator. Tracing queued v2.5b for commissioned stroke-order data per §15's risk note. | `lib/learn/letter-paths/urdu.ts` (rewritten — UrduLetter records, no LetterPath strokes), `app/child/learn/alphabets/urdu/page.tsx` (rewritten — recognition flow + portal modal), `lib/stickers.ts` (Urdu group: 12 → 37), `components/StickerSlot.tsx` (font-urdu auto-apply), `app/child/learn/page.tsx` (LEARN badge), `app/layout.tsx` (Noto Nastaliq webfont via next/font), `app/globals.css` (--font-urdu CSS var) |
| ✅ **v2 hardening + Pakistani Urdu audio** | (1) **100 vh layout fit** — topic page switched from `h-full overflow-y-auto` to `h-full overflow-hidden flex flex-col`; FlashCardDeck and VocabMatchGame restructured so header / tabs are `flex-shrink-0` and content claims `flex-1 min-h-0`. Emoji + word sizes ported off the Tailwind ladder (`text-Nxl`) to `clamp(min, vh, max)` so they scale with viewport HEIGHT not just width — fixes the clipped-emoji bug on short-but-wide laptop windows (~700 px tall) where the previous ladder still rendered an 8xl emoji into a 340 px card and `overflow-hidden` cut both the emoji top and the Listen button bottom. VocabMatchGame option grid changed from forced `aspect-square` 2×2 to a 2×2 (phone) / 1×4 (tablet+) cell-sized grid so the FinishBar shelf never overlaps the bottom row. Vocab index tightened to 2-col on phone, 3-col on lg, with compact 130 px tile min-height. (2) **Round-complete modal** — VocabMatchGame's inline "Perfect! 8 of 8" results card refactored into a `createPortal` modal at z-9300 (same backdrop + pattern as TraceLetterModal — solid `rgba(45,53,78,0.78)` not `backdrop-filter` to avoid the FinishBar re-rasterization "vibrating line" bug). Question screen stays mounted underneath so the modal reads as an overlay on the just-completed round. (3) **FinishBar shelf trimmed** — sunset shelf 150 → 110 px, `ChromeAwareMain` paddingBottom 160 → 115 px (gives every kid page 40-45 px more usable height). Moon, balloons, distant hills, Wonder Owl all scaled down to fit the shorter sky; dock pill moved from `bottom-4 sm:bottom-6` → `bottom-2 sm:bottom-3`. (4) **Family deck Urdu relationship audio** — every Family item now carries `ur.sentence` with the Urdu relationship phrase in Nastaliq script: Khala → "امی کی بہن", Chacha → "ابو کا بھائی", Mamu → "امی کا بھائی", Phupho → "ابو کی بہن", Mother → "امی جان", Grandpa → "امی کے ابو، یا ابو کے ابو", etc. FlashCardDeck gained a conditional pink اردو button that appears only when `item.ur?.sentence` is set (non-family decks stay English-only); routes through `speak(..., "ur")` → existing `/api/tts?lang=ur` server proxy. (5) **Urdu TTS pronunciation fixes** — initial pass shipped with shadda/tashdid diacritics (`ّ`) which made Google Translate's Urdu voice over-pronounce doubled consonants ("AB-bu" stutter on "ابّو"). Stripped all shaddas to match how Pakistani parents write everyday Urdu. Also swapped "ننھا بچہ" → "پیارا بچہ" for the Baby card because the do-chashmi he (ھ) in "ننھا" was being mangled into "nancha bacha" / "nanhu bacha"; "pyaara bacha" means the same in colloquial Urdu and uses only TTS-clean letters. | `components/learn/{FlashCardDeck,VocabMatchGame}.tsx`, `app/child/learn/vocab/page.tsx`, `app/child/learn/vocab/[topic]/page.tsx`, `lib/learn/vocab/family.ts`, `lib/learn/vocab/types.ts` (`ur` field), `components/FinishBar.tsx` (shelf + decoration sizing), `components/screen-safety/ChromeAwareMain.tsx` (paddingBottom) |
| ✅ **Cross-cutting fixes (between v1.3 and v1.5)** | Tracing now writes to `progress.learningHistory` so parent TodaySnapshot + badge engine see traces (was invisible). Mongoose-in-client error on `/child/achievements` — split `lib/badges.ts` into client-safe data + new `lib/badges-server.ts` for the award engine. Parent dashboard scroll fix (`min-h-screen` → `h-screen` so `<main>`'s `overflow-y-auto` actually clips). `data-lenis-prevent` on inner scroll containers. Healthy Habits widget was frozen at the per-session cap because the server's `Math.max` upsert never saw values above 45 — added `DAILY_KEY` that accumulates across cooldown cycles. Cool-down is now reactive to parent setting changes (stores START timestamp, computes END live as `start + cfg.cooldownMinutes`). Books cover system rewritten: server-side Pollinations fetch + base64 cache + admin batch backfill + `<BookCover>` 3-tier fallback (cached → live → gradient + emoji). Stories cards aligned to books layout (`GlassCard` + `aspect-[4/3]`). Pink scrollbars site-wide via explicit-tag selectors (universal `*::-webkit-scrollbar` was inconsistent on deep-nested overflow containers). FinishBar shelf decorations (stars, moon, balloons, owl) shown on every breakpoint, not just tablets. Learning Hub redesigned with bold gradient cards matching the kid dashboard. Cream `#FFFDD0` set as html-level background — every page uses it. Phonics card responsive layout (single-row 4-col on tablet+, 2×2 on phone) so it fits 100 vh. Case-match grid h-full so cards size to fit on every device. Confusables card centred vertically. | `app/api/child/learn/trace-attempt/route.ts`, `lib/{badges,badges-server,cover-cache,stickers}.ts`, `app/parent/layout.tsx`, `components/{BookCover,StickerAlbumClient,TodaySnapshot,LiveActivityFeed,FinishBar}.tsx`, `components/screen-safety/{SessionLimiter,ChromeAwareMain}.tsx`, `app/api/admin/books/regenerate-covers/route.ts` (new), `app/child/learn/page.tsx` (gradient cards), `app/globals.css` (`#FFFDD0`, scrollbars), parent + admin layouts (cream bg) |

---

## 0 — Vision: writing for the Pakistani parent

What a Pakistani parent of a 3-8 year old actually worries about, and what we'd build for each:

| Parent worry | What WonderTales answers |
|---|---|
| "My kid won't keep up with school." | Curriculum mapped to **Pakistani KG / Class 1 / 2 / 3** for English, Urdu, Math, GK, Islamiat. |
| "We're losing Urdu at home." | Every English skill has a parallel Urdu skill. Bilingual word-of-the-day. Urdu poetry, Urdu nazms, Urdu storytelling. |
| "I want them to grow up with values." | Islamic Studies pillar from day one — kalimas, short surahs, daily duas, prophets' stories, akhlaq, Asma-ul-Husna, halal-haram basics, Ramadan companion. |
| "They're stuck on tables again." | Pahaday memoriser — sing-along multiplication tables 2-15, the Pakistani way. |
| "YouTube is rotting their brain." | Curated content, no ads, no algorithm. Calm by default. |
| "Show me they're actually learning." | Per-kid mastery heatmap, weekly digest email, printable certificates, parent-observable activity feed. |
| "I want them to know who they are." | Pakistan pillar — flag, anthem, Quaid-e-Azam, provinces, festivals, currency, family-relationship terms (chacha/mamu/khala). |
| "We don't always have internet." | Offline-first cache for everything the kid has opened. |
| "Help me teach them when I'm tired." | Parent-recorded voice — mama/baba record once, kid hears their voice forever. |

**Design principle:** the parent should be able to hand the tablet to the kid for 30 minutes and feel *more* peace than they would handing them a TV remote.

---

## 1 — Guiding principles (apply to every feature)

Non-negotiable for everything below. If a feature can't be built in line with these, it's redesigned or dropped.

- **Calm-mode aware.** Every animation, sound, particle, and shake honours `body.calm-mode`.
- **`prefers-reduced-motion` aware.** OS-level accessibility setting overrides defaults.
- **Color-blind safe.** Feedback is shape + text + colour, never colour alone.
- **Bilingual parity.** English content → matching Urdu content. Every. Time.
- **Phonics-correct.** All sound-letter pairings reviewed against Jolly Phonics / standard Pakistani KG curriculum.
- **Forgiving by default.** First-time kids should succeed. Strictness becomes a parent-tunable knob.
- **No shaming.** Wrong answers come with "let's try together" + the model.
- **Offline-first** for opened content. Online for AI generation only.
- **Parent transparency.** Every learning event observable on the parent dashboard.
- **Religiously and culturally respectful.** Islamic content reviewed by qualified educators; Pakistani cultural content reviewed by native speakers.

---

## 2 — The Eight Pillars

Curriculum coverage. Each pillar has its own progression from KG → Class 3.

```
1. English Literacy        5. General Knowledge / Maloomat-e-Aama
2. Urdu Literacy           6. Science (Basic)
3. Mathematics             7. Life Skills & Manners
4. Islamic Studies         8. Creativity & Arts
```

Cross-cutting features (tracing engine, mastery system, sticker book, parent dashboard) plug into every pillar.

---

## 3 — Pillar 1: English Literacy

### 3.1 — Foundation (KG to Class 1)

| Feature | What it teaches | Status |
|---|---|---|
| **Alphabet tracing** (A–Z, both cases) | letter formation, stroke order | ✅ v1.1 engine · ✅ v1.2 full A–Z + 0–9 · ✅ v1.3 mastery tracking + grid · ✅ v1.4 sticker book + tap-to-retrace + row celebration |
| **Phoneme → grapheme matching** (kid hears "Apple", taps **A**) | sound–letter mapping | ✅ v1.5 (`/child/learn/phonics`) |
| **Capital ↔ lowercase matching** | case awareness | ✅ v1.5 memory pair game (`/child/learn/case-match`) |
| **Letter confusables drill** (b/d, p/q, m/n, u/n, a/o, h/n, l/I, g/q, 6/9, S/5) | discrimination | ✅ v1.5 (`/child/learn/confusables`) |
| **Free-draw mode** | letter recall from memory | ✅ v1.5 (`/child/learn/free-draw`) |
| **Letter songs** — 26 jingles | retention via music | queued (v2) |
| **Letter mnemonics** — "Around the apple, down the tree" | memory hook | queued (v6) |

### 3.2 — Vocabulary (Class 1 to 2)

Visual word-banks organised by topic. Each word = picture + English audio + Urdu translation + Urdu audio + sentence example.

| Topic | Sample words | Notes |
|---|---|---|
| Animals (jangal & ghar) | lion, parrot, cow, goat, sparrow | ✅ v2 (12 items at `/child/learn/vocab/animals`) — both wild + Pakistani-common pets |
| Fruits (phal) | mango, banana, guava, pomegranate, dates | ✅ v2 (10 items) — local-first (aam, anar) |
| Vegetables (sabzi) | potato, tomato, lady-finger, spinach | ✅ v2 (10 items) — aloo, tamatar, bhindi |
| Food & meals | roti, daal, biryani, chai, paratha | queued (v3) — actual Pakistani household items |
| Body parts (jism) | head, eyes, hand, foot | ✅ v2 (10 items) — sir, aankh, haath, paon |
| Colours (rang) | red, blue, green, yellow | ✅ v2 (10 colours, each card text rendered in its own colour) |
| Shapes (shakal) | circle, square, triangle, rectangle | ✅ v2 (8 shapes) — naming corners + sides queued v3 |
| Family (gharana) | mother, father, brother, sister, **chacha, mamu, phupho, khala** | ✅ v2 (11 items, **+ Urdu relationship audio**: Khala → "امی کی بہن", Chacha → "ابو کا بھائی", etc. — pink اردو button on each card) |
| Clothes (kapde) | shalwar kameez, kurta, dupatta, topi | Pakistani-first |
| Daily-use items (rozmarra) | cup, plate, comb, key, broom | |
| Weather (mausam) | sunny, cloudy, rainy, stormy | + Pakistani seasons (garmi, sardi, baraat, basant) |
| Days / months | Mon–Sun, Jan–Dec | + **Hijri months** in parallel |
| Numbers in word form | one, two, three… | tied to digit tracing |
| Opposites (mutazaad) | hot/cold, big/small | both languages |
| Plurals | one cat / two cats | with rule patterns |

**Per word:** flashcard mode → matching mode → spelling mode → sentence-completion mode.

### 3.3 — Grammar (Class 1 to 3)

Each grammar unit = explainer (Wonder Owl mascot), 5 example sentences, drag-and-drop drill, one mini-quiz.

| Topic | Class | Effort |
|---|---|---|
| Noun (naam) | 1 | 0.5 d |
| Pronoun (zameer) — I, you, he, she, it, we, they | 1 | 0.5 d |
| Verb (fail) — action words | 1 | 0.5 d |
| Adjective (sifat) — describing words | 2 | 0.5 d |
| Article (a / an / the) | 1 | 0.25 d |
| Preposition (in / on / under / behind) | 2 | 0.5 d |
| Singular / plural rules | 1 | 0.5 d |
| Punctuation (capital, period, question mark) | 1 | 0.25 d |
| Tense — present, past, future | 2 | 1 d |
| Sentence builder — drag S + V + O | 2 | 0.5 d |
| Synonyms / antonyms | 3 | 0.5 d |
| Compound words | 3 | 0.25 d |
| Joining words (and / but / because) | 3 | 0.5 d |
| Direct / indirect speech basics | 3 | 0.5 d |

### 3.4 — Reading & writing fluency (Class 1 to 3)

| Feature | Effort |
|---|---|
| Sight-word flashcards (Dolch list — 220 words across grades) | 1 d |
| CVC word tracing (cat, dog, sun) | 0.5 d |
| Reading comprehension stories — 3 sentences → questions | 1 d |
| Storytelling AI continues (already exists) | reuse |
| Daily 5-minute story for the kid to read aloud | 0.5 d |
| Voice-trace — kid reads, app confirms via Web Speech API | 1 d |
| Personalised name tracing | 0.5 d |
| Card / letter writer — kid traces words to make a birthday card | 0.5 d |

---

## 4 — Pillar 2: Urdu Literacy

The single biggest moat against generic competitors. Worth doing right.

### 4.1 — Foundation

| Feature | What it teaches | Effort |
|---|---|---|
| Urdu alphabet tracing (Nastaliq, **all four connected forms**) | Urdu writing | 🚧 v2.5a — letter **recognition** shipped for all 37 isolated forms (see §3.1 build log row); tracing queued v2.5b pending commissioned Pakistani-workbook stroke-order path data |
| Connected-form animation — "watch how alif joins to be" | joining rules | 1 d |
| Urdu numerals tracing (٠ ١ ٢ ٣ …) | Urdu math | 0.5 d |
| Urdu phonemes ↔ letters | sound-letter mapping | 1 d |
| Joined-word reading drill | actual reading | 1 d |

### 4.2 — Vocabulary, parallel to English pillar

Every English word above gets its Urdu pair: pronunciation, calligraphy, example sentence in Urdu. The bilingual pair is the *unit*, not two separate features.

### 4.3 — Urdu grammar (Class 2 to 3)

| Topic | Effort |
|---|---|
| اسم (Noun) — اسم نکرہ vs اسم معرفہ | 0.5 d |
| فعل (Verb) | 0.5 d |
| صفت (Adjective) | 0.5 d |
| ضمیر (Pronoun) | 0.5 d |
| حرف (Particle) | 0.25 d |
| زمانہ — حال، ماضی، مستقبل | 1 d |
| جملے کی ساخت | 0.5 d |
| واحد / جمع | 0.5 d |
| متضاد / مترادف الفاظ | 0.5 d |

### 4.4 — Urdu culture & literature (Class 1 to 3)

| Feature | Effort |
|---|---|
| Urdu poems (nazm) — 10 classics (Lab pe aati hai, Bachay ki dua, Hum bhi tum bhi…) | 1 d |
| Sing-along audio with bouncing-ball karaoke | 0.5 d |
| Urdu storytelling AI generates kid-safe stories in Urdu (existing flow) | reuse |
| Urdu rhyming match | 0.5 d |
| Pakistani folk tales — illustrated short stories | 1 d |

---

## 5 — Pillar 3: Mathematics

The pillar Pakistani parents care about most. KG → Class 3 progression.

### 5.1 — Number sense (KG to Class 1)

| Feature | Status |
|---|---|
| Digit tracing 0–9 | ✅ v1.2 (`/child/learn/numbers`) |
| Tap-and-count up to 10 | ✅ v3 (`/child/learn/math/count`) |
| Bigger / smaller | ✅ v3 (`/child/learn/math/compare`) |
| Even / odd identification | ✅ v3.5 (`/child/learn/math/even-odd`) |
| Number-line drag | ✅ v3.5c (`/child/learn/math/number-line`) — 3 levels: 0..10, 0..20, 0..100 |
| Counting in Urdu (ایک، دو، تین) | ✅ v3.5c (`/child/learn/math/urdu-counting`) — 1..20, learn grid + quiz |
| Skip-counting (2s, 5s, 10s) | ✅ v3.5c (`/child/learn/math/skip-count`) — pattern completion |
| Counting backwards | queued v6 |
| Number names in word form | queued v6 |

### 5.2 — Place value & arithmetic (Class 1 to 3)

| Feature | Status |
|---|---|
| Place value blocks — drag ones / tens / hundreds | ✅ v3.5b (`/child/learn/math/place-value`) — MAB blocks, 3 levels including tricky-zeros |
| Addition (1-digit → 4-digit, with carrying) | ✅ v3.5 (`/child/learn/math/add`) — 3 levels: 1+1, 2+1, 2+2 with carry |
| Subtraction (with borrowing) | ✅ v3.5 (`/child/learn/math/subtract`) — 3 levels: 1−1, 2−1, 2−2 with borrow |
| **Multiplication tables (Pahaday) — 2 to 15** with chant audio | ✅ v3 (`/child/learn/math/pahaday`) — Urdu + English chant, picker → learn → quiz |
| Division basics | queued v4 |
| Word problems in English + Urdu | queued v4 |
| Fractions — halves, quarters, with pizza/roti visuals | ✅ v3.5b (`/child/learn/math/fractions`) — roti pie chart, 3 levels |
| Decimals — basic intro (Class 3) | queued v5 |

### 5.3 — Measurement & real-world math (Class 2 to 3)

| Feature | Status |
|---|---|
| **Pakistani currency** — counting rupees + paisa with notes/coins | ✅ v3.5 (`/child/learn/math/money`) — single-note ID + 2-4 note totalling, real SBP colours |
| Time — clock reading (analog + digital), AM/PM | ✅ v3.5b (`/child/learn/math/clock`) — SVG analog clock, 3 levels (whole/half/quarter hours) |
| Calendar — Gregorian + Hijri parallel | queued v4 |
| Length — cm, m, km with object comparisons | queued v6.5 |
| Weight — kg, g | queued v6.5 |
| Volume — litre, ml | queued v6.5 |
| Temperature — basic | queued v6.5 |

### 5.4 — Geometry (Class 1 to 3)

| Feature | Effort |
|---|---|
| 2D shape recognition + naming (English + Urdu) | reuse / 0.25 d |
| Counting corners + sides | 0.25 d |
| 3D shapes — cube, sphere, cone | 0.5 d |
| Pattern recognition — what comes next | 0.5 d |
| Symmetry — fold-the-shape drill | 0.5 d |

---

## 6 — Pillar 4: Islamic Studies (Islamiat)

The pillar that turns this from "an app" into "an app a Pakistani family trusts". **All content reviewed by a qualified Islamic educator before ship.**

### 6.1 — Foundation (KG to Class 1)

| Feature | Status | Notes |
|---|---|---|
| Arabic alphabet (Qaida) — letters with sounds | ✅ v4 (`/child/learn/islamic/qaida`) — 29 letters recognition flow | Naskh font, RTL grid, audio per letter. **Content review pending.** |
| Six Kalimas — text + audio + meaning | ✅ v4 (`/child/learn/islamic/kalimas`) | Arabic + roman + Urdu + English. **Content review pending.** |
| Daily duas (eating, sleeping, traveling, school) — top 12 | ✅ v4 (`/child/learn/islamic/duas`) | 12 duas with moment emojis. **Content review pending.** |
| Wudu trainer — animated step-by-step with Wonder Owl | ✅ v4.6 (`/child/learn/islamic/wudu`) — 9 Hanafi steps + authentic post-wudu dua | Sources: Mufti Taqi Usmani *Islami Zindagi*, *Bahishti Zewar*; dua from Sahih Muslim 234 + Tirmidhi 55. Each step labelled fard/sunnah. **Content review pending.** |
| Salah basics — positions named (qiyam, ruku, sajda) | ✅ v4.6 (`/child/learn/islamic/salah`) — **7 positions** with commissioned PNG illustrations + authentic tasbeehat | Hanafi full-rakat sequence: Takbeer → Qiyam → Ruku → **Qaumah** → Sajda → Tashahhud → Salam. Qaumah added in v4.6.1 — the brief stand-up between Ruku and Sajda saying "Sami'Allahu liman hamidah, Rabbana lakal hamd" (pedagogically essential; previous 6-position version skipped it). Phrases from standard Pakistani Sunni prayer manuals. Illustrations in `public/illustrations/salah/`. **Content review pending.** |
| Namaz Recitations — Tashahhud, Durood, Dua, all rakat phrases | ✅ v4.6.1 (`/child/learn/islamic/namaz-recitations`) — **13** hadith- and Qur'an-sourced items, position cross-reference, source citation chip on each card | Sources: Qur'an Chapter 1 (Surah al-Fatiha) + Chapter 112 (Surah al-Ikhlas) + 14:40-41 (Rabbi-j'alni dua after Durood — the Pakistani-school standard, not Abu Bakr's); Sahih Bukhari 831 + Muslim 402 (Tashahhud), Bukhari 3370 + 6357 (Durood-e-Ibrahimi), Bukhari 756 (Fatiha fard in every rakat), Abu Dawud 776 / Tirmidhi 243 (Sana), Tirmidhi 261-262 (Ruku/Sajda tasbeeh). Hanafi-school standard versions. **Content review pending.** |
| Asma-ul-Husna — 99 Names with English meaning | ✅ v4.5 (`/child/learn/islamic/asma-ul-husna`) — Tirmidhi list, 9 stages × 11 names, progressive unlock | Source: Jami` at-Tirmidhi 3507; Urdu meanings per Mufti Taqi Usmani's *Asma-e-Husna Sharah*. **Content review pending.** |

### 6.2 — Surah memorisation (Class 1 to 3)

| Feature | Status |
|---|---|
| Surah memoriser — Fatiha, Ikhlas, Falaq, Naas, Kafirun, Asr, Kausar | ✅ v4.7 (`/child/learn/islamic/surahs`) — 7 surahs, ayah-by-ayah Mushaf text, per-surah Hadith proofs. **Content review pending.** |
| Listen → repeat → recite-from-memory progression | deferred — needs commissioned reciter VO (§15 risk note) |
| Tajweed colour-coding (basic) | ✅ v5.1 (`/child/learn/islamic/tajweed`) — 4 rules (Madd/Ghunnah/Shaddah/Qalqalah) with Madinah-Mushaf colour code + examples from Surah Memoriser. **Content review pending.** |
| Translation toggle — Arabic / English / Urdu | ✅ included — Urdu + English shown together below the Arabic, no toggle needed |

### 6.3 — Stories & values (Class 2 to 3)

| Feature | Status |
|---|---|
| Stories of Prophets — Adam, Nuh, Ibrahim, Yusuf, Musa, Isa, Muhammad ﷺ — kid-appropriate | queued v5.1 — needs commissioned illustrations |
| Hadith for kids — 20 short, illustrated | ✅ v4.9 (`/child/learn/islamic/hadith`) — 20 hadith from Bukhari/Muslim/Sunan, every card cites collection + number + narrator + Sahih/Hasan grade. **Content review pending.** |
| Akhlaq lessons — kindness, honesty, respect for parents, sharing | ✅ v4.8 (`/child/learn/islamic/akhlaq-adab`) — 8 character + 4 manners bundled, every card hadith/Qur'an sourced. **Content review pending.** |
| Halal / Haram basics (food awareness) | ✅ v5.1 (`/child/learn/islamic/halal-haram`) — 12 cards, Qur'an + Hadith sourced. **Content review pending.** |

### 6.4 — Ramadan & Eid companion (seasonal)

| Feature | Effort | Notes |
|---|---|---|
| Ramadan tracker — countdown to Iftar, sehr/iftar timings | 1 d | uses Hijri date + location |
| Daily Ramadan dua | 0.25 d | tied to existing daily-challenge |
| Special Ramadan story / hadith of the day | 0.5 d | rotates 30 days |
| Eid prep — Eid duas, Eid-ul-Fitr / Eid-ul-Adha differences | 0.5 d |
| Zakat for kids (basic concept) | 0.25 d |
| Fasting tracker (Class 2+ for those who fast) | 0.5 d |

---

## 7 — Pillar 5: General Knowledge / Maloomat-e-Aama

What Pakistani schools call "GK". Identity + world awareness.

### 7.1 — Pakistan (the homeland pillar)

| Feature | Effort |
|---|---|
| Pakistan flag — symbolism, colours, what they mean | ✅ v5.2 (`/child/learn/pakistan/flag`) — 5-card SVG-driven walkthrough with focus highlighting |
| National anthem — full, with bouncing-ball lyrics | queued v5.3 |
| Quaid-e-Azam — illustrated short bio for kids | ✅ v5.2 (`/child/learn/pakistan/heroes`) — included in Heroes module |
| Allama Iqbal — illustrated short bio + Bachay ki dua | ✅ v5.2 (`/child/learn/pakistan/heroes`) — Iqbal bio + full Bachay ki Dua text from *Bang-e-Dara* (1924) |
| Provinces — Punjab, Sindh, KPK, Balochistan, GB, AJK | ✅ v5.2 (`/child/learn/pakistan/provinces`) — 7 cards (4 provinces + Islamabad + 2 territories) with capitals + famous-for chips |
| Major cities + capitals | partial — capitals shipped in Provinces module; standalone Major Cities queued v5.3 |
| National symbols — markhor (animal), jasmine (flower), deodar (tree), shaheen (bird) | ✅ v5.2 (`/child/learn/pakistan/symbols`) — 5 cards incl. Hockey (national sport) |
| Independence Day, Pakistan Day mini-event with story + craft | 1 d |
| Pakistani currency — notes, coins, what they look like | tied to math pillar |
| Truck art coloring page | 0.5 d |
| Mili Naghmay — 5 patriotic songs with lyrics | 0.5 d |

### 7.2 — World awareness

| Feature | Effort |
|---|---|
| Continents — 7 with characteristic animals | 0.5 d |
| Countries — 20 capitals, flags, hello-in-their-language | 1 d |
| Solar system — 8 planets + sun + moon | 0.5 d |
| Famous monuments (kid-friendly: Eiffel, Pyramids, Minar-e-Pakistan, Faisal Mosque) | 0.5 d |
| Festivals around the world | 0.5 d |

### 7.3 — Daily-life awareness

| Feature | Effort |
|---|---|
| Community helpers — doctor, teacher, farmer, postman | 0.5 d |
| Emergency numbers (1122, Rescue, fire) | 0.25 d |
| Road safety basics — traffic lights, zebra crossing | 0.5 d |
| Stranger danger (gentle) | 0.5 d |

---

## 8 — Pillar 6: Science (Basic)

KG to Class 3 science foundation.

| Feature | Class | Effort |
|---|---|---|
| Five senses | KG | 0.25 d |
| Living vs non-living | KG | 0.25 d |
| Body parts + functions | 1 | 0.5 d |
| Food groups + nutrition | 1 | 0.5 d |
| Animals — habitats, what they eat, baby names | 1 | 0.5 d |
| Plants — parts, what they need | 1 | 0.5 d |
| Weather + seasons (Pakistani-localised) | 1 | 0.5 d |
| States of matter — solid, liquid, gas (with everyday examples) | 2 | 0.5 d |
| Day & night cycle, simple astronomy | 2 | 0.5 d |
| Water cycle | 2 | 0.5 d |
| Magnets, push & pull | 2 | 0.5 d |
| Healthy habits — brushing, washing, sleeping | 1 | 0.25 d |
| Simple experiments (with parent — float/sink, magnetic, etc.) | 2 | 1 d |

---

## 9 — Pillar 7: Life Skills & Manners

The pillar parents request but rarely find in apps.

| Feature | Effort |
|---|---|
| Manners cards — please, thank you, sorry, excuse me (English + Urdu) | 0.5 d |
| Daily routine builder — wake → brush → eat → school | 0.5 d |
| Sharing & turn-taking story | 0.25 d |
| Emotion naming — happy, sad, angry, scared, excited | 0.5 d |
| What to do when… (basic conflict scenarios with choices) | 1 d |
| Helping at home — pick up toys, fold clothes mini-game | 0.5 d |
| Personal hygiene — hand-washing 20-second timer with chant | 0.25 d |
| Healthy eating plate | 0.25 d |
| Respect for elders (cultural emphasis) | 0.5 d |
| Money concept — saving, sharing, spending (3-jar method) | 0.5 d |

---

## 10 — Pillar 8: Creativity & Arts

| Feature | Effort |
|---|---|
| Coloring pages — Pakistani-themed (truck, masjid, fruits, animals) | 1 d |
| Drawing journal — daily prompt + free-draw + parent gallery | 1 d |
| Sticker stories — drag stickers onto a scene to make a story | 1 d |
| Music basics — high/low, fast/slow, instruments (tabla, sitar, dhol included) | 0.5 d |
| Craft how-tos — paper plane, origami, tissue flower (illustrated steps) | 1 d |
| Photo scavenger hunt — kid takes photo of a red object / circle / something Mom would like | 1 d |

---

## 11 — Cross-cutting features (the engine)

These power every pillar. Build once, use everywhere.

### 11.1 — Tracing engine (foundation, ship first)

```
components/learn/
  TraceCanvas.tsx            # Canvas + Pointer Events + glow trail
  TraceFeedback.tsx          # Star rating, mascot reaction, replay
  TraceArrowPreview.tsx      # GSAP-animated stroke direction preview
  StrokeReplay.tsx           # Plays back kid's last attempt, optionally speed-coloured
  PhonemeMatcher.tsx
  CaseMatcher.tsx
  WordBuilder.tsx
  StickerBook.tsx
  MasteryHeatmap.tsx
  FlashCardDeck.tsx          # Shared component for all vocabulary
  AudioRepeatTrainer.tsx     # Listen → repeat → record (for surahs, kalimas, songs)
  MultiStepTrainer.tsx       # For Wudu, Salah positions, recipe-style flows
```

### 11.2 — Bilingual content engine

Every learnable item is a `LearningItem` with parallel English + Urdu:

```ts
interface LearningItem {
  id: string;
  category: "animals" | "fruits" | "vegetables" | ...;
  en: { word: string; audio: string; sentence: string };
  ur: { word: string; audio: string; sentence: string; calligraphy: string };
  imageUrl: string;
  ageGroup: "KG" | "1" | "2" | "3";
  pillars: Array<"english" | "urdu" | "math" | "islamic" | "gk" | "science" | "life" | "art">;
}
```

One MongoDB collection (`learningItems`), thousands of entries, surfaced via flashcard / matching / spelling / sentence-completion components.

### 11.3 — Parent-recorded voice

Parent records their voice for letter sounds, numbers, Urdu words, dua recitations once. Kid hears mama/baba's voice for the rest of the journey.

```
- Parent dashboard → "Record your voice"
- Walks parent through 50-100 prompts (script provided in en + ur)
- Stores audio per kid, falls back to default voice for un-recorded items
- Toggle: "Use my voice" / "Use default voice"
```

Strongest emotional retention feature on the entire roadmap.

### 11.4 — Mastery + spaced repetition

```
progress.mastery: {
  [pillarKey]: {
    [itemId]: {
      attempts, bestScore, masteredAt?,
      nextReviewAt: Date         # SM-2 spaced repetition
    }
  }
}
```

Items resurface at scientifically optimised intervals so retention stays sharp.

### 11.5 — Curriculum mapping (KG → Class 3)

```ts
const CURRICULUM = {
  KG:    { english: [...], urdu: [...], math: [...], islamic: [...], gk: [...] },
  "1":   { ... },
  "2":   { ... },
  "3":   { ... },
}
```

Parent picks the kid's class → app surfaces age-appropriate items. Daily plan auto-generated from curriculum.

### 11.6 — Daily plan (the killer parent feature)

> "Today's lesson — 30 minutes of magic"

A rotating mix per kid per day, age-tuned:
- 1 letter trace + sound (English)
- 1 letter trace + sound (Urdu)
- 1 vocabulary set (5 items)
- 1 number / math drill
- 1 Islamic snippet (kalima, dua, or surah verse)
- 1 GK fact
- 1 story (existing AI flow)

Parent can swap the auto-plan for a manual plan. Done items get checkmarked, the kid sees a daily progress ring.

### 11.7 — Parent observability (already strong, more here)

| New feature | Effort |
|---|---|
| Per-pillar mastery rings on parent dashboard | 0.5 d |
| Per-letter / per-word session history graph | 0.5 d |
| Weekly digest email — what was practiced + free-draw thumbnails + accuracy trends | 1 d |
| Printable certificates at milestones | 0.5 d |
| Push notifications for new mastery / streak milestones | 0.5 d |
| Homework helper — scan a school worksheet, pick the matching skill, drill it | 2 d |
| Parent-set goals — "this month, master 5 surahs" | 0.5 d |
| Class-level switcher — "Promote Sarah to Class 2" | 0.25 d |

### 11.8 — Offline-first

Already partial via service worker. Extend:
- Pre-cache the kid's daily plan on Wi-Fi
- All audio assets cached after first listen
- Parent voice recordings always cached
- Mastery writes are queued offline, synced on reconnect

### 11.9 — Multi-tongue support (nice to have, optional)

For families that don't speak Urdu primarily. Parent picks **Urdu / Punjabi / Sindhi / Pashto** as the kid's mother tongue. Vocabulary parallels expand to that tongue. **Big content lift — defer to v8.**

---

## 12 — More features I'd add (you asked)

Things that come up specifically through the Pakistani-parent lens, not on your list:

| Feature | Why it matters here |
|---|---|
| **Pahaday memoriser** — sing-along multiplication tables 2-15 with the rhythm Pakistani kids actually chant in school | Every Pakistani parent has stressed about times-tables. This is the single most-requested feature in this segment. |
| **Hijri calendar parallel** | Religious dates matter. Kids should know it's the 14th of Ramadan, not just "Tuesday". |
| **Family kinship terms drill** — chacha vs taaya vs mamu vs phupho vs khala | English doesn't distinguish these. Urdu does. Every Pakistani family kid struggles with this; we can solve it visually with a family tree. |
| **Eid prep mini-event** | Counts down. Teaches duas. Suggests a card-making activity with tracing. Family bonding. |
| **Bachay ki dua + Lab pe aati hai bouncing-ball karaoke** | Two of the most-loved Urdu poems for kids. If they leave WonderTales knowing these by heart, every grandparent is sold. |
| **Shaheen / Markhor mini-doc** | National identity through the national bird/animal. |
| **Currency counting in rupees** with actual visual notes | Kids learn money in their own currency. |
| **Halal/Haram food sorter** | Drag the food into "halal" / "let's check first" buckets. Practical Islamic literacy. |
| **Wudu trainer with mascot doing each step** | Visual step-by-step, with calm voice. Parent's job becomes 10× easier. |
| **Salah position cards** | qiyam → ruku → sajda → tashahhud, named in Arabic + Urdu. |
| **"Story your day" mode** | End-of-day routine: kid records what they did today (tap pictures, parent or AI weaves it into a story). Family memory keeper. |
| **Bedtime mode** — gentle voice + slow pace + dim screen + ends with a dua | Replaces YouTube-on-mute as the going-to-sleep companion. |
| **Quranic story of the week** | Yusuf, Yunus, the spider's web — short, illustrated, age-appropriate. |
| **Asma-ul-Husna unlock progression** | Names of Allah unlock as kid masters letters. Small daily ritual. |
| **Pakistani truck-art coloring + drawing** | Cultural pride; visually unique. |
| **National anthem karaoke** | Class events use this — kid arrives knowing it. |
| **Provinces map game** | Drag the cities onto the right province. |
| **Parent-recorded duas** | Mother's voice teaching the kid Bismillah is unmatched. |
| **Friday surahs** — Surah Kahf reminder | Weekly Islamic ritual. |
| **Iftar countdown** in Ramadan | Kid asks "how long till Iftar?" — app shows it. |
| **Family quiz mode** | Parent presses a button → app picks 5 questions from what kid recently learned → asks them out loud. Kid answers. Parent verifies. Kid gets sticker. **Family bonding > silent practice.** |
| **Rishtedaar tree** — family tree with photos | Kid learns relationship terms by tagging real family photos with chacha / mamu / dadi / nani. |

---

## 13 — Architecture additions to the existing codebase

```
models/
  LearningItem.ts          # Vocabulary, surahs, kalimas, duas, songs, etc. — one schema, polymorphic
  LearningProgress.ts      # Per-kid per-item progress
  ParentVoice.ts           # Parent-recorded audio assets
  CurriculumPlan.ts        # KG/1/2/3 mappings

app/
  child/
    learn/
      english/             # alphabet, vocab, grammar, reading
      urdu/                # alphabet, vocab, grammar, poetry
      math/                # numbers, arithmetic, tables, money, time
      islamic/             # alphabet, kalimas, surahs, duas, prophets, akhlaq
      gk/                  # pakistan, world, community
      science/
      life/
      art/
      daily-plan/          # the rotating daily mix
  parent/
    voice-studio/          # record-your-voice flow
    curriculum/            # per-kid class-level + plan picker
    homework-helper/       # scan worksheet → drill skill

components/learn/
  (the engine listed in 11.1)

lib/learn/
  letter-paths/{english,urdu,arabic,numbers}.ts
  curriculum/{kg,1,2,3}.ts
  surahs.ts
  duas.ts
  kalimas.ts
  asma-ul-husna.ts
  pakistani-content.ts
  prophets.ts
```

---

## 14 — Phased roadmap (revised, comprehensive)

| Phase | Theme | Length | Ships |
|---|---|---|---|
| **v1** | Tracing engine + English foundation | 1 week | A-Z + 0-9 trace, sticker book, mastery heatmap |
| **v1.5** | Phonics + writing depth | 3 days | phoneme matching, case matching, free-draw, b/d drills |
| **v2** | English vocabulary v1 | 1 week | flashcards: animals, fruits, vegetables, body, family, colours, shapes — bilingual pairs |
| **v2.5** | Urdu Nastaliq tracing | 1 week | the differentiator |
| **v3** | Math foundation | 1 week | place value, addition, subtraction, **pahaday memoriser** |
| **v3.5** | Math depth | 4 days | currency, time, fractions, word problems |
| **v4** | Islamic Studies foundation | 1 week | Arabic alphabet (Qaida), kalimas, daily duas, Asma-ul-Husna unlock |
| **v4.5** | Surah memoriser + Wudu / Salah trainer | 4 days | the most parent-impactful release |
| **v5** | English grammar + reading | 1 week | nouns, verbs, tenses, sight words, comprehension |
| **v5.5** | Urdu grammar + poetry karaoke | 1 week | اسم/فعل/صفت + Lab pe aati hai + Bachay ki dua |
| **v6** | Pakistan pillar | 4 days | flag, anthem, provinces, currency, Quaid bio, Iqbal bio, mili naghmay |
| **v6.5** | Science + life skills | 1 week | senses, body, plants, animals, weather, manners |
| **v7** | Parent voice studio + daily plan | 1 week | record-your-voice, auto-curriculum, weekly digest email |
| **v7.5** | Ramadan & Eid companion | 4 days | seasonal, ships before Ramadan |
| **v8** | Optional / experimental | open | Punjabi/Sindhi/Pashto support, AR letter find, multiplayer race, AI tutor |

Total realistic timeline to "fully featured": **~10–12 weeks of focused build**, shipping continuously every 3-7 days.

---

## 15 — Risks & mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Islamic content has errors / sectarian issues | high | retain a qualified Islamic educator (preferably from a recognized madrasa OR Iqra Foundation curriculum) for content review before each Islamiat ship |
| Urdu Nastaliq path data scarce / wrong | high | budget v2.5 properly; commission a Pakistani type designer rather than scraping |
| Curriculum drifts from real Pakistani schools | medium | partner with 1-2 KG/early-primary teachers from a Pakistani school for sanity checks per phase |
| Audio asset volume becomes huge (thousands of words × 2 languages) | medium | use Groq TTS where quality permits + commission a small VO library for high-frequency items |
| Parent expectations exceed reality ("AI grades my kid") | medium | clear copy: "WonderTales scores tracing accuracy, supports learning — not a diagnostic tool" |
| Sectarian / cultural sensitivities | high | conservative defaults, opt-in for any controversial content, avoid Shia/Sunni-specific framings |
| Legal — using copyrighted nazms / songs | medium | only use public-domain or commission custom music |
| MongoDB doc bloat from free-draw + parent voice | high | move to S3/R2 early; never base64-encode audio in Mongo |
| Internet-required AI features fail in low-connectivity areas | medium | aggressive offline-first cache, graceful degradation for AI features |
| Kid memorises rote without understanding | medium | always pair tracing with phonics, always pair surah memorisation with translation toggle |

---

## 16 — Open questions (need your input before we start)

- [ ] **Class-level granularity:** do we ship as KG / 1 / 2 / 3 separate tracks, or one continuous level system? (Recommend: continuous level system with class-level milestones, since real kids progress unevenly.)
- [ ] **Islamic curriculum source:** which standard? (Iqra Foundation / Madani Qaida / school-board-aligned?)
- [ ] **Voice actor or TTS** for the high-frequency items (letters, numbers, kalimas)? VO is ~10× more emotionally engaging but ~50× more expensive.
- [ ] **Urdu calligraphy quality:** Nastaliq via Jameel Noori font (we already have it as a fallback) or commissioned hand-drawn paths?
- [ ] **Mother-tongue support beyond Urdu:** is Punjabi / Sindhi / Pashto a v8 goal or out-of-scope?
- [ ] **Parental control depth:** can parents disable any pillar entirely (e.g., a non-religious parent disabling Islamic Studies)?
- [ ] **Subscription model:** free? freemium? premium? (Affects which features are paywalled.)
- [ ] **Data residency:** Pakistani families may prefer data stored in a Pakistan / regional region.
- [ ] **Sticker / badge art:** generic emoji vs commissioned illustrations? (Latter is significantly more memorable.)
- [ ] **What grade should each pillar default to** when a parent picks "Class 1"? (i.e., the auto-mapping table.)

---

## 17 — Where I'd start *right now*

If we ship in this order, every phase delivers a self-contained "wow":

1. **Week 1 — v1 (tracing engine).** Prove the feel. Validate tolerance with one real kid. Build the engine that powers everything else.
2. **Week 2 — v2 (English vocabulary v1).** Layer flashcards on top of the tracing system using the bilingual content engine. Now we have *learning*, not just *practice*.
3. **Week 3 — v2.5 (Urdu Nastaliq).** The differentiator. Once this lands, no generic competitor can match the value to a Pakistani parent.
4. **Week 4 — v3 (Math foundation including pahaday).** The other thing every Pakistani parent stresses about. Multiplication tables sing-along will sell the app on its own.

After week 4, take stock with real-kid feedback. Most likely path: **v4 (Islamic Studies foundation) before v3.5 (math depth)** because Islamic Studies is the parent's *emotional* draw, while math depth is a "we'll get there" expectation.

---

## 18 — Closing principle

> **Pakistani parents don't want an "edutainment" app. They want a tool that helps their kid be confident in Urdu, sharp in English, fluent in math, grounded in Islam, proud of being Pakistani, and gentle as a person.** Every feature on this roadmap should pass that test before it ships.

If a feature doesn't ladder up to one of those six outcomes, it's the wrong feature.
