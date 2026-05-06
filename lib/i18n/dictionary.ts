/**
 * Translation dictionary. Keys are stable English labels prefixed by area.
 * Add new keys here as more pages adopt the `useT()` hook. For now we
 * cover the chrome and high-visibility marketing surfaces.
 */

export type Lang = "en" | "ur";

export const LANG_LABEL: Record<Lang, string> = {
  en: "English",
  ur: "اردو",
};

export const DICT: Record<string, Record<Lang, string>> = {
  // Sign in / auth
  "auth.welcome": {
    en: "Magical stories & learning for kids!",
    ur: "بچوں کے لیے جادوئی کہانیاں اور سیکھنے کا تجربہ!",
  },
  "auth.parent": { en: "Parents", ur: "والدین" },
  "auth.kid": { en: "Kids", ur: "بچے" },
  "auth.username": { en: "Username", ur: "صارف نام" },
  "auth.password": { en: "Password", ur: "پاس ورڈ" },
  "auth.continue_google": { en: "Continue with Google", ur: "گوگل سے جاری رکھیں" },
  "auth.parent_blurb": {
    en: "Manage your kids' adventures and view their progress.",
    ur: "بچوں کی سرگرمیاں اور پیش رفت دیکھیں۔",
  },
  "auth.magical_login": { en: "Magical Login", ur: "جادوئی لاگ ان" },
  "auth.lets_go": { en: "Let's Go...", ur: "چلو شروع کریں..." },
  "auth.invalid": { en: "Invalid username or password", ur: "غلط صارف نام یا پاس ورڈ" },
  "auth.unexpected": { en: "An unexpected error occurred", ur: "ایک غیر متوقع مسئلہ پیش آیا" },

  // Common
  "common.back": { en: "Back", ur: "واپس" },
  "common.save": { en: "Save", ur: "محفوظ کریں" },
  "common.saved": { en: "Saved!", ur: "محفوظ ہو گیا!" },
  "common.cancel": { en: "Cancel", ur: "منسوخ کریں" },
  "common.loading": { en: "Loading…", ur: "لوڈ ہو رہا ہے…" },
  "common.lets_go": { en: "Let's Go", ur: "چلو" },

  // Dashboard cards / nav
  "dash.greeting": { en: "Hi", ur: "ہیلو" },
  "dash.today_challenge": { en: "Today's Challenge", ur: "آج کا چیلنج" },
  "dash.parent_mission": { en: "Parent Mission", ur: "والدین کا مشن" },
  "dash.start": { en: "Start", ur: "شروع" },
  "dash.my_stories": { en: "My Stories", ur: "میری کہانیاں" },
  "dash.start_reading": { en: "Start Reading", ur: "پڑھنا شروع کریں" },
  "dash.learning": { en: "Learning Area", ur: "سیکھنے کا علاقہ" },
  "dash.learning_desc": {
    en: "Alphabets, Numbers & Fun Games!",
    ur: "حروف، نمبر اور دلچسپ کھیل!",
  },
  "dash.quiz": { en: "Mastery Quiz", ur: "ٹیسٹ" },
  "dash.quiz_desc": { en: "Test your knowledge & earn stars!", ur: "علم آزمائیں اور ستارے جیتیں!" },
  "dash.books": { en: "Books", ur: "کتابیں" },
  "dash.books_desc": { en: "Read amazing stories & learn!", ur: "کہانیاں پڑھیں اور سیکھیں!" },
  "dash.cartoons": { en: "Cartoons", ur: "کارٹونز" },
  "dash.cartoons_desc": {
    en: "Watch fun educational videos!",
    ur: "تفریحی تعلیمی ویڈیوز دیکھیں!",
  },
  "dash.poems": { en: "Poems & Rhymes", ur: "نظمیں" },
  "dash.poems_desc": { en: "AI creates rhymes just for you!", ur: "آپ کے لیے خاص نظمیں!" },
  "dash.games": { en: "Games", ur: "کھیل" },
  "dash.games_desc": { en: "Play fun arcade games!", ur: "مزے کے کھیل کھیلیں!" },
  "dash.my_faves": { en: "My Faves", ur: "پسندیدہ" },

  // Parent settings
  "parent.settings.title": { en: "Settings", ur: "ترتیبات" },
  "parent.settings.language": { en: "Language", ur: "زبان" },
  "parent.settings.language_blurb": {
    en: "Switch the chrome of WonderTales between English and Urdu.",
    ur: "ونڈر ٹیلز کا انٹرفیس انگریزی یا اردو میں تبدیل کریں۔",
  },
};

export function translate(key: string, lang: Lang): string {
  return DICT[key]?.[lang] ?? DICT[key]?.en ?? key;
}
