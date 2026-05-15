/**
 * Pakistan Flag — symbolism and history for Pakistani Class 1-3 kids.
 *
 * Source: Government of Pakistan official flag specification + standard
 * Class 1-3 Pakistan Studies textbook explanations. Aspect ratio 3:2;
 * white hoist stripe = 1/4 of the flag width; green field = 3/4.
 * Adopted 11 August 1947 by the Constituent Assembly of Pakistan,
 * designed by Syed Amir-uddin Kedwaii.
 */

export interface FlagCard {
  /** Position 1..5 in the deck. */
  number: number;
  /** English title. */
  titleEnglish: string;
  /** Urdu title. */
  titleUrdu: string;
  /** Single-line summary in English. */
  summaryEnglish: string;
  /** Single-line summary in Urdu. */
  summaryUrdu: string;
  /** Detailed Urdu explainer. */
  detailUrdu: string;
  /** Detailed English explainer. */
  detailEnglish: string;
  /** Theme colour. */
  color: string;
  /** Which part of the flag this card focuses on — drives the SVG
   *  highlight (the matching part renders in colour, the rest is
   *  desaturated so the kid sees what's being described). */
  focus: "whole" | "green" | "white" | "crescent" | "star";
}

export const FLAG_CARDS: FlagCard[] = [
  {
    number: 1,
    titleEnglish: "Our Flag",
    titleUrdu: "ہمارا پرچم",
    summaryEnglish: "Adopted 11 August 1947 — the symbol of Pakistan",
    summaryUrdu: "11 اگست 1947 کو منظور ہوا — پاکستان کی پہچان",
    detailUrdu:
      "پاکستان کا پرچم 11 اگست 1947 کو منظور ہوا — آزادی سے صرف 3 دن پہلے۔ اسے سید امیر الدین قدوائی نے ڈیزائن کیا تھا۔ پرچم کا تناسب 3:2 ہے: گہرا سبز رنگ، چاند، ستارہ اور سفید پٹی۔",
    detailEnglish:
      "The Pakistan flag was adopted on 11 August 1947 — just 3 days before Independence Day. It was designed by Syed Amir-uddin Kedwaii. The flag has a 3:2 ratio: a dark green field, a crescent, a star, and a white stripe on the hoist side.",
    color: "#01411C",
    focus: "whole",
  },
  {
    number: 2,
    titleEnglish: "The Green Field",
    titleUrdu: "سبز رنگ",
    summaryEnglish: "Represents the Muslim majority of Pakistan",
    summaryUrdu: "پاکستان کی مسلم اکثریت کی علامت",
    detailUrdu:
      "پرچم کا گہرا سبز رنگ پاکستان کے مسلمانوں کی نمائندگی کرتا ہے۔ سبز رنگ اسلامی روایت میں مقدس ہے — یہ امن، خوشحالی اور اسلامی شناخت کا نشان ہے۔",
    detailEnglish:
      "The dark green field represents Pakistan's Muslim majority. Green is a sacred colour in Islamic tradition — a symbol of peace, prosperity, and Islamic identity.",
    color: "#01411C",
    focus: "green",
  },
  {
    number: 3,
    titleEnglish: "The White Stripe",
    titleUrdu: "سفید پٹی",
    summaryEnglish: "Represents Pakistan's non-Muslim minorities",
    summaryUrdu: "پاکستان کی غیر مسلم اقلیتوں کی نمائندگی کرتی ہے",
    detailUrdu:
      "بائیں طرف کی سفید پٹی پاکستان کی غیر مسلم اقلیتوں — ہندو، سکھ، مسیحی، پارسی اور دیگر — کی نمائندگی کرتی ہے۔ قائدِ اعظم نے فرمایا تھا کہ پاکستان میں ہر شہری کے یکساں حقوق ہوں گے، چاہے ان کا مذہب کوئی بھی ہو۔",
    detailEnglish:
      "The white stripe on the hoist side represents Pakistan's non-Muslim minorities — Hindus, Sikhs, Christians, Parsis, and others. Quaid-e-Azam said every citizen of Pakistan would have equal rights regardless of their religion.",
    color: "#707070",
    focus: "white",
  },
  {
    number: 4,
    titleEnglish: "The Crescent",
    titleUrdu: "چاند",
    summaryEnglish: "Symbol of progress and the Muslim Ummah",
    summaryUrdu: "ترقی اور مسلم امّت کی علامت",
    detailUrdu:
      "سبز میدان میں سفید چاند ترقی اور پاکستان کے روشن مستقبل کی علامت ہے۔ یہ مسلم امّہ — دنیا بھر کے مسلمانوں — کا بھی نشان ہے، کیونکہ چاند اسلامی کیلنڈر سے جڑا ہوا ہے۔",
    detailEnglish:
      "The white crescent in the green field symbolises progress and Pakistan's bright future. It also represents the Muslim Ummah — Muslims around the world — since the moon is tied to the Islamic calendar (Hijri).",
    color: "#01411C",
    focus: "crescent",
  },
  {
    number: 5,
    titleEnglish: "The Five-Pointed Star",
    titleUrdu: "پانچ نوکوں والا ستارہ",
    summaryEnglish: "Symbol of light and knowledge",
    summaryUrdu: "روشنی اور علم کی علامت",
    detailUrdu:
      "چاند کے ساتھ پانچ نوکوں والا سفید ستارہ علم، روشنی اور ہدایت کی علامت ہے۔ یہ پاکستانیوں کو یاد دلاتا ہے کہ تعلیم اور سچائی ہی ترقی کا راستہ ہے۔",
    detailEnglish:
      "The five-pointed white star next to the crescent stands for light, knowledge, and guidance. It reminds Pakistanis that education and truth are the path to progress.",
    color: "#CA8A04",
    focus: "star",
  },
];

export function masteryKey(cardNumber: number): string {
  return `pk_flag:${cardNumber}`;
}
