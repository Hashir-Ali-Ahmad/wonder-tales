import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Play, Gamepad2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";

export default async function ChildGamesPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  const games = [
    {
      slug: "word-race",
      title: "Word Race",
      description: "Catch falling letters in order to spell each word!",
      emoji: "🏁",
      gradient: "from-[#0EA5E9] to-[#F59E0B]",
    },
    {
      slug: "pop-the-bubble",
      title: "Pop the Bubble",
      description: "Listen and pop the bubble that matches the letter!",
      emoji: "🫧",
      gradient: "from-[#0EA5E9] to-[#22C55E]",
    },
    {
      slug: "maze-runner",
      title: "Maze Runner",
      description: "Guide Wonder through mazes and collect stars!",
      emoji: "🌀",
      gradient: "from-[#7C3AED] to-[#F472B6]",
    },
    {
      slug: "brick-breaker",
      title: "Synthwave Brick Breaker",
      description: "Break all the bricks and chase a high score!",
      emoji: "🧱",
      gradient: "from-[#7F3FBF] to-[#E96479]",
    },
  ];

  return (
    // h-full overflow-y-auto — the child layout uses
    // `h-screen overflow-hidden`, so a page using `min-h-screen` would
    // be clipped (no scrollbar, bottom games unreachable). `h-full`
    // fills the parent and `overflow-y-auto` gives the page its own
    // scroll context so the card grid scrolls when it overflows.
    // Padding tightens on phone since the card grid eats most of the width.
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-4 sm:p-6 md:p-8">
      <PageHeader
        backHref="/child/dashboard"
        title="Games"
        subtitle="Play fun arcade games!"
        icon={<Gamepad2 className="text-[#E96479]" />}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 pb-6">
        {games.map((game) => (
          <Link
            key={game.slug}
            href={`/child/games/${game.slug}`}
            className={`bg-gradient-to-br ${game.gradient} p-5 sm:p-7 lg:p-8 rounded-[32px] sm:rounded-[40px] border-4 border-white shadow-xl hover:-translate-y-1 sm:hover:-translate-y-2 transition-all cursor-pointer group relative overflow-hidden block min-h-[200px] sm:min-h-[240px]`}
          >
            <div className="absolute -bottom-4 -right-4 text-white/20 text-[110px] sm:text-[140px] leading-none select-none pointer-events-none">
              {game.emoji}
            </div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">{game.emoji}</div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white mb-1.5 sm:mb-2 drop-shadow-sm">
                {game.title}
              </h2>
              <p className="text-sm sm:text-base text-white/90 font-bold">
                {game.description}
              </p>
              <div className="mt-auto pt-5 sm:pt-8 flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-full flex items-center justify-center text-[#E96479] group-hover:scale-110 transition-transform shadow-lg">
                  <Play fill="currentColor" size={18} />
                </div>
                <span className="text-sm sm:text-base text-white font-black uppercase tracking-wider whitespace-nowrap">
                  Play Now
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
