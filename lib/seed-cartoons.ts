/**
 * Cartoon seed data for WonderTales.
 * Run via: npx tsx lib/seed-cartoons.ts
 *
 * Uses YouTube URLs — the player auto-detects and renders an iframe embed.
 * Uses youtube-nocookie.com domain for privacy (no tracking cookies).
 * Replace with self-hosted videos on your own CDN for production.
 */

import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd(), true);

import dbConnect from "./mongoose";
import Cartoon from "../models/Cartoon";

const SEED_CARTOONS = [
  {
    title: "ABC Song for Kids",
    category: "moral",
    videoUrl: "https://www.youtube.com/watch?v=hq3yfQnllfQ",
    ageGroup: "3-5",
    duration: 120,
    language: "english",
  },
  {
    title: "Learn Colors with Fun",
    category: "science",
    videoUrl: "https://www.youtube.com/watch?v=qhOTU8_1Af4",
    ageGroup: "3-5",
    duration: 180,
    language: "english",
  },
  {
    title: "Counting 1 to 10",
    category: "science",
    videoUrl: "https://www.youtube.com/watch?v=85M1yxIcHpw",
    ageGroup: "3-5",
    duration: 150,
    language: "english",
  },
  {
    title: "Shapes and Colors",
    category: "science",
    videoUrl: "https://www.youtube.com/watch?v=OEbRDtCAFdA",
    ageGroup: "3-5",
    duration: 200,
    language: "english",
  },
  {
    title: "The Ant and the Grasshopper",
    category: "moral",
    videoUrl: "https://www.youtube.com/watch?v=FTnPDBlyYkE",
    ageGroup: "5-8",
    duration: 300,
    language: "english",
  },
  {
    title: "The Solar System for Kids",
    category: "science",
    videoUrl: "https://www.youtube.com/watch?v=Vb2ZXRh74WU",
    ageGroup: "5-8",
    duration: 420,
    language: "english",
  },
  {
    title: "Animals and Their Sounds",
    category: "nature",
    videoUrl: "https://www.youtube.com/watch?v=t99ULJjCsaM",
    ageGroup: "3-5",
    duration: 240,
    language: "english",
  },
  {
    title: "Life Cycle of a Butterfly",
    category: "nature",
    videoUrl: "https://www.youtube.com/watch?v=O1S2IA1i8H8",
    ageGroup: "5-8",
    duration: 180,
    language: "english",
  },
];

async function seed() {
  await dbConnect();
  await Cartoon.deleteMany({});
  const result = await Cartoon.insertMany(SEED_CARTOONS);
  console.log(`Seeded ${result.length} cartoons with YouTube URLs.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
