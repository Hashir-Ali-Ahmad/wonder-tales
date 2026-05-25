import { Users, BookOpen, Film, Star, MessageSquare, Sparkles } from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import Book from "@/models/Book";
import Cartoon from "@/models/Cartoon";
import User from "@/models/User";

export default async function AdminDashboard() {
  await dbConnect();

  const [totalParents, totalChildren, totalStories, totalBooks, totalCartoons] =
    await Promise.all([
      User.countDocuments(),
      Child.countDocuments(),
      Story.countDocuments(),
      Book.countDocuments(),
      Cartoon.countDocuments(),
    ]);

  // Stories created in last 24h.
  const oneDayAgo = new Date(Date.now() - 86400000);
  const storiesLast24h = await Story.countDocuments({ createdAt: { $gte: oneDayAgo } });

  // Moderation log count.
  const mongoose = (await import("mongoose")).default;
  let moderationFlags = 0;
  try {
    const db = mongoose.connection.db;
    if (db) {
      moderationFlags = await db.collection("moderation_logs").countDocuments();
    }
  } catch {}

  const stats = [
    { label: "Parents", value: totalParents, icon: Users, color: "bg-blue-50 text-blue-600" },
    { label: "Children", value: totalChildren, icon: Users, color: "bg-green-50 text-green-600" },
    { label: "Stories", value: totalStories, icon: Sparkles, color: "bg-red-50 text-[#E96479]" },
    { label: "Stories (24h)", value: storiesLast24h, icon: Star, color: "bg-yellow-50 text-[#FFD93D]" },
    { label: "Books", value: totalBooks, icon: BookOpen, color: "bg-purple-50 text-purple-600" },
    { label: "Cartoons", value: totalCartoons, icon: Film, color: "bg-pink-50 text-pink-600" },
    { label: "Moderation Flags", value: moderationFlags, icon: MessageSquare, color: "bg-orange-50 text-orange-600" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-sm sm:text-base text-gray-500 mt-1">Platform-wide metrics at a glance.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white p-3 sm:p-5 rounded-2xl border border-gray-100 shadow-sm min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <s.icon size={18} />
              </div>
              <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider truncate">{s.label}</span>
            </div>
            <p className="text-xl sm:text-2xl md:text-3xl font-black text-gray-800 tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
