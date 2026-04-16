/**
 * Book seed data for WonderTales.
 * Run via: npx tsx lib/seed-books.ts
 * Idempotent — skips if books already exist.
 */

import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd(), true);

import dbConnect from "./mongoose";
import Book from "../models/Book";

const SEED_BOOKS = [
  // --- ENGLISH 3-5 ---
  {
    title: "The Friendly Elephant",
    language: "english",
    ageGroup: "3-5",
    topic: "animals",
    pages: [
      { pageNumber: 1, text: "In a big green jungle, there lived a baby elephant named Ellie. Ellie had the biggest ears and the kindest heart in the whole jungle." },
      { pageNumber: 2, text: "One day, Ellie found a little bird that had fallen from its nest. 'Don't worry, little bird,' said Ellie. 'I will help you get home.'" },
      { pageNumber: 3, text: "Ellie gently lifted the bird with her long trunk and placed it back in the nest. The bird sang a happy song just for Ellie." },
      { pageNumber: 4, text: "From that day on, the bird and Ellie became the best of friends. They taught everyone in the jungle that kindness makes the world beautiful." },
    ],
  },
  {
    title: "Counting Stars",
    language: "english",
    ageGroup: "3-5",
    topic: "science",
    pages: [
      { pageNumber: 1, text: "Every night, little Zara would sit on her rooftop and look up at the sky. 'One, two, three...' she counted the twinkling stars." },
      { pageNumber: 2, text: "'Why do stars twinkle?' she asked her grandmother. 'Because they are very, very far away,' said Grandma, 'and their light dances through the air.'" },
      { pageNumber: 3, text: "Zara learned that our Sun is also a star — the closest one! She felt warm knowing a star takes care of her every single day." },
      { pageNumber: 4, text: "'Goodnight, stars,' whispered Zara. 'Thank you for lighting up my world.' And the stars twinkled back, as if to say, 'You're welcome.'" },
    ],
  },
  {
    title: "The Sharing Tree",
    language: "english",
    ageGroup: "3-5",
    topic: "moral",
    pages: [
      { pageNumber: 1, text: "In the middle of the park stood a big old tree. It had apples, shade, and strong branches perfect for climbing." },
      { pageNumber: 2, text: "Two children, Ali and Sara, both wanted to sit under the tree. 'It's MY tree!' said Ali. 'No, it's MINE!' said Sara." },
      { pageNumber: 3, text: "The tree rustled its leaves and dropped two big red apples — one for each of them. 'The tree is sharing with both of us!' said Sara." },
      { pageNumber: 4, text: "Ali and Sara sat together, ate their apples, and laughed. They learned that sharing makes everything better — even a tree agrees!" },
    ],
  },
  {
    title: "The Little Seed",
    language: "english",
    ageGroup: "3-5",
    topic: "nature",
    pages: [
      { pageNumber: 1, text: "A tiny seed fell into the soft brown soil. 'It's so dark down here!' thought the seed. 'Will I ever see the sun?'" },
      { pageNumber: 2, text: "The rain came and gave the seed a drink. The soil hugged it tight and kept it warm. Slowly, a tiny green shoot pushed upward." },
      { pageNumber: 3, text: "Day by day, the shoot grew taller. It grew leaves, then a bud, and then — POP! — a beautiful yellow sunflower opened up!" },
      { pageNumber: 4, text: "The sunflower smiled at the sun. 'Thank you, rain and soil,' it said. 'You helped me become who I was meant to be.'" },
    ],
  },
  // --- ENGLISH 5-8 ---
  {
    title: "The Brave Little Robot",
    language: "english",
    ageGroup: "5-8",
    topic: "adventure",
    pages: [
      { pageNumber: 1, text: "In a city full of tall buildings and flying cars, there was a little robot named Bolt. Bolt was smaller than all the other robots, but he had the biggest imagination." },
      { pageNumber: 2, text: "One day, the city's power went out! Everything stopped — the lights, the cars, even the big robots. But Bolt had a tiny solar panel on his head that still worked." },
      { pageNumber: 3, text: "Bolt rolled through the dark streets, his little light shining the way. He found the power station and pressed the emergency restart button." },
      { pageNumber: 4, text: "The lights came back on! The whole city cheered. 'You saved us, Bolt!' they said. Bolt learned that being small doesn't mean you can't do big things." },
      { pageNumber: 5, text: "From that day on, everyone called him Bolt the Brave. And whenever someone felt too small, Bolt would say, 'It's not your size that matters — it's your heart.'" },
    ],
  },
  {
    title: "The Ocean's Secret",
    language: "english",
    ageGroup: "5-8",
    topic: "science",
    pages: [
      { pageNumber: 1, text: "Nadia loved the ocean. Every summer, she would stand at the shore and wonder: 'What lives down there, where I cannot see?'" },
      { pageNumber: 2, text: "Her uncle, a marine biologist, took her on a boat trip. They wore snorkels and dipped below the surface. Nadia gasped — the underwater world was full of color!" },
      { pageNumber: 3, text: "She saw clownfish hiding in coral, sea turtles gliding slowly, and a friendly dolphin that swam right past her. 'The ocean is alive!' she whispered through her snorkel." },
      { pageNumber: 4, text: "'We must take care of it,' said her uncle. 'If we pollute the water, all these beautiful creatures will suffer.' Nadia nodded seriously." },
      { pageNumber: 5, text: "Back home, Nadia started a beach cleanup club at her school. She told her friends, 'The ocean shared its secret with me. Now it's our job to protect it.'" },
    ],
  },
  {
    title: "The Magic of Saying Sorry",
    language: "english",
    ageGroup: "5-8",
    topic: "moral",
    pages: [
      { pageNumber: 1, text: "Hamza accidentally broke his sister Fatima's favorite crayon. It was the purple one — her absolute favorite. He hid the pieces under his pillow." },
      { pageNumber: 2, text: "All day, Hamza felt a heavy feeling in his chest. He couldn't eat his lunch. He couldn't play. The secret was too big to carry." },
      { pageNumber: 3, text: "Finally, he went to Fatima. 'I broke your purple crayon,' he said quietly. 'I'm really sorry.' He held out the two pieces." },
      { pageNumber: 4, text: "Fatima looked at the pieces, then at Hamza. 'Thank you for telling me the truth,' she said. 'That was brave.' She gave him a hug." },
      { pageNumber: 5, text: "Together, they taped the crayon back together. It wasn't perfect, but it still worked. Hamza learned that saying sorry doesn't fix everything — but it fixes YOU." },
    ],
  },
  // --- URDU ---
  {
    title: "چاند اور ستارے",
    language: "urdu",
    ageGroup: "3-5",
    topic: "nature",
    pages: [
      { pageNumber: 1, text: "رات ہوئی تو آسمان پر چاند نکلا۔ اس کے ساتھ بہت سارے ستارے بھی چمکنے لگے۔" },
      { pageNumber: 2, text: "ایک چھوٹا ستارہ اداس تھا۔ 'میں اتنا چھوٹا ہوں، کوئی مجھے دیکھتا ہی نہیں،' اس نے کہا۔" },
      { pageNumber: 3, text: "چاند نے مسکرا کر کہا، 'تم چھوٹے ہو مگر تمہاری روشنی بہت خاص ہے۔ ہر روشنی اہم ہوتی ہے۔'" },
      { pageNumber: 4, text: "چھوٹا ستارہ خوش ہو گیا اور اور بھی زیادہ چمکنے لگا۔ اسے پتا چلا کہ ہر کوئی خاص ہے، چاہے چھوٹا ہو یا بڑا۔" },
    ],
  },
  {
    title: "مہربان بلی",
    language: "urdu",
    ageGroup: "3-5",
    topic: "animals",
    pages: [
      { pageNumber: 1, text: "ایک سفید بلی تھی جس کا نام مینو تھا۔ مینو بہت مہربان تھی اور سب جانوروں سے پیار کرتی تھی۔" },
      { pageNumber: 2, text: "ایک دن اسے ایک چھوٹا چوہا ملا جو بارش میں بھیگ رہا تھا۔ 'آؤ میرے ساتھ، میں تمہیں سوکھی جگہ لے چلتی ہوں،' مینو نے کہا۔" },
      { pageNumber: 3, text: "مینو نے چوہے کو اپنے گھر لے جا کر گرم دودھ پلایا۔ چوہا بہت خوش ہوا۔" },
      { pageNumber: 4, text: "اس دن سے مینو اور چوہا پکے دوست بن گئے۔ سب نے سیکھا کہ مہربانی سے دشمن بھی دوست بن جاتے ہیں۔" },
    ],
  },
  {
    title: "سچائی کی طاقت",
    language: "urdu",
    ageGroup: "5-8",
    topic: "moral",
    pages: [
      { pageNumber: 1, text: "احمد اسکول میں بہت ذہین لڑکا تھا۔ ایک دن امتحان میں اس کے ساتھی نے نقل کرنے کو کہا۔" },
      { pageNumber: 2, text: "احمد نے سوچا اور کہا، 'نہیں، نقل کرنا غلط ہے۔ محنت سے پڑھو، تم بھی اچھے نمبر لے سکتے ہو۔'" },
      { pageNumber: 3, text: "اس کے ساتھی کو برا لگا مگر بعد میں اس نے خود محنت کی اور اچھے نمبر حاصل کیے۔" },
      { pageNumber: 4, text: "اس نے احمد سے کہا، 'تم نے مجھے سچ بتایا، شکریہ۔ اب مجھے اپنی محنت پر فخر ہے۔'" },
      { pageNumber: 5, text: "احمد مسکرایا۔ اسے پتا تھا کہ سچائی مشکل ہوتی ہے مگر ہمیشہ صحیح ہوتی ہے۔" },
    ],
  },
];

async function seed() {
  await dbConnect();

  const existing = await Book.countDocuments();
  if (existing > 0) {
    console.log(`Skipping seed — ${existing} books already exist.`);
    process.exit(0);
  }

  const result = await Book.insertMany(SEED_BOOKS);
  console.log(`Seeded ${result.length} books.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
