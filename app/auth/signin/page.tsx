"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Users,
  User,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Shield,
  Heart,
  Eye,
  BookOpen,
  Star,
  EyeOff,
  Check,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";

/**
 * Sign-in page redesigned as a split-screen experience matching the
 * public landing's aesthetic:
 *   • Left  — animated brand panel (gradient backdrop, aurora owl,
 *             bilingual mark, trust pillars). DESKTOP ONLY (lg+).
 *   • Right — the form, with a compact branded header inside the
 *             same card on phones so the page reads as one unified
 *             surface rather than a floating chip + card sandwich.
 *
 * Registration is intentionally NOT a separate route — parents create
 * the family by signing in with Google (auto-onboards), and kids are
 * added from inside the parent dashboard.
 */
export default function SignIn() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"parent" | "child">("parent");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChildLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });
      if (result?.error) {
        setError("Hmm, that username or password didn't match. Try again!");
      } else {
        router.push("/child/dashboard");
      }
    } catch {
      setError("Something went wrong. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#FFFDD0] flex flex-col lg:flex-row">
      {/* Brand panel — desktop-only. Phones get a compact mascot header
          inside the form card instead, so the whole page is one cohesive
          card and never looks like a stranded chip floating in cream. */}
      <BrandPanel />
      <FormPanel
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        username={username}
        setUsername={setUsername}
        password={password}
        setPassword={setPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        error={error}
        loading={loading}
        handleChildLogin={handleChildLogin}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                  BRAND PANEL (left, desktop only)                  */
/* ------------------------------------------------------------------ */

function BrandPanel() {
  return (
    <aside
      className="relative hidden lg:flex lg:flex-1 lg:min-h-[100dvh] overflow-hidden flex-col justify-between text-white px-10 lg:px-14 py-12"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #E96479 0%, #7C3AED 55%, #3D3548 100%)",
      }}
    >
      <div
        className="absolute inset-0 wt-gradient-shift opacity-50 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(120deg, #FFD93D 0%, transparent 40%, #4D96FF 100%)",
        }}
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 18% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 22%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent), radial-gradient(1.5px 1.5px at 88% 60%, white, transparent), radial-gradient(1px 1px at 12% 65%, white, transparent)",
          backgroundSize: "320px 320px",
        }}
        aria-hidden
      />

      <Link
        href="/"
        className="relative z-10 inline-flex items-center gap-1.5 text-sm font-black uppercase tracking-[0.2em] text-white/85 hover:text-white transition-colors w-fit"
      >
        <ArrowLeft size={14} />
        Home
      </Link>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-4">
        <div className="relative mb-5">
          <div
            className="absolute inset-0 -m-12 rounded-full wt-aurora"
            aria-hidden
          />
          <div className="relative wt-float-y-slow">
            <WonderOwl
              size={160}
              mood="waving"
              className="drop-shadow-2xl"
            />
          </div>
          <span
            className="absolute -top-2 -left-6 w-12 h-12 rounded-2xl bg-[#FFD93D] border-4 border-white shadow-xl flex items-center justify-center wt-float-y rotate-12"
            aria-hidden
          >
            <Star size={18} className="text-[#3D3548] fill-[#3D3548]" />
          </span>
          <span
            className="absolute -bottom-1 -right-7 w-14 h-14 rounded-2xl bg-white border-4 border-[#FFD93D] shadow-xl flex items-center justify-center wt-float-y-slow -rotate-12"
            aria-hidden
          >
            <BookOpen size={20} className="text-[#E96479]" />
          </span>
        </div>

        <h1 className="font-black text-5xl lg:text-6xl tracking-tight text-center leading-[0.95] wt-headline-grad">
          WonderTales
        </h1>
        <p className="mt-3 text-lg lg:text-xl font-bold text-white/90 text-center max-w-md">
          The bilingual learning adventure built for Pakistani families.
        </p>
        <p
          className="mt-2 text-xl text-[#FFD93D] text-center"
          style={{ fontFamily: "var(--font-nastaliq), serif" }}
          dir="rtl"
          lang="ur"
        >
          سیکھنا، کہانیوں کے ساتھ
        </p>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-3 max-w-md">
        <Pillar icon={<Shield size={14} />} label="COPPA safe" />
        <Pillar icon={<Eye size={14} />} label="Eye-friendly" />
        <Pillar icon={<Heart size={14} />} label="Loved by parents" />
      </div>
    </aside>
  );
}

function Pillar({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 rounded-xl px-3 py-2">
      <span className="text-[#FFD93D]">{icon}</span>
      <span className="text-[11px] font-black uppercase tracking-widest text-white/90 truncate">
        {label}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                         FORM PANEL (right)                         */
/* ------------------------------------------------------------------ */

interface FormPanelProps {
  activeTab: "parent" | "child";
  setActiveTab: (t: "parent" | "child") => void;
  username: string;
  setUsername: (s: string) => void;
  password: string;
  setPassword: (s: string) => void;
  showPassword: boolean;
  setShowPassword: (b: boolean) => void;
  error: string;
  loading: boolean;
  handleChildLogin: (e: React.FormEvent) => void;
}

function FormPanel({
  activeTab,
  setActiveTab,
  username,
  setUsername,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  error,
  loading,
  handleChildLogin,
}: FormPanelProps) {
  return (
    <section className="relative lg:flex-1 lg:min-h-[100dvh] flex items-center justify-center px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      {/* Mobile twinkles (cleaner than empty cream space) */}
      <span
        className="lg:hidden absolute top-8 right-6 wt-twinkle pointer-events-none"
        aria-hidden
      >
        <Sparkles size={18} className="text-[#FFD93D]" />
      </span>
      <span
        className="lg:hidden absolute bottom-10 left-8 wt-twinkle pointer-events-none"
        style={{ animationDelay: "1.2s" }}
        aria-hidden
      >
        <Sparkles size={14} className="text-[#E96479]" />
      </span>

      <div className="w-full max-w-md">
        {/* Phone-only "Back to home" — desktop puts it in the brand panel */}
        <Link
          href="/"
          className="lg:hidden inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#707070] hover:text-[#E96479] transition-colors mb-4"
        >
          <ArrowLeft size={12} />
          Home
        </Link>

        {/* Unified card */}
        <div className="relative bg-white rounded-[28px] border border-[#E5E5E5] shadow-[0_24px_60px_-20px_rgba(61,53,72,0.25)] overflow-hidden">
          {/* Phone-only compact mascot header — gives the card identity
              without a stranded "WELCOME BACK" chip floating in cream. */}
          <div className="lg:hidden relative px-6 pt-6 pb-5 text-center bg-gradient-to-br from-[#FFD93D]/30 via-white to-[#E96479]/10 border-b border-[#F0F0F0]">
            <div className="relative inline-block">
              <div
                className="absolute inset-0 -m-4 rounded-full wt-aurora opacity-60"
                aria-hidden
              />
              <div className="relative wt-float-y-slow">
                <WonderOwl size={72} mood="waving" />
              </div>
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight wt-headline-grad inline-block">
              WonderTales
            </h1>
            <p
              className="mt-1 text-base sm:text-lg text-[#7C3AED]"
              style={{ fontFamily: "var(--font-nastaliq), serif" }}
              dir="rtl"
              lang="ur"
            >
              سیکھنا، کہانیوں کے ساتھ
            </p>
          </div>

          {/* Card body */}
          <div className="p-5 sm:p-7">
            <div className="hidden lg:block mb-6">
              <p className="inline-flex items-center gap-1.5 bg-[#FFFDD0] border border-[#FFD93D] rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#3D3548] mb-3">
                <span className="w-1.5 h-1.5 bg-[#5C8A60] rounded-full animate-pulse" />
                Welcome back
              </p>
              <h2 className="text-3xl lg:text-4xl font-black text-[#3D3548] leading-tight tracking-tight">
                Sign in to{" "}
                <span className="text-[#E96479]">WonderTales</span>
              </h2>
              <p className="mt-2 text-sm font-bold text-[#707070]">
                Pick who&apos;s signing in — parent or kid.
              </p>
            </div>

            {/* Mobile header (smaller, no chip — the mascot panel above
                already establishes the brand) */}
            <div className="lg:hidden mb-5 text-center">
              <h2 className="text-xl sm:text-2xl font-black text-[#3D3548] leading-tight">
                Sign in to continue
              </h2>
              <p className="mt-1 text-xs sm:text-sm font-bold text-[#707070]">
                Pick who&apos;s signing in — parent or kid.
              </p>
            </div>

            {/* Segmented tabs — now with left-1 baseline so the sliding
                pill has an explicit origin. Without it, the absolute
                element's position was undefined and the active label
                disappeared on render. */}
            <div
              role="tablist"
              aria-label="Sign-in type"
              className="relative flex bg-[#F5F5F5] p-1 rounded-2xl mb-5 sm:mb-6"
            >
              <span
                aria-hidden
                className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl bg-[#3D3548] transition-transform duration-300 ease-out shadow-md"
                style={{
                  transform:
                    activeTab === "parent"
                      ? "translateX(0)"
                      : "translateX(calc(100% + 4px))",
                }}
              />
              <button
                role="tab"
                type="button"
                aria-selected={activeTab === "parent"}
                onClick={() => setActiveTab("parent")}
                className={`relative z-10 flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-black transition-colors ${
                  activeTab === "parent" ? "text-white" : "text-[#707070]"
                }`}
              >
                <Users size={16} />
                Parent
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={activeTab === "child"}
                onClick={() => setActiveTab("child")}
                className={`relative z-10 flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-black transition-colors ${
                  activeTab === "child" ? "text-white" : "text-[#707070]"
                }`}
              >
                <User size={16} />
                Kid
              </button>
            </div>

            {activeTab === "parent" ? (
              <ParentPanel />
            ) : (
              <ChildPanel
                username={username}
                setUsername={setUsername}
                password={password}
                setPassword={setPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                error={error}
                loading={loading}
                handleChildLogin={handleChildLogin}
              />
            )}
          </div>
        </div>

        {/* Footer note */}
        <p className="mt-5 text-center text-[11px] sm:text-xs font-bold text-[#707070] px-2">
          By continuing you agree to our{" "}
          <Link
            href="/safety"
            className="text-[#E96479] underline decoration-2 underline-offset-2"
          >
            kid-safety policy
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*                          PARENT PANEL                              */
/* ------------------------------------------------------------------ */

function ParentPanel() {
  return (
    <div>
      <p className="text-sm sm:text-base font-bold text-[#3D3548] mb-1 leading-snug">
        Manage your family from one dashboard.
      </p>
      <p className="text-xs sm:text-sm text-[#707070] mb-5 leading-relaxed">
        See live activity, control screen time, and add kid accounts — all
        with one Google sign-in. Nothing to remember.
      </p>

      <button
        onClick={() => signIn("google", { callbackUrl: "/parent/dashboard" })}
        className="group relative w-full flex items-center justify-center gap-3 bg-white border-2 border-[#3D3548] hover:border-[#E96479] text-[#3D3548] py-3.5 px-4 rounded-2xl transition-all font-black text-sm sm:text-base shadow-md hover:shadow-xl active:scale-[0.98]"
      >
        <GoogleMark />
        Continue with Google
        <ArrowRight
          size={18}
          className="text-[#E96479] group-hover:translate-x-1 transition-transform"
        />
      </button>

      <ul className="mt-5 space-y-2.5">
        <Bullet>One tap to sign in, no password to forget.</Bullet>
        <Bullet>No ads, no tracking, no data sold — ever.</Bullet>
        <Bullet>Add kid accounts inside, with their own usernames.</Bullet>
      </ul>

      <p className="mt-5 pt-4 border-t border-[#F0F0F0] text-center text-[11px] sm:text-xs font-bold text-[#707070]">
        New here? Just sign in — your account auto-creates.
      </p>
    </div>
  );
}

function GoogleMark() {
  // Inline-SVG Google G — no external favicon fetch, no flash on load.
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6 8-11.3 8a12 12 0 1 1 7.9-21.1l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3a12 12 0 0 1-17.9-6.3l-6.6 5.1A20 20 0 0 0 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4 5.5l6.3 5.3c4.5-4.2 7.4-10.4 7.4-17.3 0-1.2-.1-2.4-.4-3z"
      />
    </svg>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-0.5 w-4 h-4 rounded-full bg-[#5C8A60]/15 flex items-center justify-center flex-shrink-0">
        <Check size={11} className="text-[#5C8A60]" strokeWidth={3} />
      </span>
      <span className="text-xs sm:text-sm font-bold text-[#3D3548]/90 leading-snug">
        {children}
      </span>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/*                           CHILD PANEL                              */
/* ------------------------------------------------------------------ */

interface ChildPanelProps {
  username: string;
  setUsername: (s: string) => void;
  password: string;
  setPassword: (s: string) => void;
  showPassword: boolean;
  setShowPassword: (b: boolean) => void;
  error: string;
  loading: boolean;
  handleChildLogin: (e: React.FormEvent) => void;
}

function ChildPanel({
  username,
  setUsername,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  error,
  loading,
  handleChildLogin,
}: ChildPanelProps) {
  return (
    <form onSubmit={handleChildLogin} className="space-y-4">
      <p className="text-sm sm:text-base font-bold text-[#3D3548] leading-snug">
        Hello, brave adventurer!{" "}
        <span className="text-[#E96479]">Let&apos;s sign you in.</span>
      </p>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 p-3 bg-red-50 border-2 border-red-200 text-red-700 rounded-2xl text-xs sm:text-sm font-bold"
        >
          <span className="text-base leading-none mt-0.5">😟</span>
          <span className="flex-1">{error}</span>
        </div>
      )}

      <Field
        id="kid-username"
        label="Username"
        icon={<User size={18} />}
        placeholder="sarah_star123"
        value={username}
        onChange={setUsername}
        autoComplete="username"
        type="text"
      />

      <Field
        id="kid-password"
        label="Password"
        icon={<Lock size={18} />}
        placeholder="•••••••"
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
        type={showPassword ? "text" : "password"}
        trailing={
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="text-[#707070] hover:text-[#E96479] transition-colors"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        }
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#E96479] hover:bg-[#D85368] disabled:opacity-70 disabled:cursor-not-allowed text-white py-3.5 px-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 shadow-lg shadow-[#E96479]/30 active:scale-[0.98] transition-all"
      >
        {loading ? (
          <>
            <Sparkles size={18} className="animate-spin" />
            Casting spell...
          </>
        ) : (
          <>
            Begin the Adventure
            <ArrowRight size={18} />
          </>
        )}
      </button>

      <p className="text-center text-[11px] sm:text-xs font-bold text-[#707070]">
        No account yet? Ask a parent — they create it from their dashboard.
      </p>
    </form>
  );
}

interface FieldProps {
  id: string;
  label: string;
  icon: React.ReactNode;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  trailing?: React.ReactNode;
}

function Field({
  id,
  label,
  icon,
  placeholder,
  value,
  onChange,
  type = "text",
  autoComplete,
  trailing,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[10px] sm:text-xs font-black text-[#3D3548] mb-1.5 ml-1 uppercase tracking-[0.2em]"
      >
        {label}
      </label>
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#707070]">
          {icon}
        </span>
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          autoComplete={autoComplete}
          className={`w-full pl-11 ${trailing ? "pr-11" : "pr-3"} py-3 bg-[#FFFDD0] border-2 border-transparent focus:border-[#FFD93D] focus:bg-white rounded-2xl outline-none font-bold text-sm sm:text-base text-[#3D3548] placeholder:text-[#A0A0A0] placeholder:font-medium transition-all`}
        />
        {trailing && (
          <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center">
            {trailing}
          </span>
        )}
      </div>
    </div>
  );
}
