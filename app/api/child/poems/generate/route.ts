import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { moderateContent, logModerationFailure } from "@/lib/content-moderation";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const ALLOWED_TOPICS = ["animals", "colors", "days", "food", "nature", "family"];
const ALLOWED_LANGUAGES = ["english", "urdu"];

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { limited } = rateLimit(`poem:${getRateLimitKey(req, session.user.id)}`, {
      maxRequests: 10,
      windowMs: 60_000,
    });
    if (limited) {
      return NextResponse.json(
        { error: "Too many requests. Take a break and try again!" },
        { status: 429 }
      );
    }

    const body = await req.json();
    const topic = ALLOWED_TOPICS.includes(body.topic) ? body.topic : "animals";
    const language = ALLOWED_LANGUAGES.includes(body.language) ? body.language : "english";

    const langInstruction = language === "urdu"
      ? `Write the poem in Pakistani Urdu using ONLY Urdu/Arabic script (نستعلیق).
STRICTLY FORBIDDEN: Do NOT use Hindi, Devanagari, or any non-Arabic script characters. Every single character must be from the Urdu alphabet (ا ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ہ ی ے).
Use simple Urdu vocabulary that a Pakistani child aged 3-8 would understand.`
      : "Write the poem in simple English.";

    const systemPrompt = `You are a children's poet for WonderTales.
    Write a short, fun, rhyming nursery poem for children aged 3-8.
    Topic: ${topic}
    ${langInstruction}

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
      temperature: 0.8,
    });

    const response = JSON.parse(completion.choices[0].message.content || "{}");

    // Content moderation.
    const poemText = `${response.title || ""} ${(response.lines || []).join(" ")}`;
    const modResult = await moderateContent(poemText);
    if (!modResult.safe) {
      await logModerationFailure("poem", poemText, modResult.score, modResult.reason || "Low safety score");
      return NextResponse.json(
        { error: "The poem didn't pass our safety check. Please try again!" },
        { status: 422 }
      );
    }

    return NextResponse.json({
      title: response.title || "Untitled Poem",
      lines: response.lines || [],
      topic,
      language,
    });
  } catch (error) {
    console.error("Poem Generation Error:", error);
    return NextResponse.json(
      { error: "Failed to generate poem" },
      { status: 500 }
    );
  }
}
