import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Shield } from "lucide-react";
import dbConnect from "@/lib/mongoose";

interface ModerationLog {
  _id: string;
  contentType: string;
  content: string;
  score: number;
  reason: string;
  createdAt: string;
}

export default async function ModerationPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") redirect("/auth/signin");

  await dbConnect();
  const mongoose = (await import("mongoose")).default;

  let logs: ModerationLog[] = [];
  try {
    const db = mongoose.connection.db;
    if (db) {
      const raw = await db
        .collection("moderation_logs")
        .find()
        .sort({ createdAt: -1 })
        .limit(100)
        .toArray();

      logs = raw.map((r) => ({
        _id: String(r._id),
        contentType: String(r.contentType || "unknown"),
        content: String(r.content || "").slice(0, 200),
        score: Number(r.score || 0),
        reason: String(r.reason || ""),
        createdAt: r.createdAt ? new Date(r.createdAt as string).toLocaleString() : "",
      }));
    }
  } catch {}

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Shield size={24} /> Content Moderation
        </h1>
        <p className="text-gray-500 mt-1">
          AI-generated content that was flagged and rejected (safety score below 8/10).
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <Shield className="mx-auto text-green-500 mb-4" size={48} />
          <p className="text-lg font-bold text-gray-600">No flagged content</p>
          <p className="text-gray-400 mt-1">All AI-generated content has passed safety checks.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {logs.map((log) => (
            <div
              key={log._id}
              className="bg-white p-5 rounded-2xl border border-gray-200"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${
                    log.score <= 3
                      ? "bg-red-100 text-red-700"
                      : log.score <= 5
                      ? "bg-orange-100 text-orange-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}>
                    Score: {log.score}/10
                  </span>
                  <span className="px-3 py-1 bg-gray-100 rounded-lg text-xs font-bold uppercase text-gray-600">
                    {log.contentType}
                  </span>
                </div>
                <span className="text-xs text-gray-400">{log.createdAt}</span>
              </div>
              <p className="text-sm text-gray-600 mb-2 font-medium">{log.reason}</p>
              <details className="text-xs text-gray-400">
                <summary className="cursor-pointer font-bold hover:text-gray-600">Show content preview</summary>
                <p className="mt-2 p-3 bg-gray-50 rounded-xl whitespace-pre-wrap">{log.content}</p>
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
