import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Play,
  Gamepad2,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

interface GameTile {
  slug: string;
  title: string;
  description: string;
  emoji: string;
  gradient: string;
  solid: string;
  pattern: "dots" | "stripes" | "none";
}

const GAMES: GameTile[] = [
  {
    slug: "word-race",
    title: "Word Race",
    description: "Catch falling letters in order to spell each word!",
    emoji: "🏁",
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #F59E0B 100%)",
    solid: "#0EA5E9",
    pattern: "dots",
  },
  {
    slug: "pop-the-bubble",
    title: "Pop the Bubble",
    description: "Listen and pop the bubble that matches the letter!",
    emoji: "🫧",
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #22C55E 100%)",
    solid: "#0EA5E9",
    pattern: "stripes",
  },
  {
    slug: "maze-runner",
    title: "Maze Runner",
    description: "Guide Wonder through mazes and collect stars!",
    emoji: "🌀",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #F472B6 100%)",
    solid: "#7C3AED",
    pattern: "dots",
  },
  {
    slug: "brick-breaker",
    title: "Synthwave Brick Breaker",
    description: "Break all the bricks and chase a high score!",
    emoji: "🧱",
    gradient: "linear-gradient(135deg, #7F3FBF 0%, #E96479 100%)",
    solid: "#E96479",
    pattern: "stripes",
  },
];

export default async function ChildGamesPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-5 sm:py-8 md:py-10">
        <BackBar />
        <ArcadeHero gameCount={GAMES.length} />

        <section className="mt-8 sm:mt-10">
          <header className="flex items-end justify-between gap-3 mb-5 sm:mb-6">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#4338CA] mb-1">
                <span className="w-2 h-2 rounded-full bg-[#4338CA]" />
                Pick a game
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
                Today&apos;s arcade
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest bg-[#4338CA]/15 text-[#4338CA]">
              <Gamepad2 size={11} /> {GAMES.length} games
            </span>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {GAMES.map((g, i) => (
              <GameTileCard key={g.slug} game={g} index={i} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                           BACK BAR                                 */
/* ------------------------------------------------------------------ */

function BackBar() {
  return (
    <div className="mb-4 sm:mb-5 flex items-center justify-between gap-3">
      <Link
        href="/child/dashboard"
        aria-label="Back to dashboard"
        className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur border border-[#E5E5E5] px-3 py-2 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 text-[#3D3548] font-black text-xs sm:text-sm"
      >
        <ArrowLeft size={14} /> Home
      </Link>
      <div className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] rounded-full px-3 py-1 shadow-sm">
        <Gamepad2 size={12} className="text-[#4338CA]" />
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
          Arcade
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          ARCADE HERO                               */
/* ------------------------------------------------------------------ */

function ArcadeHero({ gameCount }: { gameCount: number }) {
  return (
    <section
      className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 text-white shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #4338CA 0%, #7C3AED 50%, #E96479 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#F472B6]/35 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#0EA5E9]/30 blur-3xl pointer-events-none"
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

      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center shrink-0"
              aria-hidden
            >
              <WonderOwl size={36} mood="celebrating" />
            </span>
            <p className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur border border-white/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em]">
              <Sparkles size={12} /> {gameCount} games to play
            </p>
          </div>

          <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2rem,7vw,4.5rem)]">
            Wonder <span className="text-[#FFD93D]">Arcade</span>
          </h1>
          <p
            className="mt-2 text-xl sm:text-3xl text-[#FFD93D]"
            style={{
              fontFamily: "var(--font-nastaliq), serif",
              lineHeight: 1.8,
              paddingTop: "0.15em",
            }}
            dir="rtl"
            lang="ur"
          >
            کھیلیں اور سیکھیں
          </p>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            Quick games that secretly teach. Race, pop, run mazes, smash bricks
            — and earn stars on the way out.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                          GAME TILE                                 */
/* ------------------------------------------------------------------ */

function GameTileCard({ game, index }: { game: GameTile; index: number }) {
  const tilt = index % 2 === 0 ? "-rotate-1" : "rotate-1";
  return (
    <Link
      href={`/child/games/${game.slug}`}
      className={`group block hover:-translate-y-1 hover:${tilt} transition-all`}
    >
      <div
        style={{ backgroundImage: game.gradient }}
        className="relative rounded-3xl overflow-hidden p-5 sm:p-6 text-white flex flex-col min-h-[210px] shadow-lg"
      >
        {game.pattern === "dots" && (
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
            aria-hidden
          />
        )}
        {game.pattern === "stripes" && (
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, white 0 2px, transparent 2px 14px)",
            }}
            aria-hidden
          />
        )}
        <div
          className="absolute -bottom-6 -right-6 text-white/15 text-[120px] sm:text-[150px] leading-none select-none pointer-events-none"
          aria-hidden
        >
          {game.emoji}
        </div>
        <div
          className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-white/15 blur-2xl pointer-events-none"
          aria-hidden
        />

        <div className="relative z-10 flex flex-col h-full">
          <div className="bg-white/25 backdrop-blur-sm rounded-xl w-fit p-2 text-2xl sm:text-3xl shadow-sm">
            {game.emoji}
          </div>
          <h2
            className="text-xl sm:text-2xl lg:text-3xl font-black leading-tight mt-3 tracking-tight"
            style={{ textShadow: "0 2px 4px rgba(0,0,0,0.25)" }}
          >
            {game.title}
          </h2>
          <p
            className="font-bold text-xs sm:text-sm mt-1.5 leading-snug text-white/95"
            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.25)" }}
          >
            {game.description}
          </p>

          <div className="mt-auto pt-4 flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-md flex-shrink-0">
              <Play
                fill="currentColor"
                size={16}
                style={{ color: game.solid }}
              />
            </div>
            <span
              className="bg-white px-3 py-1.5 rounded-full font-black text-xs uppercase tracking-wider shadow whitespace-nowrap"
              style={{ color: game.solid }}
            >
              Play Now
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
