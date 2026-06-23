import {
  Users,
  BookOpen,
  Film,
  Star,
  MessageSquare,
  Sparkles,
  Baby,
  Activity,
  Crown,
} from "lucide-react";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Story from "@/models/Story";
import Book from "@/models/Book";
import Cartoon from "@/models/Cartoon";
import User from "@/models/User";

interface StatTile {
  label: string;
  value: number;
  icon: typeof Users;
  accent: string;
  hint?: string;
}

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

  const oneDayAgo = new Date(Date.now() - 86400000);
  const storiesLast24h = await Story.countDocuments({
    createdAt: { $gte: oneDayAgo },
  });

  const mongoose = (await import("mongoose")).default;
  let moderationFlags = 0;
  try {
    const db = mongoose.connection.db;
    if (db) {
      moderationFlags = await db
        .collection("moderation_logs")
        .countDocuments();
    }
  } catch {}

  const stats: StatTile[] = [
    {
      label: "Parents",
      value: totalParents,
      icon: Users,
      accent: "#4D96FF",
      hint: "Registered accounts",
    },
    {
      label: "Children",
      value: totalChildren,
      icon: Baby,
      accent: "#059669",
      hint: "Active kid profiles",
    },
    {
      label: "Stories",
      value: totalStories,
      icon: Sparkles,
      accent: "#E96479",
      hint: "All-time generated",
    },
    {
      label: "Stories · 24h",
      value: storiesLast24h,
      icon: Activity,
      accent: "#F59E0B",
      hint: "Last 24 hours",
    },
    {
      label: "Books",
      value: totalBooks,
      icon: BookOpen,
      accent: "#7C3AED",
      hint: "In catalog",
    },
    {
      label: "Cartoons",
      value: totalCartoons,
      icon: Film,
      accent: "#A78BFA",
      hint: "In catalog",
    },
    {
      label: "Moderation Flags",
      value: moderationFlags,
      icon: MessageSquare,
      accent: "#D9536C",
      hint: "Pending review",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      <AdminHero
        title="Admin Dashboard"
        subtitle="Platform-wide metrics at a glance. Everything you need to keep the family safe and the stories flowing."
        eyebrow={
          <>
            <Crown size={11} className="text-[#FFD93D]" />
            Internal · live data
          </>
        }
      />

      <section>
        <header className="flex items-end justify-between gap-3 mb-3 sm:mb-4">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-1">
              <span className="w-2 h-2 rounded-full bg-[#FFD93D]" />
              Today&apos;s totals
            </p>
            <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
              The state of WonderTales
            </h2>
          </div>
          <span className="wt-admin-chip">
            <Star size={11} className="text-[#FFD93D]" />
            {stats.length} metrics
          </span>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {stats.map((s) => (
            <StatCard key={s.label} stat={s} />
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                           ADMIN HERO                               */
/* ------------------------------------------------------------------ */

function AdminHero({
  title,
  subtitle,
  eyebrow,
}: {
  title: string;
  subtitle: string;
  eyebrow: React.ReactNode;
}) {
  return (
    <section
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-9 text-white shadow-2xl border border-white/10"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #7C3AED 0%, #5C4080 35%, #4D455D 65%, #3D3548 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FFD93D]/22 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#E96479]/22 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 18% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 22%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent), radial-gradient(1.5px 1.5px at 90% 60%, white, transparent)",
          backgroundSize: "320px 320px",
        }}
        aria-hidden
      />

      <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-8">
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 bg-white/12 backdrop-blur border border-white/20 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] mb-3">
            {eyebrow}
          </p>
          <h1 className="font-black tracking-tight leading-[1.05] text-2xl sm:text-3xl lg:text-4xl">
            {title}
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/85 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                            STAT CARD                               */
/* ------------------------------------------------------------------ */

function StatCard({ stat }: { stat: StatTile }) {
  const Icon = stat.icon;
  return (
    <div
      className="wt-admin-card relative overflow-hidden p-3 sm:p-5 min-w-0 hover:-translate-y-0.5 transition-transform"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(77,69,93,0.55) 0%, ${stat.accent}25 100%)`,
      }}
    >
      <span
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: stat.accent }}
        aria-hidden
      />
      <div
        className="absolute -top-10 -right-10 w-28 h-28 rounded-full pointer-events-none opacity-30 blur-2xl"
        style={{ background: stat.accent }}
        aria-hidden
      />
      <div className="relative flex items-center gap-2.5 sm:gap-3 mb-2 sm:mb-3">
        <span
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-[#2D2740] shrink-0 shadow-lg"
          style={{ backgroundColor: stat.accent }}
        >
          <Icon size={18} />
        </span>
        <span
          className="text-[10px] sm:text-xs font-black uppercase tracking-[0.15em] truncate"
          style={{ color: stat.accent }}
        >
          {stat.label}
        </span>
      </div>
      <p className="relative text-2xl sm:text-3xl font-black text-white tabular-nums leading-none">
        {stat.value.toLocaleString()}
      </p>
      {stat.hint && (
        <p className="relative text-[10px] sm:text-[11px] font-bold text-white/65 mt-1.5 truncate">
          {stat.hint}
        </p>
      )}
    </div>
  );
}
