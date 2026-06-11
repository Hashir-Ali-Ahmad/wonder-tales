import Link from "next/link";
import { BookOpen, Calendar, Sparkles, Download } from "lucide-react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import { formatShortDate } from "@/lib/format-date";

interface StoryRow {
  _id: string;
  title: string;
  theme?: string;
  content: string;
  childId: string;
  createdAt: Date;
}

export default async function StoryHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  const { child: childFilter } = await searchParams;
  await dbConnect();

  // Resolve this parent's children once — used for both the filter dropdown
  // and scoping the story query so we never leak another parent's data.
  const children = await Child.find({ parentId: session.user.id })
    .select("_id name avatar")
    .lean();

  const childIds = children.map((c) => c._id);

  const storyQuery: { childId: unknown } = {
    childId: childFilter ? childFilter : { $in: childIds },
  };

  const stories = (await Story.find(storyQuery)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()) as unknown as StoryRow[];

  const childById = new Map(
    children.map((c) => [String(c._id), { name: c.name, avatar: c.avatar || "👶" }])
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#4D455D] flex items-center gap-2">
          <BookOpen className="text-[#E96479] flex-shrink-0" size={24} />
          Story History
        </h1>
        <p className="text-sm sm:text-base text-[#707070] mt-1">
          Every story your children have created with WonderTales.
        </p>
      </div>

      {/* Filter by child — pills wrap to multiple rows on phones */}
      {children.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link
            href="/parent/history"
            className={`px-3 sm:px-4 py-2 rounded-2xl font-bold text-xs sm:text-sm transition-all ${
              !childFilter
                ? "bg-[#E96479] text-white shadow-sm"
                : "bg-white text-[#707070] border border-[#E5E5E5] hover:border-[#E96479]"
            }`}
          >
            All Kids
          </Link>
          {children.map((c) => (
            <Link
              key={String(c._id)}
              href={`/parent/history?child=${c._id}`}
              className={`px-3 sm:px-4 py-2 rounded-2xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
                childFilter === String(c._id)
                  ? "bg-[#E96479] text-white shadow-sm"
                  : "bg-white text-[#707070] border border-[#E5E5E5] hover:border-[#E96479]"
              }`}
            >
              <span>{c.avatar || "👶"}</span>
              <span className="truncate max-w-[120px]">{c.name}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Stories list */}
      {stories.length === 0 ? (
        <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-dashed border-[#E5E5E5] p-6 sm:p-12 text-center">
          <Sparkles className="mx-auto text-[#A0A0A0] mb-4" size={40} />
          <h3 className="font-bold text-[#4D455D] text-base sm:text-lg mb-2">No stories yet</h3>
          <p className="text-sm text-[#707070]">
            {childFilter
              ? "This child hasn't created any stories yet."
              : "Your children haven't created any stories yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {stories.map((s) => {
            const childMeta = childById.get(String(s.childId));
            return (
              <div
                key={String(s._id)}
                className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] hover:border-[#FFD93D] transition-colors flex gap-3 sm:gap-4 min-w-0"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#FFD93D]/20 rounded-2xl flex items-center justify-center text-lg sm:text-2xl flex-shrink-0">
                  {childMeta?.avatar || "👶"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 sm:gap-4 mb-1 sm:mb-2 flex-wrap">
                    <h3 className="font-bold text-[#4D455D] text-base sm:text-lg leading-snug min-w-0 break-words">{s.title}</h3>
                    {s.theme && (
                      <span className="bg-[#FFFDD0] px-2 sm:px-3 py-0.5 sm:py-1 rounded-xl text-[10px] sm:text-xs font-black text-red-ink uppercase flex-shrink-0 whitespace-nowrap">
                        {s.theme}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#707070] mb-3 line-clamp-2">{s.content}</p>
                  <div className="flex items-center justify-between gap-3 text-[10px] sm:text-xs font-bold text-[#A0A0A0] flex-wrap">
                    <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-wrap">
                      <span className="truncate">by {childMeta?.name || "Unknown"}</span>
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Calendar size={12} />
                        {formatShortDate(s.createdAt)}
                      </span>
                    </div>
                    <Link
                      href={`/story-print/${s._id}`}
                      target="_blank"
                      rel="noopener"
                      className="flex items-center gap-1.5 text-[#D9536C] hover:text-[#B84158] font-black uppercase tracking-wider whitespace-nowrap"
                    >
                      <Download size={12} /> PDF
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {stories.length === 100 && (
        <p className="text-center text-xs font-bold text-[#A0A0A0] uppercase tracking-wider">
          Showing latest 100 stories
        </p>
      )}
    </div>
  );
}
