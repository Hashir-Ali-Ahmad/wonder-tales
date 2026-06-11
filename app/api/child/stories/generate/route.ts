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
import {
  validateLanguagePurity,
  type LanguageMode,
} from "@/lib/language-purity";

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

    /**
     * Build the language instruction, optionally in "strict" mode for
     * the retry after a first attempt leaked the wrong script /
     * Hinglish vocabulary.
     */
    function langInstruction(strict: boolean): string {
      if (language === "urdu") {
        return [
          "Write the ENTIRE story in Pakistani Urdu using ONLY Urdu/Arabic script (نستعلیق).",
          "The title, content, and moralSummary must ALL be in Urdu.",
          "STRICTLY FORBIDDEN: Do NOT use Hindi, Devanagari, or any non-Arabic-script characters.",
          "Every character must come from the Urdu alphabet (ا ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ہ ی ے).",
          "Do NOT include any English words, transliterations, or Latin letters anywhere.",
          "Use simple Urdu vocabulary a Pakistani child aged 3-8 understands.",
          strict
            ? "PREVIOUS ATTEMPT FAILED: your output contained either Devanagari script or Latin words. Try again — output ONLY Urdu script characters and Urdu punctuation."
            : "",
        ]
          .filter(Boolean)
          .join("\n");
      }
      return [
        "Write the story in simple, standard English vocabulary only — suitable for a 5-year-old British or American child.",
        "STRICTLY FORBIDDEN: Do NOT use any Hindi, Urdu, or Hinglish words — no 'yaar', 'achha', 'bhai', 'kya', 'hai', 'roti', 'chai', 'didi', 'dada', 'nani', 'pyar', etc.",
        "Do NOT include any Devanagari, Arabic, or non-Latin characters anywhere — not in the title, content, or moralSummary.",
        "Every word must be a real, standard English word in a standard English dictionary.",
        strict
          ? "PREVIOUS ATTEMPT FAILED: your output contained either non-English script or Hindi/Urdu transliterations. Try again — use ONLY plain standard English."
          : "",
      ]
        .filter(Boolean)
        .join("\n");
    }

    interface StoryResponse {
      title: string;
      content: string;
      moralSummary: string;
    }

    async function generateOnce(strict: boolean): Promise<StoryResponse> {
      const systemPrompt = `You are a children's storyteller for WonderTales.
Design a short, engaging, and age-appropriate story for a child.
The story should be at a ${level} level.
Theme: ${theme}
Main Character: ${character}
Moral: ${moral}

${langInstruction(strict)}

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
        // Lower temperature on the strict retry so the model focuses on
        // rule compliance over creativity.
        temperature: strict ? 0.4 : 0.7,
      });
      const parsed = JSON.parse(completion.choices[0].message.content || "{}");
      return {
        title: parsed.title || "",
        content: parsed.content || "",
        moralSummary: parsed.moralSummary || "",
      };
    }

    // First attempt → purity check → strict retry if needed.
    let response = await generateOnce(false);
    let storyText = `${response.title} ${response.content} ${response.moralSummary}`;
    let purity = validateLanguagePurity(storyText, language as LanguageMode);

    if (!purity.ok) {
      console.warn(
        `[stories/generate] purity failed (${language}): ${purity.reason} — retrying`,
      );
      response = await generateOnce(true);
      storyText = `${response.title} ${response.content} ${response.moralSummary}`;
      purity = validateLanguagePurity(storyText, language as LanguageMode);
    }

    if (!purity.ok) {
      console.warn(
        `[stories/generate] purity failed twice (${language}): ${purity.reason}`,
      );
      return NextResponse.json(
        {
          error:
            language === "urdu"
              ? "We couldn't write a clean Urdu story this time. Please try again!"
              : "We couldn't write a clean English story this time. Please try again!",
        },
        { status: 422 },
      );
    }

    // Content moderation on the verified-pure text.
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
