"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  Sparkles,
  Cake,
  Check,
  Star,
  Trophy,
  X,
  FileText,
} from "lucide-react";
import axios from "axios";
import type { Assignment } from "@/types/models";
import ParentPageHero from "@/components/parent/ParentPageHero";
import ThemedSelect from "@/components/ThemedSelect";
import ThemedDatePicker from "@/components/ThemedDatePicker";

interface AssignmentWithId extends Assignment {
  _id: string;
}

const MODULES = [
  { value: "alphabets/english", label: "English Alphabets", emoji: "🔤" },
  { value: "alphabets/urdu", label: "Urdu Alphabets", emoji: "📖" },
  { value: "numbers", label: "Numbers", emoji: "🔢" },
  { value: "quiz/english_alphabet", label: "English Quiz", emoji: "⭐" },
  { value: "quiz/urdu_alphabet", label: "Urdu Quiz", emoji: "🌟" },
  { value: "quiz/numbers", label: "Numbers Quiz", emoji: "✨" },
  { value: "stories", label: "Create a Story", emoji: "📚" },
];

export default function ChildDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [child, setChild] = useState<{ name: string; avatar?: string; dob?: string; progress?: { xp?: number; level?: number } } | null>(null);
  const [assignments, setAssignments] = useState<AssignmentWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ module: MODULES[0].value, title: "" });
  const [showForm, setShowForm] = useState(false);
  // DOB editor — local input that syncs from the loaded child, then
  // a one-shot Save flips the `dobSaving` flag and a toast appears.
  const [dobInput, setDobInput] = useState<string>("");
  const [dobSaving, setDobSaving] = useState(false);
  const [dobSavedAt, setDobSavedAt] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [childRes, assignRes] = await Promise.all([
        axios.get("/api/child"),
        axios.get(`/api/child/${id}/assignments`),
      ]);
      const match = childRes.data.find((c: { _id: string }) => c._id === id);
      setChild(match || null);
      setDobInput(match?.dob || "");
      setAssignments(assignRes.data.assignments || []);
    } catch {
      setError("Failed to load child details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      await axios.post(`/api/child/${id}/assignments`, form);
      setForm({ module: MODULES[0].value, title: "" });
      setShowForm(false);
      await load();
    } catch (e) {
      const axiosErr = e as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || "Failed to create assignment");
    } finally {
      setCreating(false);
    }
  };

  const cancel = async (assignmentId: string) => {
    await axios.delete(`/api/child/assignments/${assignmentId}`);
    setAssignments((prev) => prev.filter((a) => a._id !== assignmentId));
  };

  const saveDob = async () => {
    if (dobSaving) return;
    // Allow empty (clear) OR strict YYYY-MM-DD.
    if (dobInput !== "" && !/^\d{4}-\d{2}-\d{2}$/.test(dobInput)) {
      setError("Date of birth must be in YYYY-MM-DD format.");
      return;
    }
    setDobSaving(true);
    setError(null);
    try {
      await axios.patch(`/api/child/${id}`, { dob: dobInput });
      setChild((c) => (c ? { ...c, dob: dobInput } : c));
      setDobSavedAt(Date.now());
      window.setTimeout(() => setDobSavedAt(null), 2400);
    } catch (e) {
      const axiosErr = e as { response?: { data?: { error?: string } } };
      setError(axiosErr.response?.data?.error || "Failed to save date of birth.");
    } finally {
      setDobSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6 min-w-0">
        {/* Hero placeholder */}
        <div className="wt-card p-6 sm:p-8 min-w-0 animate-pulse">
          <div className="h-4 bg-white/12 rounded w-32 mb-3" />
          <div className="h-8 bg-white/15 rounded w-1/2 mb-2" />
          <div className="h-4 bg-white/8 rounded w-3/4" />
        </div>
        {/* Content placeholder rows */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="wt-card p-4 sm:p-5 animate-pulse min-w-0">
              <div className="h-4 bg-white/12 rounded w-2/5 mb-3" />
              <div className="h-3 bg-white/8 rounded w-full mb-1.5" />
              <div className="h-3 bg-white/8 rounded w-4/5" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!child) {
    return (
      <div className="py-16 text-center">
        <p className="text-white/65 mb-4">Child not found.</p>
        <Link href="/parent/children" className="text-[#E96479] font-bold hover:underline">
          Back to Manage Kids
        </Link>
      </div>
    );
  }

  const pending = assignments.filter((a) => a.status === "pending");
  const completed = assignments.filter((a) => a.status === "completed");

  return (
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      <Link
        href="/parent/children"
        className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur border border-white/15 px-3 py-2 rounded-2xl hover:bg-white/15 hover:border-[#FFD93D]/40 transition-all active:scale-95 text-white font-black text-xs sm:text-sm w-fit"
      >
        <ArrowLeft size={14} /> Back to Manage Kids
      </Link>

      <ParentPageHero
        eyebrow={
          <>
            <Star size={11} fill="currentColor" /> Level{" "}
            {child.progress?.level || 1}
          </>
        }
        title={`Hi from ${child.name}`}
        urdu="پروفائل کا جائزہ"
        description={`${child.progress?.xp || 0} XP earned · ${pending.length} mission${
          pending.length === 1 ? "" : "s"
        } pending · ${completed.length} completed`}
        gradient="linear-gradient(135deg, #3D4D6A 0%, #4D455D 50%, #3D3548 100%)"
        actions={
          <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur border border-white/25 rounded-2xl px-4 py-3">
            <span
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/25 flex items-center justify-center text-2xl sm:text-3xl shrink-0"
              aria-hidden
            >
              {child.avatar || "👶"}
            </span>
            <div className="text-white text-left min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/80">
                Progress
              </p>
              <p className="font-black text-base sm:text-lg tabular-nums leading-tight">
                {child.progress?.xp || 0} XP
              </p>
              <div className="flex items-center gap-2 mt-1 text-[10px] font-black uppercase tracking-widest text-white/80">
                <Trophy size={11} /> L{child.progress?.level || 1}
              </div>
            </div>
          </div>
        }
      />

      {/* Monthly report CTA — printable PDF parents can email to family */}
      <Link
        href={`/parent/report/${id}`}
        className="wt-card group relative overflow-hidden p-4 sm:p-5 flex items-center justify-between gap-3 hover:-translate-y-0.5 hover:shadow-xl transition-all"
      >
        <span
          className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#FFD93D] via-[#FF9F66] to-[#E96479]"
          aria-hidden
        />
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-[#FFD93D]/25 text-[#FFD93D] border border-[#FFD93D]/40 flex items-center justify-center shrink-0">
            <FileText size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#FFD93D]">
              New · Monthly report
            </p>
            <p className="font-black text-white text-sm sm:text-base leading-tight">
              {child.name}&apos;s progress on one printable page
            </p>
            <p className="text-[11px] sm:text-xs font-bold text-white/65 leading-tight mt-0.5">
              XP, streak, badges, modules · A4 landscape, save as PDF
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 bg-[#FFD93D] text-[#2D2740] px-3 py-1.5 rounded-full font-black text-xs shadow group-hover:-translate-x-0.5 transition-transform shrink-0">
          Open report
          <ArrowRight size={12} />
        </span>
      </Link>

      {/* Date of birth — drives the once-a-year birthday takeover */}
      <div className="wt-card relative overflow-hidden p-4 sm:p-6 md:p-8">
        <span
          className="absolute top-0 left-0 right-0 h-0.5 bg-[#E11D48]"
          aria-hidden
        />
        <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2 mb-1">
          <span className="w-9 h-9 rounded-xl bg-[#E11D48]/25 text-[#FF99A8] border border-[#E11D48]/40 flex items-center justify-center shrink-0">
            <Cake size={18} />
          </span>
          Date of Birth
        </h2>
        <p className="text-xs sm:text-sm font-bold text-white/65 mb-4 leading-relaxed">
          {child.name} will see a confetti-and-cake greeting on the kid portal
          on this date each year. Leave blank to skip.
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center sm:flex-wrap gap-2 sm:gap-3">
          <ThemedDatePicker
            value={dobInput}
            onChange={setDobInput}
            max={new Date().toISOString().split("T")[0]}
            placeholder="Pick a birthday"
            ariaLabel="Date of birth"
            className="w-full sm:w-[220px]"
          />
          <button
            type="button"
            onClick={saveDob}
            disabled={dobSaving}
            className="inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] disabled:opacity-80 disabled:cursor-wait text-[#2D2740] px-5 py-3 rounded-2xl font-black shadow-lg shadow-[#FFD93D]/30 hover:-translate-y-0.5 active:scale-95 transition-all w-full sm:w-auto"
          >
            {dobSaving ? "Saving…" : "Save"}
          </button>
          {dobSavedAt && (
            <span className="inline-flex items-center gap-1.5 text-sm font-black text-[#34D399]">
              <Check size={16} /> Saved
            </span>
          )}
          {dobInput && (
            <button
              type="button"
              onClick={() => setDobInput("")}
              disabled={dobSaving}
              className="inline-flex items-center justify-center gap-1.5 bg-white/8 border border-white/15 text-white font-black text-xs px-4 py-2.5 rounded-2xl hover:bg-white/15 hover:border-white/25 active:scale-95 transition-all w-full sm:w-auto"
            >
              <X size={14} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Assignments section */}
      <div className="wt-card relative overflow-hidden p-4 sm:p-6 md:p-8">
        <span
          className="absolute top-0 left-0 right-0 h-0.5 bg-[#FFD93D]"
          aria-hidden
        />
        <div className="flex items-start justify-between gap-3 mb-4 sm:mb-6 flex-wrap">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="text-[#FFD93D]" size={20} />
            Missions
          </h2>
          {!showForm && (
            pending.length > 0 ? (
              <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-2xl bg-white/10 border-2 border-[#F5C84B] text-white text-[11px] sm:text-xs font-bold">
                <Sparkles size={14} className="text-[#D9536C] flex-shrink-0" />
                <span>One mission at a time — wait for it to be completed</span>
              </div>
            ) : (
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 bg-[#E96479] text-white px-4 py-2.5 rounded-2xl font-bold shadow-sm hover:shadow-md transition-all active:scale-95 text-sm whitespace-nowrap"
              >
                <Plus size={18} /> Assign Mission
              </button>
            )
          )}
        </div>

        {showForm && (
          <form onSubmit={submit} className="bg-white/10 p-6 rounded-2xl mb-6 space-y-4 border-2 border-[#FFD93D]">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-white uppercase tracking-[0.18em] ml-1">
                Module
              </label>
              <ThemedSelect
                ariaLabel="Mission module"
                value={form.module}
                onChange={(v) => setForm({ ...form, module: v })}
                options={MODULES.map((m) => ({
                  value: m.value,
                  label: m.label,
                  prefix: m.emoji,
                }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-white uppercase tracking-[0.18em] ml-1">
                Motivational message
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Finish English Alphabets to earn your badge!"
                maxLength={120}
                required
                className="wt-input"
              />
            </div>
            {error && (
              <div className="p-3 bg-red-500/15 border border-red-400/40 text-red-200 rounded-2xl text-sm font-bold">
                {error}
              </div>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setError(null);
                }}
                className="px-5 py-3 rounded-2xl font-black text-white/65 hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="bg-[#E96479] hover:bg-[#D85368] text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-[#E96479]/30 hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-60"
              >
                {creating ? "Assigning..." : "Assign"}
              </button>
            </div>
          </form>
        )}

        {assignments.length === 0 ? (
          <p className="text-center text-white/65 py-12 font-bold">
            No missions yet. Click &ldquo;Assign Mission&rdquo; to get started!
          </p>
        ) : (
          <div className="space-y-2.5">
            {pending.map((a) => (
              <div
                key={a._id}
                className="flex items-center gap-3 p-4 bg-[#FFD93D]/12 rounded-xl border border-[#FFD93D]/35"
              >
                <span
                  className="w-9 h-9 rounded-xl bg-[#FFD93D]/25 text-[#FFD93D] border border-[#FFD93D]/40 flex items-center justify-center shrink-0"
                  aria-hidden
                >
                  <Clock size={18} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-white truncate">{a.title}</p>
                  <p className="text-[10px] font-black text-[#FFD93D] uppercase tracking-widest mt-0.5">
                    Pending · {a.module}
                  </p>
                </div>
                <button
                  onClick={() => cancel(a._id)}
                  className="w-9 h-9 rounded-xl text-white/55 hover:text-red-300 hover:bg-red-500/200/20 transition-colors flex items-center justify-center"
                  title="Cancel mission"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {completed.map((a) => (
              <div
                key={a._id}
                className="flex items-center gap-3 p-4 bg-[#34D399]/10 rounded-xl border border-[#34D399]/30"
              >
                <span
                  className="w-9 h-9 rounded-xl bg-[#34D399]/25 text-[#34D399] border border-[#34D399]/40 flex items-center justify-center shrink-0"
                  aria-hidden
                >
                  <CheckCircle2 size={18} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-white truncate line-through decoration-[#34D399]/60">
                    {a.title}
                  </p>
                  <p className="text-[10px] font-black text-[#34D399] uppercase tracking-widest mt-0.5">
                    Completed
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
