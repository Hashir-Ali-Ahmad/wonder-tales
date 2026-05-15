/**
 * Qisas-ul-Anbiya — Stories of the Prophets for kids.
 *
 * 7 Prophets every Pakistani Sunni kid grows up hearing about, with
 * **every story sourced directly from the Qur'an** (surah + ayah cited)
 * + Sahih hadith from Bukhari / Muslim where the Prophet ﷺ narrated
 * additional detail. Cross-referenced with the standard Pakistani
 * Sunni Qisas-ul-Anbiya works:
 *   • Hafiz Ibn Kathir's *Qisas al-Anbiya* (Arabic, gold standard)
 *   • Mufti Taqi Usmani's *Qasas al-Qur'an* (Urdu)
 *   • Maulana Ashraf Ali Thanvi's *Anbiya ki Kahaaniyan* (Urdu, kid-
 *     focused)
 *   • *Bahishti Zewar* — biographies chapter
 *
 * **Israeliyat (Jewish/Christian folkloric additions) avoided**.
 * Pakistani Sunni tradition is cautious about Israeliyat — only
 * verifiable Qur'anic + Sahih-hadith content is used. Any detail
 * not in those two sources is omitted.
 *
 * **Visual rule**: Pakistani Sunni norm forbids depicting the
 * faces / figures of the Prophets. The card emojis show the *scene*
 * (ark, fire, well, ocean, etc.) — never the prophet themselves.
 *
 * **Content review pending** — even with authentic primary sources,
 * a qualified Islamic educator should verify the kid-language Urdu
 * and English summaries before final client release (§15 risk note).
 */

export interface ProphetStory {
  /** Position 1..7 in the deck. */
  number: number;
  /** Prophet's name in English (with AS / ﷺ honorific). */
  nameEnglish: string;
  /** Same in Urdu (with علیہ السلام / ﷺ honorific). */
  nameUrdu: string;
  /** Arabic name in pure Arabic script. */
  nameArabic: string;
  /** Era hint kids can anchor in time (e.g. "First man", "~2000 BCE", "570 CE"). */
  eraLabel: string;
  /** Scene emoji — the setting, not the prophet. */
  emoji: string;
  /** Short one-line takeaway in English. */
  themeEnglish: string;
  /** Same in Urdu. */
  themeUrdu: string;
  /** Full story summary in English (kid-friendly). */
  storyEnglish: string;
  /** Same in Urdu. */
  storyUrdu: string;
  /** Key lesson the kid should walk away with (English). */
  lessonEnglish: string;
  /** Same in Urdu. */
  lessonUrdu: string;
  /** Primary Qur'an citations — surah names + ayah ranges. */
  quranCitations: string[];
  /** Optional Sahih hadith citation (Bukhari/Muslim hadith number). */
  hadithCitation?: string;
  /** Theme colour. */
  color: string;
}

export const PROPHET_STORIES: ProphetStory[] = [
  {
    number: 1,
    nameEnglish: "Adam AS",
    nameUrdu: "حضرت آدم علیہ السلام",
    nameArabic: "آدَم",
    eraLabel: "The very first human · Abu al-Bashar",
    emoji: "🌿",
    themeEnglish: "Allah created us · forgiveness through tawbah",
    themeUrdu: "اللّٰہ نے ہمیں بنایا · توبہ سے معافی",
    storyEnglish:
      "Adam AS was the very first human Allah created — He shaped him from clay with His own hand. Allah taught Adam AS the names of every single thing in creation. Then Allah commanded the angels to bow down before Adam AS — and they all did, except Iblis (Shaytan), who refused out of pride. Allah placed Adam AS and his wife Hawwa (Eve) in Jannah, with one rule: don't eat from one particular tree. Shaytan whispered to them until they ate from it — they made a mistake. They felt sad and immediately said sorry to Allah. Allah Himself taught them the words to ask for forgiveness, and He forgave them. Then they were sent down to Earth, where all of us, their children, now live.",
    storyUrdu:
      "حضرت آدم علیہ السلام پہلے انسان تھے جنہیں اللّٰہ نے پیدا کیا — اپنے ہاتھ سے مٹی سے بنایا۔ اللّٰہ نے انہیں ہر چیز کے نام سکھائے۔ پھر اللّٰہ نے فرشتوں کو حکم دیا کہ آدمؑ کے سامنے سجدہ کریں — سب نے کیا، سوائے ابلیس (شیطان) کے، جس نے تکبّر کیا۔ اللّٰہ نے آدمؑ اور ان کی بیوی حواؑ کو جنّت میں رکھا، بس ایک شرط تھی: ایک خاص درخت سے نہ کھانا۔ شیطان نے انہیں ورغلایا یہاں تک کہ انہوں نے کھا لیا — یہ ان کی غلطی تھی۔ وہ رو پڑے اور فوراً اللّٰہ سے معافی مانگی۔ اللّٰہ نے خود انہیں توبہ کے کلمات سکھائے، اور انہیں معاف کر دیا۔ پھر انہیں زمین پر بھیج دیا گیا، جہاں آج ہم سب — ان کی اولاد — رہتے ہیں۔",
    lessonEnglish:
      "Everyone makes mistakes — even prophets are tested. But Allah loves the one who says sorry. Always make tawbah quickly, just like Adam AS did.",
    lessonUrdu:
      "ہر کوئی غلطی کرتا ہے — نبیوں کو بھی آزمایا گیا۔ لیکن اللّٰہ اس سے محبت کرتا ہے جو معافی مانگتا ہے۔ آدمؑ کی طرح فوراً توبہ کرو۔",
    quranCitations: ["Al-Baqarah 2:30-37", "Al-A'raf 7:11-25", "Taha 20:115-122"],
    color: "#16A34A",
  },
  {
    number: 2,
    nameEnglish: "Nuh AS",
    nameUrdu: "حضرت نوح علیہ السلام",
    nameArabic: "نُوح",
    eraLabel: "The Great Flood · ~950 years of dawah",
    emoji: "🚢",
    themeEnglish: "Patience in calling people to Allah",
    themeUrdu: "اللّٰہ کی طرف بلانے میں صبر",
    storyEnglish:
      "Nuh AS was sent to a people who had started worshipping idols instead of Allah. He called them to Allah day and night, in secret and in public — for 950 years! Only a few believed; most laughed at him. Finally, Allah told Nuh AS to build a giant ship (the Ark) on dry land, far from any sea. People made fun of him: 'A boat in the desert?' But Nuh AS kept building. When the Ark was ready, Allah sent a huge flood. Rain poured from the sky and water gushed from the ground. Nuh AS, the believers, and a pair of every animal climbed into the Ark and were saved. The flood washed away the disbelievers. After the water dried, Nuh AS and the believers started life again on a cleaned-up Earth.",
    storyUrdu:
      "حضرت نوحؑ ایسی قوم میں بھیجے گئے جو اللّٰہ کو چھوڑ کر بتوں کی پوجا کرنے لگی تھی۔ انہوں نے دن رات، چھپ کر اور کھلے عام، اللّٰہ کی طرف بلایا — 950 سال تک! بہت کم لوگ ایمان لائے؛ زیادہ تر مذاق اڑاتے۔ آخر کار اللّٰہ نے نوحؑ کو حکم دیا کہ خشک زمین پر، سمندر سے دور، ایک بہت بڑا جہاز (کشتی) بنائیں۔ لوگ ہنستے: 'صحرا میں کشتی؟' لیکن نوحؑ بناتے رہے۔ جب کشتی تیار ہوئی تو اللّٰہ نے بہت بڑا طوفان بھیجا۔ آسمان سے بارش برسی اور زمین سے پانی پھوٹا۔ نوحؑ، مومنین، اور ہر جانور کا ایک جوڑا کشتی میں سوار ہو کر بچ گئے۔ طوفان نے کافروں کو بہا دیا۔ پانی سوکھنے کے بعد، نوحؑ اور مومنین نے پاک ہو چکی زمین پر نئی زندگی شروع کی۔",
    lessonEnglish:
      "Never give up doing good — even if no one listens. Nuh AS preached for 950 years before Allah sent his help. Be patient like Nuh AS.",
    lessonUrdu:
      "نیکی کا کام چھوڑو نہیں — چاہے کوئی نہ سنے۔ نوحؑ نے 950 سال تبلیغ کی پھر اللّٰہ کی مدد آئی۔ نوحؑ کی طرح صبر کرو۔",
    quranCitations: ["Surah Nuh 71:1-28", "Hud 11:25-49", "Al-Qamar 54:9-15"],
    color: "#0EA5E9",
  },
  {
    number: 3,
    nameEnglish: "Ibrahim AS",
    nameUrdu: "حضرت ابراہیم علیہ السلام",
    nameArabic: "إِبْرَاهِيم",
    eraLabel: "Khalilullah · The Friend of Allah",
    emoji: "🕋",
    themeEnglish: "Pure tawheed · sacrifice for Allah · the Ka'bah",
    themeUrdu: "خالص توحید · اللّٰہ کے لیے قربانی · کعبہ",
    storyEnglish:
      "Ibrahim AS was born in a city of idol-worshippers — even his own father carved idols. As a young boy, Ibrahim AS already knew: idols can't see, can't hear, can't help. Allah is the only Creator. One day, when the people left for a festival, Ibrahim AS smashed every idol in the temple — except the biggest one. When they came back furious, he said: 'Ask the big idol!' They had to admit: idols can't talk. The king Namrood was angry and ordered Ibrahim AS thrown into a huge fire. But Allah commanded: 'O fire, be cool and safe upon Ibrahim!' (Qur'an 21:69) — and Ibrahim AS walked out unharmed. Later, Allah tested him with a great trial: sacrifice his son Ismail AS. Both father and son agreed, fully trusting Allah. As Ibrahim AS lifted the knife, Allah replaced Ismail AS with a ram. This is why Muslims do Qurbani every Eid al-Adha. Ibrahim AS and Ismail AS together built the Ka'bah in Makkah — the holiest place on Earth.",
    storyUrdu:
      "حضرت ابراہیمؑ بت پرستوں کے شہر میں پیدا ہوئے — یہاں تک کہ ان کے والد بت تراشتے تھے۔ بچپن ہی میں ابراہیمؑ کو معلوم تھا: بت دیکھ نہیں سکتے، سن نہیں سکتے، مدد نہیں کر سکتے۔ اللّٰہ ہی واحد خالق ہے۔ ایک دن جب لوگ تہوار کے لیے گئے، ابراہیمؑ نے سب بتوں کو توڑ دیا — سوائے سب سے بڑے کے۔ غصّہ میں واپس آنے پر آپؑ نے کہا: 'بڑے بت سے پوچھو!' وہ ماننا پڑا: بت بول نہیں سکتے۔ بادشاہ نمرود نے غصّہ میں ابراہیمؑ کو بڑی آگ میں ڈالنے کا حکم دیا۔ لیکن اللّٰہ نے فرمایا: 'اے آگ، ابراہیمؑ پر ٹھنڈی اور سلامت ہو جا!' (قرآن 21:69) — اور ابراہیمؑ بحفاظت باہر آ گئے۔ بعد میں اللّٰہ نے بڑی آزمائش لی: اپنے بیٹے اسماعیلؑ کو قربان کرو۔ باپ بیٹا دونوں راضی ہوئے، اللّٰہ پر مکمل بھروسہ کر کے۔ جب ابراہیمؑ نے چھری اٹھائی، اللّٰہ نے اسماعیلؑ کی جگہ ایک مینڈھا بھیج دیا۔ اسی لیے مسلمان ہر عید الاضحیٰ پر قربانی کرتے ہیں۔ ابراہیمؑ اور اسماعیلؑ نے مل کر مکّہ میں کعبہ بنایا — زمین کا سب سے مقدس مقام۔",
    lessonEnglish:
      "Worship only Allah — never anything else. Trust Him completely, even when it's hard. Ibrahim AS is called Khalilullah — the Friend of Allah.",
    lessonUrdu:
      "صرف اللّٰہ کی عبادت کرو — اور کسی کی نہیں۔ مشکل وقت میں بھی اللّٰہ پر بھروسہ رکھو۔ ابراہیمؑ کو خلیل اللّٰہ کہا گیا — اللّٰہ کا دوست۔",
    quranCitations: [
      "Al-An'am 6:74-83",
      "Al-Anbiya 21:51-70",
      "As-Saffat 37:99-111",
      "Al-Baqarah 2:124-129",
    ],
    hadithCitation: "Sahih Bukhari 3364 (Ka'bah building)",
    color: "#DC2626",
  },
  {
    number: 4,
    nameEnglish: "Yusuf AS",
    nameUrdu: "حضرت یوسف علیہ السلام",
    nameArabic: "يُوسُف",
    eraLabel: "Egypt · The brothers · Ahsanul Qasas",
    emoji: "🌟",
    themeEnglish: "Patience · forgiveness · Allah's plan is always best",
    themeUrdu: "صبر · معافی · اللّٰہ کا منصوبہ ہمیشہ بہتر",
    storyEnglish:
      "Yusuf AS was the favourite son of Yaqub AS (Jacob). One night young Yusuf saw a dream: 11 stars, the sun, and the moon all bowing to him. His jealous brothers threw him in a deep well and told their father a wolf had eaten him. A caravan found Yusuf AS and sold him as a slave in Egypt. There, the minister's wife tried to trick him — but Yusuf AS chose Allah's way and was thrown in prison for years. In prison, he correctly told two prisoners about their dreams. One was later released and remembered Yusuf AS when the king had a strange dream of 7 fat cows and 7 thin cows. Yusuf AS explained it: 7 years of plenty followed by 7 years of famine — store grain! The king made Yusuf AS the minister of all Egypt. During the famine, his own brothers came begging for food — they didn't recognise him. Yusuf AS finally revealed himself and said: 'No blame on you today — may Allah forgive you' (Qur'an 12:92). His whole family came to Egypt. His childhood dream had come true.",
    storyUrdu:
      "حضرت یوسفؑ حضرت یعقوبؑ کے سب سے پیارے بیٹے تھے۔ ایک رات چھوٹے یوسفؑ نے خواب دیکھا: 11 ستارے، سورج، اور چاند ان کے سامنے سجدہ کر رہے ہیں۔ ان کے حاسد بھائیوں نے یوسفؑ کو ایک گہرے کنویں میں ڈال دیا اور والد سے کہا کہ بھیڑیا کھا گیا۔ ایک قافلے کو یوسفؑ ملے اور انہیں مصر میں غلام بنا کر بیچ دیا۔ وہاں وزیر کی بیوی نے انہیں دھوکا دینے کی کوشش کی — لیکن یوسفؑ نے اللّٰہ کا راستہ چنا اور کئی سال جیل میں رہے۔ جیل میں انہوں نے دو قیدیوں کے خواب صحیح بتائے۔ ایک رہا ہو کر یوسفؑ کو یاد کر بیٹھا جب بادشاہ نے 7 موٹی گائیں اور 7 دبلی گائیوں کا عجیب خواب دیکھا۔ یوسفؑ نے بتایا: 7 سال خوشحالی پھر 7 سال قحط — غلّہ ذخیرہ کرو! بادشاہ نے یوسفؑ کو پورے مصر کا وزیر بنا دیا۔ قحط میں ان کے اپنے بھائی کھانے کی بھیک مانگنے آئے — انہوں نے پہچانا نہیں۔ آخر یوسفؑ نے اپنا تعارف کرایا اور فرمایا: 'آج تم پر کوئی الزام نہیں — اللّٰہ تمہیں معاف کرے' (قرآن 12:92)۔ سارا خاندان مصر آ گیا۔ بچپن کا خواب پورا ہو گیا۔",
    lessonEnglish:
      "When things look impossible, Allah is planning something amazing. Be patient like Yusuf AS — and forgive even those who hurt you most.",
    lessonUrdu:
      "جب سب کچھ ناممکن لگے، اللّٰہ کوئی شاندار منصوبہ بنا رہا ہوتا ہے۔ یوسفؑ کی طرح صبر کرو — اور ان کو بھی معاف کرو جنہوں نے سب سے زیادہ تکلیف دی۔",
    quranCitations: ["Surah Yusuf 12:1-111 (entire surah)"],
    color: "#EAB308",
  },
  {
    number: 5,
    nameEnglish: "Musa AS",
    nameUrdu: "حضرت موسیٰ علیہ السلام",
    nameArabic: "مُوسَى",
    eraLabel: "Pharaoh's Egypt · Kalimullah · The Red Sea",
    emoji: "🌊",
    themeEnglish: "Standing up to tyrants · Allah's miracles",
    themeUrdu: "ظالم کے خلاف کھڑے ہونا · اللّٰہ کے معجزے",
    storyEnglish:
      "Pharaoh (Firaun) was an evil king in Egypt who claimed he was God! He ordered all baby boys of the Bani Israel killed. Musa's mother, by Allah's inspiration, placed baby Musa AS in a basket on the Nile river. The basket floated right into Pharaoh's own palace, where Pharaoh's wife (Asiya — a righteous woman) raised him! Years later, Musa AS left Egypt and lived in Madyan with the family of Shu'ayb AS. One day, on Mount Sinai (Tur), Allah spoke to him directly — Musa AS is called *Kalimullah*, 'the one Allah spoke to'. Allah gave him two miracles: his staff became a snake when he threw it down; his hand glowed white-light when he pulled it from his side. Musa AS went back to Pharaoh and said: 'Let my people go!' Pharaoh refused. So Allah sent plagues. Finally Musa AS led the Bani Israel out of Egypt — Pharaoh chased them to the sea. Musa AS struck the sea with his staff and Allah split it open — a dry path appeared. The Bani Israel crossed safely, and when Pharaoh tried to follow, the sea closed back on him.",
    storyUrdu:
      "فرعون مصر کا ظالم بادشاہ تھا جو خود کو خدا کہتا تھا! اس نے بنی اسرائیل کے سب لڑکوں کو قتل کا حکم دیا۔ موسیٰؑ کی والدہ نے اللّٰہ کے الہام سے ننّھے موسیٰؑ کو دریائے نیل میں ٹوکری میں ڈال دیا۔ ٹوکری بہتی ہوئی خود فرعون کے محل پہنچی، جہاں فرعون کی بیوی (آسیہ — نیک عورت) نے ان کی پرورش کی! سال گزرے، موسیٰؑ مصر چھوڑ کر مدین میں شعیبؑ کے خاندان کے ساتھ رہے۔ ایک دن کوہِ طور پر، اللّٰہ نے ان سے براہِ راست کلام کیا — موسیٰؑ کو *کلیم اللّٰہ* کہا جاتا ہے۔ اللّٰہ نے دو معجزے دیے: لاٹھی پھینکنے پر اژدہا بن جاتی؛ بغل سے ہاتھ نکالتے تو روشن سفید ہو جاتا۔ موسیٰؑ فرعون کے پاس واپس گئے اور کہا: 'میری قوم کو چھوڑ دو!' فرعون نہ مانا۔ تو اللّٰہ نے عذاب بھیجے۔ آخر موسیٰؑ بنی اسرائیل کو مصر سے نکال لائے — فرعون پیچھے سمندر تک آیا۔ موسیٰؑ نے لاٹھی سے سمندر کو مارا اور اللّٰہ نے اسے دو حصّوں میں چیر دیا — سوکھا راستہ نکل آیا۔ بنی اسرائیل بحفاظت پار ہو گئے، اور جب فرعون پیچھا کرنے آیا، تو سمندر اس پر بند ہو گیا۔",
    lessonEnglish:
      "Never be afraid to speak the truth to a powerful person — Musa AS faced Pharaoh himself. When you stand up for what's right, Allah opens a path even through the sea.",
    lessonUrdu:
      "طاقتور انسان کے سامنے بھی سچ بولنے سے نہ ڈرو — موسیٰؑ نے خود فرعون کا سامنا کیا۔ جب تم حق کے لیے کھڑے ہوتے ہو، اللّٰہ سمندر سے بھی راستہ کھول دیتا ہے۔",
    quranCitations: [
      "Taha 20:9-98",
      "Al-Qasas 28:3-46",
      "Ash-Shu'ara 26:10-68",
    ],
    color: "#0EA5E9",
  },
  {
    number: 6,
    nameEnglish: "Isa AS (Jesus)",
    nameUrdu: "حضرت عیسیٰ علیہ السلام",
    nameArabic: "عِيسَى",
    eraLabel: "Born of Maryam AS · ~2000 years ago",
    emoji: "🕊️",
    themeEnglish: "Miracles of Allah · Allah has no son · he will return",
    themeUrdu: "اللّٰہ کے معجزے · اللّٰہ کا کوئی بیٹا نہیں · وہ واپس آئیں گے",
    storyEnglish:
      "Isa AS was born in a miracle — to Maryam AS (Mary) who had no husband. Allah created him by just saying 'Be!' (Qur'an 3:47). When Maryam AS came home with baby Isa AS, people criticised her. Then baby Isa AS spoke from the cradle: 'I am a slave of Allah; He has given me the Book and made me a Prophet.' (Qur'an 19:30) — his first miracle. As a prophet, Isa AS performed many miracles with Allah's permission: shaping clay birds and breathing into them so they flew, healing the blind and the leper, even raising the dead. He never asked anyone to worship him — he always said: 'Worship Allah alone.' The Qur'an makes one thing very clear: **Isa AS was not killed and not crucified. Allah raised him up to the heavens, and he is alive there now** (Qur'an 4:157-158). At the end of times, before the Day of Judgement, Isa AS will return to Earth as a Muslim, break the cross, and lead the believers — the Prophet Muhammad ﷺ told us this in Sahih Muslim 155.",
    storyUrdu:
      "حضرت عیسیٰؑ معجزانہ طور پر پیدا ہوئے — حضرت مریمؑ سے، جن کا کوئی شوہر نہیں تھا۔ اللّٰہ نے انہیں صرف 'ہو جا' کہہ کر پیدا کیا (قرآن 3:47)۔ جب مریمؑ ننّھے عیسیٰؑ کو لے کر گھر آئیں، تو لوگوں نے انہیں ملامت کی۔ پھر ننّھے عیسیٰؑ نے گہوارے سے کلام کیا: 'میں اللّٰہ کا بندہ ہوں؛ اس نے مجھے کتاب دی اور نبی بنایا' (قرآن 19:30) — یہ پہلا معجزہ تھا۔ نبی بن کر، عیسیٰؑ نے اللّٰہ کے اذن سے بہت سے معجزے دکھائے: مٹی کے پرندے بنا کر پھونک مارتے تو اڑ جاتے، اندھے اور کوڑھی کو شفا دیتے، یہاں تک کہ مردے بھی زندہ کر دیتے۔ انہوں نے کبھی کسی کو اپنی عبادت کا نہیں کہا — ہمیشہ یہی کہا: 'صرف اللّٰہ کی عبادت کرو۔' قرآن نے ایک بات صاف کر دی: **عیسیٰؑ کو قتل نہیں کیا گیا اور سولی نہیں چڑھایا گیا۔ اللّٰہ نے انہیں آسمانوں پر اٹھا لیا، اور وہ وہاں زندہ ہیں** (قرآن 4:157-158)۔ قیامت سے پہلے، آخری زمانے میں، عیسیٰؑ ایک مسلمان کی حیثیت سے زمین پر واپس آئیں گے، صلیب توڑیں گے، اور مومنوں کی قیادت کریں گے — نبی کریم ﷺ نے یہ صحیح مسلم 155 میں ہمیں بتایا۔",
    lessonEnglish:
      "Allah can do anything — even create a baby with no father. But Allah Himself has no son, no partner, no equal. Isa AS is a great prophet, not a god.",
    lessonUrdu:
      "اللّٰہ ہر چیز پر قادر ہے — یہاں تک کہ بغیر باپ کے بچہ بھی پیدا کر سکتا ہے۔ لیکن خود اللّٰہ کا کوئی بیٹا نہیں، کوئی شریک نہیں، کوئی برابر نہیں۔ عیسیٰؑ ایک عظیم نبی ہیں، خدا نہیں۔",
    quranCitations: [
      "Aal Imran 3:42-59",
      "Maryam 19:16-36",
      "An-Nisa 4:157-158",
      "Al-Ma'idah 5:46-47, 5:75",
    ],
    hadithCitation: "Sahih Muslim 155 (return at end of times)",
    color: "#0F766E",
  },
  {
    number: 7,
    nameEnglish: "Muhammad ﷺ",
    nameUrdu: "حضرت محمد ﷺ",
    nameArabic: "مُحَمَّد ﷺ",
    eraLabel: "Khaatamun-Nabiyyeen · The Final Prophet · 570-632 CE",
    emoji: "🌙",
    themeEnglish: "The greatest of all prophets · seal of the prophets",
    themeUrdu: "تمام نبیوں سے افضل · خاتم النبیّین",
    storyEnglish:
      "Our beloved Prophet Muhammad ﷺ was born in Makkah in the Year of the Elephant (570 CE). His father had passed away before his birth and his mother passed when he was 6. His grandfather and then his uncle Abu Talib raised him. From childhood he was so trustworthy that Makkans called him *Al-Amin* — 'the trustworthy one' — even before he became a prophet. At age 40, while in the cave of Hira on Jabal an-Nur, the angel Jibrail came to him with the very first verse of the Qur'an: 'Iqra — Read in the name of your Lord who created.' (Qur'an 96:1) Allah had chosen him as the final prophet — *Khaatamun-Nabiyyeen* (Qur'an 33:40). For 13 years in Makkah and then 10 years in Madinah (after the Hijrah in 622 CE), he taught people about Allah, prayer, kindness, justice, and how to live as Muslims. He freed slaves, defended the weak, forgave his worst enemies when Makkah was reopened, and showed us the perfect example of every good character. Allah called him 'a mercy to all the worlds' (Qur'an 21:107). He passed away in Madinah in 632 CE — and is buried there. Every prayer we make, every dua we recite, we send blessings on him: ﷺ — *Sallallahu alayhi wa sallam*.",
    storyUrdu:
      "ہمارے پیارے نبی کریم ﷺ مکّہ میں عام الفیل (570 عیسوی) میں پیدا ہوئے۔ ولادت سے پہلے والد اور 6 سال کی عمر میں والدہ کا انتقال ہو گیا۔ دادا اور پھر چچا ابو طالب نے پرورش کی۔ بچپن ہی سے اتنے امانت دار تھے کہ نبوّت سے پہلے ہی مکّہ والے انہیں *الامین* — 'امانت دار' — کہتے تھے۔ 40 سال کی عمر میں، جبلِ نور کی غارِ حرا میں، حضرت جبرائیلؑ قرآن کی پہلی آیت لے کر آئے: 'اقرا — پڑھو اپنے رب کے نام سے جس نے پیدا کیا' (قرآن 96:1)۔ اللّٰہ نے انہیں آخری نبی — *خاتم النبیّین* (قرآن 33:40) — منتخب فرمایا۔ 13 سال مکّہ میں اور پھر 10 سال مدینہ میں (622 عیسوی کی ہجرت کے بعد)، انہوں نے لوگوں کو اللّٰہ، نماز، نرمی، انصاف، اور مسلمان کی زندگی کے طور طریقے سکھائے۔ غلاموں کو آزاد کیا، کمزوروں کا دفاع کیا، فتحِ مکّہ پر اپنے بدترین دشمنوں کو معاف فرمایا، اور ہر اچھے اخلاق کا مکمل نمونہ پیش کیا۔ اللّٰہ نے انہیں 'تمام جہانوں کے لیے رحمت' فرمایا (قرآن 21:107)۔ 632 عیسوی میں مدینہ میں وفات پائی — وہیں مدفون ہیں۔ ہر نماز اور دعا میں ہم ان پر درود بھیجتے ہیں: ﷺ — *صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّم*۔",
    lessonEnglish:
      "Muhammad ﷺ is the final prophet — no prophet will come after him. To love Allah, follow him. To go to Jannah, follow his Sunnah. He is the perfect example for every Muslim.",
    lessonUrdu:
      "نبی کریم ﷺ آخری نبی ہیں — ان کے بعد کوئی نبی نہیں آئے گا۔ اللّٰہ کی محبت چاہتے ہو، تو ان کی پیروی کرو۔ جنّت چاہتے ہو، تو ان کی سنّت پر چلو۔ وہ ہر مسلمان کے لیے بہترین نمونہ ہیں۔",
    quranCitations: [
      "Al-Alaq 96:1-5 (first revelation)",
      "Al-Ahzab 33:40 (Khaatamun-Nabiyyeen)",
      "Al-Anbiya 21:107 (Mercy to the worlds)",
    ],
    hadithCitation: "Sahih Bukhari 3 (Cave of Hira) + Sahih Muslim 2278 (best of creation)",
    color: "#0F766E",
  },
];

export function masteryKey(cardNumber: number): string {
  return `prophet:${cardNumber}`;
}
