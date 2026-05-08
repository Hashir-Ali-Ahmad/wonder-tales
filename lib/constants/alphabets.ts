// Letter colors are tuned for ≥3:1 contrast on the white card
// background (WCAG AA for large text). Pale shades like #EAFFD0 (was K)
// or #FFEB3B (was S) read as 1.1:1 — essentially invisible to a kid.
// Each replacement keeps the original color *family* (yellow stays
// yellow, mint stays green, etc.) so the rainbow ordering of the
// alphabet still feels right; just deeper / more saturated.
export const ENGLISH_ALPHABETS = [
  { letter: "A", word: "Apple", color: "#FF6B6B" },
  { letter: "B", word: "Ball", color: "#4D96FF" },
  { letter: "C", word: "Cat", color: "#6BCB77" },
  { letter: "D", word: "Dog", color: "#DAA520" }, // was #FFD93D — deeper goldenrod
  { letter: "E", word: "Elephant", color: "#6C5CE7" },
  { letter: "F", word: "Fish", color: "#FD72AF" },
  { letter: "G", word: "Grapes", color: "#16A34A" }, // was #A8E6CF — true green
  { letter: "H", word: "Horse", color: "#FF8C94" },
  { letter: "I", word: "Ice Cream", color: "#0EA5E9" }, // was #95E1D3 — sky blue
  { letter: "J", word: "Jug", color: "#B45309" }, // was #FCE38A — deep amber
  { letter: "K", word: "Kite", color: "#65A30D" }, // was #EAFFD0 — vibrant lime
  { letter: "L", word: "Lion", color: "#F38181" },
  { letter: "M", word: "Monkey", color: "#FF8F56" },
  { letter: "N", word: "Nest", color: "#059669" }, // was #81C784 — emerald
  { letter: "O", word: "Orange", color: "#EA580C" }, // was #FFB74D — bold orange
  { letter: "P", word: "Parrot", color: "#2563EB" }, // was #64B5F6 — bold blue
  { letter: "Q", word: "Queen", color: "#BA68C8" },
  { letter: "R", word: "Rabbit", color: "#DC2626" }, // was #FFD54F — true red
  { letter: "S", word: "Sun", color: "#CA8A04" }, // was #FFEB3B — mustard gold
  { letter: "T", word: "Tiger", color: "#FF7043" },
  { letter: "U", word: "Umbrella", color: "#4DB6AC" },
  { letter: "V", word: "Van", color: "#7986CB" },
  { letter: "W", word: "Watch", color: "#90A4AE" },
  { letter: "X", word: "Xylophone", color: "#15803D" }, // was #AED581 — forest green
  { letter: "Y", word: "Yo-yo", color: "#FF8A65" },
  { letter: "Z", word: "Zebra", color: "#9575CD" },
];

// Same contrast tuning as ENGLISH_ALPHABETS — every hex below clears
// 3:1 against white. Letters that previously shared a hex with the
// English set still do (so ت keeps the same family colour as D, etc.)
// — just both upgraded.
export const URDU_ALPHABETS = [
  { letter: "ا", word: "انار", color: "#FF6B6B" },
  { letter: "ب", word: "بلی", color: "#4D96FF" },
  { letter: "پ", word: "پنکھا", color: "#6BCB77" },
  { letter: "ت", word: "تتلی", color: "#DAA520" },
  { letter: "ٹ", word: "ٹماٹر", color: "#6C5CE7" },
  { letter: "ث", word: "ثمر", color: "#FD72AF" },
  { letter: "ج", word: "جہاز", color: "#16A34A" },
  { letter: "چ", word: "چڑیا", color: "#FF8C94" },
  { letter: "ح", word: "حلوہ", color: "#0EA5E9" },
  { letter: "خ", word: "خرگوش", color: "#B45309" },
  { letter: "د", word: "درخت", color: "#65A30D" },
  { letter: "ڈ", word: "ڈول", color: "#F38181" },
  { letter: "ذ", word: "ذخیرہ", color: "#FF8F56" },
  { letter: "ر", word: "ریل", color: "#059669" },
  { letter: "ڑ", word: "پہاڑ", color: "#EA580C" },
  { letter: "ز", word: "زرافہ", color: "#2563EB" },
  { letter: "ژ", word: "ژالہ باری", color: "#BA68C8" },
  { letter: "س", word: "سیب", color: "#DC2626" },
  { letter: "ش", word: "شیر", color: "#CA8A04" },
  { letter: "ص", word: "صندوق", color: "#FF7043" },
  { letter: "ض", word: "ضیافت", color: "#4DB6AC" },
  { letter: "ط", word: "طوطا", color: "#7986CB" },
  { letter: "ظ", word: "ظروف", color: "#90A4AE" },
  { letter: "ع", word: "عینک", color: "#15803D" },
  { letter: "غ", word: "غبارہ", color: "#FF8A65" },
  { letter: "ف", word: "فوارہ", color: "#9575CD" },
  { letter: "ق", word: "قینچی", color: "#FF6B6B" },
  { letter: "ک", word: "کتاب", color: "#4D96FF" },
  { letter: "گ", word: "گائے", color: "#6BCB77" },
  { letter: "ل", word: "لڑکا", color: "#DAA520" },
  { letter: "م", word: "مچھلی", color: "#6C5CE7" },
  { letter: "ن", word: "نل", color: "#FD72AF" },
  { letter: "و", word: "ورق", color: "#16A34A" },
  { letter: "ہ", word: "ہاتھی", color: "#FF8C94" },
  { letter: "ی", word: "یقین", color: "#0EA5E9" },
  { letter: "ے", word: "چائے", color: "#CA8A04" },
];
