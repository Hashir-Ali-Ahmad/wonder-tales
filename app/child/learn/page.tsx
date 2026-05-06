"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";
import { Hash, Languages, Sparkles, Palette } from "lucide-react";
import gsap from "gsap";
import PageHeader from "@/components/PageHeader";

export default function LearningHub() {
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cardsRef.current) {
      gsap.fromTo(
        cardsRef.current.children,
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: "power4.out" }
      );
    }
  }, []);

  const modules = [
    {
      title: "English ABC",
      desc: "Learn A to Z with fun!",
      icon: <Languages size={48} className="text-[#E96479]" />,
      link: "/child/learn/alphabets/english",
      color: "border-[#E96479]",
      bg: "bg-red-50",
    },
    {
      title: "اردو الف ب",
      desc: "اردو حروف تہجی سیکھیں",
      icon: <span className="text-5xl font-black text-blue-500 font-urdu">ا ب ج</span>,
      link: "/child/learn/alphabets/urdu",
      color: "border-blue-400",
      bg: "bg-blue-50",
    },
    {
      title: "Magic Numbers",
      desc: "Count 1 to 10 and beyond!",
      icon: <Hash size={48} className="text-green-500" />,
      link: "/child/learn/numbers",
      color: "border-green-400",
      bg: "bg-green-50",
    },
    {
      title: "Colors & Shapes",
      desc: "Red, Blue, Circles, Squares!",
      icon: <Palette size={48} className="text-purple-500" />,
      link: "/child/learn/colors-shapes",
      color: "border-purple-400",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDF9F0] p-8">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          backHref="/child/dashboard"
          title="Learning Quest"
          subtitle="Pick your adventure today!"
          icon={<Sparkles className="text-[#FFD93D]" />}
        />
      </div>

      <div 
        ref={cardsRef}
        className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8"
      >
        {modules.map((m) => (
          <Link 
            key={m.title}
            href={m.link} 
            className={`block group bg-white p-10 rounded-[50px] border-[6px] ${m.color} shadow-xl hover:-translate-y-4 transition-all duration-300 relative overflow-hidden`}
          >
            <div className={`absolute top-0 right-0 w-32 h-32 ${m.bg} rounded-bl-full opacity-50 group-hover:scale-110 transition-transform`}></div>
            <div className="relative z-10">
              <div className="mb-6">{m.icon}</div>
              <h2 className="text-3xl font-black text-[#4D455D] mb-2">{m.title}</h2>
              <p className="text-[#707070] font-bold text-lg">{m.desc}</p>
              
              <div className="mt-10 flex items-center gap-2 text-[#E96479] font-black group-hover:gap-4 transition-all uppercase tracking-widest text-sm">
                Start Learning <Sparkles size={18} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
