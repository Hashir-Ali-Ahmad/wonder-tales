import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";

// Mastery rule for v1: any passing attempt (≥ 1 star — same as `passed`)
// marks a glyph mastered. We aligned mastery with the "passed" gate so
// that whenever the kid sees the "Next" button (only shown on passed),
// the green ✓ also lands on that letter's grid card. Splitting passed
// from mastered confused kids who saw "Next" but no check, so they
// thought tracing didn't count. We can promote stricter "deep mastery"
// (e.g. gold ✓ for 3 sessions ≥ 2 stars) on top of this without
// breaking the schema.
const MASTERY_SESSIONS_REQUIRED = 1;
const MASTERY_MIN_STARS = 1;

interface AttemptDoc {
  attempts: number;
  bestScore: number;
  bestStars: number;
  sessionsAtTwoStars: number;
  lastAt?: Date;
  masteredAt?: Date;
}

/**
 * Map a glyph to the module name that the badge engine + parent
 * dashboard already understand.
 *
 *   - "qaida:<letter>" (namespaced) → "islamic_qaida". Used by v4
 *     Arabic Qaida — Arabic letters share Unicode codepoints with
 *     Urdu (ا، ب، ت…) so we namespace Qaida mastery to prevent the
 *     Urdu module's progress from bleeding into Qaida tiles (kid
 *     learns ا in Urdu → it auto-marks "Alif" in Qaida as learnt).
 *   - "asma:<n>" (namespaced) → "islamic_asma". Used by v4.5 Asma-ul-
 *     Husna — keys are the position 1..99 in the Tirmidhi list, so
 *     the namespace prevents numeric digits clashing with the
 *     "numbers" module.
 *   - "wudu:<n>" (namespaced) → "islamic_wudu". v4.6 Wudu trainer —
 *     keys are step 1..9 in the Hanafi sequence.
 *   - "salah:<n>" (namespaced) → "islamic_salah". v4.6 Salah position
 *     cards — keys are rakat-step 1..7 (Takbeer..Salam, with Qaumah).
 *   - "recite:<n>" (namespaced) → "islamic_recite". v4.6.1 Namaz
 *     Recitations — keys are recitation 1..13 incl. Surah Fatiha,
 *     Ikhlas, full Tashahhud, Durood, Rabbi-j'alni dua.
 *   - "surah:<n>" (namespaced) → "islamic_surah". v4.7 Surah
 *     Memoriser — keys are the Qur'anic surah numbers (1, 103, 108,
 *     109, 112, 113, 114 in launch deck).
 *   - "iman:<n>" (namespaced) → "islamic_iman". v4.7 Iman & Arkan —
 *     keys are 1..11 (5 Pillars + 6 Articles of Faith).
 *   - "akhlaq:<n>" (namespaced) → "islamic_akhlaq". v4.8 Akhlaq & Adab
 *     — keys are 1..12 (8 character cards + 4 manners cards).
 *   - "hadith:<n>" (namespaced) → "islamic_hadith". v4.9 Hadith for
 *     Kids — keys are 1..20, each one from Bukhari/Muslim/Sunan with
 *     verifiable citation.
 *   - "fdn:<n>" (namespaced) → "islamic_foundations". v5.0 Iman &
 *     Namaz Foundations — keys are 1..13 (4 Angels + 4 Books + 5
 *     Prayers with Hanafi rakat breakdowns).
 *   - "hh:<n>" (namespaced) → "islamic_halal_haram". v5.1 Halal &
 *     Haram basics — keys are 1..12.
 *   - "tjwd:<n>" (namespaced) → "islamic_tajweed". v5.1 Tajweed
 *     basics — keys are 1..5 (intro + Madd + Ghunnah + Shaddah +
 *     Qalqalah).
 *   - "prophet:<n>" (namespaced) → "islamic_prophets". v5.6 Qisas-ul-
 *     Anbiya — keys are 1..7 (Adam · Nuh · Ibrahim · Yusuf · Musa ·
 *     Isa · Muhammad ﷺ). Every story sourced from Qur'an + Sahih
 *     hadith; Israeliyat avoided.
 *   - "read_blend:<n>" (namespaced) → "reading_english_blend". v6.0
 *     Reading Ladder M1 — keys are 1..50 (CVC words across 5 short-
 *     vowel groups).
 *   - "read_build:<n>" (namespaced) → "reading_english_builder". v6.1
 *     Reading Ladder M2 — keys are 1..60 (CVC + CCVC + CVCC across 3
 *     difficulty stages). Built on the new <DragDropArea> engine.
 *   - "read_family:<n>" (namespaced) → "reading_english_families".
 *     v6.1 Reading Ladder M3 — keys are 1..15 (rime families × 6
 *     onsets each = 90 rhyming words). Family-level mastery.
 *   - "read_sentence:<n>" (namespaced) → "reading_english_sentences".
 *     v6.2 Reading Ladder M5 — keys are 1..40 (sentences from 3 to 7
 *     words, drag-into-order puzzle).
 *   - "read_blank:<n>" (namespaced) → "reading_english_blanks". v6.2
 *     Reading Ladder M6 — keys are 1..60 (fill-in-the-blank cloze
 *     sentences across 3 stages: 1 / 2 / 3 blanks).
 *   - "read_sight:<n>" (namespaced) → "reading_english_sight". v6.3
 *     Reading Ladder M4 — keys are 1..50 (top Dolch/Fry sight
 *     words, hear-and-pick recognition).
 *   - "read_story:<n>" (namespaced) → "reading_english_stories". v6.3
 *     Reading Ladder M7 — keys are 1..10 (mini-stories with karaoke
 *     read-along + comprehension Qs).
 *   - "read_blend_ur:<n>" (namespaced) → "reading_urdu_blend". v6.4
 *     Urdu Reading Ladder M1 — keys are 1..30 (Urdu CVC-ish words
 *     across 3 stages; isolated letters fuse into connected word via
 *     Noto Nastaliq Urdu's OpenType shaping).
 *   - "read_build_ur:<n>" (namespaced) → "reading_urdu_builder".
 *     v6.4 Urdu M2 — keys are 1..30 (RTL drag-letters-into-slots
 *     spelling puzzle).
 *   - "read_family_ur:<n>" (namespaced) → "reading_urdu_families".
 *     v6.4 Urdu M3 — keys are 1..10 (Urdu rime families × ~4-5
 *     onsets each; family-level mastery).
 *   - "read_sight_ur:<n>" (namespaced) → "reading_urdu_sight". v6.5
 *     Urdu M4 — keys are 1..30 (high-frequency Urdu sight words,
 *     hear-and-pick recognition).
 *   - "read_sentence_ur:<n>" (namespaced) → "reading_urdu_sentences".
 *     v6.5 Urdu M5 — keys are 1..25 (3-6 word RTL sentence builder).
 *   - "read_blank_ur:<n>" (namespaced) → "reading_urdu_blanks". v6.5
 *     Urdu M6 — keys are 1..30 (RTL fill-in-the-blank, 1-2 blanks).
 *   - "read_story_ur:<n>" (namespaced) → "reading_urdu_stories". v6.5
 *     Urdu M7 — keys are 1..5 (Urdu mini-stories with karaoke + Qs).
 *   - "pk_flag:<n>" / "pk_sym:<n>" / "pk_prov:<n>" / "pk_hero:<n>" →
 *     v5.2 Pakistan/GK — flag symbolism, national symbols, provinces,
 *     and heroes (Quaid + Iqbal + Bachay ki Dua).
 *   - "pk_naghma:<n>" / "pk_indep:<n>" / "pk_money:<n>" /
 *     "pk_city:<n>" → v5.5 Pakistan/GK wave 2 — Mili Naghmay,
 *     Independence Day story, Currency & Money, Famous Cities.
 *   - "sci_body:<n>" / "sci_sense:<n>" / "sci_solar:<n>" /
 *     "sci_animal:<n>" → v5.3 Science — My Body, 5 Senses, Solar
 *     System, Animals & Habitats.
 *   - "sci_plant:<n>" / "sci_weather:<n>" → v5.4 Science — Plants
 *     (parts, growth, photosynthesis, Pakistani crops) and Weather
 *     (sun/clouds/rain/wind/snow + Pakistan's 5 seasons).
 *   - Single digit 0..9 → "numbers"
 *   - Single Latin letter → "english_alphabet"
 *   - Anything else (Urdu Nastaliq codepoints) → "urdu_alphabet"
 */
function inferLearningModule(glyph: string): string {
  if (glyph.startsWith("qaida:")) return "islamic_qaida";
  if (glyph.startsWith("asma:")) return "islamic_asma";
  if (glyph.startsWith("wudu:")) return "islamic_wudu";
  if (glyph.startsWith("salah:")) return "islamic_salah";
  if (glyph.startsWith("recite:")) return "islamic_recite";
  if (glyph.startsWith("surah:")) return "islamic_surah";
  if (glyph.startsWith("iman:")) return "islamic_iman";
  if (glyph.startsWith("akhlaq:")) return "islamic_akhlaq";
  if (glyph.startsWith("hadith:")) return "islamic_hadith";
  if (glyph.startsWith("fdn:")) return "islamic_foundations";
  if (glyph.startsWith("hh:")) return "islamic_halal_haram";
  if (glyph.startsWith("tjwd:")) return "islamic_tajweed";
  if (glyph.startsWith("prophet:")) return "islamic_prophets";
  if (glyph.startsWith("read_blend:")) return "reading_english_blend";
  if (glyph.startsWith("read_build:")) return "reading_english_builder";
  if (glyph.startsWith("read_family:")) return "reading_english_families";
  if (glyph.startsWith("read_sentence:")) return "reading_english_sentences";
  if (glyph.startsWith("read_blank:")) return "reading_english_blanks";
  if (glyph.startsWith("read_sight:")) return "reading_english_sight";
  if (glyph.startsWith("read_story:")) return "reading_english_stories";
  if (glyph.startsWith("read_blend_ur:")) return "reading_urdu_blend";
  if (glyph.startsWith("read_build_ur:")) return "reading_urdu_builder";
  if (glyph.startsWith("read_family_ur:")) return "reading_urdu_families";
  if (glyph.startsWith("read_sight_ur:")) return "reading_urdu_sight";
  if (glyph.startsWith("read_sentence_ur:")) return "reading_urdu_sentences";
  if (glyph.startsWith("read_blank_ur:")) return "reading_urdu_blanks";
  if (glyph.startsWith("read_story_ur:")) return "reading_urdu_stories";
  if (glyph.startsWith("pk_flag:")) return "pakistan_flag";
  if (glyph.startsWith("pk_sym:")) return "pakistan_symbols";
  if (glyph.startsWith("pk_prov:")) return "pakistan_provinces";
  if (glyph.startsWith("pk_hero:")) return "pakistan_heroes";
  if (glyph.startsWith("pk_naghma:")) return "pakistan_naghmay";
  if (glyph.startsWith("pk_indep:")) return "pakistan_independence";
  if (glyph.startsWith("pk_money:")) return "pakistan_currency";
  if (glyph.startsWith("pk_city:")) return "pakistan_cities";
  if (glyph.startsWith("sci_body:")) return "science_body";
  if (glyph.startsWith("sci_sense:")) return "science_senses";
  if (glyph.startsWith("sci_solar:")) return "science_solar";
  if (glyph.startsWith("sci_animal:")) return "science_animals";
  if (glyph.startsWith("sci_plant:")) return "science_plants";
  if (glyph.startsWith("sci_weather:")) return "science_weather";
  if (/^[0-9]$/.test(glyph)) return "numbers";
  if (/^[A-Za-z]$/.test(glyph)) return "english_alphabet";
  return "urdu_alphabet";
}

/**
 * POST /api/child/learn/trace-attempt
 * Body: { glyph: string, stars: 0..3, score: 0..100 }
 *
 * Records one tracing attempt for the logged-in child. The glyph is
 * marked mastered (`masteredAt` set, glyph added to `masteredLetters[]`)
 * the first time the kid scores ≥ 2 stars. Idempotent on the mastery
 * flag — once mastered, repeated attempts just bump `attempts` / `bestScore`.
 *
 * Implementation note: uses MongoDB's atomic `$set` + `$addToSet`
 * operators in a single update, NOT `child.save()` after in-memory
 * mutation. The save-based approach was silently losing prior writes
 * when consecutive attempts came in (mongoose Map / nested-doc edge case),
 * leaving the grid stuck at 0% progress.
 */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const glyph = typeof body?.glyph === "string" ? body.glyph : null;
  const stars = Number(body?.stars);
  const score = Number(body?.score);

  // 30-char glyph limit accommodates namespaced module keys like
  // "qaida:ا" (used to separate Arabic Qaida mastery from Urdu
  // alphabet mastery — they share Unicode codepoints). Bare-glyph
  // entries (used by English / Urdu / Numbers) are still 1-2 chars.
  if (!glyph || glyph.length > 30 || isNaN(stars) || isNaN(score)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  if (stars < 0 || stars > 3 || score < 0 || score > 100) {
    return NextResponse.json({ error: "Out of range" }, { status: 400 });
  }

  await dbConnect();

  // 1. Read just the fields we need to compute the new attempt state.
  const existing = await Child.findById(session.user.id)
    .select("progress.letterAttempts progress.masteredLetters")
    .lean();
  if (!existing) {
    return NextResponse.json({ error: "Child not found" }, { status: 404 });
  }

  const lean = existing as {
    progress?: {
      letterAttempts?: Record<string, AttemptDoc> | Map<string, AttemptDoc>;
      masteredLetters?: string[];
    };
  };

  // .lean() turns Mongoose Maps into plain objects, so a direct property
  // lookup works either way.
  const attemptsObj =
    (lean.progress?.letterAttempts as Record<string, AttemptDoc>) || {};
  const prev: AttemptDoc =
    attemptsObj[glyph] ?? {
      attempts: 0,
      bestScore: 0,
      bestStars: 0,
      sessionsAtTwoStars: 0,
    };

  const next: AttemptDoc = {
    attempts: prev.attempts + 1,
    bestScore: Math.max(prev.bestScore, score),
    bestStars: Math.max(prev.bestStars, stars),
    sessionsAtTwoStars:
      stars >= MASTERY_MIN_STARS
        ? prev.sessionsAtTwoStars + 1
        : prev.sessionsAtTwoStars,
    lastAt: new Date(),
    masteredAt: prev.masteredAt,
  };

  let justMastered = false;
  if (
    !prev.masteredAt &&
    next.sessionsAtTwoStars >= MASTERY_SESSIONS_REQUIRED
  ) {
    next.masteredAt = new Date();
    justMastered = true;
  }

  // 2. Atomic update — MongoDB-side, can't race with another concurrent
  // attempt on a different glyph.
  const updateOps: Record<string, unknown> = {
    $set: {
      [`progress.letterAttempts.${glyph}`]: next,
    },
  };
  if (next.masteredAt) {
    updateOps.$addToSet = { "progress.masteredLetters": glyph };
  }

  // Tracing was previously invisible to the parent dashboard's "Today"
  // snapshot and to the badge engine — neither read `letterAttempts`
  // (they read `learningHistory`). Push a single entry per *passing*
  // attempt so:
  //   • TodaySnapshot shows "Learned A · english_alphabet" today
  //   • badges-server's uniqueByModule counts each glyph once toward
  //     english_master / urdu_star / number_ninja
  // We deliberately push only on `passed` (not every attempt) so a
  // kid retrying a tough letter doesn't spam 20 entries into the array.
  const passed = stars >= MASTERY_MIN_STARS;
  if (passed) {
    const learningModule = inferLearningModule(glyph);
    updateOps.$push = {
      learningHistory: {
        module: learningModule,
        itemId: glyph,
        score,
        accuracy: score,
        completedAt: new Date(),
      },
    };
  }

  await Child.updateOne({ _id: session.user.id }, updateOps);

  // v6.7 Star Bank — award exactly 1 star the first time a glyph is
  // mastered. Run as a separate raw-driver $inc because Mongoose's
  // schema strict-mode (under Next.js hot-reload model caching) can
  // silently drop writes to fields added after the model was first
  // compiled. The raw driver path bypasses Mongoose entirely and
  // guarantees the write lands. `justMastered` already gates "not
  // previously mastered" so the $inc is safe without further dedup;
  // replaying the module never re-awards.
  if (justMastered) {
    try {
      await Child.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(session.user.id) },
        { $inc: { "progress.stars": 1 } },
      );
    } catch {
      // Star award is a side-channel — don't fail the whole attempt
      // if it errors. The mastery state is still recorded.
    }
  }

  // 3. Read back the canonical mastered list so the client renders
  // exactly what's in the DB (not just what we hoped to write). Also
  // return the post-update star balance so the client cache can pop
  // the new total without a second fetch.
  const after = await Child.findById(session.user.id)
    .select("progress.masteredLetters progress.stars")
    .lean();
  const afterTyped =
    (after as
      | { progress?: { masteredLetters?: string[]; stars?: number } }
      | null) ?? null;
  const masteredLetters = afterTyped?.progress?.masteredLetters ?? [];
  const starBalance = afterTyped?.progress?.stars ?? 0;

  return NextResponse.json({
    success: true,
    glyph,
    attempt: next,
    mastered: !!next.masteredAt,
    justMastered,
    masteredLetters,
    stars: starBalance,
  });
}

/**
 * GET /api/child/learn/trace-attempt
 * Returns the kid's current mastery state — used by alphabet/number grids
 * to render the green ✓ on each mastered cell.
 */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const child = await Child.findById(session.user.id)
    .select("progress.letterAttempts progress.masteredLetters")
    .lean();

  type ProgressLean = {
    letterAttempts?: Record<string, unknown>;
    masteredLetters?: string[];
  };
  const progress = (child as { progress?: ProgressLean } | null)?.progress;

  return NextResponse.json({
    masteredLetters: progress?.masteredLetters ?? [],
    letterAttempts: progress?.letterAttempts ?? {},
  });
}
