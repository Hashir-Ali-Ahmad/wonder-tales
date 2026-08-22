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
  ArrowRight,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

export const metadata = {
  title: "Designed for Eye Health",
  description:
    "Every screen-safety, sensory, and developmental feature WonderTales ships with — backed by AAP, AAO, and WHO guidance.",
};

interface Feature {
  icon: React.ReactNode;
  title: string;
  body: string;
  citation: string;
}

interface FeatureGroup {
  key: string;
  title: string;
  urdu: string;
  intro: string;
  accent: string;
  bg: string;
  ribbon: string;
  features: Feature[];
}

/**
 * The 15 safety features grouped into 4 themed sections. Each group
 * carries its own accent colour and a short intro line so a parent
 * skimming can find what they care about (eye health vs. screen time
 * vs. sensory needs vs. content safety) without reading every card.
 */
const GROUPS: FeatureGroup[] = [
  {
    key: "eye",
    title: "Eye health",
    urdu: "آنکھوں کی صحت",
    intro:
      "Built around AAO and AAP guidance on screen-time and digital eye-strain in children.",
    accent: "#4D96FF",
    bg: "from-[#4D96FF]/10 via-white to-[#4D96FF]/5",
    ribbon: "AAO · AAP · Harvard Medical",
    features: [
      {
        icon: <Sun size={22} />,
        title: "Eye-friendly desaturated palette",
        body: "Warm cream backgrounds and softer brand tones replace the sharp pure-white + saturated reds common in kids apps. Reduces retinal glare and visual fatigue, especially during long reading.",
        citation: "AAO — Computer Vision Syndrome guidance.",
      },
      {
        icon: <Moon size={22} />,
        title: "Soft / Bedtime mode",
        body: "Auto-applies a warm, blue-light-reduced filter from 7pm to 7am. Manual toggle also available. Cuts blue exposure that suppresses melatonin near sleep.",
        citation: "AAO — Blue Light & Sleep; Harvard Medical School research.",
      },
      {
        icon: <Eye size={22} />,
        title: "20-20-20 eye-break reminder",
        body: "Every 20 minutes of active screen time, the app pauses and asks the child to look at something ~20 feet away for 20 seconds — a circular countdown ring keeps it engaging.",
        citation: "AAO — official eye-strain prevention guideline.",
      },
      {
        icon: <Sparkles size={22} />,
        title: "Blink reminder during reading",
        body: "After 90 seconds of inactivity on a story or book reader, a small nudge reminds the kid to blink. Children blink ~50% less while screen-reading, which causes dry-eye.",
        citation: "AAO — Digital Eye Strain in Children.",
      },
      {
        icon: <Move size={22} />,
        title: "Sit-back / distance reminder",
        body: "Opt-in nudge every 8 minutes asks the child to keep the screen about an arm's length (~50 cm) away. No webcam used — privacy-first.",
        citation: "AAO viewing-distance guidance for children.",
      },
      {
        icon: <Headphones size={22} />,
        title: "Listen-only mode",
        body: "Dims the screen and plays narration alone — kids can rest their eyes while still enjoying the story.",
        citation: "AAO — recommends audio breaks during long reading.",
      },
    ],
  },
  {
    key: "screen",
    title: "Screen-time guardrails",
    urdu: "وقت کی حد",
    intro:
      "Parent-set caps + bedtime locks aligned to AAP's daily limits for ages 3-8.",
    accent: "#E96479",
    bg: "from-[#E96479]/10 via-white to-[#FFD93D]/10",
    ribbon: "AAP Family Media Plan",
    features: [
      {
        icon: <Coffee size={22} />,
        title: "Daily session limit + cool-down",
        body: "Parents pick a per-day cap (default 45 min). When it's reached, the kid portal locks for a parent-set cool-down. Defaults align with AAP screen-time caps.",
        citation: "AAP — ≤ 1 hour/day for ages 3-5; ≤ 2 hours for 6-8.",
      },
      {
        icon: <Moon size={22} />,
        title: "Bedtime lock",
        body: "During the parent-set sleep window (default 8 pm – 7 am), the entire kid portal shows a goodnight screen. No content available until morning.",
        citation: "Pediatric sleep research — screen exposure reduces sleep onset & quality.",
      },
      {
        icon: <Heart size={22} />,
        title: "Healthy Habits dashboard",
        body: "Parents see a 7-day bar chart of each child's active time, eye-breaks taken, and weekly average — color-coded against AAP guidance.",
        citation: "AAP Family Media Use Plan.",
      },
    ],
  },
  {
    key: "sensory",
    title: "Sensory & inclusivity",
    urdu: "سب کے لیے",
    intro:
      "Calm-mode and accessibility-first design for kids with sensory sensitivity, autism, ADHD, dyslexia, or colour-vision needs.",
    accent: "#5C8A60",
    bg: "from-[#5C8A60]/10 via-white to-[#FFFDD0]",
    ribbon: "WCAG · CUD · Autism Speaks",
    features: [
      {
        icon: <Activity size={22} />,
        title: "Reduced-motion mode",
        body: "All decorative animations stop automatically when the operating system has 'Reduce motion' enabled. Helps kids with vestibular sensitivity, motion sickness, or autism spectrum needs.",
        citation: "WCAG 2.3.3 (AAA) — Animation from Interactions.",
      },
      {
        icon: <Leaf size={22} />,
        title: "Calm / low-stimulation mode",
        body: "One tap removes ambient backgrounds, card-tilt animations, decorative emoji stickers, and confetti. Designed for kids with sensory sensitivity, autism, or ADHD.",
        citation: "Autism Speaks — sensory-friendly design recommendations.",
      },
      {
        icon: <Palette size={22} />,
        title: "Colour-blind-friendly palette & labels",
        body: "Swaps brand reds and yellows for blue + orange (distinguishable under deuteranopia / protanopia / tritanopia) and adds letter labels next to colour-coded answer choices.",
        citation: "Colour Universal Design (CUD) — Ito & Okabe.",
      },
    ],
  },
  {
    key: "content",
    title: "Content safety & reading",
    urdu: "محفوظ مواد",
    intro:
      "Every AI-generated story is safety-scored before saving. Reader settings adapt to dyslexia, low vision, and emerging readers.",
    accent: "#7C3AED",
    bg: "from-[#7C3AED]/10 via-white to-[#7C3AED]/5",
    ribbon: "Groq AI Safety · WCAG · Braille Inst.",
    features: [
      {
        icon: <Shield size={22} />,
        title: "AI content moderation",
        body: "Every story generated by the AI engine is automatically scored for safety (1-10) before it's saved. Anything below 8 is rejected and logged for admin review — no unsafe story ever reaches a child.",
        citation: "Internal Groq-powered content-safety pipeline.",
      },
      {
        icon: <BookOpen size={22} />,
        title: "Reading mode",
        body: "Adjustable text size (S → XXL), Atkinson Hyperlegible & OpenDyslexic fonts, and a high-contrast yellow-on-near-black option. Helps emerging readers and kids with dyslexia.",
        citation: "Braille Institute / Dyslexia Foundation reading-accessibility research.",
      },
      {
        icon: <Pause size={22} />,
        title: "Pause-friendly quizzes",
        body: "Quizzes have no countdown. A Pause button freezes the entire quiz with a calming overlay. No time pressure — supports anxious learners and kids with ADHD.",
        citation: "WCAG 2.2.1 — Timing Adjustable.",
      },
    ],
  },
];

const TOTAL_FEATURES = GROUPS.reduce((sum, g) => sum + g.features.length, 0);

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-[#FFFDD0]">
      <SiteHeader />
      <Hero />
      <Compliance />
      <FeatureSections />
      <CommitmentCTA />
      <SafetyFooter />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                            HEADER                                  */
/* ------------------------------------------------------------------ */

function SiteHeader() {
  // Opaque, no `backdrop-filter` — a blurred sticky header re-blurs its
  // backdrop on every scroll frame, and this page scrolls large `blur-3xl`
  // decorations underneath it.
  return (
    <header className="border-b border-[#F4ECDA] bg-[#FFFEF0] sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#3D3548] font-black hover:text-[#E96479] transition-colors text-sm sm:text-base"
        >
          <ArrowLeft size={16} />
          <span className="hidden sm:inline">Back to home</span>
          <span className="sm:hidden">Home</span>
        </Link>
        <div className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] rounded-full px-3 py-1 shadow-sm">
          <Heart size={12} className="text-[#E96479] fill-[#E96479]" />
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#3D3548]">
            Safety
          </span>
        </div>
        <Link
          href="/auth/signin"
          className="bg-[#E96479] hover:bg-[#D85368] text-white px-4 sm:px-5 py-2 rounded-full font-black text-xs sm:text-sm transition-colors shadow-md"
        >
          Sign In
        </Link>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*                             HERO                                   */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-10 sm:pb-14 text-center overflow-hidden">
      {/* Decorative twinkles */}
      <span
        className="absolute top-16 left-10 wt-twinkle pointer-events-none hidden sm:block"
        aria-hidden
      >
        <Sparkles size={18} className="text-[#FFD93D]" />
      </span>
      <span
        className="absolute top-20 right-12 wt-twinkle pointer-events-none hidden sm:block"
        style={{ animationDelay: "1.2s" }}
        aria-hidden
      >
        <Sparkles size={22} className="text-[#E96479]" />
      </span>

      <div className="relative inline-block mb-5 sm:mb-6">
        <div
          className="absolute inset-0 -m-8 rounded-full wt-aurora opacity-50"
          aria-hidden
        />
        <div className="relative wt-float-y-slow">
          <WonderOwl size={88} mood="reading" />
        </div>
      </div>

      <p className="inline-flex items-center gap-2 bg-white border border-[#FFD93D] text-[#3D3548] px-3 sm:px-4 py-1.5 rounded-full font-black text-[10px] sm:text-xs uppercase tracking-[0.22em] mb-4 shadow-sm">
        <span className="w-1.5 h-1.5 bg-[#5C8A60] rounded-full" />
        Designed for Eye Health
      </p>

      <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2.25rem,7vw,5rem)] text-[#3D3548]">
        Built with{" "}
        <span className="wt-headline-grad">your child&apos;s eyes</span>
        <br />
        in mind.
      </h1>
      <p
        className="mt-3 sm:mt-4 text-xl sm:text-2xl text-[#7C3AED]"
        style={{ fontFamily: "var(--font-nastaliq), serif" }}
        dir="rtl"
        lang="ur"
      >
        آپ کے بچوں کی آنکھوں کے لیے
      </p>

      <p className="mt-5 sm:mt-7 text-sm sm:text-lg font-bold text-[#3D3548]/80 max-w-3xl mx-auto leading-relaxed">
        WonderTales is the only kid-learning platform that ships with{" "}
        <strong className="text-[#3D3548]">
          {TOTAL_FEATURES} built-in screen-safety features
        </strong>
        , each backed by guidance from the American Academy of Pediatrics, the
        American Academy of Ophthalmology, and the WHO.
      </p>

      {/* Stat strip */}
      <div className="mt-8 sm:mt-10 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-w-4xl mx-auto">
        {GROUPS.map((g) => (
          <a
            key={g.key}
            href={`#g-${g.key}`}
            className="group bg-white border border-[#E5E5E5] hover:border-[#FFD93D] rounded-2xl p-3 sm:p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md min-w-0"
          >
            <span
              className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-white shadow-sm"
              style={{ backgroundColor: g.accent }}
              aria-hidden
            >
              <Shield size={14} />
            </span>
            <p className="mt-2 text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#707070] truncate">
              {g.title}
            </p>
            <p
              className="text-2xl sm:text-3xl font-black tabular-nums leading-none mt-1"
              style={{ color: g.accent }}
            >
              {g.features.length}
            </p>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                         COMPLIANCE RIBBON                          */
/* ------------------------------------------------------------------ */

function Compliance() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
      <div className="bg-white border-2 border-[#FFD93D]/60 rounded-3xl shadow-sm px-4 sm:px-6 py-4 sm:py-5">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-center">
          <Badge label="COPPA" sub="Children's Online Privacy" accent="#E96479" />
          <Badge label="GDPR" sub="EU Data Protection" accent="#7C3AED" />
          <Badge label="AAP" sub="Pediatric guidance" accent="#4D96FF" />
          <Badge label="AAO" sub="Ophthalmology guidance" accent="#059669" />
          <Badge label="WCAG 2.2" sub="Accessibility AAA" accent="#F59E0B" />
        </div>
      </div>
    </section>
  );
}

function Badge({
  label,
  sub,
  accent,
}: {
  label: string;
  sub: string;
  accent: string;
}) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <span
        className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
        style={{ backgroundColor: accent }}
        aria-hidden
      >
        <Shield size={16} />
      </span>
      <div className="text-left min-w-0">
        <p className="text-xs sm:text-sm font-black text-[#3D3548] leading-tight truncate">
          {label}
        </p>
        <p className="text-[10px] font-bold text-[#707070] uppercase tracking-widest truncate">
          {sub}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       FEATURE SECTIONS                             */
/* ------------------------------------------------------------------ */

function FeatureSections() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-20 space-y-12 sm:space-y-16">
      {GROUPS.map((g) => (
        <section key={g.key} id={`g-${g.key}`} className="scroll-mt-24">
          {/* Header stacks vertically on phones (column) and only sits
              side-by-side at lg+. Previously `flex flex-wrap` squeezed
              the title block down to 4-5 chars per line because the
              ribbon chip was treated as `shrink-0` on the same row — so
              "Content safety & reading" wrapped one word at a time. */}
          <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 lg:gap-4 mb-5 sm:mb-6">
            <div className="min-w-0 lg:flex-1">
              <p
                className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] mb-2"
                style={{ color: g.accent }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: g.accent }}
                />
                {g.features.length} features
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight">
                {g.title}
              </h2>
              <p
                className="mt-1 text-lg sm:text-xl"
                style={{
                  fontFamily: "var(--font-nastaliq), serif",
                  color: g.accent,
                }}
                dir="rtl"
                lang="ur"
              >
                {g.urdu}
              </p>
              <p className="mt-3 text-sm sm:text-base font-bold text-[#707070] leading-relaxed max-w-2xl">
                {g.intro}
              </p>
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest self-start lg:self-end lg:shrink-0"
              style={{ backgroundColor: `${g.accent}15`, color: g.accent }}
            >
              <Shield size={11} className="shrink-0" />
              <span className="truncate">{g.ribbon}</span>
            </span>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {g.features.map((f, i) => (
              <FeatureCard
                key={i}
                feature={f}
                accent={g.accent}
                bg={g.bg}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function FeatureCard({
  feature,
  accent,
  bg,
}: {
  feature: Feature;
  accent: string;
  bg: string;
}) {
  return (
    <article
      className={`group relative overflow-hidden bg-gradient-to-br ${bg} rounded-3xl p-5 sm:p-6 border border-white shadow-[0_18px_36px_-18px_rgba(61,53,72,0.18)] hover:-translate-y-1 transition-transform`}
    >
      <span
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-15 blur-2xl pointer-events-none"
        style={{ backgroundColor: accent }}
        aria-hidden
      />
      <div className="relative flex items-start gap-3 sm:gap-4 mb-3">
        <span
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
          style={{ backgroundColor: accent }}
          aria-hidden
        >
          {feature.icon}
        </span>
        <h3 className="font-black text-[#3D3548] text-base sm:text-lg leading-tight mt-1.5">
          {feature.title}
        </h3>
      </div>
      <p className="relative text-sm font-bold text-[#3D3548]/85 leading-relaxed mb-4">
        {feature.body}
      </p>
      <p
        className="relative text-[11px] font-black italic uppercase tracking-wider pt-3 border-t border-[#3D3548]/10"
        style={{ color: accent }}
      >
        {feature.citation}
      </p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*                       COMMITMENT CTA                               */
/* ------------------------------------------------------------------ */

function CommitmentCTA() {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
      <div
        className="relative overflow-hidden rounded-[32px] sm:rounded-[44px] p-6 sm:p-10 lg:p-14 text-white shadow-2xl"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #E96479 0%, #7C3AED 60%, #3D3548 100%)",
        }}
      >
        {/* Soft glow corners */}
        <div
          className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#FFD93D]/25 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#4D96FF]/25 blur-3xl pointer-events-none"
          aria-hidden
        />
        {/* Faint starfield */}
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(1.5px 1.5px at 20% 30%, white, transparent), radial-gradient(1px 1px at 70% 70%, white, transparent), radial-gradient(2px 2px at 85% 20%, white, transparent), radial-gradient(1px 1px at 35% 75%, white, transparent), radial-gradient(1.5px 1.5px at 92% 55%, white, transparent)",
            backgroundSize: "320px 320px",
          }}
          aria-hidden
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="lg:max-w-xl">
            <div className="relative inline-block mb-4">
              <div
                className="absolute inset-0 -m-3 rounded-full wt-aurora opacity-60"
                aria-hidden
              />
              <div className="relative wt-float-y">
                <WonderOwl size={68} mood="proud" />
              </div>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05]">
              Give your child the{" "}
              <span className="text-[#FFD93D]">safer choice.</span>
            </h2>
            <p
              className="mt-2 text-xl sm:text-2xl text-[#FFD93D]"
              style={{ fontFamily: "var(--font-nastaliq), serif" }}
              dir="rtl"
              lang="ur"
            >
              ایک محفوظ انتخاب
            </p>
            <p className="mt-4 text-base sm:text-lg font-bold text-white/90 leading-relaxed">
              Every feature on this page is on by default for new accounts. No
              hidden settings, no tracking, no ads — ever.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-shrink-0">
            <Link
              href="/auth/signin"
              className="group inline-flex items-center justify-center gap-2 bg-white text-[#E96479] hover:bg-[#FFFDD0] px-7 sm:px-9 py-4 rounded-2xl font-black text-base sm:text-lg shadow-xl transition-all active:scale-95 whitespace-nowrap"
            >
              Get Started Free
              <ArrowRight
                size={18}
                className="group-hover:translate-x-0.5 transition-transform"
                aria-hidden
              />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 bg-white/15 backdrop-blur border border-white/30 text-white hover:bg-white/25 px-7 sm:px-9 py-4 rounded-2xl font-black text-base sm:text-lg transition-all active:scale-95 whitespace-nowrap"
            >
              Back to tour
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                            FOOTER                                  */
/* ------------------------------------------------------------------ */

function SafetyFooter() {
  return (
    <footer className="border-t border-[#F4ECDA] py-8 sm:py-10 px-4 text-center">
      <p className="text-[10px] sm:text-xs font-black text-[#A0A0A0] uppercase tracking-[0.3em]">
        WonderTales · Built with magic for little explorers
      </p>
      <p className="mt-2 text-[10px] sm:text-[11px] font-bold text-[#A0A0A0]">
        Made with care in Pakistan ·{" "}
        <Link href="/" className="text-[#E96479] hover:underline">
          Visit home
        </Link>
      </p>
    </footer>
  );
}
