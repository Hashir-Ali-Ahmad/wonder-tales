/**
 * Foundations of Iman + Namaz — 13-card bundle covering three short
 * fact-based modules every Pakistani Sunni kid needs:
 *
 *   • 4 Famous Angels — Jibrail, Mikail, Israfil, Izrail
 *   • 4 Heavenly Books — Tawrah, Zaboor, Injeel, Qur'an + which
 *     Prophet received each
 *   • 5 Daily Prayers — Fajr, Zuhr, Asr, Maghrib, Isha + their
 *     **Hanafi rakat breakdowns** (Sunnah Muakkadah + Fard + Sunnah
 *     + Witr) as taught in Pakistani madrassas and Class 2-3 Islamiat
 *     textbooks.
 *
 * Authentic sources:
 *   • Angels: Qur'an 2:97-98 (Jibrail + Mikail named), Qur'an 32:11
 *     (Angel of Death / Izrail), Sahih Bukhari 4980 + Muslim 1763
 *     (Israfil and the trumpet).
 *   • Books: Qur'an 5:44 (Tawrah), 4:163 (Zaboor), 5:46 (Injeel),
 *     and the Qur'an is self-referencing throughout.
 *   • Prayer times + rakat counts: Hanafi standard from *Bahishti
 *     Zewar*, Mufti Taqi Usmani's *Namaz ke Masaa'il*, and the
 *     hadith of the daily prayer breakdowns (Bukhari 1117, 540, 553,
 *     567; Muslim 728).
 *
 * **Content review pending** — standard Hanafi rakat counts and
 * widely-accepted belief fundamentals; should be reviewed by a
 * qualified Islamic educator before final client release (per
 * profeature.md §15 risk note).
 */

export interface FoundationCard {
  /** Position 1..13 in the deck. */
  number: number;
  /** Section bucket — angels first, then books, then prayers. */
  category: "angel" | "book" | "prayer";
  /** Index within category — 1..4 for angels, 1..4 for books,
   *  1..5 for prayers. */
  indexInCategory: number;
  /** Display name in Urdu / Arabic script. */
  titleUrdu: string;
  /** Romanised name a Pakistani kid would say out loud. */
  titleEnglish: string;
  /** Short English subtitle / role / time. */
  subtitleEnglish: string;
  /** Short Urdu subtitle. */
  subtitleUrdu: string;
  /** Visual emoji hero. */
  emoji: string;
  /** Detailed Urdu explainer of the role / book / prayer. */
  detailUrdu: string;
  /** Detailed English explainer. */
  detailEnglish: string;
  /** Authentic source citation (Qur'an verse / Hadith number). */
  source: string;
  /** Theme color. */
  color: string;

  // ─── Category-specific fields ─────────────────────────────────

  /** Angel: which prophet they're associated with (for Jibrail) or
   *  what they're in charge of. */
  angelRole?: string;
  /** Book: which prophet received it. */
  bookProphet?: string;
  /** Prayer: time window in Urdu. */
  timeWindowUrdu?: string;
  /** Prayer: time window in English. */
  timeWindowEnglish?: string;
  /** Prayer: Hanafi rakat breakdown (numbers in standard fiqh order
   *  of recitation — Sunnah Ghair → Sunnah Muakkadah → Fard →
   *  Sunnah Muakkadah → Nafl → Witr → Nafl-after-Witr). */
  rakats?: {
    /** Sunnah Ghair Muakkadah BEFORE the Fard (non-emphasized —
     *  recommended but kid won't be questioned for skipping). */
    sunnahGhairBefore?: number;
    /** Sunnah Muakkadah BEFORE the Fard (emphasized — kid should
     *  always pray these). */
    sunnahBefore?: number;
    /** Obligatory Fard rakats — the minimum every Muslim must pray. */
    fard: number;
    /** Sunnah Muakkadah AFTER the Fard. */
    sunnahAfter?: number;
    /** Nafl rakats AFTER the Sunnah Muakkadah (before Witr if any).
     *  Standard Pakistani Hanafi breakdown for Zuhr, Maghrib, Isha. */
    nafl?: number;
    /** Witr (Hanafi-Wajib — only in Isha). */
    witr?: number;
    /** Nafl rakats AFTER the Witr (Isha only — 2 rakats). */
    naflAfterWitr?: number;
    /** Sum of Sunnah-Muakkadah + Fard + Witr — the count Pakistani
     *  kids memorise as "must-pray". */
    totalEmphasized: number;
    /** Full Hanafi rakat count including Nafl + Sunnah Ghair
     *  Muakkadah — what the kid would actually pray if performing
     *  the complete masnoon prayer. */
    totalFull: number;
  };
}

export const FOUNDATION_CARDS: FoundationCard[] = [
  // ─── 4 Famous Angels ───────────────────────────────────────────
  {
    number: 1,
    category: "angel",
    indexInCategory: 1,
    titleUrdu: "جبرائیل علیہ السلام",
    titleEnglish: "Jibrail AS",
    subtitleEnglish: "The Angel of Revelation",
    subtitleUrdu: "وحی لانے والے فرشتے",
    emoji: "📜",
    angelRole: "Brings revelation to prophets",
    detailUrdu:
      "جبرائیل علیہ السلام سب فرشتوں کے سردار ہیں۔ یہ وہ فرشتہ ہیں جو اللّٰہ تعالیٰ کی طرف سے وحی (پیغام) لے کر انبیاء کے پاس آتے تھے۔ ہمارے پیارے نبی محمد ﷺ کے پاس بھی پورا قرآن جبرائیل علیہ السلام ہی لے کر آئے۔",
    detailEnglish:
      "Jibrail AS is the chief of all angels. He is the one who brings revelation (the message) from Allah to the prophets. He brought the entire Qur'an to our beloved Prophet Muhammad ﷺ.",
    source: "Qur'an 2:97 · Sahih Bukhari 3 (Aisha RA — first revelation)",
    color: "#0F766E",
  },
  {
    number: 2,
    category: "angel",
    indexInCategory: 2,
    titleUrdu: "میکائیل علیہ السلام",
    titleEnglish: "Mikail AS",
    subtitleEnglish: "The Angel of Rain & Provisions",
    subtitleUrdu: "بارش اور رزق کے فرشتے",
    emoji: "🌧️",
    angelRole: "In charge of rain, food, plants",
    detailUrdu:
      "میکائیل علیہ السلام بارش، ہوا، فصلوں اور رزق پر مقرر ہیں۔ جب بارش برستی ہے، جب درختوں پر پھل آتے ہیں، جب اللّٰہ کسی کو رزق دیتا ہے — یہ سب کام اللّٰہ کے حکم سے میکائیل علیہ السلام کے ذریعے ہوتے ہیں۔",
    detailEnglish:
      "Mikail AS is in charge of rain, wind, crops, and providing sustenance. Whenever rain falls, fruit grows on trees, or Allah sends someone their daily food — all of this happens by Allah's command through Mikail AS.",
    source: "Qur'an 2:98 (named alongside Jibrail in defending Iman)",
    color: "#0891B2",
  },
  {
    number: 3,
    category: "angel",
    indexInCategory: 3,
    titleUrdu: "اسرافیل علیہ السلام",
    titleEnglish: "Israfil AS",
    subtitleEnglish: "The Angel of the Trumpet",
    subtitleUrdu: "صور پھونکنے والے فرشتے",
    emoji: "🎺",
    angelRole: "Will blow the Trumpet on the Day of Judgement",
    detailUrdu:
      "اسرافیل علیہ السلام قیامت کے دن صور پھونکیں گے۔ پہلی پھونک پر سب چیزیں ختم ہو جائیں گی، اور دوسری پھونک پر سب لوگ دوبارہ زندہ ہو کر اللّٰہ کے سامنے حساب کے لیے کھڑے ہوں گے۔",
    detailEnglish:
      "Israfil AS will blow the Trumpet on the Day of Judgement. With the first blow everything will come to an end, and with the second blow all people will be brought back to life to stand before Allah for accounting.",
    source: "Qur'an 39:68 · Sahih Bukhari 4814 (Abu Hurairah RA)",
    color: "#CA8A04",
  },
  {
    number: 4,
    category: "angel",
    indexInCategory: 4,
    titleUrdu: "عزرائیل علیہ السلام",
    titleEnglish: "Izrail AS",
    subtitleEnglish: "The Angel of Death (Malak-ul-Mawt)",
    subtitleUrdu: "روح قبض کرنے والے فرشتے",
    emoji: "🕊️",
    angelRole: "Takes the souls of people when they die",
    detailUrdu:
      "عزرائیل علیہ السلام کو ملک الموت (موت کا فرشتہ) بھی کہا جاتا ہے۔ جب کسی کا وقت آتا ہے، یہ اللّٰہ کے حکم سے اس کی روح قبض کرتے ہیں۔ نیک لوگوں کی روح بہت نرمی سے، اور برے لوگوں کی روح سختی سے قبض کرتے ہیں۔",
    detailEnglish:
      "Izrail AS is also called Malak-ul-Mawt (the Angel of Death). When a person's time comes, he takes their soul by Allah's command. He takes the souls of the righteous very gently, and the souls of the wicked harshly.",
    source: "Qur'an 32:11 (Malak-ul-Mawt named directly)",
    color: "#A21CAF",
  },

  // ─── 4 Heavenly Books ──────────────────────────────────────────
  {
    number: 5,
    category: "book",
    indexInCategory: 1,
    titleUrdu: "تَوْرات",
    titleEnglish: "Tawrah",
    subtitleEnglish: "Revealed to Musa AS",
    subtitleUrdu: "حضرت موسیٰ علیہ السلام پر نازل",
    emoji: "📖",
    bookProphet: "Musa (Moses) AS",
    detailUrdu:
      "تَوْرات اللّٰہ نے حضرت موسیٰ علیہ السلام پر نازل فرمائی۔ یہ یہودیوں (بنی اسرائیل) کی کتاب تھی۔ اس میں اللّٰہ کے احکامات اور بہت سے قصے ہیں۔ اب اصل تَوْرات محفوظ نہیں — صرف قرآن مکمل محفوظ ہے۔",
    detailEnglish:
      "The Tawrah was revealed by Allah to Prophet Musa (Moses) AS. It was the book of the Jews (Bani Isra'il). It contained Allah's commands and many stories. The original Tawrah is no longer preserved — only the Qur'an remains completely intact.",
    source: "Qur'an 5:44 · Qur'an 3:3",
    color: "#1D4ED8",
  },
  {
    number: 6,
    category: "book",
    indexInCategory: 2,
    titleUrdu: "زبور",
    titleEnglish: "Zaboor",
    subtitleEnglish: "Revealed to Dawud AS",
    subtitleUrdu: "حضرت داؤد علیہ السلام پر نازل",
    emoji: "🎵",
    bookProphet: "Dawud (David) AS",
    detailUrdu:
      "زبور اللّٰہ نے حضرت داؤد علیہ السلام پر نازل فرمائی۔ یہ زیادہ تر اللّٰہ کی تعریف اور دعاؤں پر مشتمل ہے۔ حضرت داؤد علیہ السلام کی آواز اتنی خوبصورت تھی کہ پہاڑ اور پرندے بھی ان کے ساتھ تسبیح کرتے تھے۔",
    detailEnglish:
      "The Zaboor was revealed by Allah to Prophet Dawud (David) AS. It mostly contains praises of Allah and prayers. Prophet Dawud's voice was so beautiful that even mountains and birds would glorify Allah along with him.",
    source: "Qur'an 4:163 · Qur'an 17:55",
    color: "#16A34A",
  },
  {
    number: 7,
    category: "book",
    indexInCategory: 3,
    titleUrdu: "اِنْجِيل",
    titleEnglish: "Injeel",
    subtitleEnglish: "Revealed to Isa AS",
    subtitleUrdu: "حضرت عیسیٰ علیہ السلام پر نازل",
    emoji: "📜",
    bookProphet: "Isa (Jesus) AS",
    detailUrdu:
      "اِنْجِيل اللّٰہ نے حضرت عیسیٰ علیہ السلام پر نازل فرمائی۔ یہ عیسائیوں کی کتاب تھی۔ اِنْجِيل میں ہمارے نبی محمد ﷺ کے آنے کی پیشین گوئی بھی تھی۔ اب اصل اِنْجِيل محفوظ نہیں رہی۔",
    detailEnglish:
      "The Injeel was revealed by Allah to Prophet Isa (Jesus) AS. It was the book of the Christians. The Injeel also foretold the coming of our Prophet Muhammad ﷺ. The original Injeel is no longer preserved.",
    source: "Qur'an 5:46 · Qur'an 61:6 (foretelling of Muhammad ﷺ)",
    color: "#DC2626",
  },
  {
    number: 8,
    category: "book",
    indexInCategory: 4,
    titleUrdu: "قُرآنِ مَجِیْد",
    titleEnglish: "Qur'an",
    subtitleEnglish: "Revealed to Muhammad ﷺ",
    subtitleUrdu: "حضرت محمد ﷺ پر نازل — آخری اور محفوظ کتاب",
    emoji: "📘",
    bookProphet: "Muhammad ﷺ (the final Prophet)",
    detailUrdu:
      "قرآن اللّٰہ کی آخری کتاب ہے، ہمارے نبی محمد ﷺ پر 23 سال میں نازل ہوئی۔ یہ سب سے کامل کتاب ہے اور قیامت تک ایک نقطہ بھی نہیں بدلے گا۔ اللّٰہ نے خود اس کی حفاظت کا ذمہ لیا ہے۔",
    detailEnglish:
      "The Qur'an is Allah's final book, revealed to our Prophet Muhammad ﷺ over 23 years. It is the most complete book and not a single dot will change until the Day of Judgement. Allah Himself has taken responsibility for protecting it.",
    source: "Qur'an 15:9 (Allah's promise of preservation) · Qur'an 2:2",
    color: "#7C3AED",
  },

  // ─── 5 Daily Prayers + Hanafi Rakat Breakdowns ────────────────
  {
    number: 9,
    category: "prayer",
    indexInCategory: 1,
    titleUrdu: "فجر",
    titleEnglish: "Fajr",
    subtitleEnglish: "Dawn prayer — 4 rakats total",
    subtitleUrdu: "صبح کی نماز — کل 4 رکعتیں",
    emoji: "🌅",
    timeWindowUrdu: "صبح صادق سے سورج طلوع ہونے تک",
    timeWindowEnglish: "From true dawn until sunrise",
    rakats: {
      sunnahBefore: 2,
      fard: 2,
      totalEmphasized: 4,
      totalFull: 4,
    },
    detailUrdu:
      "فجر کی نماز سب سے پہلی نماز ہے۔ پہلے 2 سنّت پڑھیں، پھر 2 فرض۔ کل 4 رکعتیں۔ فجر کے بعد نوافل نہیں ہیں (طلوع تک مکروہ وقت ہے)۔ فجر کی سنّت کی بہت اہمیت ہے — نبی ﷺ نے فرمایا یہ دنیا اور جو کچھ اس میں ہے، سب سے بہتر ہے۔",
    detailEnglish:
      "Fajr is the first prayer of the day. Pray 2 Sunnah first, then 2 Fard. Total 4 rakats. No Nafl after Fajr (it's a Makruh time until sunrise). The Fajr Sunnah is very important — the Prophet ﷺ said it is better than this world and all that is in it (Sahih Muslim 725).",
    source:
      "Sahih Bukhari 1117 (timing) · Sahih Muslim 725 (Sunnah of Fajr; Aisha RA)",
    color: "#0EA5E9",
  },
  {
    number: 10,
    category: "prayer",
    indexInCategory: 2,
    titleUrdu: "ظہر",
    titleEnglish: "Zuhr",
    subtitleEnglish: "Midday prayer — 12 rakats total",
    subtitleUrdu: "دوپہر کی نماز — کل 12 رکعتیں",
    emoji: "☀️",
    timeWindowUrdu: "زوال کے بعد، عصر تک",
    timeWindowEnglish: "After the sun passes its zenith until Asr",
    rakats: {
      sunnahBefore: 4,
      fard: 4,
      sunnahAfter: 2,
      nafl: 2,
      totalEmphasized: 10,
      totalFull: 12,
    },
    detailUrdu:
      "ظہر کی پوری ترتیب: 4 سنّت مؤکّدہ → 4 فرض → 2 سنّت مؤکّدہ → 2 نفل۔ کل 12 رکعتیں۔ کم از کم 10 رکعتیں (سنّت + فرض) ضرور پڑھیں؛ آخری 2 نفل مستحب ہیں۔",
    detailEnglish:
      "Full Zuhr sequence: 4 Sunnah Muakkadah → 4 Fard → 2 Sunnah Muakkadah → 2 Nafl. Total 12 rakats. At minimum pray the 10 emphasized (Sunnah Muakkadah + Fard); the final 2 Nafl are Mustahab (recommended).",
    source: "Sahih Muslim 728 (Aisha RA) · Tirmidhi 415",
    color: "#FBBF24",
  },
  {
    number: 11,
    category: "prayer",
    indexInCategory: 3,
    titleUrdu: "عصر",
    titleEnglish: "Asr",
    subtitleEnglish: "Afternoon prayer — 8 rakats total",
    subtitleUrdu: "سہ پہر کی نماز — کل 8 رکعتیں",
    emoji: "🌇",
    timeWindowUrdu: "ظہر کے بعد سے سورج زرد ہونے تک",
    timeWindowEnglish: "After Zuhr time ends until the sun turns yellow",
    rakats: {
      sunnahGhairBefore: 4,
      fard: 4,
      totalEmphasized: 4,
      totalFull: 8,
    },
    detailUrdu:
      "عصر کی پوری ترتیب: 4 سنّت غیر مؤکّدہ → 4 فرض۔ کل 8 رکعتیں۔ کم از کم 4 فرض ضرور پڑھیں؛ پہلی 4 سنّت غیر مؤکّدہ مستحب ہیں (لازم نہیں)۔ عصر کے بعد نوافل نہیں ہیں (مغرب تک مکروہ وقت ہے)۔",
    detailEnglish:
      "Full Asr sequence: 4 Sunnah Ghair Muakkadah → 4 Fard. Total 8 rakats. At minimum pray the 4 Fard; the 4 Sunnah before are Ghair Muakkadah (recommended, not emphasized). No Nafl after Asr (it's a Makruh time until Maghrib).",
    source: "Sahih Bukhari 553 · Tirmidhi 429",
    color: "#EA580C",
  },
  {
    number: 12,
    category: "prayer",
    indexInCategory: 4,
    titleUrdu: "مغرب",
    titleEnglish: "Maghrib",
    subtitleEnglish: "Sunset prayer — 7 rakats total",
    subtitleUrdu: "غروبِ آفتاب کی نماز — کل 7 رکعتیں",
    emoji: "🌆",
    timeWindowUrdu: "سورج غروب ہوتے ہی، شفق غائب ہونے تک",
    timeWindowEnglish: "Right after sunset until the red twilight fades",
    rakats: {
      fard: 3,
      sunnahAfter: 2,
      nafl: 2,
      totalEmphasized: 5,
      totalFull: 7,
    },
    detailUrdu:
      "مغرب کی پوری ترتیب: 3 فرض → 2 سنّت مؤکّدہ → 2 نفل۔ کل 7 رکعتیں۔ کم از کم 5 رکعتیں (سنّت + فرض) ضرور پڑھیں؛ آخری 2 نفل مستحب ہیں۔ یہ واحد نماز ہے جس میں 3 فرض ہوتے ہیں۔",
    detailEnglish:
      "Full Maghrib sequence: 3 Fard → 2 Sunnah Muakkadah → 2 Nafl. Total 7 rakats. At minimum pray the 5 emphasized (Sunnah Muakkadah + Fard); the final 2 Nafl are Mustahab. This is the only prayer with 3 Fard.",
    source: "Sahih Bukhari 540 (timing) · Sahih Muslim 729 (Sunnah after)",
    color: "#DC2626",
  },
  {
    number: 13,
    category: "prayer",
    indexInCategory: 5,
    titleUrdu: "عشاء",
    titleEnglish: "Isha",
    subtitleEnglish: "Night prayer — 17 rakats total",
    subtitleUrdu: "رات کی نماز — کل 17 رکعتیں",
    emoji: "🌙",
    timeWindowUrdu: "شفق غائب ہونے کے بعد سے، طلوعِ صبح تک",
    timeWindowEnglish: "After twilight fades until pre-dawn",
    rakats: {
      sunnahGhairBefore: 4,
      fard: 4,
      sunnahAfter: 2,
      nafl: 2,
      witr: 3,
      naflAfterWitr: 2,
      totalEmphasized: 9,
      totalFull: 17,
    },
    detailUrdu:
      "عشاء سب سے لمبی نماز ہے۔ پوری ترتیب: 4 سنّت غیر مؤکّدہ → 4 فرض → 2 سنّت مؤکّدہ → 2 نفل → 3 وتر (واجب) → 2 نفل۔ کل 17 رکعتیں۔ کم از کم 9 رکعتیں (سنّت مؤکّدہ + فرض + وتر) ضرور پڑھیں۔ وتر حنفی فقہ میں واجب ہیں — انہیں نہیں چھوڑنا۔",
    detailEnglish:
      "Isha is the longest prayer. Full sequence: 4 Sunnah Ghair Muakkadah → 4 Fard → 2 Sunnah Muakkadah → 2 Nafl → 3 Witr (Wajib) → 2 Nafl. Total 17 rakats. At minimum pray the 9 emphasized (Sunnah Muakkadah + Fard + Witr). Witr is Wajib in Hanafi fiqh — never skip it.",
    source: "Sahih Bukhari 567 (timing) · Tirmidhi 454 (Witr; Ali RA)",
    color: "#1D4ED8",
  },
];

export const CATEGORY_LABELS: Record<
  FoundationCard["category"],
  { english: string; urdu: string }
> = {
  angel: { english: "Angel", urdu: "فرشتہ" },
  book: { english: "Heavenly Book", urdu: "آسمانی کتاب" },
  prayer: { english: "Daily Prayer", urdu: "روزانہ نماز" },
};

export function masteryKey(cardNumber: number): string {
  return `fdn:${cardNumber}`;
}
