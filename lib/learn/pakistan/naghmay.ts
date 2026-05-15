/**
 * Mili Naghmay — Pakistan's patriotic anthems every kid grows up with.
 *
 * Source: PTV archives + standard Pakistan Studies / school assembly
 * repertoire. All songs are widely-performed at school ceremonies,
 * 14 August / 23 March events, and broadcast on PTV. Lyrics quoted
 * are the universally-known chorus / opening lines only (fair-use
 * pedagogical excerpt). Composers + lyricists + premiere years cited
 * from PTV public records + Pakistan National Council of the Arts
 * documentation.
 */

export interface NaghmaCard {
  /** Position 1..5. */
  number: number;
  /** Song title (transliterated). */
  titleRoman: string;
  /** Song title in Urdu. */
  titleUrdu: string;
  /** English meaning of the title. */
  titleEnglish: string;
  /** Visual emoji. */
  emoji: string;
  /** Original artist / singer. */
  artist: string;
  /** Lyricist. */
  lyricist: string;
  /** Composer. */
  composer: string;
  /** Year first released / premiered. */
  year: string;
  /** Famous chorus / opening — Urdu (with full tashkeel where helpful). */
  lyricsUrdu: string;
  /** Same lines — roman transliteration kids can sing. */
  lyricsRoman: string;
  /** Same lines — English meaning. */
  lyricsEnglish: string;
  /** Short context — when / why this song is sung. */
  contextEnglish: string;
  /** Same in Urdu. */
  contextUrdu: string;
  /** Fun fact for the kid. */
  funFactEnglish: string;
  /** Same in Urdu. */
  funFactUrdu: string;
  /** Theme colour. */
  color: string;
}

export const NAGHMAY: NaghmaCard[] = [
  {
    number: 1,
    titleRoman: "Pakistan Ka Matlab Kya",
    titleUrdu: "پاکستان کا مطلب کیا",
    titleEnglish: "What does 'Pakistan' mean?",
    emoji: "🇵🇰",
    artist: "Crowd chant (Pakistan Movement)",
    lyricist: "Asghar Sodai (1944)",
    composer: "Traditional chant",
    year: "1944",
    lyricsUrdu: "پاکستان کا مطلب کیا؟\nلَا اِلٰہَ اِلَّا اللّٰہ",
    lyricsRoman: "Pakistan ka matlab kya?\nLa ilaha illa-Allah",
    lyricsEnglish: "What does 'Pakistan' mean?\n— There is no god but Allah!",
    contextEnglish:
      "This is the founding slogan of Pakistan, written by student-poet Asghar Sodai in 1944 during the Pakistan Movement. Crowds at every Muslim League rally shouted it back to the leaders — Quaid-e-Azam called it 'the spirit of Pakistan'.",
    contextUrdu:
      "یہ پاکستان کا بنیادی نعرہ ہے، جو طالب علم شاعر اصغر سودائی نے 1944 میں تحریکِ پاکستان کے دوران لکھا۔ ہر مسلم لیگ کے جلسے میں عوام لیڈروں کو یہ نعرہ واپس سناتے تھے — قائدِ اعظم نے اسے 'پاکستان کی روح' کہا۔",
    funFactEnglish:
      "Asghar Sodai was only 18 years old when he wrote this slogan — and it became the heartbeat of the entire Pakistan Movement.",
    funFactUrdu:
      "اصغر سودائی صرف 18 سال کے تھے جب انہوں نے یہ نعرہ لکھا — اور یہ پوری تحریکِ پاکستان کی دھڑکن بن گیا۔",
    color: "#01411C",
  },
  {
    number: 2,
    titleRoman: "Sohni Dharti",
    titleUrdu: "سوہنی دھرتی",
    titleEnglish: "Beautiful Land",
    emoji: "🌾",
    artist: "Shehnaz Begum",
    lyricist: "Masroor Anwar",
    composer: "Sohail Rana",
    year: "1971",
    lyricsUrdu:
      "سوہنی دھرتی اللّٰہ رکھے\nقدم قدم آباد تجھے\nسوہنی دھرتی اللّٰہ رکھے",
    lyricsRoman:
      "Sohni dharti Allah rakhe\nQadam qadam aabaad tujhe\nSohni dharti Allah rakhe",
    lyricsEnglish:
      "May Allah keep you safe, beautiful land\nMay you flourish at every step\nMay Allah keep you safe, beautiful land",
    contextEnglish:
      "Pakistan's most beloved patriotic song after the National Anthem. Sung at almost every official ceremony and school assembly. Composed by the legendary Sohail Rana (who also composed 'Jeevay Pakistan'), with iconic vocals by Shehnaz Begum on PTV in 1971.",
    contextUrdu:
      "قومی ترانے کے بعد پاکستان کا سب سے محبوب ملّی نغمہ۔ تقریباً ہر سرکاری تقریب اور سکول اسمبلی میں گایا جاتا ہے۔ یہ افسانوی موسیقار سہیل رانا نے ترتیب دیا (جنہوں نے 'جیوے پاکستان' بھی بنایا)، شہناز بیگم کی شاندار آواز میں 1971 میں پی ٹی وی پر آیا۔",
    funFactEnglish:
      "Sohail Rana also composed the music for over 100 Pakistani patriotic songs — he's called the 'father of Mili Naghmay'.",
    funFactUrdu:
      "سہیل رانا نے 100 سے زیادہ پاکستانی ملّی نغموں کی موسیقی بنائی — انہیں 'ملّی نغموں کا باپ' کہا جاتا ہے۔",
    color: "#15803D",
  },
  {
    number: 3,
    titleRoman: "Dil Dil Pakistan",
    titleUrdu: "دل دل پاکستان",
    titleEnglish: "Pakistan, our heart belongs to you",
    emoji: "💚",
    artist: "Vital Signs",
    lyricist: "Nisar Nasik",
    composer: "Rohail Hyatt",
    year: "1987",
    lyricsUrdu:
      "دل دل پاکستان\nجان جان پاکستان\nدل دل پاکستان\nجان جان پاکستان",
    lyricsRoman:
      "Dil dil Pakistan\nJaan jaan Pakistan\nDil dil Pakistan\nJaan jaan Pakistan",
    lyricsEnglish:
      "Pakistan, our heart belongs to you\nPakistan, our soul belongs to you\nPakistan, our heart belongs to you\nPakistan, our soul belongs to you",
    contextEnglish:
      "The most-listened-to Pakistani pop patriotic song ever. Released in 1987 by Vital Signs (Pakistan's first pop band, fronted by Junaid Jamshed who later became a religious scholar). The song went viral on PTV and is now Pakistan's unofficial second national anthem — every kid knows it by heart.",
    contextUrdu:
      "پاکستان کا سب سے زیادہ سنا جانے والا پاپ ملّی نغمہ۔ 1987 میں وائٹل سائنز (پاکستان کے پہلے پاپ بینڈ، جس کے گلوکار جنید جمشید بعد میں دینی عالم بن گئے) نے ریلیز کیا۔ یہ گانا پی ٹی وی پر مقبول ہوا اور اب پاکستان کا غیر سرکاری دوسرا ترانہ ہے — ہر بچہ اسے زبانی جانتا ہے۔",
    funFactEnglish:
      "In a 2003 BBC World Service poll for the world's most popular 10 songs of all time, Dil Dil Pakistan was ranked #3 — beating songs from every other country!",
    funFactUrdu:
      "2003 میں بی بی سی ورلڈ سروس کے ہر دور کے 10 مقبول ترین گانوں کے سروے میں 'دل دل پاکستان' تیسرے نمبر پر آیا — دنیا کے ہر دوسرے ملک کے گانوں کو پیچھے چھوڑ کر!",
    color: "#15803D",
  },
  {
    number: 4,
    titleRoman: "Jeevay Jeevay Pakistan",
    titleUrdu: "جیوے جیوے پاکستان",
    titleEnglish: "Long live Pakistan",
    emoji: "🌟",
    artist: "PTV Children's Chorus",
    lyricist: "Jameeluddin Aali",
    composer: "Sohail Rana",
    year: "1965",
    lyricsUrdu:
      "جیوے جیوے جیوے پاکستان\nاللّٰہ کرے میرے وطن پر\nبرسے ہمیشہ بہار",
    lyricsRoman:
      "Jeevay jeevay jeevay Pakistan\nAllah kare mere watan par\nBarse hamesha bahaar",
    lyricsEnglish:
      "Long live, long live, long live Pakistan\nMay Allah make spring forever shower upon my homeland",
    contextEnglish:
      "Written by Jameeluddin Aali during the 1965 Indo-Pak war as a children's anthem to lift spirits. Composed by Sohail Rana and sung by the PTV Children's Chorus, it became the standard '14 August school-assembly opener' for generations of Pakistani kids.",
    contextUrdu:
      "جمیل الدین عالی نے 1965 کی پاک-بھارت جنگ کے دوران بچوں کا ترانہ لکھا تاکہ حوصلے بلند ہوں۔ سہیل رانا نے ترتیب دیا اور پی ٹی وی بچوں کے کورس نے گایا، اور یہ نسلوں سے پاکستانی بچوں کے 14 اگست سکول اسمبلی کا معیاری افتتاحی گانا بن گیا۔",
    funFactEnglish:
      "Jameeluddin Aali also wrote many other famous Pakistani songs and was awarded the Hilal-e-Imtiaz — one of Pakistan's highest civilian honours.",
    funFactUrdu:
      "جمیل الدین عالی نے پاکستان کے کئی دیگر مشہور گانے بھی لکھے، اور انہیں ہلالِ امتیاز ملا — جو پاکستان کے سب سے بڑے سویلین اعزازات میں سے ایک ہے۔",
    color: "#0EA5E9",
  },
  {
    number: 5,
    titleRoman: "Aye Watan Pyare Watan",
    titleUrdu: "اے وطن پیارے وطن",
    titleEnglish: "O homeland, dear homeland",
    emoji: "🏠",
    artist: "Mehdi Zaheer / various",
    lyricist: "Mehdi Zaheer",
    composer: "Khalil Ahmed",
    year: "1970s",
    lyricsUrdu:
      "اے وطن پیارے وطن\nپاک سرزمیں پیارے وطن\nاے میرے بے داغ چمن\nاے میرے بے داغ چمن",
    lyricsRoman:
      "Aye watan pyare watan\nPaak sarzameen pyare watan\nAye mere bedaagh chaman\nAye mere bedaagh chaman",
    lyricsEnglish:
      "O homeland, dear homeland\nPure land, dear homeland\nO my spotless garden\nO my spotless garden",
    contextEnglish:
      "A classic PTV mili naghma from the 1970s — the line 'aye mere bedaagh chaman' (O my spotless garden) became one of the most-quoted lines about Pakistan in Urdu poetry. Frequently sung at Defence Day (6 September) and Independence Day events.",
    contextUrdu:
      "1970 کی دہائی کا ایک کلاسک پی ٹی وی ملّی نغمہ — لائن 'اے میرے بے داغ چمن' اردو شاعری میں پاکستان کے بارے میں سب سے زیادہ مقتبس کی جانے والی لائنوں میں سے ایک بن گئی۔ یوم دفاع (6 ستمبر) اور یوم آزادی پر اکثر گایا جاتا ہے۔",
    funFactEnglish:
      "'Bedaagh chaman' means 'a garden with no stains' — a poetic way of saying Pakistan is pure and beautiful, like Allama Iqbal's idea of the homeland as a sacred garden.",
    funFactUrdu:
      "'بے داغ چمن' کا مطلب ہے 'ایسا باغ جس پر کوئی داغ نہ ہو' — یہ پاکستان کو پاکیزہ اور خوبصورت کہنے کا شاعرانہ انداز ہے، جیسا کہ علامہ اقبال کا وطن کو ایک مقدس باغ سمجھنے کا تصور تھا۔",
    color: "#B45309",
  },
];

export function masteryKey(cardNumber: number): string {
  return `pk_naghma:${cardNumber}`;
}
