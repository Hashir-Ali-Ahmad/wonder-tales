"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Plus,
  User,
  Lock,
  Trash2,
  Smile,
  ShieldCheck,
  AlertTriangle,
  Target,
  Users,
  FileText,
} from "lucide-react";
import SearchField from "@/components/ui/SearchField";
import axios from "axios";
import Link from "next/link";
import AvatarBuilder from "@/components/AvatarBuilder";
import AvatarDisplay from "@/components/AvatarDisplay";
import ParentPageHero from "@/components/parent/ParentPageHero";
import PlanCoverageBanner from "@/components/parent/PlanCoverageBanner";
import Pagination from "@/components/ui/Pagination";
import { SkeletonListDark } from "@/components/Skeleton";

const PAGE_SIZE = 8;

export default function ChildrenPage() {
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    avatar: "🎨",
  });
  const [error, setError] = useState("");

  // Filter + paginate in memory — even at the busiest end of the
  // dashboard a single parent rarely has more than a handful of kids.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return children;
    return children.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.username?.toLowerCase().includes(q),
    );
  }, [children, search]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (page > maxPage) setPage(1);
  }, [filtered.length, page]);

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const fetchChildren = async () => {
    try {
      const { data } = await axios.get("/api/child");
      setChildren(data);
    } catch (err) {
      console.error("Failed to fetch children", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await axios.post("/api/child", formData);
      setIsAdding(false);
      setFormData({ name: "", username: "", password: "", avatar: "🎨" });
      fetchChildren();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create child account");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await axios.delete(`/api/child/${deleteTarget._id}`);
      setDeleteTarget(null);
      fetchChildren();
    } catch (err) {
      console.error("Failed to delete child", err);
    } finally {
      setDeleting(false);
    }
  };

  const avatars = ["🎨", "🚀", "🐱", "🦁", "🦖", "🦄", "⚽", "🍦"];

  return (
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      <ParentPageHero
        eyebrow={
          <>
            <Users size={11} /> {children.length}{" "}
            {children.length === 1 ? "child" : "children"}
          </>
        }
        title="Family"
        accent="Management"
        urdu="خاندان کا انتظام"
        description="Create kid accounts, assign missions, and review each child's progress."
        gradient="linear-gradient(135deg, #5C4855 0%, #4D455D 50%, #3D3548 100%)"
        actions={
          !isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className="group inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-5 py-3 rounded-2xl font-black text-sm shadow-md transition-all active:scale-95 whitespace-nowrap"
            >
              <Plus size={16} />
              Add a child
            </button>
          )
        }
      />

      {/* Plan coverage — makes it explicit that upgrading covers every
          kid at once, and shows how many profile slots are left. */}
      {!loading && <PlanCoverageBanner kidCount={children.length} />}

      {isAdding && (
        <div className="wt-card relative overflow-hidden p-4 sm:p-6 md:p-8 animate-in fade-in slide-in-from-top-4 duration-300">
          <span
            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FFD93D] via-[#FF9F66] to-[#E96479]"
            aria-hidden
          />
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-10 h-10 bg-[#FFD93D] rounded-xl flex items-center justify-center text-[#E96479] shrink-0 shadow-md">
              <ShieldCheck size={20} />
            </div>
            <h2 className="text-base sm:text-xl font-black text-white">
              Create new child profile
            </h2>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
          >
            {error && (
              <div className="md:col-span-2 p-3 bg-red-500/15 border border-red-400/40 text-red-200 rounded-2xl text-sm font-bold">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-white uppercase tracking-[0.18em] ml-1">
                Kid&apos;s real name
              </label>
              <div className="relative">
                <Smile
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="e.g. Sarah"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="wt-input pl-11"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-white uppercase tracking-[0.18em] ml-1">
                Magical username
              </label>
              <div className="relative">
                <User
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="sarah_star123"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      username: e.target.value
                        .toLowerCase()
                        .replace(/\s/g, ""),
                    })
                  }
                  minLength={3}
                  maxLength={20}
                  pattern="[a-z0-9_]+"
                  className="wt-input pl-11"
                  required
                  aria-describedby="username-hint"
                />
              </div>
              <p
                id="username-hint"
                className="text-[11px] font-bold text-white/45 ml-1"
              >
                3–20 characters, lowercase letters, numbers, underscore
                {formData.username.length > 0 &&
                  formData.username.length < 3 && (
                    <span className="text-red-500 font-black">
                      {" "}
                      · too short
                    </span>
                  )}
                {formData.username.length >= 3 && (
                  <span className="text-green-600 font-black">
                    {" "}
                    ✓ looks good
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-white uppercase tracking-[0.18em] ml-1">
                Simple password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45"
                  size={18}
                />
                <input
                  type="password"
                  placeholder="Secret magic word"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="wt-input pl-11"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="text-[10px] font-black text-white uppercase tracking-[0.18em] ml-1">
                Kid&apos;s avatar
              </label>
              <AvatarBuilder
                initialValue={formData.avatar}
                onSelect={(val) => setFormData({ ...formData, avatar: val })}
              />
            </div>

            <div className="md:col-span-2 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 mt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-6 py-3 rounded-2xl font-black text-white/65 hover:bg-white/10 transition-all w-full sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#E96479] hover:bg-[#D85368] text-white px-6 sm:px-8 py-3 rounded-2xl font-black shadow-lg shadow-[#E96479]/30 hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-60 w-full sm:w-auto"
              >
                {loading ? "Creating..." : "Create account"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search bar — only shows if there's more than a page worth */}
      {!loading && children.length > PAGE_SIZE && (
        <div className="flex items-center gap-3 flex-wrap">
          <SearchField
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search by name or username..."
            label="Search children"
            className="flex-1 min-w-[200px]"
          />
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/8 border border-white/12 text-white/75 whitespace-nowrap">
            {filtered.length}{" "}
            {filtered.length === 1 ? "match" : "matches"}
          </span>
        </div>
      )}

      {/* Children List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {loading && !isAdding && (
          <div className="md:col-span-2">
            <SkeletonListDark count={4} />
          </div>
        )}

        {!loading && children.length === 0 && !isAdding && (
          <div className="md:col-span-2 wt-card relative overflow-hidden p-6 sm:p-10 text-center">
            {/* Soft golden glow blob behind the empty-state mascot */}
            <div
              className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-[#FFD93D]/20 blur-3xl pointer-events-none"
              aria-hidden
            />
            <div className="relative">
              {/* Owl avatar disc — same visual language as the dashboard
                  empty state so the two surfaces feel like one journey. */}
              <div
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#FFD93D]/20 backdrop-blur border-2 border-[#FFD93D]/50 flex items-center justify-center text-5xl sm:text-6xl mx-auto mb-4 shadow-lg"
                aria-hidden
              >
                🦉
              </div>
              <p className="inline-flex items-center gap-1.5 bg-[#FFD93D]/20 text-[#FFD93D] px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] mb-3 border border-[#FFD93D]/40">
                ★ Family setup
              </p>
              <h3 className="font-black text-white text-xl sm:text-2xl leading-tight">
                Your family is about to start
              </h3>
              <p className="text-sm sm:text-base font-bold text-white/65 mt-2 max-w-md mx-auto leading-relaxed">
                Add your first kid&apos;s profile to give them their own
                bilingual story shelf, screen-time guardrails, and a
                progress dashboard you can check from anywhere.
              </p>

              {/* Three things this kid is about to unlock */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-6 max-w-md mx-auto">
                {[
                  { emoji: "📚", label: "Stories" },
                  { emoji: "🦉", label: "Wonder" },
                  { emoji: "🏆", label: "Badges" },
                ].map((it) => (
                  <div
                    key={it.label}
                    className="bg-white/8 border border-white/15 rounded-2xl p-2.5 sm:p-3 text-center"
                  >
                    <div className="text-2xl sm:text-3xl mb-0.5" aria-hidden>
                      {it.emoji}
                    </div>
                    <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-white/80">
                      {it.label}
                    </p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setIsAdding(true)}
                className="mt-6 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-7 py-3.5 rounded-2xl font-black text-sm sm:text-base shadow-lg shadow-[#FFD93D]/40 hover:-translate-y-0.5 active:scale-95 transition-all"
              >
                <Plus size={18} /> Add your first kid
              </button>
              <p className="text-[10px] sm:text-[11px] font-bold text-white/45 mt-3">
                Takes under a minute · No card needed
              </p>
            </div>
          </div>
        )}

        {!loading && children.length > 0 && filtered.length === 0 && (
          <div className="md:col-span-2 py-12 text-center wt-card">
            <p className="font-black text-white">No matches.</p>
            <p className="text-sm font-bold text-white/65 mt-1">
              Try a different name or username.
            </p>
          </div>
        )}

        {pageItems.map((child) => (
          <div
            key={child._id}
            className="wt-card relative overflow-hidden p-4 sm:p-6 flex items-center gap-3 sm:gap-5 hover:-translate-y-0.5 hover:shadow-xl transition-all group min-w-0"
          >
            <span
              className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#FFD93D] via-[#FF9F66] to-[#E96479]"
              aria-hidden
            />
            <AvatarDisplay avatar={child.avatar} size="lg" className="group-hover:rotate-12 transition-transform flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl font-bold text-white truncate">{child.name}</h3>
              <p className="text-xs sm:text-sm font-bold text-red-ink mt-1 truncate">@{child.username}</p>
              <div className="flex gap-3 sm:gap-4 mt-3 flex-wrap">
                 <div className="text-center">
                    <p className="text-[10px] font-bold text-white/45 uppercase">Level</p>
                    <p className="text-sm font-bold text-white">{child.progress?.level || 1}</p>
                 </div>
                 <div className="text-center">
                    <p className="text-[10px] font-bold text-white/45 uppercase">XP</p>
                    <p className="text-sm font-bold text-white">{child.progress?.xp || 0}</p>
                 </div>
                 <div className="text-center border-l pl-3 sm:pl-4">
                    <p className="text-[10px] font-bold text-white/45 uppercase">Status</p>
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                 </div>
              </div>
            </div>
            <div className="flex flex-col gap-1 sm:gap-2 flex-shrink-0">
              <Link
                href={`/parent/children/${child._id}`}
                aria-label={`Open ${child.name}'s profile`}
                className="p-2.5 rounded-xl text-white/65 hover:text-[#E96479] hover:bg-[#FFF6F8] transition-colors flex items-center justify-center"
                title="Assign mission & view details"
              >
                <Target size={20} />
              </Link>
              <Link
                href={`/parent/report/${child._id}`}
                aria-label={`Print monthly report for ${child.name}`}
                className="p-2.5 rounded-xl text-white/65 hover:text-[#FFD93D] hover:bg-[#FFD93D]/15 transition-colors flex items-center justify-center"
                title="Monthly report (print/save as PDF)"
              >
                <FileText size={20} />
              </Link>
              <button
                onClick={() => setDeleteTarget(child)}
                aria-label={`Remove ${child.name}`}
                className="p-2.5 rounded-xl text-white/65 hover:text-red-500 hover:bg-red-500/20 transition-colors flex items-center justify-center"
                title="Remove child"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination — wrapped in a wt-card so it shares the dark glass
          surface of the rest of the dashboard. */}
      {!loading && filtered.length > PAGE_SIZE && (
        <div className="wt-card overflow-hidden">
          <Pagination
            page={page}
            totalPages={Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))}
            total={filtered.length}
            pageSize={PAGE_SIZE}
            onChange={setPage}
            itemLabel="kid profiles"
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-kid-title"
          onClick={() => !deleting && setDeleteTarget(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !deleting) setDeleteTarget(null);
          }}
          className="fixed inset-0 bg-[#1a1523]/70 backdrop-blur-md z-[100] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="wt-card relative overflow-hidden p-6 sm:p-8 max-w-md w-full text-center"
            style={{
              boxShadow:
                "0 30px 60px -20px rgba(0,0,0,0.55), 0 8px 16px -4px rgba(0,0,0,0.3), 0 0 0 1px rgba(239,68,68,0.15) inset",
            }}
          >
            {/* Top accent stripe with gradient */}
            <span
              className="absolute top-0 left-0 right-0 h-1"
              style={{
                background:
                  "linear-gradient(90deg, #DC2626 0%, #EF4444 50%, #DC2626 100%)",
              }}
              aria-hidden
            />
            {/* Ambient red glow behind the icon */}
            <span
              className="absolute -top-16 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full bg-red-500/15 blur-3xl pointer-events-none"
              aria-hidden
            />

            <div className="relative">
              <div className="w-16 h-16 bg-red-500/20 border-2 border-red-400/50 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <AlertTriangle size={30} className="text-red-400" />
              </div>
              <p className="inline-flex items-center gap-1.5 bg-red-500/15 text-red-300 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.22em] mb-2 border border-red-400/30">
                Permanent action
              </p>
              <h3
                id="delete-kid-title"
                className="text-xl sm:text-2xl font-black text-white leading-tight"
              >
                Remove {deleteTarget.name}?
              </h3>
              <p className="text-sm font-bold text-white/70 mt-2.5 max-w-sm mx-auto leading-relaxed">
                This will permanently delete{" "}
                <strong className="text-white">{deleteTarget.name}</strong>&apos;s
                profile and every story they created. This cannot be undone.
              </p>

              <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 justify-center mt-6">
                <button
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="px-6 py-3 rounded-2xl font-black text-white/80 bg-white/8 border border-white/15 hover:bg-white/15 hover:text-white transition-all w-full sm:w-auto active:scale-95 disabled:opacity-50"
                >
                  Keep {deleteTarget.name}
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-red-500/30 hover:-translate-y-0.5 transition-all active:scale-95 disabled:opacity-60 w-full sm:w-auto"
                >
                  {deleting ? (
                    <>Deleting…</>
                  ) : (
                    <>
                      <Trash2 size={16} /> Delete forever
                    </>
                  )}
                </button>
              </div>
              <p className="text-[10px] font-bold text-white/40 mt-4">
                Press <kbd className="bg-white/10 border border-white/15 rounded px-1.5 py-0.5 text-[9px]">Esc</kbd> or click outside to cancel
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
