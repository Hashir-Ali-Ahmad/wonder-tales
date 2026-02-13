import Link from "next/link";
import { ArrowLeft, BookOpen, Sparkles } from "lucide-react";

export default function StoriesPlaceholder() {
  return (
    <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md bg-white p-12 rounded-[50px] border-8 border-[#FFD93D] shadow-2xl">
        <div className="w-24 h-24 bg-[#FFD93D]/20 rounded-full flex items-center justify-center mx-auto mb-6 text-[#E96479]">
          <BookOpen size={64} />
        </div>
        <h1 className="text-4xl font-black text-[#4D455D] mb-4">Magic Bookshelf</h1>
        <p className="text-xl font-bold text-[#707070] mb-8">
          The AI Story Engine is almost ready! We're gathering the magic dust. 
        </p>
        <div className="flex items-center justify-center gap-2 text-[#E96479] font-black animate-pulse mb-8">
          COMING SOON <Sparkles size={20} />
        </div>
        <Link 
          href="/child/dashboard" 
          className="inline-flex items-center gap-2 bg-[#E96479] text-white px-8 py-4 rounded-3xl font-black text-xl hover:scale-105 transition-transform active:scale-95 shadow-lg"
        >
          <ArrowLeft size={24} /> Go Back
        </Link>
      </div>
    </div>
  );
}
