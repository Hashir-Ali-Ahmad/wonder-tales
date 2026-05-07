import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import dbConnect from "@/lib/mongoose";
import Story from "@/models/Story";
import Child from "@/models/Child";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { checkAndAwardBadges } from "@/lib/badges-server";
import { moderateContent, logModerationFailure } from "@/lib/content-moderation";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const ALLOWED_THEMES = ["Space", "Jungle", "Undersea", "Candy Land"];
const ALLOWED_CHARACTERS = ["Brave Lion", "Clever Robot", "Magic Fairy", "Friendly Dragon"];
const ALLOWED_MORALS = ["Kindness", "Bravery", "Sharing"];
const ALLOWED_LEVELS = ["beginner", "intermediate", "advanced"];
const ALLOWED_LANGUAGES = ["english", "urdu"];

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
    const { theme, character, moral, level, childId, language: storyLang } = body;
    const language = ALLOWED_LANGUAGES.includes(storyLang) ? storyLang : "english";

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

    const langInstruction = language === "urdu"
      ? `Write the ENTIRE story in Pakistani Urdu using ONLY Urdu/Arabic script (نستعلیق). The title, content, and moralSummary must ALL be in Urdu.
STRICTLY FORBIDDEN: Do NOT use Hindi, Devanagari, or any non-Arabic script characters. Every character must be from the Urdu alphabet.
Use simple Urdu vocabulary that a Pakistani child aged 3-8 would understand.`
      : "Write the story in simple English suitable for children.";

    const systemPrompt = `You are a children's storyteller for WonderTales.
    Design a short, engaging, and age-appropriate story for a child.
    The story should be at a ${level} level.
    Theme: ${theme}
    Main Character: ${character}
    Moral: ${moral}

    ${langInstruction}

    Structure the response as a JSON object with:
    - title: A catchy title
    - content: The story text (length: 150-300 words)
    - moralSummary: A one-sentence summary of the moral

    Ensure the content is simple, vibrant, and safe. Avoid any scary or inappropriate themes.`;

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

    // Content moderation: score the generated story before saving.
    const storyText = `${response.title || ""} ${response.content || ""} ${response.moralSummary || ""}`;
    const modResult = await moderateContent(storyText);
    if (!modResult.safe) {
      await logModerationFailure("story", storyText, modResult.score, modResult.reason || "Low safety score");
      return NextResponse.json(
        { error: "The story didn't pass our safety check. Please try again with different options." },
        { status: 422 }
      );
    }

    // Generate cover image via Pollinations.AI (free, no API key needed).
    const imagePrompt = encodeURIComponent(
      `children's book illustration, ${theme}, ${character}, bright colors, cute, safe for kids, simple, no text`
    );
    const imgUrl = `https://image.pollinations.ai/prompt/${imagePrompt}?width=512&height=512&nologo=true`;

    const newStory = await Story.create({
      childId,
      title: response.title,
      content: response.content,
      moral: response.moralSummary,
      theme,
      character,
      imgUrl,
      level,
      language,
    });

    // Auto-complete a pending "stories" mission if the kid had one.
    // $elemMatch ensures the matched element has BOTH conditions on the
    // same subdocument — without it, MongoDB can match conditions across
    // different array elements, leaving the positional $ pointing at the
    // wrong one (or a no-op).
    if (session.user.role === "child") {
      await Child.updateOne(
        {
          _id: session.user.id,
          assignments: {
            $elemMatch: { module: "stories", status: "pending" },
          },
        },
        { $set: { "assignments.$.status": "completed" } }
      );
    }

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
