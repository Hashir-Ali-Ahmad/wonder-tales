"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, CheckCircle2, Clock, Trash2, Sparkles, Cake, Check } from "lucide-react";
import axios from "axios";
import type { Assignment } from "@/types/models";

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
      <div className="py-16 text-center text-[#707070] animate-pulse">Loading child...</div>
    );
  }

  if (!child) {
    return (
      <div className="py-16 text-center">
        <p className="text-[#707070] mb-4">Child not found.</p>
        <Link href="/parent/children" className="text-[#E96479] font-bold hover:underline">
          Back to Manage Kids
        </Link>
      </div>
    );
  }

  const pending = assignments.filter((a) => a.status === "pending");
  const completed = assignments.filter((a) => a.status === "completed");

  return (
    <div className="max-w-4xl mx-auto space-y-5 sm:space-y-8">
      <Link
        href="/parent/children"
        className="inline-flex items-center gap-2 text-[#707070] font-bold hover:text-[#E96479] transition-colors text-sm sm:text-base"
      >
        <ArrowLeft size={18} /> Back to Manage Kids
      </Link>

      {/* Child summary */}
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-[#E5E5E5] flex items-center gap-3 sm:gap-6 min-w-0">
        <div className="w-14 h-14 sm:w-20 sm:h-20 bg-[#FFD93D]/20 rounded-full border-4 border-[#FFD93D] flex items-center justify-center text-2xl sm:text-4xl flex-shrink-0">
          {child.avatar || "👶"}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold text-[#4D455D] truncate">{child.name}</h1>
          <div className="flex flex-wrap gap-x-3 sm:gap-x-6 gap-y-1 mt-1 sm:mt-2 text-xs sm:text-sm font-bold text-[#707070]">
            <span>Level {child.progress?.level || 1}</span>
            <span>{child.progress?.xp || 0} XP</span>
            <span>
              {pending.length} pending · {completed.length} completed
            </span>
          </div>
        </div>
      </div>

      {/* Date of birth — drives the once-a-year birthday takeover on
          the child dashboard. Optional; if blank, no takeover ever
          fires for this kid. Editing it resets the celebrated marker
          so the takeover will fire fresh the next time the date hits. */}
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-[#E5E5E5]">
        <h2 className="text-base sm:text-lg font-bold text-[#4D455D] flex items-center gap-2 mb-1">
          <Cake size={18} className="text-[#E11D48]" />
          Date of Birth
        </h2>
        <p className="text-xs text-[#707070] mb-4">
          {child.name} will see a confetti-and-cake greeting on the kid
          portal on this date each year. Leave blank to skip.
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center sm:flex-wrap gap-2 sm:gap-3">
          <input
            type="date"
            value={dobInput}
            onChange={(e) => setDobInput(e.target.value)}
            max={new Date().toISOString().split("T")[0]}
            className="p-3 rounded-xl border-2 border-[#E5E5E5] focus:border-[#FFD93D] outline-none font-medium text-[#3D3548] w-full sm:w-auto"
          />
          <button
            type="button"
            onClick={saveDob}
            disabled={dobSaving || dobInput === (child.dob || "")}
            className="inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] disabled:bg-[#E5E5E5] disabled:text-[#9CA3AF] disabled:cursor-not-allowed text-white px-5 py-3 rounded-2xl font-bold shadow-sm active:scale-95 transition-all w-full sm:w-auto"
          >
            {dobSaving ? "Saving…" : "Save"}
          </button>
          {dobSavedAt && (
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#16A34A]">
              <Check size={16} /> Saved
            </span>
          )}
          {dobInput && (
            <button
              type="button"
              onClick={() => setDobInput("")}
              disabled={dobSaving}
              className="text-xs font-bold text-[#707070] hover:text-[#3D3548] underline self-start sm:self-auto"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Assignments section */}
      <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-[#E5E5E5]">
        <div className="flex items-start justify-between gap-3 mb-4 sm:mb-6 flex-wrap">
          <h2 className="text-lg sm:text-xl font-bold text-[#4D455D] flex items-center gap-2">
            <Sparkles className="text-[#FFD93D]" size={20} />
            Missions
          </h2>
          {!showForm && (
            pending.length > 0 ? (
              <div className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-2xl bg-[#FFFDD0] border-2 border-[#F5C84B] text-[#3D3548] text-[11px] sm:text-xs font-bold">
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
          <form onSubmit={submit} className="bg-[#FFFDD0] p-6 rounded-2xl mb-6 space-y-4 border-2 border-[#FFD93D]">
            <div>
              <label className="text-xs font-bold text-[#707070] uppercase tracking-wider">
                Module
              </label>
              <select
                value={form.module}
                onChange={(e) => setForm({ ...form, module: e.target.value })}
                className="w-full mt-1 p-3 rounded-xl border-2 border-transparent bg-white focus:border-[#FFD93D] outline-none font-medium"
              >
                {MODULES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.emoji} {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#707070] uppercase tracking-wider">
                Motivational Message
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Finish English Alphabets to earn your badge!"
                maxLength={120}
                required
                className="w-full mt-1 p-3 rounded-xl border-2 border-transparent bg-white focus:border-[#FFD93D] outline-none font-medium"
              />
            </div>
            {error && (
              <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium">{error}</div>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setError(null);
                }}
                className="px-5 py-2 rounded-xl font-bold text-[#707070] hover:bg-white transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="bg-[#E96479] text-white px-6 py-2 rounded-xl font-bold shadow-sm hover:shadow-md transition-all active:scale-95 disabled:opacity-50"
              >
                {creating ? "Assigning..." : "Assign"}
              </button>
            </div>
          </form>
        )}

        {assignments.length === 0 ? (
          <p className="text-center text-[#707070] py-12">
            No missions yet. Click "Assign Mission" to get started!
          </p>
        ) : (
          <div className="space-y-3">
            {pending.map((a) => (
              <div
                key={a._id}
                className="flex items-center gap-3 p-4 bg-[#FFFDD0] rounded-xl border border-[#FFD93D]/30"
              >
                <Clock className="text-[#E96479] flex-shrink-0" size={20} />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#4D455D] truncate">{a.title}</p>
                  <p className="text-xs font-bold text-[#707070] uppercase">{a.module}</p>
                </div>
                <button
                  onClick={() => cancel(a._id)}
                  className="text-[#707070] hover:text-red-500 transition-colors p-1"
                  title="Cancel mission"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            {completed.map((a) => (
              <div
                key={a._id}
                className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200 opacity-75"
              >
                <CheckCircle2 className="text-green-600 flex-shrink-0" size={20} />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#4D455D] truncate line-through">{a.title}</p>
                  <p className="text-xs font-bold text-green-700 uppercase">Completed</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
