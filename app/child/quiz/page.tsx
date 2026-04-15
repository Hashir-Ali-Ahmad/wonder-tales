import Link from "next/link";
import { ArrowLeft, Star, Sparkles, BookOpen, Languages, Hash } from "lucide-react";

export default function QuizPlaceholder() {
  return (
    <div className="min-h-screen bg-[#FDF9F0] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-lg bg-white p-12 rounded-[50px] border-8 border-green-400 shadow-2xl">
        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
          <Star size={64} fill="currentColor" />
        </div>
        <h1 className="text-4xl font-black text-[#4D455D] mb-4">Quiz Challenge</h1>
        <p className="text-xl font-bold text-[#707070] mb-4">
          Quizzes are coming very soon!
        </p>
        <p className="text-[#A0A0A0] font-medium mb-8">
          While we prepare your quiz adventure, keep practicing your alphabets and numbers to earn more XP.
        </p>

        <div className="flex flex-col gap-3 mb-8">
          <Link
            href="/child/learn/alphabets/english"
            className="flex items-center justify-center gap-2 bg-red-50 text-[#E96479] px-6 py-3 rounded-2xl font-bold hover:bg-red-100 transition-colors"
          >
            <Languages size={20} /> Practice English ABC
          </Link>
          <Link
            href="/child/learn/alphabets/urdu"
            className="flex items-center justify-center gap-2 bg-blue-50 text-blue-500 px-6 py-3 rounded-2xl font-bold hover:bg-blue-100 transition-colors"
          >
            <BookOpen size={20} /> Practice Urdu Alphabets
          </Link>
          <Link
            href="/child/learn/numbers"
            className="flex items-center justify-center gap-2 bg-green-50 text-green-600 px-6 py-3 rounded-2xl font-bold hover:bg-green-100 transition-colors"
          >
            <Hash size={20} /> Practice Numbers
          </Link>
        </div>

        <Link
          href="/child/dashboard"
          className="inline-flex items-center gap-2 bg-[#E96479] text-white px-8 py-4 rounded-3xl font-black text-xl hover:scale-105 transition-transform active:scale-95 shadow-lg"
        >
          <ArrowLeft size={24} /> Go Back
        </Link>
      </div>

      <div className="fixed bottom-6 right-6 opacity-10 pointer-events-none">
        <Sparkles size={120} className="text-green-500" />
      </div>
    </div>
  );
}
