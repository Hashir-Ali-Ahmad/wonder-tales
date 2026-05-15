/**
 * Famous Cities & Places of Pakistan — 8 iconic locations every kid
 * should recognise. Complements the Provinces module by adding
 * non-capital cities + tourist landmarks.
 *
 * Source: Pakistan Tourism Development Corporation + Pakistan Studies
 * Class 1-3 syllabus. Population figures from Pakistan Bureau of
 * Statistics 2023 Census.
 */

export interface CityCard {
  /** Position 1..8. */
  number: number;
  /** City / place name in English. */
  nameEnglish: string;
  /** Name in Urdu. */
  nameUrdu: string;
  /** Big visual emoji. */
  emoji: string;
  /** Province / region it's in. */
  province: string;
  /** What it's famous for — one chip's worth. */
  famousForEnglish: string;
  /** Same in Urdu. */
  famousForUrdu: string;
  /** Detailed kid-friendly content in English. */
  detailEnglish: string;
  /** Same in Urdu. */
  detailUrdu: string;
  /** "Did you know" fun fact in English. */
  funFactEnglish: string;
  /** Same in Urdu. */
  funFactUrdu: string;
  /** Theme colour. */
  color: string;
}

export const CITY_CARDS: CityCard[] = [
  {
    number: 1,
    nameEnglish: "Lahore",
    nameUrdu: "لاہور",
    emoji: "🏛️",
    province: "Punjab",
    famousForEnglish: "Heart of Pakistan · Mughal capital",
    famousForUrdu: "پاکستان کا دل · مغل دارالحکومت",
    detailEnglish:
      "Lahore is Pakistan's 2nd-biggest city and the capital of Punjab. People say 'Jine Lahore nai vekhya, o jamya nai' — 'one who hasn't seen Lahore hasn't really lived.' Famous landmarks: Badshahi Mosque (one of the world's largest mosques, built by Mughal emperor Aurangzeb 1671-1673), Lahore Fort (Shahi Qila), Minar-e-Pakistan (where the Pakistan Resolution was passed 23 Mar 1940), and Food Street in the old city.",
    detailUrdu:
      "لاہور پاکستان کا دوسرا سب سے بڑا شہر ہے اور پنجاب کا دارالحکومت۔ کہاوت ہے 'جنّے لاہور نئیں ویکھیا، او جمیا نئیں' — 'جس نے لاہور نہیں دیکھا، وہ پیدا ہی نہیں ہوا'۔ مشہور مقامات: بادشاہی مسجد (دنیا کی سب سے بڑی مساجد میں سے ایک، مغل بادشاہ اورنگزیب نے 1671-1673 میں بنوائی)، لاہور قلعہ (شاہی قلعہ)، مینارِ پاکستان (جہاں 23 مارچ 1940 کو قراردادِ پاکستان منظور ہوئی)، اور پرانے شہر کی فوڈ سٹریٹ۔",
    funFactEnglish:
      "Lahore has been a city for over 2,000 years! It's older than London, Paris, or New York. Mughal emperor Akbar made it his capital in 1584.",
    funFactUrdu:
      "لاہور 2,000 سے زیادہ سال پرانا شہر ہے! یہ لندن، پیرس، یا نیو یارک سے بھی پرانا ہے۔ مغل بادشاہ اکبر نے 1584 میں اسے اپنا دارالحکومت بنایا۔",
    color: "#15803D",
  },
  {
    number: 2,
    nameEnglish: "Karachi",
    nameUrdu: "کراچی",
    emoji: "⛴️",
    province: "Sindh",
    famousForEnglish: "Largest city · Port · Quaid's resting place",
    famousForUrdu: "سب سے بڑا شہر · بندرگاہ · قائد کا مزار",
    detailEnglish:
      "Karachi is Pakistan's biggest city — over 16 million people live here, more than the whole population of many countries! It's our main port on the Arabian Sea, where giant ships bring goods from all over the world. Famous landmarks: Mazar-e-Quaid (Quaid-e-Azam's white-marble tomb, where Pakistan's founder is buried), Clifton Beach, and Frere Hall. Karachi was Pakistan's first capital, before Islamabad.",
    detailUrdu:
      "کراچی پاکستان کا سب سے بڑا شہر ہے — یہاں 1 کروڑ 60 لاکھ سے زیادہ لوگ رہتے ہیں، کئی ملکوں کی پوری آبادی سے زیادہ! یہ ہماری بحیرۂ عرب پر اہم بندرگاہ ہے، جہاں دیو ہیکل جہاز پوری دنیا سے سامان لاتے ہیں۔ مشہور مقامات: مزارِ قائد (قائدِ اعظم کا سفید سنگِ مرمر کا مقبرہ، جہاں پاکستان کے بانی دفن ہیں)، کلفٹن بیچ، اور فریئر ہال۔ کراچی اسلام آباد سے پہلے پاکستان کا پہلا دارالحکومت تھا۔",
    funFactEnglish:
      "Karachi never sleeps — it has working markets and restaurants 24 hours a day! It's called the 'City of Lights' because the night view from above is full of lights.",
    funFactUrdu:
      "کراچی کبھی نہیں سوتا — یہاں 24 گھنٹے بازار اور ریستوران کھلے رہتے ہیں! اسے 'روشنیوں کا شہر' کہا جاتا ہے کیونکہ اوپر سے رات کا منظر روشنیوں سے بھرا ہوتا ہے۔",
    color: "#0EA5E9",
  },
  {
    number: 3,
    nameEnglish: "Faisalabad",
    nameUrdu: "فیصل آباد",
    emoji: "🧵",
    province: "Punjab",
    famousForEnglish: "Manchester of Pakistan · Textile capital",
    famousForUrdu: "پاکستان کا مانچسٹر · کپڑے کا مرکز",
    detailEnglish:
      "Faisalabad is Pakistan's 3rd-biggest city, called 'Manchester of Pakistan' because it's the country's textile capital — most of the cloth, towels, and bedsheets you see (and that Pakistan exports to the world) come from here. The city's centre has a famous Clock Tower (Ghanta Ghar) built in 1903, with 8 markets / bazaars radiating from it like the Union Jack flag — you can see this from above! Originally called 'Lyallpur', it was renamed Faisalabad in 1979 in honour of King Faisal of Saudi Arabia.",
    detailUrdu:
      "فیصل آباد پاکستان کا تیسرا سب سے بڑا شہر ہے، جسے 'پاکستان کا مانچسٹر' کہا جاتا ہے کیونکہ یہ ملک کا کپڑے کا مرکز ہے — جو کپڑا، تولیے، اور چادریں تم دیکھتے ہو (اور جو پاکستان دنیا کو برآمد کرتا ہے) زیادہ تر یہاں سے آتی ہیں۔ شہر کے مرکز میں مشہور گھنٹہ گھر ہے جو 1903 میں بنا، اور اس سے 8 بازار یونین جیک پرچم کی طرح نکلتے ہیں — تم اسے اوپر سے دیکھ سکتے ہو! اس کا اصل نام 'لائل پور' تھا، 1979 میں سعودی عرب کے بادشاہ فیصل کے اعزاز میں اسے فیصل آباد رکھا گیا۔",
    funFactEnglish:
      "Pakistan is one of the world's top cotton growers, and Faisalabad turns most of it into fabric — your school uniform may have been made here!",
    funFactUrdu:
      "پاکستان دنیا کے سب سے بڑے کپاس اُگانے والے ملکوں میں سے ایک ہے، اور فیصل آباد اسے کپڑے میں بدلتا ہے — تمہاری سکول یونیفارم شاید یہیں بنی ہو!",
    color: "#EA580C",
  },
  {
    number: 4,
    nameEnglish: "Multan",
    nameUrdu: "ملتان",
    emoji: "🕌",
    province: "Punjab",
    famousForEnglish: "City of Saints · Mangoes · Sufi shrines",
    famousForUrdu: "اولیاء کا شہر · آم · صوفی درگاہیں",
    detailEnglish:
      "Multan is one of South Asia's oldest cities (over 5,000 years!) and is called the 'City of Saints' (Madinat-ul-Awliya) because so many great Sufi saints are buried here — including Hazrat Bahauddin Zakariya and Shah Rukn-e-Alam. Their shrines have beautiful blue-tiled domes you can spot from far away. Multan is also famous for the world's sweetest mangoes — Anwar Ratol, Chaunsa, and Multani — which are exported to many countries.",
    detailUrdu:
      "ملتان جنوبی ایشیا کے قدیم ترین شہروں میں سے ایک ہے (5,000 سال سے زیادہ پرانا!) اور اسے 'اولیاء کا شہر' (مدینۃ الاولیاء) کہا جاتا ہے کیونکہ یہاں کئی عظیم صوفی بزرگ مدفون ہیں — حضرت بہاءالدین زکریا اور شاہ رکنِ عالم سمیت۔ ان کی درگاہیں خوبصورت نیلے ٹائلوں والے گنبدوں سے سجی ہیں جو دور سے نظر آتی ہیں۔ ملتان دنیا کے سب سے میٹھے آموں کے لیے بھی مشہور ہے — انور رٹول، چونسا، اور ملتانی — جو کئی ملکوں کو برآمد ہوتے ہیں۔",
    funFactEnglish:
      "There's an old saying about Multan: 'Char tohfe Multan ke — gard, garmi, gada, gor istan' (Multan's four gifts: dust, heat, beggars, and graveyards). But Multanis love their city anyway — its mangoes make up for everything!",
    funFactUrdu:
      "ملتان کے بارے میں ایک پرانی کہاوت ہے: 'چار تحفے ملتان کے — گرد، گرمی، گدا، گورستان'۔ لیکن ملتان والے اپنے شہر سے بہت پیار کرتے ہیں — اس کے آم سب کچھ بھلا دیتے ہیں!",
    color: "#A16207",
  },
  {
    number: 5,
    nameEnglish: "Sialkot",
    nameUrdu: "سیالکوٹ",
    emoji: "⚽",
    province: "Punjab",
    famousForEnglish: "World's football capital · Iqbal's birthplace",
    famousForUrdu: "دنیا کا فٹبال دارالحکومت · اقبال کی جائے پیدائش",
    detailEnglish:
      "Sialkot is famous for two huge things. (1) **Sports goods to the world** — most of the world's footballs, cricket bats, and hockey sticks are made in Sialkot factories. Sialkot made the official footballs for the FIFA World Cup 2014, 2018, and 2022! When players like Messi and Ronaldo kick a ball, it was probably made here. (2) Allama Muhammad Iqbal — our national poet who dreamed of Pakistan — was born in Sialkot on 9 November 1877. His birthplace, 'Iqbal Manzil', is now a museum.",
    detailUrdu:
      "سیالکوٹ دو بڑی چیزوں کے لیے مشہور ہے۔ (1) **دنیا کو کھیلوں کا سامان** — دنیا کی زیادہ تر فٹبال، کرکٹ کے بلے، اور ہاکی سٹکس سیالکوٹ کے کارخانوں میں بنتی ہیں۔ سیالکوٹ نے فیفا ورلڈ کپ 2014، 2018، اور 2022 کی سرکاری فٹبالیں بنائیں! جب میسی اور رونالڈو جیسے کھلاڑی گیند کو لات مارتے ہیں، تو شاید وہ یہیں بنی ہو۔ (2) علامہ محمد اقبال — ہمارے قومی شاعر جنہوں نے پاکستان کا خواب دیکھا — 9 نومبر 1877 کو سیالکوٹ میں پیدا ہوئے۔ ان کی جائے پیدائش 'اقبال منزل' اب میوزیم ہے۔",
    funFactEnglish:
      "Sialkot produces around 60-70% of the world's hand-stitched footballs. So when you kick a football, you're probably touching a piece of Pakistan!",
    funFactUrdu:
      "سیالکوٹ دنیا کی تقریباً 60-70% ہاتھ سے سلی ہوئی فٹبالیں بناتا ہے۔ تو جب تم فٹبال کو لات مارتے ہو، تو شاید پاکستان کے ایک ٹکڑے کو چھو رہے ہو!",
    color: "#16A34A",
  },
  {
    number: 6,
    nameEnglish: "Rawalpindi",
    nameUrdu: "راولپنڈی",
    emoji: "🌃",
    province: "Punjab",
    famousForEnglish: "Twin city of Islamabad · Army HQ · Pindi",
    famousForUrdu: "اسلام آباد کا جڑواں شہر · فوج کا مرکز · پنڈی",
    detailEnglish:
      "Rawalpindi — Pakistanis just call it 'Pindi' — is the twin city of Islamabad. They're so close that the airport (Islamabad International) is between them. Pindi is the headquarters (GHQ) of the Pakistan Army. Famous landmarks: Raja Bazaar (one of the oldest markets in Punjab, where you can buy almost anything), Ayub National Park, and the Rawalpindi Cricket Stadium where Pakistan plays international cricket matches. Before Islamabad was built (1960s), Rawalpindi served as Pakistan's temporary capital!",
    detailUrdu:
      "راولپنڈی — پاکستانی اسے بس 'پنڈی' کہتے ہیں — اسلام آباد کا جڑواں شہر ہے۔ یہ اتنے قریب ہیں کہ ہوائی اڈہ (اسلام آباد انٹرنیشنل) ان کے درمیان ہے۔ پنڈی پاک فوج کا جی ایچ کیو (مرکز) ہے۔ مشہور مقامات: راجہ بازار (پنجاب کے قدیم ترین بازاروں میں سے ایک، جہاں تقریباً ہر چیز ملتی ہے)، ایوب نیشنل پارک، اور راولپنڈی کرکٹ سٹیڈیم جہاں پاکستان بین الاقوامی کرکٹ میچ کھیلتا ہے۔ اسلام آباد بننے سے پہلے (1960 کی دہائی)، راولپنڈی پاکستان کا عارضی دارالحکومت تھا!",
    funFactEnglish:
      "From Rawalpindi you can drive up to Murree (a hill station) in just 1 hour — going from 500m altitude to 2,300m, and from hot Pindi summer to snowy Murree winter on the same day!",
    funFactUrdu:
      "راولپنڈی سے تم صرف 1 گھنٹے میں مری (پہاڑی مقام) پہنچ سکتے ہو — 500 میٹر کی بلندی سے 2,300 میٹر، اور پنڈی کی گرمی سے مری کی برف باری ایک ہی دن میں!",
    color: "#7C3AED",
  },
  {
    number: 7,
    nameEnglish: "Murree & Hill Stations",
    nameUrdu: "مری اور پہاڑی مقامات",
    emoji: "🏔️",
    province: "Punjab / KPK / GB",
    famousForEnglish: "Snow · Pine forests · Family vacations",
    famousForUrdu: "برف · صنوبر کے جنگل · خاندانی چھٹیاں",
    detailEnglish:
      "Murree is Pakistan's most-visited hill station, 2,300 metres up in the Galiyat mountains near Islamabad. In summer, families escape the heat down on the plains and drive up for cool air, pine forests, and the famous 'Mall Road' with its shops and cafes. In winter (December-February), Murree gets thick snow — many Pakistani kids see snow for the first time here. Beyond Murree, other beautiful hill stations include Nathiagali, Ayubia, Naran, Kaghan, Shogran, and Hunza in the far north — every one a Pakistani family-vacation dream.",
    detailUrdu:
      "مری پاکستان کا سب سے زیادہ دیکھا جانے والا پہاڑی مقام ہے، اسلام آباد کے قریب گلیات کے پہاڑوں میں 2,300 میٹر اوپر۔ گرمیوں میں خاندان میدانوں کی گرمی سے بچنے کے لیے یہاں آتے ہیں — ٹھنڈی ہوا، صنوبر کے جنگل، اور مشہور 'مال روڈ' کی دکانوں اور کیفیوں کے لیے۔ سردیوں میں (دسمبر-فروری) مری میں خوب برف پڑتی ہے — کئی پاکستانی بچے یہاں پہلی بار برف دیکھتے ہیں۔ مری کے علاوہ دیگر خوبصورت پہاڑی مقامات: نتھیا گلی، ایوبیہ، ناران، کاغان، شوگران، اور دور شمال میں ہنزہ — ہر ایک پاکستانی خاندان کی چھٹیوں کا خواب۔",
    funFactEnglish:
      "Hunza Valley in Gilgit-Baltistan is famous for its very long-living people — many residents live past 100 years! Scientists think it's because of the clean mountain air, fresh fruits, and walking everywhere.",
    funFactUrdu:
      "گلگت بلتستان کی وادیٔ ہنزہ بہت لمبی عمر کے لوگوں کے لیے مشہور ہے — کئی لوگ 100 سال سے زیادہ زندہ رہتے ہیں! سائنسدانوں کا خیال ہے کہ یہ پہاڑوں کی صاف ہوا، تازہ پھل، اور ہر جگہ پیدل چلنے کی وجہ سے ہے۔",
    color: "#0F766E",
  },
  {
    number: 8,
    nameEnglish: "Gwadar",
    nameUrdu: "گوادر",
    emoji: "🚢",
    province: "Balochistan",
    famousForEnglish: "Deep-sea port · CPEC · Pakistan's future gateway",
    famousForUrdu: "گہرے پانی کی بندرگاہ · سی پیک · پاکستان کا مستقبل کا دروازہ",
    detailEnglish:
      "Gwadar is a port city in Balochistan on the Arabian Sea, near the Iran border. It's special because it's a 'deep-sea port' — meaning very big ships can dock there without getting stuck. Pakistan and China are building the China-Pakistan Economic Corridor (CPEC) — a huge project of roads, railways, and pipelines connecting Gwadar all the way up to Western China. Gwadar will become one of South Asia's most important sea-trade gateways. Famous nearby: Hingol National Park with its strange 'mud volcanoes' and the Princess of Hope rock formation.",
    detailUrdu:
      "گوادر بلوچستان کا ایک ساحلی شہر ہے جو بحیرۂ عرب پر ایران کی سرحد کے قریب ہے۔ یہ خاص ہے کیونکہ یہ 'گہرے پانی کی بندرگاہ' ہے — یعنی بہت بڑے جہاز بھی یہاں پھنسے بغیر کھڑے ہو سکتے ہیں۔ پاکستان اور چین مل کر سی پیک (پاک-چین اقتصادی راہداری) بنا رہے ہیں — سڑکوں، ریلوے، اور پائپ لائنوں کا بڑا منصوبہ جو گوادر کو مغربی چین تک ملاتا ہے۔ گوادر جنوبی ایشیا کا ایک اہم سمندری تجارتی دروازہ بن جائے گا۔ قریب کا مشہور مقام: ہنگول نیشنل پارک، اس کے عجیب 'مٹی کے آتش فشاں' اور 'پرنسس آف ہوپ' چٹان۔",
    funFactEnglish:
      "Gwadar didn't even belong to Pakistan at first! It was owned by Oman until 1958, when Pakistan bought it for about Rs 5.5 billion. Today it's one of Pakistan's most valuable cities.",
    funFactUrdu:
      "گوادر پہلے پاکستان کا حصہ بھی نہیں تھا! یہ 1958 تک عمان کے قبضے میں تھا، جب پاکستان نے اسے تقریباً 5.5 ارب روپے میں خریدا۔ آج یہ پاکستان کے سب سے قیمتی شہروں میں سے ایک ہے۔",
    color: "#0EA5E9",
  },
];

export function masteryKey(cardNumber: number): string {
  return `pk_city:${cardNumber}`;
}
