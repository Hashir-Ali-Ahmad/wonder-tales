import Link from "next/link";
import { ArrowRight, BookOpen, Star, Sparkles, Heart } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import AmbientBackground from "@/components/AmbientBackground";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <AmbientBackground variant="stars" density="high" />
      <div className="max-w-2xl space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="flex justify-center mb-2">
          <WonderOwl size={140} />
        </div>
        <div className="relative inline-block">
          <Sparkles className="absolute -top-8 -right-8 text-[#FFD93D] animate-bounce" size={48} />
          <h1 className="text-6xl md:text-8xl font-black text-[#E96479] tracking-tight mb-4 drop-shadow-sm">
            WonderTales
          </h1>
        </div>
        
        <p className="text-2xl md:text-3xl font-bold text-[#4D455D] leading-relaxed max-w-xl mx-auto">
          Where every child's <span className="text-[#FFD93D] bg-[#E96479] px-2 rounded-lg">imagination</span> comes to life!
        </p>

        <div className="flex flex-col md:flex-row gap-6 justify-center mt-12">
          <Link 
            href="/auth/signin" 
            className="bg-[#E96479] hover:bg-[#D85368] text-white px-10 py-5 rounded-3xl font-black text-2xl shadow-xl shadow-red-100 hover:shadow-red-200 transition-all active:scale-95 flex items-center justify-center gap-3 group"
          >
            Start Magic <ArrowRight className="group-hover:translate-x-2 transition-transform" />
          </Link>
          
          <Link 
            href="/auth/signin" 
            className="bg-white border-4 border-[#FFD93D] text-[#4D455D] px-10 py-5 rounded-3xl font-black text-2xl shadow-xl hover:bg-[#FFD93D]/10 transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            Sign In
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mt-20">
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-md rotate-3 flex items-center justify-center text-[#E96479]">
              <BookOpen size={32} />
            </div>
            <p className="font-bold text-[#4D455D]">AI Stories</p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-md -rotate-3 flex items-center justify-center text-[#FFD93D]">
              <Star size={32} />
            </div>
            <p className="font-bold text-[#4D455D]">Smart Quizzes</p>
          </div>
          <div className="flex flex-col items-center gap-2 md:col-span-1 col-span-2">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-md rotate-12 flex items-center justify-center text-blue-500">
              <Sparkles size={32} />
            </div>
            <p className="font-bold text-[#4D455D]">Adaptive Learning</p>
          </div>
        </div>
      </div>
      
      <Link
        href="/safety"
        className="mt-16 inline-flex items-center gap-2 bg-white border-2 border-[#F5C84B] hover:border-[#D9536C] text-[#3D3548] px-5 py-2.5 rounded-full font-black text-xs uppercase tracking-widest shadow-sm hover:shadow-md transition-all relative z-10"
      >
        <Heart size={14} className="text-[#D9536C]" />
        Designed for Eye Health — see how
      </Link>

      <footer className="mt-12 text-[#A0A0A0] font-bold text-sm tracking-widest uppercase">
        Built with magic for little explorers
      </footer>
    </div>
  );
}
