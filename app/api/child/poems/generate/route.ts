import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { moderateContent, logModerationFailure } from "@/lib/content-moderation";
import {
  validateLanguagePurity,
  type LanguageMode,
} from "@/lib/language-purity";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const ALLOWED_TOPICS = ["animals", "colors", "days", "food", "nature", "family"];
const ALLOWED_LANGUAGES: LanguageMode[] = ["english", "urdu"];

/**
 * Build the per-language instruction block.
 *
 * `strict` adds extra rules used on the second attempt when the first
 * attempt leaked Devanagari / Hinglish / Latin-in-Urdu. The model
 * usually complies on the retry once it sees what specifically failed.
 */
function langInstruction(language: LanguageMode, strict = false): string {
  if (language === "urdu") {
    return [
      "Write the poem in Pakistani Urdu using ONLY Urdu/Arabic script (نستعلیق).",
      "STRICTLY FORBIDDEN: Do NOT use Hindi, Devanagari, or any non-Arabic-script characters.",
      "Every character of the title and every line MUST come from the Urdu alphabet (ا ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ہ ی ے).",
      "Use simple Urdu vocabulary that a Pakistani child aged 3-8 understands.",
      "Do NOT include any English words, transliterations, or Latin letters in the poem.",
      strict
        ? "PREVIOUS ATTEMPT FAILED: your output contained either Devanagari script or Latin words. Try again — output ONLY Urdu script characters and Urdu punctuation. Nothing else."
        : "",
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    "Write the poem in simple, standard English vocabulary only.",
    "STRICTLY FORBIDDEN: Do NOT use any Hindi, Urdu, Hinglish, or transliterated words (e.g. 'yaar', 'achha', 'bhai', 'kya', 'hai', 'roti', 'chai', 'didi', 'dada', 'nani', 'pyar').",
    "Every word MUST be a real, standard English word a 5-year-old British or American child would understand.",
    "Do NOT include any Devanagari, Arabic, or non-Latin characters anywhere.",
    strict
      ? "PREVIOUS ATTEMPT FAILED: your output contained either non-English script characters or transliterated Hindi/Urdu words. Try again — use ONLY plain standard English."
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

interface PoemResponse {
  title: string;
  lines: string[];
}

async function generateOnce(
  topic: string,
  language: LanguageMode,
  strict: boolean,
): Promise<PoemResponse> {
  const systemPrompt = `You are a children's poet for WonderTales.
Write a short, fun, rhyming nursery poem for children aged 3-8.
Topic: ${topic}
${langInstruction(language, strict)}

Structure the response as a JSON object with:
- title: A catchy poem title
- lines: An array of strings, each string is one line of the poem (4-8 lines total)

Make it rhythmic, repetitive, and joyful. Use simple vocabulary.`;

  const completion = await groq.chat.completions.create({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: "Write the poem now." },
    ],
    model: "llama-3.3-70b-versatile",
    response_format: { type: "json_object" },
    // Drop temperature on the strict retry — less creative, more rule-following.
    temperature: strict ? 0.4 : 0.8,
  });

  const parsed = JSON.parse(completion.choices[0].message.content || "{}");
  return {
    title: parsed.title || "Untitled Poem",
    lines: Array.isArray(parsed.lines) ? parsed.lines : [],
  };
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { limited } = rateLimit(
      `poem:${getRateLimitKey(req, session.user.id)}`,
      {
        maxRequests: 10,
        windowMs: 60_000,
      },
    );
    if (limited) {
      return NextResponse.json(
        { error: "Too many requests. Take a break and try again!" },
        { status: 429 },
      );
    }

    const body = await req.json();
    const topic = ALLOWED_TOPICS.includes(body.topic) ? body.topic : "animals";
    const language: LanguageMode = ALLOWED_LANGUAGES.includes(body.language)
      ? body.language
      : "english";

    // First attempt.
    let poem = await generateOnce(topic, language, false);
    let purityText = `${poem.title} ${poem.lines.join(" ")}`;
    let purity = validateLanguagePurity(purityText, language);

    // If the first attempt leaked Devanagari / Hinglish / wrong script,
    // retry ONCE with a stricter prompt + lower temperature. One retry
    // catches the vast majority of leaks without burning Groq budget.
    if (!purity.ok) {
      console.warn(
        `[poems/generate] purity failed (${language}): ${purity.reason} — retrying`,
      );
      poem = await generateOnce(topic, language, true);
      purityText = `${poem.title} ${poem.lines.join(" ")}`;
      purity = validateLanguagePurity(purityText, language);
    }

    // If even the strict retry failed, refuse rather than serve mixed
    // content to the kid. Parents tolerate "try again" — they don't
    // tolerate "my kid's English poem just said yaar".
    if (!purity.ok) {
      console.warn(
        `[poems/generate] purity failed twice (${language}): ${purity.reason}`,
      );
      return NextResponse.json(
        {
          error:
            language === "urdu"
              ? "We couldn't write a clean Urdu poem this time. Please try again!"
              : "We couldn't write a clean English poem this time. Please try again!",
        },
        { status: 422 },
      );
    }

    // Safety moderation on the verified-pure text.
    const modResult = await moderateContent(purityText);
    if (!modResult.safe) {
      await logModerationFailure(
        "poem",
        purityText,
        modResult.score,
        modResult.reason || "Low safety score",
      );
      return NextResponse.json(
        { error: "The poem didn't pass our safety check. Please try again!" },
        { status: 422 },
      );
    }

    return NextResponse.json({
      title: poem.title,
      lines: poem.lines,
      topic,
      language,
    });
  } catch (error) {
    console.error("Poem Generation Error:", error);
    return NextResponse.json(
      { error: "Failed to generate poem" },
      { status: 500 },
    );
  }
}
