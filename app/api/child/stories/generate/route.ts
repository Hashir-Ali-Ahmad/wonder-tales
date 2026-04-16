import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import dbConnect from "@/lib/mongoose";
import Story from "@/models/Story";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { checkAndAwardBadges } from "@/lib/badges";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const ALLOWED_THEMES = ["Space", "Jungle", "Undersea", "Candy Land"];
const ALLOWED_CHARACTERS = ["Brave Lion", "Clever Robot", "Magic Fairy", "Friendly Dragon"];
const ALLOWED_MORALS = ["Kindness", "Bravery", "Sharing"];
const ALLOWED_LEVELS = ["beginner", "intermediate", "advanced"];

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Rate limit: 5 stories per minute per user
    const { limited } = rateLimit(getRateLimitKey(req, session.user.id), {
      maxRequests: 5,
      windowMs: 60_000,
    });
    if (limited) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before generating another story." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { theme, character, moral, level, childId } = body;

    // Input validation
    if (!childId || typeof childId !== "string") {
      return NextResponse.json({ error: "Child ID required" }, { status: 400 });
    }
    if (!ALLOWED_THEMES.includes(theme)) {
      return NextResponse.json({ error: "Invalid theme" }, { status: 400 });
    }
    if (!ALLOWED_CHARACTERS.includes(character)) {
      return NextResponse.json({ error: "Invalid character" }, { status: 400 });
    }
    if (!ALLOWED_MORALS.includes(moral)) {
      return NextResponse.json({ error: "Invalid moral" }, { status: 400 });
    }
    if (!ALLOWED_LEVELS.includes(level)) {
      return NextResponse.json({ error: "Invalid level" }, { status: 400 });
    }

    await dbConnect();

    const systemPrompt = `You are a children's storyteller for WonderTales.
    Design a short, engaging, and age-appropriate story for a child.
    The story should be at a ${level} level.
    Theme: ${theme}
    Main Character: ${character}
    Moral: ${moral}

    Structure the response as a JSON object with:
    - title: A catchy title
    - content: The story text (length: 150-300 words)
    - moralSummary: A one-sentence summary of the moral

    Ensure the language is simple, vibrant, and safe. Avoid any scary or inappropriate themes.`;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: "Generate the story now." },
      ],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const response = JSON.parse(completion.choices[0].message.content || "{}");

    const newStory = await Story.create({
      childId,
      title: response.title,
      content: response.content,
      moral: response.moralSummary,
      theme,
      character,
      level,
    });

    // Fire-and-forget badge check — don't block story response on it.
    // We still await so any write races settle before the client re-renders.
    if (session.user.role === "child") {
      await checkAndAwardBadges(session.user.id);
    }

    return NextResponse.json(newStory);
  } catch (error) {
    console.error("Story Generation Error:", error);
    return NextResponse.json(
      { error: "Failed to generate story" },
      { status: 500 }
    );
  }
}
