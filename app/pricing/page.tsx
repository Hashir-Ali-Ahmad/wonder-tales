import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  Sparkles,
  Crown,
  ArrowRight,
  Building2,
  Shield,
  BookOpen,
  Palette,
  Star,
} from "lucide-react";
import dbConnect from "@/lib/mongoose";
import PricingConfig from "@/models/PricingConfig";
import PricingCTA from "./PricingCTA";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Plans & Pricing · WonderTales",
  description:
    "Bilingual learning for Pakistani kids ages 3–8. Free forever tier + Pro subscription + Institutional Lifetime for schools and madrasas.",
};

/**
 * /pricing — the public marketing surface for our tiers.
 *
 * Design intent (awwwards-caliber but WITH the kid-app vibe):
 *   • Bright cream backdrop with playful confetti/blur accents
 *   • Three cards side-by-side with real hierarchy — Pro is
 *     visually elevated as the "most popular" middle
 *   • Bilingual header (EN + Urdu) to signal audience immediately
 *   • Feature checklist per tier with categorical grouping (not a
 *     20-line dump)
 *   • Kid-safe emoji illustrations paired with SVG icons
 *   • Prices load LIVE from PricingConfig so what admin edits, this
 *     page shows — no stale hardcoded pricing
 *   • Zero client JS below-the-fold; only the CTA button is a client
 *     island (handles auth-aware routing)
 *
 * Kept opinionated: this is a marketing page, not a settings page. If
 * a parent wants to compare Pro-Monthly vs Pro-Onetime they hit the
 * "Choose plan" flow inside — we don't sprawl the whole matrix here.
 */

interface PricingSnapshot {
  monthlyUsd: number;
  onetimeUsd: number;
}

async function loadPricing(): Promise<PricingSnapshot> {
  try {
    await dbConnect();
    const rows = await PricingConfig.find({
      sku: { $in: ["pro-monthly-usd", "pro-onetime-usd"] },
    })
      .select("sku amountCents")
      .lean();
    const bySku = new Map(rows.map((r) => [r.sku, r.amountCents]));
    return {
      monthlyUsd: (bySku.get("pro-monthly-usd") ?? 499) / 100,
      onetimeUsd: (bySku.get("pro-onetime-usd") ?? 599) / 100,
    };
  } catch {
    return {
      monthlyUsd: 4.99,
      onetimeUsd: 5.99,
    };
  }
}

export default async function PricingPage() {
  const prices = await loadPricing();
  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: "#FBF7EE" }}>
      {/* Decorative background blobs — kid-app confetti but restrained */}
      <div
        className="pointer-events-none absolute -top-32 -left-32 w-[36rem] h-[36rem] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, #FFD93D 0%, transparent 65%)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-24 right-0 w-[30rem] h-[30rem] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, #E96479 0%, transparent 65%)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/3 w-[28rem] h-[28rem] rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, #7C3AED 0%, transparent 65%)" }}
        aria-hidden
      />

      <main className="relative">
        <Hero />
        <TierGrid prices={prices} />
        <ComparisonRow />
        <InstitutionalBanner />
        <FAQBlock />
        <FooterCTA />
      </main>
    </div>
  );
}

/* ============================================================
 * HERO
 * ============================================================ */
function Hero() {
  return (
    <section className="max-w-6xl mx-auto pt-16 sm:pt-24 pb-8 px-5 text-center">
      <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.32em] text-[#7C3AED] mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-pulse" aria-hidden />
        Plans that grow with your kid
      </p>
      <h1
        className="font-black text-[#3D3548] leading-[0.98] tracking-tight text-4xl sm:text-6xl md:text-7xl"
        style={{ fontFamily: "var(--font-baloo), 'Baloo 2', sans-serif" }}
      >
        Simple pricing.{" "}
        <span className="text-[#E96479]">Big adventures.</span>
      </h1>
      <p
        className="mt-3 sm:mt-4 text-lg sm:text-2xl font-black text-[#7C3AED]"
        style={{ fontFamily: "var(--font-nastaliq), serif" }}
        dir="rtl"
        lang="ur"
      >
        آسان قیمت، بڑی مہمات
      </p>
      <p className="mt-5 sm:mt-6 max-w-2xl mx-auto text-sm sm:text-base font-bold text-[#3D3548]/75 leading-relaxed">
        Start free forever. Upgrade any time. Cancel any time. Every plan gets
        the Islamic, Urdu, and Pakistan modules free — because cultural
        content isn&apos;t a paywall.
      </p>
    </section>
  );
}

/* ============================================================
 * TIER GRID (3 cards)
 * ============================================================ */
function TierGrid({ prices }: { prices: PricingSnapshot }) {
  return (
    <section className="max-w-6xl mx-auto px-5 py-8 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch">
        <FreeCard />
        <ProCard prices={prices} />
        <LifetimeCard />
      </div>

      <p className="text-center mt-8 text-[11px] font-black uppercase tracking-widest text-[#3D3548]/50">
        Prices in USD · Pakistani cards work with international payments enabled · No hidden fees
      </p>
    </section>
  );
}

/* --------------------------- Free card --------------------------- */

function FreeCard() {
  return (
    <TierCard
      accent="#3D3548"
      emoji="🌱"
      title="Free"
      subtitle="Start here — forever"
      price={<PriceLine currency="$" amount="0" suffix="/ month" />}
      benefits={[
        "1 kid profile",
        "5 AI stories per month",
        "18 learning modules (all categories)",
        "Islamic, Urdu, Pakistan tracks free",
        "Books, cartoons, drawing, games",
        "Full parent dashboard + safety controls",
      ]}
      cta={
        <PricingCTA
          sku="free"
          fallbackHref="/parent/dashboard"
          fallbackLabel="Continue with Free"
          buttonClass="bg-white border-2 border-[#3D3548] text-[#3D3548] hover:bg-[#3D3548] hover:text-white"
        />
      }
    />
  );
}

/* --------------------------- Pro card (elevated) --------------------------- */

function ProCard({ prices }: { prices: PricingSnapshot }) {
  return (
    <TierCard
      accent="#E96479"
      emoji="✨"
      title="Pro"
      subtitle="For growing families"
      badge="Most popular"
      elevated
      price={
        <div>
          <PriceLine currency="$" amount={prices.monthlyUsd.toFixed(2)} suffix="/ month" />
          <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#E96479]">
            <Star size={10} className="fill-current" />
            One-month one-time: ${prices.onetimeUsd.toFixed(2)}
          </p>
        </div>
      }
      benefits={[
        "Up to 5 kid profiles",
        "Unlimited AI stories",
        "ALL 58 learning modules unlocked",
        "Certificate downloads + print",
        "Monthly parent PDF reports",
        "7-day analytics & family leaderboard",
        "Story print booklets",
        "48h email support",
      ]}
      cta={
        <PricingCTA
          sku="pro-monthly-usd"
          fallbackHref="/pricing"
          fallbackLabel="Choose Pro"
          buttonClass="bg-[#E96479] text-white hover:bg-[#D9536C] shadow-lg shadow-[#E96479]/30"
        />
      }
    />
  );
}

/* --------------------------- Lifetime card --------------------------- */

function LifetimeCard() {
  return (
    <TierCard
      accent="#B8860B"
      emoji="👑"
      title="Lifetime"
      subtitle="Schools · Madrasas · Big families"
      price={
        <div>
          <PriceLine currency="$" amount="99+" suffix="one-time" />
          <p className="mt-1 text-[11px] font-black uppercase tracking-widest text-[#3D3548]/55">
            Custom quote · admin approval
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#B8860B]">
            <Crown size={10} />
            Never expires
          </p>
        </div>
      }
      benefits={[
        "8 to 20 kid profiles",
        "Everything in Pro",
        "Priority story generation",
        "Early access to new modules",
        "24h email support + onboarding",
        "Custom branding for schools",
        "Lifetime badge on your account",
        "Invoiced billing available",
      ]}
      cta={
        <div className="w-full">
          <Link
            href="/institutions/apply"
            className="w-full inline-flex items-center justify-center gap-2 bg-[#3D3548] text-[#FFD93D] hover:bg-[#2D2740] px-5 py-3 rounded-2xl font-black text-sm shadow-md hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            <Building2 size={15} />
            Request access
            <ArrowRight size={13} />
          </Link>
          {/* The single most common hesitation when upgrading off a paid
              plan is "will I be charged twice?". Answering it here, before
              the decision, is worth more than the refund itself. */}
          <p className="mt-2.5 text-[11px] font-bold text-[#3D3548]/65 text-center leading-relaxed">
            Already on Pro? We cancel your subscription and refund the
            current month automatically.
          </p>
        </div>
      }
    />
  );
}

/* --------------------------- TierCard shell --------------------------- */

function TierCard({
  accent,
  emoji,
  title,
  subtitle,
  price,
  benefits,
  cta,
  badge,
  elevated,
}: {
  accent: string;
  emoji: string;
  title: string;
  subtitle: string;
  price: React.ReactNode;
  benefits: string[];
  cta: React.ReactNode;
  badge?: string;
  elevated?: boolean;
}) {
  return (
    <div
      className={`relative rounded-3xl bg-white p-6 sm:p-8 flex flex-col ${
        elevated
          ? "border-2 shadow-2xl lg:-translate-y-4"
          : "border border-[#3D3548]/10 shadow-md"
      }`}
      style={elevated ? { borderColor: accent } : undefined}
    >
      {badge ? (
        <span
          className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full whitespace-nowrap"
          style={{ backgroundColor: accent }}
        >
          <Sparkles size={10} className="fill-current" />
          {badge}
        </span>
      ) : null}

      {/* Icon + title */}
      <div className="flex items-center gap-3 mb-4">
        <span
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-md"
          style={{ backgroundColor: accent + "1A", border: `2px solid ${accent}40` }}
          aria-hidden
        >
          {emoji}
        </span>
        <div>
          <p
            className="text-[10px] font-black uppercase tracking-[0.22em]"
            style={{ color: accent }}
          >
            {subtitle}
          </p>
          <h3
            className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight"
            style={{ fontFamily: "var(--font-baloo), 'Baloo 2', sans-serif" }}
          >
            {title}
          </h3>
        </div>
      </div>

      {/* Price */}
      <div className="mb-5 pb-5 border-b border-dashed border-[#3D3548]/15">
        {price}
      </div>

      {/* Benefits */}
      <ul className="space-y-2 flex-1 mb-6">
        {benefits.map((b) => (
          <li key={b} className="flex items-start gap-2 text-sm font-bold text-[#3D3548]/85">
            <Check size={16} className="shrink-0 mt-0.5" style={{ color: accent }} />
            {b}
          </li>
        ))}
      </ul>

      {/* CTA */}
      <div className="mt-auto">{cta}</div>
    </div>
  );
}

function PriceLine({
  currency,
  amount,
  suffix,
}: {
  currency: string;
  amount: string;
  suffix: string;
}) {
  return (
    <p className="flex items-baseline gap-1.5 leading-none">
      <span className="text-2xl font-black text-[#3D3548]/60">{currency}</span>
      <span
        className="text-5xl sm:text-6xl font-black text-[#3D3548] tabular-nums tracking-tighter"
        style={{ fontFamily: "var(--font-baloo), 'Baloo 2', sans-serif" }}
      >
        {amount}
      </span>
      <span className="text-sm font-black uppercase tracking-widest text-[#3D3548]/55 ml-1">
        {suffix}
      </span>
    </p>
  );
}

/* ============================================================
 * COMPARISON ROW — 4 highlights of what changes tier-to-tier
 * ============================================================ */
function ComparisonRow() {
  const rows = [
    { icon: <BookOpen size={20} />, label: "Learning modules", free: "18 free", pro: "All 58 unlocked", lifetime: "All 58 unlocked" },
    { icon: <Sparkles size={20} />, label: "AI stories", free: "5 / month", pro: "Unlimited", lifetime: "Unlimited + priority" },
    { icon: <Palette size={20} />, label: "Kid profiles", free: "1", pro: "Up to 5", lifetime: "8 to 20" },
    { icon: <Shield size={20} />, label: "Reports & certificates", free: "View only", pro: "Download + print", lifetime: "Download + print" },
  ];
  return (
    <section className="max-w-5xl mx-auto px-5 py-10 sm:py-16">
      <div className="rounded-3xl bg-white border border-[#3D3548]/10 shadow-lg overflow-hidden">
        <div className="grid grid-cols-4 border-b border-[#3D3548]/10 bg-[#F9F5EB]">
          <div className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-[#3D3548]/55">Feature</div>
          <div className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-[#3D3548]/85 text-center">Free</div>
          <div className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-[#E96479] text-center bg-[#E96479]/5">Pro</div>
          <div className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-[#B8860B] text-center">Lifetime</div>
        </div>
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-4 border-b border-[#3D3548]/5 last:border-0">
            <div className="px-4 py-3.5 text-sm font-black text-[#3D3548] inline-flex items-center gap-2">
              <span className="text-[#7C3AED]">{r.icon}</span>
              {r.label}
            </div>
            <div className="px-4 py-3.5 text-xs font-bold text-[#3D3548]/70 text-center">{r.free}</div>
            <div className="px-4 py-3.5 text-xs font-black text-[#E96479] text-center bg-[#E96479]/5">{r.pro}</div>
            <div className="px-4 py-3.5 text-xs font-black text-[#B8860B] text-center">{r.lifetime}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ============================================================
 * INSTITUTIONAL BANNER
 * ============================================================ */
function InstitutionalBanner() {
  return (
    <section className="max-w-5xl mx-auto px-5 pb-10">
      <div
        className="relative overflow-hidden rounded-3xl p-6 sm:p-10 text-white shadow-2xl"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #4A3D6A 0%, #4D455D 50%, #3D3548 100%)",
        }}
      >
        <div
          className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#B8860B]/25 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-[#7C3AED]/25 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-2">
              <Building2 size={12} />
              For schools & madrasas
            </p>
            <h3
              className="text-2xl sm:text-3xl font-black leading-tight"
              style={{ fontFamily: "var(--font-baloo), 'Baloo 2', sans-serif" }}
            >
              Bring WonderTales to your classroom
            </h3>
            <p className="mt-3 text-sm font-bold text-white/80 leading-relaxed">
              8 to 20 kid profiles, custom onboarding, priority support, and
              invoiced billing. Every request reviewed personally within 2
              business days.
            </p>
          </div>
          <Link
            href="/institutions/apply"
            className="inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-6 py-3.5 rounded-2xl font-black text-sm shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all whitespace-nowrap"
          >
            Request Institutional Lifetime <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
 * FAQ
 * ============================================================ */
function FAQBlock() {
  const faqs = [
    {
      q: "Can I try Pro without a card on file?",
      a: "Yes. Pick the one-time month option — you pay once, get 30 days of Pro, then automatically revert to Free. No card stored, no renewal.",
    },
    {
      q: "What happens to my kids' progress if I downgrade?",
      a: "Everything is preserved. Stories, badges, streaks, quiz scores — all stay on the account. Pro-only content becomes locked but your kid's history and free-tier modules keep working normally.",
    },
    {
      q: "Is my payment safe?",
      a: "We use Stripe for all card handling. Your card details never touch our servers — Stripe handles PCI compliance. See our Safety page for more.",
    },
    {
      q: "How does Lifetime approval work?",
      a: "Fill the request form on /institutions/apply. Our team reviews within 2 business days, sends you a payment link with an agreed price and kid cap, and you activate whenever ready.",
    },
    {
      q: "Are the Islamic and Urdu modules really free?",
      a: "Yes. Cultural content isn't behind a paywall — Kalimas, daily Duas, Iman ke Arkan, Urdu alphabets, Pakistan flag and symbols are all free forever, for every family.",
    },
  ];
  return (
    <section className="max-w-3xl mx-auto px-5 py-10 sm:py-14">
      <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.32em] text-[#7C3AED] mb-3 justify-center w-full">
        <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" aria-hidden />
        Frequently asked
      </p>
      <h2
        className="text-2xl sm:text-3xl font-black text-[#3D3548] text-center leading-tight"
        style={{ fontFamily: "var(--font-baloo), 'Baloo 2', sans-serif" }}
      >
        Questions parents ask us
      </h2>

      <dl className="mt-6 space-y-3">
        {faqs.map((f) => (
          <details
            key={f.q}
            className="group rounded-2xl bg-white border border-[#3D3548]/10 overflow-hidden shadow-sm"
          >
            <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#F9F5EB]">
              <dt className="text-sm sm:text-base font-black text-[#3D3548] leading-snug">
                {f.q}
              </dt>
              <span
                className="w-6 h-6 rounded-full bg-[#3D3548]/10 flex items-center justify-center text-[#3D3548] font-black text-lg group-open:rotate-45 transition-transform"
                aria-hidden
              >
                +
              </span>
            </summary>
            <dd className="px-5 pb-5 pt-1 text-sm font-bold text-[#3D3548]/75 leading-relaxed border-t border-[#3D3548]/10">
              {f.a}
            </dd>
          </details>
        ))}
      </dl>
    </section>
  );
}

/* ============================================================
 * FOOTER CTA
 * ============================================================ */
function FooterCTA() {
  return (
    <section className="max-w-4xl mx-auto px-5 pb-16 sm:pb-24 text-center">
      <div className="relative overflow-hidden rounded-3xl bg-white border-2 border-[#FFD93D] p-8 sm:p-12 shadow-xl">
        <div
          className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-[#FFD93D]/40 blur-3xl"
          aria-hidden
        />
        <p className="text-4xl mb-3" aria-hidden>🎈</p>
        <h3
          className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight"
          style={{ fontFamily: "var(--font-baloo), 'Baloo 2', sans-serif" }}
        >
          Free forever. Start in 30 seconds.
        </h3>
        <p className="mt-3 text-sm sm:text-base font-bold text-[#3D3548]/70 max-w-lg mx-auto">
          Add your first kid, generate their first story, and see if
          WonderTales fits your family — no card needed.
        </p>
        <Link
          href="/auth/signin"
          className="mt-6 inline-flex items-center gap-2 bg-[#3D3548] hover:bg-[#2D2740] text-[#FFD93D] px-7 py-3.5 rounded-2xl font-black text-base shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all"
        >
          Get started free <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
