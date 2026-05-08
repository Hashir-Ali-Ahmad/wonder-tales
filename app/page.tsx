import Link from "next/link";
import { ArrowRight, BookOpen, Star, Sparkles, Heart } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import AmbientBackground from "@/components/AmbientBackground";

export default function Home() {
  return (
    <div className="h-screen overflow-hidden bg-[#FFFDD0] flex flex-col items-center justify-center px-4 sm:px-6 py-4 text-center relative">
      <AmbientBackground variant="stars" density="high" />

      <div className="relative z-10 w-full max-w-2xl lg:max-w-4xl flex flex-col items-center animate-in fade-in zoom-in duration-700">
        {/* Owl scales up on bigger screens so it doesn't look lost */}
        <div className="w-[88px] sm:w-[120px] lg:w-[160px] xl:w-[180px] aspect-square">
          <WonderOwl size={88} className="w-full h-full" />
        </div>

        <div className="relative inline-block mt-2">
          <Sparkles
            className="absolute -top-4 -right-6 sm:-top-6 sm:-right-8 lg:-top-10 lg:-right-12 text-[#FFD93D] animate-bounce"
            size={32}
          />
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black text-[#E96479] tracking-tight drop-shadow-sm">
            WonderTales
          </h1>
        </div>

        <p className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold text-[#3D3548] leading-snug max-w-2xl mx-auto mt-3 sm:mt-4 lg:mt-6">
          Where every child&apos;s{" "}
          <span className="text-[#FFD93D] bg-[#E96479] px-2 rounded-lg whitespace-nowrap">
            imagination
          </span>{" "}
          comes to life!
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 lg:gap-6 justify-center mt-6 sm:mt-8 lg:mt-10 w-full sm:w-auto">
          <Link
            href="/auth/signin"
            className="bg-[#E96479] hover:bg-[#D85368] text-white px-6 sm:px-10 lg:px-12 py-3 sm:py-4 lg:py-5 rounded-2xl lg:rounded-3xl font-black text-base sm:text-xl lg:text-2xl shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 group"
          >
            Start Magic
            <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
          </Link>
          <Link
            href="/auth/signin"
            className="bg-white border-4 border-[#FFD93D] text-[#3D3548] px-6 sm:px-10 lg:px-12 py-3 sm:py-4 lg:py-5 rounded-2xl lg:rounded-3xl font-black text-base sm:text-xl lg:text-2xl shadow-lg hover:bg-[#FFD93D]/10 transition-all active:scale-95"
          >
            Sign In
          </Link>
        </div>

        {/* Feature row — wider tiles on desktop */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6 lg:gap-10 mt-6 sm:mt-10 lg:mt-12 w-full max-w-md lg:max-w-2xl">
          <Feature icon={<BookOpen className="w-6 h-6 lg:w-9 lg:h-9" />} color="text-[#E96479]" rotate="rotate-3" label="AI Stories" />
          <Feature icon={<Star className="w-6 h-6 lg:w-9 lg:h-9" />} color="text-[#FFD93D]" rotate="-rotate-3" label="Smart Quizzes" />
          <Feature icon={<Sparkles className="w-6 h-6 lg:w-9 lg:h-9" />} color="text-blue-500" rotate="rotate-12" label="Adaptive Learning" />
        </div>

        {/* Eye-health badge */}
        <Link
          href="/safety"
          className="mt-5 sm:mt-8 lg:mt-10 inline-flex items-center gap-2 bg-white border-2 border-[#F5C84B] hover:border-[#D9536C] text-[#3D3548] px-3 sm:px-4 lg:px-5 py-1.5 sm:py-2 lg:py-2.5 rounded-full font-black text-[10px] sm:text-xs lg:text-sm uppercase tracking-widest shadow-sm hover:shadow-md transition-all"
        >
          <Heart size={12} className="text-[#D9536C] lg:w-4 lg:h-4" />
          <span className="hidden sm:inline">Designed for Eye Health — see how</span>
          <span className="sm:hidden">Eye Health Info</span>
        </Link>
      </div>

    </div>
  );
}

function Feature({
  icon,
  color,
  rotate,
  label,
}: {
  icon: React.ReactNode;
  color: string;
  rotate: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 sm:gap-2 lg:gap-3">
      <div
        className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-20 lg:h-20 bg-white rounded-xl lg:rounded-2xl shadow-md ${rotate} flex items-center justify-center ${color}`}
      >
        {icon}
      </div>
      <p className="font-bold text-[#3D3548] text-[10px] sm:text-sm lg:text-base leading-tight">{label}</p>
    </div>
  );
}
