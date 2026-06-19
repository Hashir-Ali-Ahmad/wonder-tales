import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  BookOpen,
  Palette,
  Calculator,
  Languages,
  Moon,
  Map,
  Shield,
  Eye,
  Heart,
  Star,
  PlayCircle,
  Trophy,
  Wand2,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import AmbientBackground from "@/components/AmbientBackground";
import RevealOnScroll from "@/components/landing/RevealOnScroll";

/**
 * Public landing — the only fully-anonymous page in the app. Designed
 * as a multi-section scroll experience (hero → trust → modules →
 * bilingual showcase → marquee → final CTA → footer) rather than a
 * single fold of feature tiles. Every animation is keyframe-driven
 * via globals.css (wt-*) so reduced-motion and calm-mode strip them
 * cleanly. No client-state on this page itself — RevealOnScroll is
 * the only "use client" island and it just toggles a class.
 */
export default function Home() {
  return (
    <main className="bg-[#FFFDD0] text-[#3D3548] overflow-x-clip">
      <HeroSection />
      <TrustStrip />
      <ModulesSection />
      <BilingualShowcase />
      <TopicMarquee />
      <FinalCTASection />
      <SiteFooter />
    </main>
  );
}

/* ------------------------------------------------------------------ */
/*                              HERO                                  */
/* ------------------------------------------------------------------ */

function HeroSection() {
  return (
    <section className="relative min-h-[100dvh] flex flex-col overflow-hidden px-4 sm:px-8 pt-6 sm:pt-10 pb-8">
      <AmbientBackground variant="stars" density="high" />

      {/* Soft hero glow centered behind the headline. */}
      <div
        className="wt-hero-glow absolute inset-0 pointer-events-none"
        aria-hidden
      />

      {/* Top nav — minimal, kid-app vibe (not a corporate top bar). */}
      <nav className="relative z-10 flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-2xl shadow-sm border-2 border-[#FFD93D] bg-white"
            aria-hidden
          >
            <Sparkles size={16} className="text-[#E96479]" />
          </span>
          <span className="font-black tracking-tight text-[#3D3548] text-sm sm:text-base">
            WonderTales
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/safety"
            className="hidden sm:inline-flex items-center gap-1.5 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full font-black text-[10px] uppercase tracking-widest text-[#3D3548] border border-[#F5C84B] hover:border-[#D9536C] transition-colors"
          >
            <Heart size={12} className="text-[#D9536C]" />
            Eye-Safe
          </Link>
          <Link
            href="/auth/signin"
            className="bg-[#3D3548] hover:bg-[#2A2433] text-white px-4 sm:px-5 py-2 rounded-full font-black text-xs sm:text-sm shadow-md transition-colors"
          >
            Sign In
          </Link>
        </div>
      </nav>

      {/* Centered hero stack */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center max-w-5xl mx-auto w-full mt-4 sm:mt-8">
        {/* Owl with aurora ring + orbiting badges */}
        <div className="relative mb-4 sm:mb-6">
          <div
            className="absolute inset-0 -m-12 sm:-m-16 rounded-full wt-aurora"
            aria-hidden
          />
          <div className="relative wt-float-y-slow">
            <div className="w-[120px] sm:w-[160px] lg:w-[200px] aspect-square drop-shadow-xl">
              <WonderOwl size={120} mood="waving" className="w-full h-full" />
            </div>
          </div>

          {/* Orbiting story-magic badges — hidden on phone where the
              hero is already tight on vertical room. The center-stage
              wrapper handles the half-translate centering (Tailwind
              transform); the wt-orbit child gets free use of `transform`
              for its animation (otherwise the orbit keyframes would
              clobber the centering translate). */}
          <span
            className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden
          >
            <span className="block w-0 h-0">
              <span className="wt-orbit inline-flex">
                <span className="w-10 h-10 rounded-2xl bg-white shadow-lg border-2 border-[#FFD93D] flex items-center justify-center -rotate-12">
                  <BookOpen size={18} className="text-[#E96479]" />
                </span>
              </span>
            </span>
          </span>
          <span
            className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden
          >
            <span className="block w-0 h-0">
              <span className="wt-orbit-rev inline-flex">
                <span className="w-9 h-9 rounded-2xl bg-white shadow-lg border-2 border-[#E96479] flex items-center justify-center rotate-12">
                  <Star size={16} className="text-[#FFD93D] fill-[#FFD93D]" />
                </span>
              </span>
            </span>
          </span>
        </div>

        {/* Eyebrow chip */}
        <div className="inline-flex items-center gap-1.5 bg-white border border-[#FFD93D] rounded-full px-3 py-1 mb-3 sm:mb-4 shadow-sm">
          <span className="w-1.5 h-1.5 bg-[#5C8A60] rounded-full animate-pulse" />
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#3D3548]">
            Built for Pakistani families
          </span>
        </div>

        {/* Wordmark headline */}
        <h1 className="font-black tracking-tight leading-[0.95] text-[clamp(2.75rem,11vw,7.5rem)] wt-headline-grad">
          WonderTales
        </h1>

        {/* Bilingual sub-headline */}
        <p className="mt-4 sm:mt-5 text-lg sm:text-2xl lg:text-3xl font-bold text-[#3D3548] max-w-2xl leading-snug">
          Where every child&apos;s{" "}
          <span className="relative inline-block">
            <span className="absolute inset-0 -mx-1 bg-[#FFD93D] rounded-lg -skew-x-6" aria-hidden />
            <span className="relative px-1 text-[#3D3548]">imagination</span>
          </span>{" "}
          becomes a story.
        </p>
        <p
          className="mt-2 sm:mt-3 text-xl sm:text-3xl text-[#7C3AED] leading-tight"
          style={{ fontFamily: "var(--font-nastaliq), serif" }}
          dir="rtl"
          lang="ur"
        >
          ہر بچے کا تخیّل، ایک کہانی
        </p>

        {/* CTAs */}
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
          <Link
            href="/auth/signin"
            className="group relative inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-7 sm:px-10 py-4 rounded-2xl font-black text-base sm:text-lg shadow-xl shadow-[#E96479]/30 transition-all active:scale-95 overflow-hidden"
          >
            <span
              className="absolute inset-0 wt-gradient-shift opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                backgroundImage:
                  "linear-gradient(120deg, #E96479 0%, #FFD93D 50%, #E96479 100%)",
              }}
              aria-hidden
            />
            <span className="relative flex items-center gap-2">
              Start the Magic
              <ArrowRight
                size={18}
                className="group-hover:translate-x-1 transition-transform"
              />
            </span>
          </Link>
          <Link
            href="/safety"
            className="inline-flex items-center justify-center gap-2 bg-white border-2 border-[#3D3548] text-[#3D3548] px-7 sm:px-10 py-4 rounded-2xl font-black text-base sm:text-lg shadow-md hover:shadow-lg hover:bg-[#3D3548] hover:text-white transition-all active:scale-95"
          >
            <PlayCircle size={18} />
            How it works
          </Link>
        </div>

        {/* Mini meta row */}
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] sm:text-xs font-bold text-[#707070]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-[#5C8A60]" /> Ages 3 – 8
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-[#E96479]" /> COPPA &amp; GDPR safe
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-[#4D96FF]" /> Works offline
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-[#FFD93D]" /> English + اردو
          </span>
        </div>
      </div>

      {/* Scroll hint */}
      <a
        href="#what-kids-do"
        className="relative z-10 mx-auto mt-6 sm:mt-8 inline-flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.3em] font-black text-[#707070] hover:text-[#E96479] transition-colors"
        aria-label="Scroll to learn more"
      >
        Scroll
        <span className="w-px h-8 bg-current wt-scroll-hint" aria-hidden />
      </a>

      {/* Decorative twinkles — pinned to the hero bg, scaled down on
          phones so the text gets the visual focus. */}
      <Twinkle className="top-[18%] left-[12%]" size={10} delay={0} />
      <Twinkle className="top-[28%] right-[14%]" size={14} delay={0.6} />
      <Twinkle className="bottom-[24%] left-[20%]" size={8} delay={1.2} />
      <Twinkle className="bottom-[30%] right-[18%]" size={12} delay={1.8} />
      <Twinkle className="top-[40%] left-[6%] hidden sm:block" size={6} delay={2.4} />
      <Twinkle className="top-[12%] right-[8%] hidden sm:block" size={8} delay={3.0} />
    </section>
  );
}

function Twinkle({
  className,
  size,
  delay,
}: {
  className: string;
  size: number;
  delay: number;
}) {
  return (
    <span
      aria-hidden
      className={`absolute pointer-events-none wt-twinkle ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <Sparkles size={size} className="text-[#FFD93D] drop-shadow-sm" />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*                          TRUST STRIP                               */
/* ------------------------------------------------------------------ */

function TrustStrip() {
  const items = [
    { icon: Shield, label: "Child-safe", sub: "COPPA + GDPR" },
    { icon: Eye, label: "Eye-friendly", sub: "AAP-aligned breaks" },
    { icon: Heart, label: "Parent-loved", sub: "Live monitoring" },
    { icon: Languages, label: "Bilingual", sub: "English + اردو" },
  ];
  return (
    <RevealOnScroll
      as="section"
      className="relative -mt-2 sm:-mt-4 z-10 px-4 sm:px-8"
    >
      <div className="max-w-6xl mx-auto bg-white/85 backdrop-blur-md border-2 border-[#FFD93D]/60 rounded-3xl shadow-xl px-4 sm:px-8 py-4 sm:py-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {items.map(({ icon: Icon, label, sub }) => (
            <div
              key={label}
              className="flex items-center gap-3 min-w-0"
            >
              <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#FFFDD0] border border-[#F5C84B] flex items-center justify-center shrink-0 text-[#E96479]">
                <Icon size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-[#3D3548] truncate">
                  {label}
                </p>
                <p className="text-[10px] sm:text-[11px] font-bold text-[#707070] truncate">
                  {sub}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </RevealOnScroll>
  );
}

/* ------------------------------------------------------------------ */
/*                         MODULES GRID                               */
/* ------------------------------------------------------------------ */

const MODULES: ModuleCard[] = [
  {
    title: "AI Stories",
    urdu: "کہانیاں",
    desc: "Pick a world, a hero, a lesson — Wonder writes a brand-new tale.",
    icon: BookOpen,
    accent: "#E96479",
    bg: "from-[#E96479]/10 via-white to-[#FFD93D]/10",
    tilt: "-rotate-1",
  },
  {
    title: "Drawing Studio",
    urdu: "رنگ بھرو",
    desc: "Paint, fill, and decorate — from blank canvas to butterflies.",
    icon: Palette,
    accent: "#7C3AED",
    bg: "from-[#7C3AED]/10 via-white to-[#E96479]/10",
    tilt: "rotate-2",
  },
  {
    title: "Math Magic",
    urdu: "ریاضی",
    desc: "Counting, addition, fractions, clocks — at the right pace.",
    icon: Calculator,
    accent: "#4D96FF",
    bg: "from-[#4D96FF]/10 via-white to-[#FFD93D]/10",
    tilt: "-rotate-2",
  },
  {
    title: "Reading Ladder",
    urdu: "پڑھائی",
    desc: "Phonics → blends → sight words → real stories. Both languages.",
    icon: Languages,
    accent: "#059669",
    bg: "from-[#059669]/10 via-white to-[#FFD93D]/10",
    tilt: "rotate-1",
  },
  {
    title: "Islamic Studies",
    urdu: "اسلامیات",
    desc: "Qaida, Kalimas, Duas, Wudu, Salah — designed with care.",
    icon: Moon,
    accent: "#5C8A60",
    bg: "from-[#5C8A60]/10 via-white to-[#FFFDD0]",
    tilt: "-rotate-1",
  },
  {
    title: "Pakistan Studies",
    urdu: "پاکستان",
    desc: "Flag, provinces, heroes, naghmay — pride in every chapter.",
    icon: Map,
    accent: "#D9536C",
    bg: "from-[#D9536C]/10 via-white to-[#FFD93D]/10",
    tilt: "rotate-2",
  },
];

interface ModuleCard {
  title: string;
  urdu: string;
  desc: string;
  icon: typeof BookOpen;
  accent: string;
  bg: string;
  tilt: string;
}

function ModulesSection() {
  return (
    <section
      id="what-kids-do"
      className="relative px-4 sm:px-8 py-20 sm:py-28 overflow-hidden"
    >
      {/* Soft section backdrop blob */}
      <div
        className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{ background: "radial-gradient(circle, #E96479 0%, transparent 60%)" }}
        aria-hidden
      />
      <div
        className="absolute -bottom-32 -right-32 w-[520px] h-[520px] rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ background: "radial-gradient(circle, #FFD93D 0%, transparent 60%)" }}
        aria-hidden
      />

      <div className="relative max-w-6xl mx-auto">
        <RevealOnScroll className="text-center mb-12 sm:mb-16">
          <p className="inline-flex items-center gap-1.5 bg-[#3D3548] text-white px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] mb-4">
            <Wand2 size={12} /> What kids do here
          </p>
          <h2 className="font-black text-[#3D3548] text-3xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-tight">
            Six worlds. <br className="sm:hidden" />
            <span className="text-[#E96479]">One adventure.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg font-bold text-[#707070] max-w-2xl mx-auto">
            Every module is bilingual, eye-safe, and designed for the way
            kids actually learn — short loops, generous praise, no shame
            on wrong answers.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {MODULES.map((m, i) => (
            <RevealOnScroll
              key={m.title}
              delay={i * 90}
              className={`group relative bg-gradient-to-br ${m.bg} rounded-[28px] border border-white shadow-[0_18px_40px_-18px_rgba(61,53,72,0.25)] p-5 sm:p-6 transition-transform duration-500 hover:-translate-y-1.5 hover:rotate-0 ${m.tilt}`}
            >
              <span
                className="absolute -top-3 -right-3 w-14 h-14 rounded-2xl bg-white shadow-lg border-2 flex items-center justify-center"
                style={{ borderColor: m.accent, color: m.accent }}
                aria-hidden
              >
                <m.icon size={22} />
              </span>
              <span
                className="text-[10px] sm:text-xs font-black uppercase tracking-[0.25em]"
                style={{ color: m.accent }}
              >
                Module 0{i + 1}
              </span>
              <h3 className="mt-2 text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight">
                {m.title}
              </h3>
              <p
                className="mt-1 text-xl sm:text-2xl leading-none"
                style={{
                  fontFamily: "var(--font-nastaliq), serif",
                  color: m.accent,
                }}
                dir="rtl"
                lang="ur"
              >
                {m.urdu}
              </p>
              <p className="mt-3 text-sm sm:text-[15px] font-bold text-[#3D3548]/80 leading-relaxed">
                {m.desc}
              </p>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-black text-[#3D3548] group-hover:gap-2.5 transition-all">
                Inside <ArrowRight size={14} />
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                       BILINGUAL SHOWCASE                           */
/* ------------------------------------------------------------------ */

function BilingualShowcase() {
  return (
    <section className="relative px-4 sm:px-8 py-20 sm:py-28 bg-[#3D3548] text-white overflow-hidden">
      {/* Subtle starfield */}
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 20% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 20%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent), radial-gradient(1.5px 1.5px at 90% 60%, white, transparent)",
          backgroundSize: "400px 400px",
        }}
        aria-hidden
      />

      <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center">
        <RevealOnScroll>
          <p className="inline-flex items-center gap-1.5 bg-[#FFD93D] text-[#3D3548] px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] mb-4">
            <Sparkles size={12} /> Truly bilingual
          </p>
          <h2 className="font-black text-3xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-tight">
            English and{" "}
            <span
              className="text-[#FFD93D]"
              style={{ fontFamily: "var(--font-nastaliq), serif" }}
              dir="rtl"
              lang="ur"
            >
              اردو
            </span>{" "}
            — side by side.
          </h2>
          <p className="mt-4 text-base sm:text-lg font-bold text-white/80 leading-relaxed">
            Not translated as an afterthought. Every story, every quiz, every
            trace — written, recorded, and tested for the way kids speak in
            Karachi, Lahore, and Islamabad. Real Nastaliq calligraphy on
            every workbook page.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 max-w-md">
            <Stat value="40+" label="Modules" />
            <Stat value="3-8" label="Age range" />
            <Stat value="0" label="Ads ever" />
            <Stat value="2" label="Languages" />
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={120} className="relative">
          <div className="relative bg-white text-[#3D3548] rounded-[32px] p-6 sm:p-8 shadow-2xl rotate-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-10 h-10 rounded-2xl bg-[#FFD93D]/30 border border-[#FFD93D] flex items-center justify-center">
                <BookOpen size={18} className="text-[#E96479]" />
              </span>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#707070]">
                  Today&apos;s Story
                </p>
                <p className="font-black text-base sm:text-lg leading-tight">
                  The Brave Lion and the Lost Kite
                </p>
              </div>
            </div>
            <p className="text-sm sm:text-[15px] font-bold leading-relaxed text-[#3D3548]/90">
              In the heart of Lahore, a little lion named Babar found a kite
              tangled in an old neem tree. &ldquo;Don&apos;t worry,&rdquo; he
              roared softly, &ldquo;I will help you fly again.&rdquo;
            </p>
            <p
              className="mt-3 text-base sm:text-lg leading-relaxed text-[#3D3548]/90"
              style={{ fontFamily: "var(--font-nastaliq), serif" }}
              dir="rtl"
              lang="ur"
            >
              لاہور کے دل میں، بابر نامی ایک چھوٹے شیر کو ایک پرانے نیم کے
              درخت میں پھنسی پتنگ ملی۔
            </p>
            <div className="mt-4 pt-4 border-t border-[#F0F0F0] flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#5C8A60]">
                <Trophy size={14} /> +12 XP earned
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#E96479]">
                <Heart size={14} className="fill-[#E96479]" /> Kindness badge
              </span>
            </div>
          </div>

          {/* Floating sticker badges around the card */}
          <span
            className="absolute -top-4 -left-4 w-14 h-14 rounded-2xl bg-[#FFD93D] shadow-xl border-4 border-white flex items-center justify-center wt-float-y rotate-12"
            aria-hidden
          >
            <Star size={20} className="text-[#3D3548] fill-[#3D3548]" />
          </span>
          <span
            className="absolute -bottom-4 -right-4 w-16 h-16 rounded-2xl bg-[#E96479] shadow-xl border-4 border-white flex items-center justify-center wt-float-y-slow -rotate-12"
            aria-hidden
          >
            <Heart size={22} className="text-white fill-white" />
          </span>
        </RevealOnScroll>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl px-4 py-3">
      <p className="text-2xl sm:text-3xl font-black text-[#FFD93D] tabular-nums leading-none">
        {value}
      </p>
      <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-white/70 mt-1">
        {label}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          TOPIC MARQUEE                             */
/* ------------------------------------------------------------------ */

function TopicMarquee() {
  const row1 = [
    "AI Stories",
    "Phonics",
    "حروفِ تہجی",
    "Counting",
    "Brave Lion",
    "Tracing",
    "Drawing Studio",
    "Surahs",
    "نمازِ پنجگانہ",
    "Fractions",
    "Sight Words",
    "Mosque Stories",
    "Flag of Pakistan",
    "Kindness",
    "Sharing",
    "Bravery",
  ];
  const row2 = [
    "نظمیں",
    "Wudu",
    "Skip Counting",
    "Solar System",
    "اقبال",
    "Place Value",
    "Reading Ladder",
    "Word Race",
    "Bubble Pop",
    "Maze Runner",
    "Pakistani Heroes",
    "اخلاق و آداب",
    "Asma-ul-Husna",
    "Quaid-e-Azam",
    "Brick Breaker",
  ];

  return (
    <section
      className="relative py-14 sm:py-20 bg-[#FFFDD0] overflow-hidden border-y border-[#F5C84B]/40"
      aria-label="Learning topics inside WonderTales"
    >
      <RevealOnScroll className="text-center mb-8 sm:mb-10 px-4">
        <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] text-[#707070]">
          <span className="w-6 h-px bg-[#3D3548]" />
          Inside the app
          <span className="w-6 h-px bg-[#3D3548]" />
        </p>
        <h3 className="mt-3 text-2xl sm:text-3xl font-black text-[#3D3548]">
          Hundreds of lessons, zero clutter.
        </h3>
      </RevealOnScroll>

      <MarqueeRow items={row1} direction="left" />
      <div className="h-3 sm:h-4" />
      <MarqueeRow items={row2} direction="right" />
    </section>
  );
}

function MarqueeRow({
  items,
  direction,
}: {
  items: string[];
  direction: "left" | "right";
}) {
  const doubled = [...items, ...items];
  return (
    <div className="relative overflow-hidden">
      <div
        className={`flex gap-3 sm:gap-4 w-max ${
          direction === "left" ? "wt-marquee" : "wt-marquee-rev"
        }`}
      >
        {doubled.map((label, i) => (
          <span
            key={`${label}-${i}`}
            className="shrink-0 px-4 sm:px-5 py-2 sm:py-2.5 bg-white border-2 border-[#3D3548] rounded-full font-black text-sm sm:text-base text-[#3D3548] shadow-sm"
            style={
              /[؀-ۿ]/.test(label)
                ? { fontFamily: "var(--font-nastaliq), serif" }
                : undefined
            }
            dir={/[؀-ۿ]/.test(label) ? "rtl" : undefined}
            lang={/[؀-ۿ]/.test(label) ? "ur" : undefined}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          FINAL CTA                                 */
/* ------------------------------------------------------------------ */

function FinalCTASection() {
  return (
    <section className="relative px-4 sm:px-8 py-24 sm:py-32 overflow-hidden">
      <div
        className="absolute inset-0 wt-gradient-shift opacity-90 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(120deg, #FFD93D 0%, #E96479 45%, #7C3AED 100%)",
        }}
        aria-hidden
      />
      <div className="relative max-w-4xl mx-auto text-center text-white">
        <RevealOnScroll>
          <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 wt-float-y">
            <WonderOwl mood="celebrating" className="w-full h-full" />
          </div>
          <h2 className="font-black text-4xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tight drop-shadow-md">
            Ready when they are.
          </h2>
          <p
            className="mt-3 sm:mt-4 text-2xl sm:text-4xl text-white/90"
            style={{ fontFamily: "var(--font-nastaliq), serif" }}
            dir="rtl"
            lang="ur"
          >
            ان کے ساتھ، ان کی رفتار سے
          </p>
          <p className="mt-5 sm:mt-6 text-base sm:text-lg font-bold text-white/95 max-w-xl mx-auto leading-relaxed">
            Free to start. No ads. No tracking. Just stories, lessons, and the
            little wins that make a kid say &ldquo;one more, baba!&rdquo;
          </p>
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Link
              href="/auth/signin"
              className="inline-flex items-center justify-center gap-2 bg-white text-[#E96479] hover:bg-[#FFFDD0] px-8 sm:px-10 py-4 rounded-2xl font-black text-base sm:text-lg shadow-xl transition-all active:scale-95"
            >
              Start the Magic
              <Sparkles size={18} className="text-[#FFD93D]" />
            </Link>
            <Link
              href="/safety"
              className="inline-flex items-center justify-center gap-2 bg-[#3D3548]/30 backdrop-blur border-2 border-white text-white hover:bg-[#3D3548]/50 px-8 sm:px-10 py-4 rounded-2xl font-black text-base sm:text-lg transition-all active:scale-95"
            >
              For parents
              <ArrowRight size={18} />
            </Link>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                              FOOTER                                */
/* ------------------------------------------------------------------ */

function SiteFooter() {
  return (
    <footer className="bg-[#3D3548] text-white px-4 sm:px-8 py-10">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
            <Sparkles size={16} className="text-[#FFD93D]" />
          </span>
          <div>
            <p className="font-black tracking-tight text-base">WonderTales</p>
            <p className="text-[11px] font-bold text-white/60">
              Made with care in Pakistan
            </p>
          </div>
        </div>
        <nav className="flex items-center gap-4 sm:gap-6 text-xs font-black uppercase tracking-widest text-white/70">
          <Link href="/safety" className="hover:text-white transition-colors">
            Safety
          </Link>
          <Link href="/auth/signin" className="hover:text-white transition-colors">
            Sign In
          </Link>
        </nav>
      </div>
      <div className="max-w-6xl mx-auto mt-6 pt-6 border-t border-white/10 text-[11px] font-bold text-white/50 text-center">
        © {new Date().getFullYear()} WonderTales. Stories, learning, and joy —
        for every child.
      </div>
    </footer>
  );
}
