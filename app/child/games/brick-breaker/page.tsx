import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function BrickBreakerPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  return (
    <div className="min-h-screen bg-[#0a0a1f] flex flex-col">
      <header className="flex items-center gap-4 p-4 bg-black/40 backdrop-blur-sm border-b border-white/10">
        <Link
          href="/child/games"
          className="bg-white/10 hover:bg-white/20 p-2 rounded-xl text-white transition-colors"
          aria-label="Back to games"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-black text-white">Synthwave Brick Breaker</h1>
      </header>

      <div className="flex-1 relative">
        <iframe
          src="/games/brick-breaker/index.html"
          title="Synthwave Brick Breaker"
          className="absolute inset-0 w-full h-full border-0"
          allow="fullscreen; autoplay; gamepad; keyboard-map"
        />
      </div>
    </div>
  );
}
