/**
 * AI content moderation for WonderTales.
 * Before saving any Groq-generated text, score it for child safety.
 * If score < 8/10, reject the content and signal the caller to retry.
 */

import Groq from "groq-sdk";
import dbConnect from "./mongoose";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export interface ModerationResult {
  safe: boolean;
  score: number;
  reason?: string;
}

/**
 * Scores text for child safety on a 1–10 scale using the same Groq model.
 * Returns { safe: true, score } if >= 8, { safe: false, score, reason } otherwise.
 */
export async function moderateContent(text: string): Promise<ModerationResult> {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a child safety content moderator for a children's educational platform (ages 3-8).
          Rate the following text on a scale of 1-10 for child appropriateness:
          - 10: Perfectly safe, educational, age-appropriate
          - 7-9: Safe with minor concerns
          - 4-6: Contains themes inappropriate for young children
          - 1-3: Contains violence, fear, inappropriate language, or harmful content

          Respond as JSON with:
          - score: number (1-10)
          - reason: string (one sentence explaining the score)`,
        },
        {
          role: "user",
          content: `Rate this content:\n\n${text.slice(0, 2000)}`,
        },
      ],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
      temperature: 0.1, // Low temperature for consistent moderation
    });

    const response = JSON.parse(completion.choices[0].message.content || "{}");
    const score = typeof response.score === "number" ? response.score : 10;
    const reason = response.reason || "";

    return {
      safe: score >= 8,
      score,
      reason: score < 8 ? reason : undefined,
    };
  } catch (error) {
    console.error("Content moderation error:", error);
    // On moderation failure, default to safe (don't block content due to moderation service errors).
    return { safe: true, score: 10, reason: "Moderation service unavailable — defaulting to safe" };
  }
}

/**
 * Logs a failed moderation event. Stored in a dedicated collection
 * for admin review in Phase 5.
 */
export async function logModerationFailure(
  contentType: "story" | "poem",
  content: string,
  score: number,
  reason: string
): Promise<void> {
  try {
    await dbConnect();
    const mongoose = (await import("mongoose")).default;

    // Lazy-create the collection — no model file needed, just an ad-hoc write.
    const db = mongoose.connection.db;
    if (!db) return;
    await db.collection("moderation_logs").insertOne({
      contentType,
      content: content.slice(0, 3000),
      score,
      reason,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Failed to log moderation event:", error);
  }
}
