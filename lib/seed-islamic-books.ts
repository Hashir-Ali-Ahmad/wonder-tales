/**
 * Islamic stories seed data.
 * Run via: npx tsx lib/seed-islamic-books.ts
 */

import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd(), true);

import dbConnect from "./mongoose";
import Book from "../models/Book";

const ISLAMIC_BOOKS = [
  {
    title: "Prophet Nuh and the Great Ark",
    language: "english",
    ageGroup: "3-5",
    topic: "islamic",
    pages: [
      { pageNumber: 1, text: "Long, long ago, there lived a kind man named Prophet Nuh (peace be upon him). He loved Allah and always did good things." },
      { pageNumber: 2, text: "Allah told Nuh to build a big, big boat called an Ark. Nuh worked very hard, day and night, even when people laughed at him." },
      { pageNumber: 3, text: "When the Ark was ready, Nuh brought two of every animal — big elephants, tiny ants, colorful birds, and fluffy rabbits. They all climbed aboard!" },
      { pageNumber: 4, text: "Then the rain came — lots and lots of rain! The Ark floated safely on the water. Everyone inside was protected by Allah's care." },
      { pageNumber: 5, text: "When the rain stopped, a beautiful rainbow appeared. Nuh thanked Allah. He learned that those who trust in Allah are never alone." },
    ],
  },
  {
    title: "The Story of Prophet Yusuf",
    language: "english",
    ageGroup: "5-8",
    topic: "islamic",
    pages: [
      { pageNumber: 1, text: "Prophet Yusuf (peace be upon him) was a young boy with a beautiful dream. He dreamed that eleven stars, the sun, and the moon all bowed to him." },
      { pageNumber: 2, text: "His brothers were jealous and left him in a deep well. But Yusuf was brave and patient. He knew Allah was always with him." },
      { pageNumber: 3, text: "A kind traveler found Yusuf and took him to a faraway land called Egypt. There, Yusuf grew up to be wise and honest." },
      { pageNumber: 4, text: "Because of his honesty and patience, Yusuf became an important leader in Egypt. He helped people during a very difficult time." },
      { pageNumber: 5, text: "Years later, his brothers came to him. Yusuf forgave them with a warm heart. He said, 'Do not worry. Allah planned everything beautifully.'" },
    ],
  },
  {
    title: "حضرت ابراہیم کی کہانی",
    language: "urdu",
    ageGroup: "5-8",
    topic: "islamic",
    pages: [
      { pageNumber: 1, text: "حضرت ابراہیم علیہ السلام بہت نیک اور بہادر تھے۔ وہ صرف ایک اللہ کی عبادت کرتے تھے۔" },
      { pageNumber: 2, text: "جب لوگوں نے ان کو آگ میں ڈالا تو اللہ نے آگ کو ٹھنڈا کر دیا۔ آگ نے ابراہیم کو کوئی نقصان نہیں پہنچایا۔" },
      { pageNumber: 3, text: "اللہ نے ابراہیم کا امتحان لیا۔ ابراہیم نے ہر امتحان میں صبر اور ایمان دکھایا۔" },
      { pageNumber: 4, text: "اللہ ابراہیم سے بہت خوش ہوا اور انہیں 'خلیل اللہ' یعنی اللہ کا دوست کہا۔" },
      { pageNumber: 5, text: "ہم سیکھتے ہیں کہ اللہ پر بھروسہ رکھنے والوں کو اللہ کبھی اکیلا نہیں چھوڑتا۔" },
    ],
  },
  {
    title: "Kindness of Prophet Muhammad",
    language: "english",
    ageGroup: "3-5",
    topic: "islamic",
    pages: [
      { pageNumber: 1, text: "Prophet Muhammad (peace be upon him) was the kindest person in the whole world. He smiled at everyone and spoke softly." },
      { pageNumber: 2, text: "He was kind to animals too. Once, he gave water to a thirsty cat. Another time, he told people to be gentle with their camels." },
      { pageNumber: 3, text: "He loved children very much. When little kids came to him, he would pick them up, hug them, and make them laugh." },
      { pageNumber: 4, text: "He taught everyone: 'The best among you are those who are kindest to others.' And he showed this every single day." },
    ],
  },
  {
    title: "نماز کی اہمیت",
    language: "urdu",
    ageGroup: "3-5",
    topic: "islamic",
    pages: [
      { pageNumber: 1, text: "چھوٹی عائشہ نے اپنی امی کو نماز پڑھتے دیکھا۔ 'امی، آپ کیا کر رہی ہیں؟' عائشہ نے پوچھا۔" },
      { pageNumber: 2, text: "'میں اللہ سے بات کر رہی ہوں،' امی نے مسکرا کر کہا۔ 'نماز سے ہم اللہ کا شکریہ ادا کرتے ہیں۔'" },
      { pageNumber: 3, text: "عائشہ نے بھی نماز پڑھنا سیکھا۔ پہلے وہ امی کے ساتھ کھڑی ہوتی، پھر آہستہ آہستہ خود پڑھنے لگی۔" },
      { pageNumber: 4, text: "اب عائشہ ہر روز نماز پڑھتی ہے اور بہت خوش رہتی ہے۔ نماز سے اس کا دل پرسکون ہو جاتا ہے۔" },
    ],
  },
];

async function seed() {
  await dbConnect();

  const existing = await Book.countDocuments({ topic: "islamic" });
  if (existing > 0) {
    console.log(`Skipping — ${existing} Islamic books already exist.`);
    process.exit(0);
  }

  const result = await Book.insertMany(ISLAMIC_BOOKS);
  console.log(`Seeded ${result.length} Islamic books.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
