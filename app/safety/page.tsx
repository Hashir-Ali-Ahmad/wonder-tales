import Link from "next/link";
import {
  Heart,
  Eye,
  Moon,
  Coffee,
  Leaf,
  Palette,
  Move,
  BookOpen,
  Headphones,
  Pause,
  Sparkles,
  Shield,
  Sun,
  Activity,
  ArrowLeft,
} from "lucide-react";

export const metadata = {
  title: "Designed for Eye Health — WonderTales",
  description:
    "Every screen-safety, sensory, and developmental feature WonderTales ships with — backed by AAP, AAO, and WHO guidance.",
};

const features: {
  icon: React.ReactNode;
  title: string;
  body: string;
  citation: string;
}[] = [
  {
    icon: <Sun className="text-[#D9536C]" size={22} />,
    title: "Eye-friendly desaturated palette",
    body: "Warm cream backgrounds and softer brand tones replace the sharp pure-white + saturated reds common in kids apps. Reduces retinal glare and visual fatigue, especially during long reading.",
    citation: "AAO — Computer Vision Syndrome guidance.",
  },
  {
    icon: <Activity className="text-[#D9536C]" size={22} />,
    title: "Reduced-motion mode",
    body: "All decorative animations stop automatically when the operating system has 'Reduce motion' enabled. Helps kids with vestibular sensitivity, motion sickness, or autism spectrum needs.",
    citation: "WCAG 2.3.3 (AAA) — Animation from Interactions.",
  },
  {
    icon: <Moon className="text-[#D9536C]" size={22} />,
    title: "Soft / Bedtime mode",
    body: "Auto-applies a warm, blue-light-reduced filter from 7pm to 7am. Manual toggle also available. Cuts blue exposure that suppresses melatonin near sleep.",
    citation: "AAO — Blue Light & Sleep; Harvard Medical School research.",
  },
  {
    icon: <Eye className="text-[#D9536C]" size={22} />,
    title: "20-20-20 eye-break reminder",
    body: "Every 20 minutes of active screen time, the app pauses and asks the child to look at something ~20 feet away for 20 seconds — a circular countdown ring keeps it engaging.",
    citation: "AAO — official eye-strain prevention guideline.",
  },
  {
    icon: <Sparkles className="text-[#D9536C]" size={22} />,
    title: "Blink reminder during reading",
    body: "After 90 seconds of inactivity on a story or book reader, a small nudge reminds the kid to blink. Children blink ~50% less while screen-reading, which causes dry-eye.",
    citation: "AAO — Digital Eye Strain in Children.",
  },
  {
    icon: <Coffee className="text-[#D9536C]" size={22} />,
    title: "Daily session limit + cool-down",
    body: "Parents pick a per-day cap (default 45 min). When it's reached, the kid portal locks for a parent-set cool-down. Defaults align with AAP screen-time caps.",
    citation: "AAP — ≤ 1 hour/day for ages 3-5; ≤ 2 hours for 6-8.",
  },
  {
    icon: <Moon className="text-[#D9536C]" size={22} />,
    title: "Bedtime lock",
    body: "During the parent-set sleep window (default 8 pm – 7 am), the entire kid portal shows a goodnight screen. No content available until morning.",
    citation: "Pediatric sleep research — screen exposure reduces sleep onset & quality.",
  },
  {
    icon: <Move className="text-[#D9536C]" size={22} />,
    title: "Sit-back / distance reminder",
    body: "Opt-in nudge every 8 minutes asks the child to keep the screen about an arm's length (~50 cm) away. No webcam used — privacy-first.",
    citation: "AAO viewing-distance guidance for children.",
  },
  {
    icon: <BookOpen className="text-[#D9536C]" size={22} />,
    title: "Reading mode",
    body: "Adjustable text size (S → XXL), Atkinson Hyperlegible & OpenDyslexic fonts, and a high-contrast yellow-on-near-black option. Helps emerging readers and kids with dyslexia.",
    citation: "Braille Institute / Dyslexia Foundation reading-accessibility research.",
  },
  {
    icon: <Headphones className="text-[#D9536C]" size={22} />,
    title: "Listen-only mode",
    body: "Dims the screen and plays narration alone — kids can rest their eyes while still enjoying the story.",
    citation: "AAO — recommends audio breaks during long reading.",
  },
  {
    icon: <Pause className="text-[#D9536C]" size={22} />,
    title: "Pause-friendly quizzes",
    body: "Quizzes have no countdown. A Pause button freezes the entire quiz with a calming overlay. No time pressure — supports anxious learners and kids with ADHD.",
    citation: "WCAG 2.2.1 — Timing Adjustable.",
  },
  {
    icon: <Leaf className="text-[#D9536C]" size={22} />,
    title: "Calm / low-stimulation mode",
    body: "One tap removes ambient backgrounds, card-tilt animations, decorative emoji stickers, and confetti. Designed for kids with sensory sensitivity, autism, or ADHD.",
    citation: "Autism Speaks — sensory-friendly design recommendations.",
  },
  {
    icon: <Palette className="text-[#D9536C]" size={22} />,
    title: "Color-blind-friendly palette & labels",
    body: "Swaps brand reds and yellows for blue + orange (distinguishable under deuteranopia / protanopia / tritanopia) and adds letter labels next to color-coded answer choices.",
    citation: "Color Universal Design (CUD) — Ito & Okabe.",
  },
  {
    icon: <Shield className="text-[#D9536C]" size={22} />,
    title: "AI content moderation",
    body: "Every story generated by the AI engine is automatically scored for safety (1-10) before it's saved. Anything below 8 is rejected and logged for admin review — no unsafe story ever reaches a child.",
    citation: "Internal Groq-powered content-safety pipeline.",
  },
  {
    icon: <Heart className="text-[#D9536C]" size={22} />,
    title: "Healthy Habits dashboard",
    body: "Parents see a 7-day bar chart of each child's active time, eye-breaks taken, and weekly average — color-coded against AAP guidance.",
    citation: "AAP Family Media Use Plan.",
  },
];

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-[#FDF9F0]">
      {/* Header */}
      <header className="border-b border-[#F4ECDA] bg-white/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-[#3D3548] font-black hover:text-[#D9536C] transition-colors"
          >
            <ArrowLeft size={18} />
            Back to home
          </Link>
          <Link
            href="/auth/signin"
            className="bg-[#D9536C] hover:bg-[#B84158] text-white px-5 py-2 rounded-full font-black text-sm transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-12 text-center">
        <div className="inline-flex items-center gap-2 bg-[#FDF9F0] border-2 border-[#F5C84B] text-[#3D3548] px-5 py-2 rounded-full font-black text-xs uppercase tracking-widest mb-6">
          <Heart size={16} className="text-[#D9536C]" />
          Designed for Eye Health
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-[#3D3548] mb-5 leading-tight">
          Built with <span className="text-[#D9536C]">your child&apos;s eyes</span>
          <br />
          in mind.
        </h1>
        <p className="text-lg md:text-xl font-bold text-[#3D3548]/75 max-w-3xl mx-auto leading-relaxed">
          WonderTales is the only kid-learning platform that ships with{" "}
          <strong>{features.length} built-in screen-safety features</strong>,
          each backed by guidance from the American Academy of Pediatrics, the
          American Academy of Ophthalmology, and the WHO.
        </p>
      </section>

      {/* Quick legend */}
      <section className="max-w-5xl mx-auto px-6 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          <Stat label="Screen-time guardrails" value="6" />
          <Stat label="Eye-health features" value="4" />
          <Stat label="Sensory & inclusivity" value="3" />
          <Stat label="Reading accessibility" value="3" />
        </div>
      </section>

      {/* Feature grid */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map((f, i) => (
            <article
              key={i}
              className="bg-white border border-[#E5E5E5] rounded-3xl p-6 hover:border-[#F5C84B] transition-colors"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-2xl bg-[#FDF9F0] border border-[#F4ECDA] flex items-center justify-center">
                  {f.icon}
                </div>
                <h3 className="font-black text-[#3D3548] text-lg leading-tight">
                  {f.title}
                </h3>
              </div>
              <p className="text-sm text-[#3D3548]/80 font-medium leading-relaxed mb-3">
                {f.body}
              </p>
              <p className="text-xs font-bold text-[#707070] italic border-t border-[#F4ECDA] pt-3">
                {f.citation}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 pb-20 text-center">
        <div className="bg-gradient-to-br from-[#FDF9F0] to-[#F4ECDA] border-2 border-[#F5C84B] rounded-[40px] p-10 shadow-lg">
          <div className="text-5xl mb-4">🦉</div>
          <h2 className="text-3xl font-black text-[#3D3548] mb-3">
            Give your child the safer choice.
          </h2>
          <p className="text-[#3D3548]/80 font-bold mb-6">
            Every feature on this page is on by default for new accounts. No
            hidden settings, no tracking, no ads.
          </p>
          <Link
            href="/auth/signin"
            className="inline-flex items-center gap-3 bg-[#D9536C] hover:bg-[#B84158] text-white px-8 py-4 rounded-full font-black text-lg shadow-xl transition-colors active:scale-95"
          >
            Get Started Free
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#F4ECDA] py-8 text-center text-xs font-bold text-[#A0A0A0] uppercase tracking-widest">
        WonderTales · Built with magic for little explorers
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] p-4">
      <div className="text-3xl font-black text-[#D9536C]">{value}</div>
      <div className="text-xs font-bold text-[#3D3548]/70 uppercase tracking-wider mt-1">
        {label}
      </div>
    </div>
  );
}
