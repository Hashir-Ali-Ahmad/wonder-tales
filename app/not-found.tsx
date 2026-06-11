import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Home, LogIn, Sparkles, BookOpen, Compass } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

export const metadata = {
  title: "Page not found",
};

/**
 * Global 404 — fires for any URL that doesn't match a route AND for
 * any `notFound()` call inside a server component. Server-rendered so
 * we can pick the right "go home" destination from the session role:
 *
 *   • Child session → /child/dashboard
 *   • Parent / admin → /parent/dashboard
 *   • Anonymous → / (marketing home)
 *
 * Design goals: warm, friendly, never blames the user. The 404 is
 * Wonder having a "where did I put it" moment, not the parent typing
 * the wrong URL. Bilingual greeting (Urdu under the headline) keeps
 * the Pakistani-family identity per §0 even on the error page.
 */
export default async function NotFound() {
  const session = await getServerSession(authOptions);
  const role = session?.user?.role;

  // Smart home target. Child first so the kid never sees the marketing
  // page by accident.
  const homeTarget =
    role === "child"
      ? { href: "/child/dashboard", label: "Back to fun" }
      : role === "parent" || role === "admin"
        ? { href: "/parent/dashboard", label: "Back to dashboard" }
        : { href: "/", label: "Go home" };

  // Secondary actions depend on who's looking. Kids get "browse stories";
  // parents get a quick jump to history; anon visitors get a sign-in CTA.
  const secondary =
    role === "child"
      ? {
          href: "/child/stories",
          label: "Read a story",
          icon: <BookOpen size={16} aria-hidden />,
        }
      : role === "parent" || role === "admin"
        ? {
            href: "/parent/history",
            label: "Story history",
            icon: <BookOpen size={16} aria-hidden />,
          }
        : {
            href: "/auth/signin",
            label: "Sign in",
            icon: <LogIn size={16} aria-hidden />,
          };

  return (
    <div
      className="relative min-h-screen overflow-hidden flex items-center justify-center p-4 sm:p-6"
      style={{
        background:
          "radial-gradient(ellipse at 20% 0%, #FFE9D6 0%, transparent 50%)," +
          "radial-gradient(ellipse at 80% 100%, #FBD0E1 0%, transparent 55%)," +
          "linear-gradient(135deg, #FFFDD0 0%, #FFF8DC 100%)",
      }}
    >
      {/* Decorative sparkles — soft, no input, no animation distraction */}
      <Sparkle x="8%" y="14%" size={22} color="#FFD93D" />
      <Sparkle x="88%" y="22%" size={28} color="#D9536C" />
      <Sparkle x="14%" y="78%" size={18} color="#A78BFA" />
      <Sparkle x="84%" y="84%" size={24} color="#FBBF24" />
      <Sparkle x="50%" y="6%" size={16} color="#F472B6" />

      {/* Big translucent "404" watermark behind the mascot */}
      <span
        aria-hidden
        className="absolute select-none pointer-events-none font-black leading-none"
        style={{
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -52%) rotate(-6deg)",
          fontSize: "clamp(180px, 38vw, 360px)",
          color: "#FFD93D",
          opacity: 0.12,
          letterSpacing: "-0.05em",
        }}
      >
        404
      </span>

      {/* Card */}
      <div
        className="relative z-10 bg-white rounded-3xl shadow-2xl border border-[#E5E5E5] max-w-md w-full overflow-hidden"
        style={{ animation: "wt-404-card-in 360ms cubic-bezier(0.34, 1.56, 0.64, 1) both" }}
      >
        {/* Mascot strip — warm cream stripe with bobbing owl */}
        <div
          className="relative flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #FFFBEB 0%, #FFF4D6 100%)",
            borderBottom: "1px solid #F4ECDA",
            padding: "22px 16px 6px",
            minHeight: 130,
          }}
        >
          <div
            style={{
              animation: "wt-404-owl-bob 4.5s ease-in-out infinite",
              filter: "drop-shadow(0 4px 8px rgba(45, 53, 78, 0.18))",
            }}
          >
            <WonderOwl size={108} mood="thinking" />
          </div>
        </div>

        {/* Copy + CTAs */}
        <div className="p-5 sm:p-7 text-center">
          <h1 className="text-2xl sm:text-3xl font-black text-[#4D455D] leading-tight">
            Wonder can&apos;t find that page!
          </h1>
          <p
            className="font-urdu text-base sm:text-lg font-black text-[#7C2D12] mt-1"
            style={{ lineHeight: 1.7 }}
            dir="rtl"
          >
            وندر کو یہ صفحہ نہیں ملا
          </p>
          <p className="text-sm text-[#707070] font-medium mt-3">
            It must be on a little adventure of its own.{" "}
            <span className="whitespace-nowrap">Let&apos;s find you something fun.</span>
          </p>

          <div className="mt-5 flex flex-col gap-2">
            <Link
              href={homeTarget.href}
              className="inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-2xl font-black text-base shadow-lg active:scale-95 transition-all"
            >
              <Home size={18} aria-hidden /> {homeTarget.label}
            </Link>
            <Link
              href={secondary.href}
              className="inline-flex items-center justify-center gap-2 bg-[#FFFBEB] hover:bg-[#FFF4D6] text-[#3D3548] border-2 border-[#FFD93D] px-5 py-3 rounded-2xl font-black text-sm sm:text-base active:scale-95 transition-all"
            >
              {secondary.icon} {secondary.label}
            </Link>
          </div>

          <p className="text-[11px] font-bold text-[#A0A0A0] mt-5 uppercase tracking-wider flex items-center justify-center gap-1.5">
            <Compass size={12} aria-hidden className="text-[#D9536C]" />
            404 · Page not found
          </p>
        </div>
      </div>

      <style>{`
        @keyframes wt-404-card-in {
          from { transform: translateY(16px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes wt-404-owl-bob {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-6px) rotate(2deg); }
        }
        @keyframes wt-404-sparkle {
          0%, 100% { opacity: 0.55; transform: scale(0.9); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-wt-404] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

/**
 * Tiny decorative twinkle. Pure CSS animation; honours
 * prefers-reduced-motion via the global media query at the bottom of
 * this file.
 */
function Sparkle({
  x,
  y,
  size,
  color,
}: {
  x: string;
  y: string;
  size: number;
  color: string;
}) {
  return (
    <span
      aria-hidden
      data-wt-404
      className="absolute pointer-events-none"
      style={{
        left: x,
        top: y,
        width: size,
        height: size,
        animation: "wt-404-sparkle 2.6s ease-in-out infinite",
      }}
    >
      <svg viewBox="0 0 24 24" width={size} height={size}>
        <path
          d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
          fill={color}
          opacity="0.85"
        />
      </svg>
    </span>
  );
}
