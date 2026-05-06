import Link from "next/link";
import { Star, Sparkles } from "lucide-react";
import { ALL_QUIZZES } from "@/lib/quiz-data";
import PageHeader from "@/components/PageHeader";

export default function QuizPickerPage() {
  return (
    <div className="min-h-screen bg-[#FDF9F0] p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          backHref="/child/dashboard"
          title="Mastery Quiz"
          subtitle="Pick a challenge and earn stars!"
          icon={<Star className="text-green-500" fill="currentColor" />}
        />
      </div>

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
