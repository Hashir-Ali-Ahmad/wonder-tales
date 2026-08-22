import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Sparkles,
  Download,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import ParentPageHero from "@/components/parent/ParentPageHero";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import { formatShortDate } from "@/lib/format-date";

const PAGE_SIZE = 10;

interface StoryRow {
  _id: string;
  title: string;
  theme?: string;
  content: string;
  childId: string;
  createdAt: Date;
}

function clampPage(raw: string | string[] | undefined): number {
  if (Array.isArray(raw)) raw = raw[0];
  const n = parseInt(String(raw || "1"), 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

export default async function StoryHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ child?: string; page?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }

  const { child: childFilter, page: pageParam } = await searchParams;
  const page = clampPage(pageParam);
  await dbConnect();

  const children = await Child.find({ parentId: session.user.id })
    .select("_id name avatar")
    .lean();

  const childIds = children.map((c) => c._id);

  const storyQuery: { childId: unknown } = {
    childId: childFilter ? childFilter : { $in: childIds },
  };

  // Count first so we can build pagination bounds, then fetch only this page.
  const totalStories = await Story.countDocuments(storyQuery);
  const stories = (await Story.find(storyQuery)
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .lean()) as unknown as StoryRow[];

  const childById = new Map(
    children.map((c) => [String(c._id), { name: c.name, avatar: c.avatar || "👶" }])
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      <ParentPageHero
        eyebrow={
          <>
            <BookOpen size={11} /> {totalStories.toLocaleString()}{" "}
            {totalStories === 1 ? "story" : "stories"}
          </>
        }
        title="Story"
        accent="History"
        urdu="کہانیوں کی تاریخ"
        description="Every tale your kids wrote with Wonder, newest first. Filter by child or download a story to keep."
        gradient="linear-gradient(135deg, #5C4945 0%, #4D455D 50%, #3D3548 100%)"
        actions={
          <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur border border-white/25 rounded-2xl px-4 py-3 text-white">
            <span className="w-11 h-11 rounded-2xl bg-white/25 flex items-center justify-center shrink-0">
              <Sparkles size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/80">
                Total
              </p>
              <p className="font-black text-base sm:text-lg tabular-nums leading-tight">
                {totalStories.toLocaleString()}{" "}
                {totalStories === 1 ? "tale" : "tales"}
              </p>
            </div>
          </div>
        }
      />

      {/* Filter by child — branded pills (white-glass / coral-active) */}
      {children.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link
            href="/parent/history"
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-2xl font-black text-xs sm:text-sm transition-all ${
              !childFilter
                ? "bg-[#FFD93D] text-[#2D2740] shadow-md"
                : "wt-card text-white hover:border-[#E96479]"
            }`}
          >
            ⭐ All Kids
          </Link>
          {children.map((c) => {
            const isActive = childFilter === String(c._id);
            return (
              <Link
                key={String(c._id)}
                href={`/parent/history?child=${c._id}`}
                className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-2xl font-black text-xs sm:text-sm transition-all ${
                  isActive
                    ? "bg-[#FFD93D] text-[#2D2740] shadow-md"
                    : "wt-card text-white hover:border-[#E96479]"
                }`}
              >
                <span>{c.avatar || "👶"}</span>
                <span className="truncate max-w-[120px]">{c.name}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Stories list */}
      {stories.length === 0 ? (
        <div className="wt-card relative overflow-hidden border-dashed p-6 sm:p-12 text-center">
          <Sparkles
            className="mx-auto text-[#FFD93D] mb-4"
            size={40}
          />
          <h3 className="font-black text-white text-base sm:text-lg mb-2">
            No stories yet
          </h3>
          <p className="text-sm font-bold text-white/65">
            {childFilter
              ? "This child hasn't created any stories yet."
              : "Your children haven't created any stories yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {stories.map((s, i) => {
            const childMeta = childById.get(String(s.childId));
            // Cycle through accents so a long history list doesn't all
            // read as identical coral cards.
            const palette = [
              "#E96479",
              "#F59E0B",
              "#7C3AED",
              "#059669",
              "#4D96FF",
            ];
            const accent = palette[i % palette.length];
            return (
              <div
                key={String(s._id)}
                className="wt-card relative overflow-hidden p-4 sm:p-6 hover:-translate-y-0.5 hover:shadow-xl transition-all flex gap-3 sm:gap-4 min-w-0"
              >
                <span
                  className="absolute top-0 bottom-0 left-0 w-1 rounded-r-full"
                  style={{ background: accent }}
                  aria-hidden
                />
                <div
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-lg sm:text-2xl shrink-0 shadow-sm"
                  style={{
                    background: `${accent}15`,
                    border: `1px solid ${accent}30`,
                  }}
                >
                  {childMeta?.avatar || "👶"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 sm:gap-4 mb-1 sm:mb-2 flex-wrap">
                    <h3 className="font-black text-white text-base sm:text-lg leading-snug min-w-0 break-words">
                      {s.title}
                    </h3>
                    {s.theme && (
                      <span
                        className="px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest shrink-0 whitespace-nowrap"
                        style={{
                          background: `${accent}15`,
                          color: accent,
                        }}
                      >
                        {s.theme}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-white/65 mb-3 line-clamp-2 leading-relaxed">
                    {s.content}
                  </p>
                  <div className="flex items-center justify-between gap-3 text-[10px] sm:text-xs font-black text-white/45 flex-wrap uppercase tracking-widest">
                    <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-wrap">
                      <span className="truncate">
                        by{" "}
                        <span className="text-white">
                          {childMeta?.name || "Unknown"}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Calendar size={11} />
                        {formatShortDate(s.createdAt)}
                      </span>
                    </div>
                    <Link
                      href={`/story-print/${s._id}`}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-black whitespace-nowrap shadow-sm"
                      style={{
                        background: accent,
                        color: "white",
                      }}
                    >
                      <Download size={11} /> PDF
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Server-side pagination — page param survives the child filter
          via a preserved searchParam so the parent doesn't lose their
          drill-down on every page click. */}
      <Pagination
        page={page}
        totalPages={Math.max(1, Math.ceil(totalStories / PAGE_SIZE))}
        total={totalStories}
        pageSize={PAGE_SIZE}
        itemLabel="stories"
        className="mt-6"
      />
    </div>
  );
}


