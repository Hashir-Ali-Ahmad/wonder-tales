import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Play } from "lucide-react";

export default async function ChildGamesPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  const games = [
    {
      slug: "brick-breaker",
      title: "Synthwave Brick Breaker",
      description: "Break all the bricks and chase a high score!",
      emoji: "🧱",
      gradient: "from-[#7F3FBF] to-[#E96479]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-8">
      <header className="flex items-center gap-4 mb-10">
        <Link
          href="/child/dashboard"
          className="bg-white p-3 rounded-2xl shadow-sm border-2 border-[#E5E5E5] text-[#707070] hover:text-[#E96479] transition-colors"
          aria-label="Back to dashboard"
        >
          <ArrowLeft size={22} />
        </Link>
        <div>
          <h1 className="text-4xl font-black text-[#E96479]">Games</h1>
          <p className="text-[#707070] font-bold">Play fun arcade games!</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {games.map((game) => (
          <Link
            key={game.slug}
            href={`/child/games/${game.slug}`}
            className={`bg-gradient-to-br ${game.gradient} p-8 rounded-[40px] border-4 border-white shadow-xl hover:-translate-y-2 transition-all cursor-pointer group relative overflow-hidden block min-h-[240px]`}
          >
            <div className="absolute -bottom-4 -right-4 text-white/20 text-[140px] leading-none select-none pointer-events-none">
              {game.emoji}
            </div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="text-6xl mb-4">{game.emoji}</div>
              <h2 className="text-3xl font-black text-white mb-2 drop-shadow-sm">
                {game.title}
              </h2>
              <p className="text-white/90 font-bold">{game.description}</p>
              <div className="mt-auto pt-8 flex items-center gap-3">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#E96479] group-hover:scale-110 transition-transform shadow-lg">
                  <Play fill="currentColor" size={20} />
                </div>
                <span className="text-white font-black uppercase tracking-wider">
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
