import Link from "next/link";
import { ArrowLeft, Star, Sparkles } from "lucide-react";
import { ALL_QUIZZES } from "@/lib/quiz-data";

export default function QuizPickerPage() {
  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12">
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-12">
        <Link
          href="/child/dashboard"
          className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl font-bold text-[#E96479] shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={20} /> Back
        </Link>
        <div className="text-center">
          <h1 className="text-4xl font-black text-[#4D455D] flex items-center gap-3">
            <Star className="text-green-500" fill="currentColor" />
            Mastery Quiz
          </h1>
          <p className="text-[#707070] font-bold mt-1">Pick a challenge and earn stars!</p>
        </div>
        <div className="w-20"></div>
      </header>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {ALL_QUIZZES.map((quiz) => (
          <Link
            key={quiz.module}
            href={`/child/quiz/${quiz.module}`}
            className="bg-white p-10 rounded-[50px] border-[6px] border-green-400 shadow-xl hover:-translate-y-4 transition-all duration-300 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-bl-full opacity-50 group-hover:scale-110 transition-transform"></div>
            <div className="relative z-10">
              <div className="text-7xl mb-6">{quiz.emoji}</div>
              <h2 className="text-3xl font-black text-[#4D455D] mb-2">{quiz.title}</h2>
              <p className="text-[#707070] font-bold text-lg">{quiz.description}</p>
              <div className="mt-10 flex items-center gap-2 text-green-600 font-black group-hover:gap-4 transition-all uppercase tracking-widest text-sm">
                Start Quiz <Sparkles size={18} />
              </div>
              <p className="mt-4 text-xs font-bold text-[#A0A0A0] uppercase tracking-wider">
                5 questions • 20 XP per correct answer
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
