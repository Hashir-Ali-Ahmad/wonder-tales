/**
 * Halal & Haram basics — what's allowed and what's forbidden in
 * everyday food + drink, for Pakistani Sunni kids.
 *
 * Every card cites its primary source — Qur'an ayah or Sahih
 * Bukhari/Muslim hadith number. Translations cross-referenced with:
 *   • Mufti Muhammad Shafi's *Ma'arif-ul-Quran* (food chapters)
 *   • Mufti Taqi Usmani's *Halal aur Haram* (Maktaba Ma'arif-ul-Quran)
 *   • *Bahishti Zewar* — Halal & Haram chapter
 *
 * 10 cards balanced 5 halal / 5 haram, plus a few "check the
 * ingredients" items kids encounter (gummies, sweets).
 *
 * **Content review pending** — standard Hanafi halal/haram rulings,
 * but a qualified Islamic educator should verify before final client
 * release (per profeature.md §15 risk note).
 */

export interface HalalHaramItem {
  /** Position 1..12 in the deck. */
  number: number;
  /** "halal" (allowed) or "haram" (forbidden). Drives the colour
   *  scheme and the big status pill. */
  status: "halal" | "haram";
  /** Short English title (the thing). */
  titleEnglish: string;
  /** Urdu title. */
  titleUrdu: string;
  /** Visual emoji. */
  emoji: string;
  /** "Why" — Urdu kid-friendly explainer of the ruling. */
  reasonUrdu: string;
  /** "Why" — English kid-friendly explainer. */
  reasonEnglish: string;
  /** Authentic citation — Qur'an verse or hadith reference. */
  source: string;
}

export const HALAL_HARAM_ITEMS: HalalHaramItem[] = [
  // ─── Halal items ──────────────────────────────────────────────
  {
    number: 1,
    status: "halal",
    titleEnglish: "Halal-slaughtered meat",
    titleUrdu: "حلال ذبیحہ گوشت",
    emoji: "🍖",
    reasonUrdu:
      "اللّٰہ کا نام لے کر (بسم اللّٰہ، اللّٰہ اکبر) ذبح کیا گیا چکن، گائے، بکری اور دیگر حلال جانوروں کا گوشت کھانا حلال ہے۔",
    reasonEnglish:
      "Chicken, beef, mutton, and other halal animals slaughtered while saying Allah's name (Bismillah, Allahu Akbar) are halal to eat.",
    source: "Qur'an 6:118 · Sahih Bukhari 5499 (Rafi' ibn Khadij RA)",
  },
  {
    number: 2,
    status: "halal",
    titleEnglish: "Fish",
    titleUrdu: "مچھلی",
    emoji: "🐟",
    reasonUrdu:
      "ہر قسم کی مچھلی حلال ہے۔ مچھلی کو ذبح کرنے کی ضرورت نہیں — سمندر سے نکلتے ہی حلال ہے۔",
    reasonEnglish:
      "All fish is halal. Fish doesn't need Islamic slaughter — once it comes out of the water, it's already halal.",
    source: "Qur'an 5:96 (\"The game of the sea has been made lawful for you\")",
  },
  {
    number: 3,
    status: "halal",
    titleEnglish: "Fruits & vegetables",
    titleUrdu: "پھل اور سبزیاں",
    emoji: "🍎",
    reasonUrdu:
      "اللّٰہ نے زمین سے اگنے والی ہر اچھی چیز حلال کی ہے — سیب، کیلے، گاجر، آلو، چاول، گندم۔ سب حلال۔",
    reasonEnglish:
      "Allah has made every good thing growing from the earth halal — apples, bananas, carrots, potatoes, rice, wheat. All halal.",
    source: "Qur'an 2:168 (\"O mankind, eat from whatever is on earth lawful and good\")",
  },
  {
    number: 4,
    status: "halal",
    titleEnglish: "Milk, yogurt & dairy",
    titleUrdu: "دودھ، دہی اور ڈیری",
    emoji: "🥛",
    reasonUrdu:
      "دودھ، دہی، مکھن، پنیر، گھی — حلال جانوروں سے ملنے والی ہر دودھ کی چیز حلال ہے۔",
    reasonEnglish:
      "Milk, yogurt, butter, cheese, ghee — all dairy from halal animals is halal. (Note: some cheeses use rennet — check the source if you're not sure.)",
    source: "Qur'an 16:66 (the Qur'anic mention of milk as a blessing)",
  },
  {
    number: 5,
    status: "halal",
    titleEnglish: "Eggs",
    titleUrdu: "انڈے",
    emoji: "🥚",
    reasonUrdu:
      "حلال پرندوں (مرغی، بطخ، بٹیر) کے انڈے حلال ہیں۔ روزانہ ناشتے میں کھائیں۔",
    reasonEnglish:
      "Eggs from halal birds (chicken, duck, quail) are halal. A good breakfast staple.",
    source: "General permissibility under Qur'an 2:168 + scholarly consensus",
  },
  {
    number: 6,
    status: "halal",
    titleEnglish: "Halal sweets & candies",
    titleUrdu: "حلال مٹھائی اور کینڈی",
    emoji: "🍬",
    reasonUrdu:
      "وہ مٹھائیاں اور کینڈیاں جن میں حلال اجزاء ہوں (حلال جلیٹن، حلال رنگ) حلال ہیں۔ پیکٹ پر 'حلال' کا نشان دیکھو۔",
    reasonEnglish:
      "Sweets and candies made with halal ingredients (halal gelatin, halal colours) are halal. Look for the 'Halal' label on the packet.",
    source: "General permissibility — check ingredients for haram items",
  },

  // ─── Haram items ──────────────────────────────────────────────
  {
    number: 7,
    status: "haram",
    titleEnglish: "Pork (sooar)",
    titleUrdu: "سؤر کا گوشت",
    emoji: "🐖",
    reasonUrdu:
      "اللّٰہ نے قرآن میں واضح طور پر سؤر کا گوشت حرام قرار دیا ہے۔ بیکن، ہام، پیپروپی پیزا — یہ سب سؤر کا گوشت ہیں اور بالکل حرام۔",
    reasonEnglish:
      "Allah has clearly forbidden pork in the Qur'an. Bacon, ham, pepperoni pizza, sausages made from pork — all are haram, no exceptions.",
    source: "Qur'an 5:3 · 6:145 · 16:115 (mentioned in four places)",
  },
  {
    number: 8,
    status: "haram",
    titleEnglish: "Alcohol & intoxicants",
    titleUrdu: "شراب اور نشہ",
    emoji: "🚫",
    reasonUrdu:
      "اللّٰہ نے قرآن میں فرمایا کہ شراب اور ہر نشہ آور چیز شیطان کا کام ہے۔ نشہ والی دوائیں، شراب والی چاکلیٹ — یہ سب حرام۔",
    reasonEnglish:
      "Allah said in the Qur'an that wine and every intoxicant is from Satan's work. Alcoholic drinks, drugs, even chocolates with alcohol — all haram.",
    source: "Qur'an 5:90 (\"intoxicants are an abomination from Satan\") · 2:219",
  },
  {
    number: 9,
    status: "haram",
    titleEnglish: "Carrion (dead animal)",
    titleUrdu: "مردار جانور",
    emoji: "❌",
    reasonUrdu:
      "جو جانور بسم اللّٰہ پڑھ کر ذبح نہ کیا گیا ہو — مثلاً غیر مسلم کے ذبیحے کا گوشت یا خود مر گیا ہو — وہ حرام ہے۔",
    reasonEnglish:
      "Any animal not slaughtered Islamically (with Bismillah) — including meat from non-Muslim slaughter without Allah's name, or animals that died on their own — is haram.",
    source: "Qur'an 5:3 · 6:121 (\"do not eat that on which Allah's name was not mentioned\")",
  },
  {
    number: 10,
    status: "haram",
    titleEnglish: "Blood",
    titleUrdu: "خون",
    emoji: "🩸",
    reasonUrdu:
      "بہتا ہوا خون پینا یا کھانا حرام ہے۔ یہی وجہ ہے کہ حلال ذبح میں جانور سے سارا خون نکالا جاتا ہے۔",
    reasonEnglish:
      "Flowing blood is haram to eat or drink. That's why halal slaughter drains all the blood from the animal — to remove this haram part.",
    source: "Qur'an 5:3 · 6:145",
  },
  {
    number: 11,
    status: "haram",
    titleEnglish: "Animals with fangs or talons",
    titleUrdu: "نوکیلے دانت یا پنجوں والے جانور",
    emoji: "🦁",
    reasonUrdu:
      "شیر، چیتا، بھیڑیا، کتا، بلّی، اور شکاری پرندے (عقاب، باز) — ان سب کا گوشت حرام ہے۔",
    reasonEnglish:
      "Lions, tigers, wolves, dogs, cats, and birds of prey (eagles, hawks) — their meat is haram.",
    source:
      "Sahih Muslim 1933 (fanged beasts — Ibn Abbas RA) · Sahih Muslim 1934 (taloned birds)",
  },
  {
    number: 12,
    status: "haram",
    titleEnglish: "Non-halal gelatin candy",
    titleUrdu: "حرام جلیٹن والی کینڈی",
    emoji: "🍭",
    reasonUrdu:
      "بہت سی گمی، مارشمیلوز اور ٹافیاں جلیٹن سے بنتی ہیں جو سؤر یا غیر ذبیحہ جانور سے آتی ہے — یہ حرام ہے۔ پیکٹ پر ضرور دیکھو۔",
    reasonEnglish:
      "Many gummies, marshmallows, and chewy candies are made with gelatin from pork or non-halal animals — that's haram. Always check the packet first.",
    source:
      "General rule — derivatives of haram source are haram (Mufti Taqi Usmani fatwa, standard Hanafi position)",
  },
];

export function masteryKey(itemNumber: number): string {
  return `hh:${itemNumber}`;
}
