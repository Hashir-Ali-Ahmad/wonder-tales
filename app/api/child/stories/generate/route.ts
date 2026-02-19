import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import dbConnect from "@/lib/mongoose";
import Story from "@/models/Story";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { theme, character, moral, level, childId } = await req.json();

    if (!childId) {
      return NextResponse.json({ error: "Child ID required" }, { status: 400 });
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
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: "Generate the story now.",
        },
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

    return NextResponse.json(newStory);
  } catch (error) {
    console.error("Story Generation Error:", error);
    return NextResponse.json(
      { error: "Failed to generate story" },
      { status: 500 },
    );
  }
}
