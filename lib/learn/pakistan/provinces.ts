/**
 * Provinces & Federal Areas of Pakistan — the geographic divisions
 * Pakistani Class 1-3 kids learn in Pakistan Studies.
 *
 * Pakistan has 4 provinces + 1 federal capital + 2 administrative
 * territories. Source: Government of Pakistan official designation
 * + standard Pakistan Studies textbook content.
 */

export interface ProvinceCard {
  /** Position 1..7 in the deck. */
  number: number;
  /** Type — "province", "federal_capital", or "territory". */
  type: "province" | "federal_capital" | "territory";
  /** Name in English (full official name). */
  nameEnglish: string;
  /** Name in Urdu. */
  nameUrdu: string;
  /** Capital city in English. */
  capitalEnglish: string;
  /** Capital city in Urdu. */
  capitalUrdu: string;
  /** Big visual emoji (one that loosely represents the region). */
  emoji: string;
  /** What the kid should know about this province (Urdu). */
  detailUrdu: string;
  /** Same in English. */
  detailEnglish: string;
  /** Famous-for / known-for chip text (Urdu). */
  famousForUrdu: string;
  /** Famous-for in English. */
  famousForEnglish: string;
  /** Theme colour. */
  color: string;
}

export const PROVINCE_CARDS: ProvinceCard[] = [
  {
    number: 1,
    type: "federal_capital",
    nameEnglish: "Islamabad",
    nameUrdu: "اسلام آباد",
    capitalEnglish: "Federal Capital of Pakistan",
    capitalUrdu: "پاکستان کا دارالحکومت",
    emoji: "🏛️",
    detailUrdu:
      "اسلام آباد پاکستان کا دارالحکومت ہے۔ یہ 1960 کی دہائی میں خاص طور پر دارالحکومت بنانے کے لیے تعمیر کیا گیا تھا۔ یہ مارگلہ کی پہاڑیوں کے قریب واقع ہے۔ یہاں فیصل مسجد، صدر اور وزیر اعظم کا گھر، اور پارلیمنٹ موجود ہیں۔",
    detailEnglish:
      "Islamabad is Pakistan's federal capital. It was specially built in the 1960s as the country's capital. It sits at the foot of the Margalla Hills. The President's House, Prime Minister's House, Parliament, and Faisal Mosque are all here.",
    famousForUrdu: "فیصل مسجد، مارگلہ پہاڑیاں، پاکستان مونومنٹ",
    famousForEnglish: "Faisal Mosque, Margalla Hills, Pakistan Monument",
    color: "#1E40AF",
  },
  {
    number: 2,
    type: "province",
    nameEnglish: "Punjab",
    nameUrdu: "پنجاب",
    capitalEnglish: "Lahore",
    capitalUrdu: "لاہور",
    emoji: "🌾",
    detailUrdu:
      "پنجاب پاکستان کا سب سے بڑا صوبہ ہے آبادی کے لحاظ سے — تقریباً 11 کروڑ لوگ یہاں رہتے ہیں۔ 'پنجاب' کا مطلب ہے 'پانچ دریاؤں کی سرزمین' — جہلم، چناب، راوی، ستلج اور بیاس۔ یہ گندم اور کپاس کی پیداوار کے لیے مشہور ہے۔",
    detailEnglish:
      "Punjab is Pakistan's most populous province — about 110 million people live here. 'Punjab' means 'Land of Five Rivers' — Jhelum, Chenab, Ravi, Sutlej, and Beas. It's famous for wheat and cotton farming.",
    famousForUrdu: "بادشاہی مسجد، شاہی قلعہ، گندم کے کھیت",
    famousForEnglish: "Badshahi Mosque, Lahore Fort, wheat fields",
    color: "#CA8A04",
  },
  {
    number: 3,
    type: "province",
    nameEnglish: "Sindh",
    nameUrdu: "سندھ",
    capitalEnglish: "Karachi",
    capitalUrdu: "کراچی",
    emoji: "🌊",
    detailUrdu:
      "سندھ پاکستان کے جنوب میں سمندر کے ساتھ واقع صوبہ ہے۔ کراچی اس کا دارالحکومت اور پاکستان کا سب سے بڑا شہر ہے۔ سندھو دریا اس صوبے کا نام ہے — وادیِ سندھ کی قدیم تہذیب (موہنجو داڑو) یہاں تھی، تقریباً 5,000 سال پہلے۔",
    detailEnglish:
      "Sindh is Pakistan's southern province, along the Arabian Sea coast. Karachi is its capital and Pakistan's largest city. The Indus River gave the province its name — the ancient Indus Valley civilization (Mohenjo-Daro) was located here about 5,000 years ago.",
    famousForUrdu: "موہنجو داڑو، کراچی کا سمندر، اجرک",
    famousForEnglish: "Mohenjo-Daro, Karachi beaches, Ajrak prints",
    color: "#0891B2",
  },
  {
    number: 4,
    type: "province",
    nameEnglish: "Khyber Pakhtunkhwa",
    nameUrdu: "خیبر پختونخوا",
    capitalEnglish: "Peshawar",
    capitalUrdu: "پشاور",
    emoji: "⛰️",
    detailUrdu:
      "خیبر پختونخوا (مختصراً KPK) پاکستان کے شمال مغرب میں واقع ہے۔ اس کی سرحد افغانستان سے ملتی ہے۔ پشاور اس کا دارالحکومت ہے اور دنیا کے قدیم ترین شہروں میں سے ایک ہے۔ خیبر درہ یہاں سے گزرتا ہے۔",
    detailEnglish:
      "Khyber Pakhtunkhwa (KPK for short) is in northwest Pakistan. It borders Afghanistan. Peshawar is its capital and one of the oldest cities in the world. The famous Khyber Pass passes through here.",
    famousForUrdu: "خیبر درہ، پشاور کا قصہ خوانی بازار، چپلی کباب",
    famousForEnglish: "Khyber Pass, Peshawar's Qissa Khwani Bazaar, Chapli Kebab",
    color: "#15803D",
  },
  {
    number: 5,
    type: "province",
    nameEnglish: "Balochistan",
    nameUrdu: "بلوچستان",
    capitalEnglish: "Quetta",
    capitalUrdu: "کوئٹہ",
    emoji: "🏜️",
    detailUrdu:
      "بلوچستان پاکستان کا سب سے بڑا صوبہ ہے رقبے کے لحاظ سے — لیکن آبادی سب سے کم ہے۔ یہ پہاڑوں، صحراؤں اور سمندری ساحل (گوادر) پر مشتمل ہے۔ یہاں قدرتی گیس، تیل اور معدنیات کے ذخائر ہیں۔",
    detailEnglish:
      "Balochistan is Pakistan's largest province by area — but smallest by population. It has mountains, deserts, and a coastline (Gwadar). The province is rich in natural gas, oil, and minerals.",
    famousForUrdu: "گوادر بندرگاہ، کوئٹہ کے سیب، سوئی گیس",
    famousForEnglish: "Gwadar Port, Quetta apples, Sui natural gas",
    color: "#B45309",
  },
  {
    number: 6,
    type: "territory",
    nameEnglish: "Gilgit-Baltistan",
    nameUrdu: "گلگت بلتستان",
    capitalEnglish: "Gilgit",
    capitalUrdu: "گلگت",
    emoji: "🏔️",
    detailUrdu:
      "گلگت بلتستان پاکستان کے انتہائی شمال میں واقع ہے، جہاں دنیا کے بلند ترین پہاڑ ہیں۔ K2 (8,611 میٹر) — دنیا کا دوسرا بلند ترین پہاڑ — یہاں ہے۔ ہنزہ، سکردو اور خنجراب جیسے خوبصورت علاقے یہاں موجود ہیں۔",
    detailEnglish:
      "Gilgit-Baltistan is in the far north of Pakistan, home to the world's highest mountains. K2 (8,611 m) — the second-highest peak on Earth — is here. Beautiful regions like Hunza, Skardu, and Khunjerab are part of GB.",
    famousForUrdu: "K2، ہنزہ، خنجراب پاس، نانگا پربت",
    famousForEnglish: "K2, Hunza Valley, Khunjerab Pass, Nanga Parbat",
    color: "#0F766E",
  },
  {
    number: 7,
    type: "territory",
    nameEnglish: "Azad Jammu & Kashmir",
    nameUrdu: "آزاد جموں و کشمیر",
    capitalEnglish: "Muzaffarabad",
    capitalUrdu: "مظفر آباد",
    emoji: "🌄",
    detailUrdu:
      "آزاد کشمیر (مختصراً AJK) پاکستان کے زیرِ انتظام علاقہ ہے۔ یہ سرسبز وادیوں، جھیلوں اور دریاؤں سے بھرپور ہے۔ نیلم وادی، راولاکوٹ، اور بھمبر جھیل یہاں موجود ہیں۔ یہاں کے لوگ کشمیری اور پہاڑی زبانیں بولتے ہیں۔",
    detailEnglish:
      "Azad Jammu & Kashmir (AJK for short) is administered by Pakistan. It's full of green valleys, lakes, and rivers. The Neelum Valley, Rawalakot, and Bhimber Lake are here. People speak Kashmiri and Pahari languages.",
    famousForUrdu: "نیلم وادی، راولاکوٹ، مظفر آباد کا ریڈ فورٹ",
    famousForEnglish: "Neelum Valley, Rawalakot, Muzaffarabad Red Fort",
    color: "#DB2777",
  },
];

export function masteryKey(cardNumber: number): string {
  return `pk_prov:${cardNumber}`;
}
