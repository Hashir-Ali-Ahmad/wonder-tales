import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Wrapper page for the Synthwave Brick Breaker. The game itself is a
 * pre-bundled Vite/Three.js app served from /public/games/brick-breaker.
 *
 * On phones the iframe runs full-bleed; the back button floats over
 * the top-left as a small glass chip so the kid keeps as much vertical
 * room for the game as possible. On tablets+ we restore a slim
 * top-bar header so the title is visible too.
 */
export default async function BrickBreakerPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "child") {
    redirect("/auth/signin");
  }

  return (
    <div className="h-screen w-screen bg-[#0a0a1f] relative overflow-hidden">
      {/* Floating back button (always visible) */}
      <Link
        href="/child/games"
        aria-label="Back to games"
        className="absolute top-3 left-3 z-50 inline-flex items-center gap-2 bg-black/55 backdrop-blur-sm border border-white/15 hover:bg-black/70 text-white px-3 py-2 rounded-full shadow-lg active:scale-95 transition-transform"
      >
        <ArrowLeft size={18} aria-hidden />
        <span className="text-xs font-bold hidden sm:inline">Back</span>
      </Link>

      {/* Title chip — sm+ only so phones don't lose room */}
      <h1
        className="hidden sm:block absolute top-3 left-1/2 -translate-x-1/2 z-40 text-sm font-black text-white/90 bg-black/40 backdrop-blur px-4 py-2 rounded-full border border-white/10"
        style={{ letterSpacing: "1px" }}
      >
        Synthwave Brick Breaker
      </h1>

      {/* Game iframe — full viewport */}
      <iframe
        src="/games/brick-breaker/index.html"
        title="Synthwave Brick Breaker"
        className="absolute inset-0 w-full h-full border-0"
        allow="fullscreen; autoplay; gamepad; keyboard-map"
      />
    </div>
  );
}
