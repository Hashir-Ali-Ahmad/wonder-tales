"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Film, Search } from "lucide-react";
import ThemedSelect from "@/components/ThemedSelect";
import axios from "axios";
import AdminPagination from "@/components/admin/AdminPagination";

const PAGE_SIZE = 10;

interface CartoonItem {
  _id: string;
  title: string;
  category: string;
  videoUrl: string;
  ageGroup: string;
  duration: number;
  language: string;
}

export default function AdminCartoonsPage() {
  const [cartoons, setCartoons] = useState<CartoonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({
    title: "",
    category: "moral",
    videoUrl: "",
    ageGroup: "3-5",
    duration: 0,
    language: "english",
  });
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data } = await axios.get("/api/admin/cartoons");
    setCartoons(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cartoons;
    return cartoons.filter(
      (c) =>
        c.title?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q),
    );
  }, [cartoons, search]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (page > maxPage) setPage(1);
  }, [filtered.length, page]);

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await axios.post("/api/admin/cartoons", form);
      setForm({ title: "", category: "moral", videoUrl: "", ageGroup: "3-5", duration: 0, language: "english" });
      setShowForm(false);
      load();
    } catch (e) {
      const err = e as { response?: { data?: { error?: string } } };
      setError(err.response?.data?.error || "Failed to create cartoon");
    }
  };

  const deleteCartoon = async (id: string) => {
    if (!confirm("Delete this cartoon?")) return;
    await axios.delete(`/api/admin/cartoons?id=${id}`);
    setCartoons((prev) => prev.filter((c) => c._id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      {/* Hero */}
      <section
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 text-white shadow-2xl border border-white/10"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #7C3AED 0%, #6648A8 35%, #4D455D 70%, #3D3548 100%)",
        }}
      >
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#C084FC]/28 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FFD93D]/18 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(1.5px 1.5px at 18% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 22%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent), radial-gradient(1.5px 1.5px at 90% 60%, white, transparent)",
            backgroundSize: "320px 320px",
          }}
          aria-hidden
        />
        <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 bg-white/12 backdrop-blur border border-white/20 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] mb-3">
              <Film size={11} className="text-[#A78BFA]" /> Catalog
            </p>
            <h1 className="font-black tracking-tight leading-[1.05] text-2xl sm:text-3xl lg:text-4xl">
              Cartoon Catalog
            </h1>
            <p className="mt-3 text-sm sm:text-base font-bold text-white/85 max-w-xl">
              {cartoons.length}{" "}
              {cartoons.length === 1 ? "video" : "videos"} curated. Add YouTube
              links by category, age group, and language.
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-5 py-3 rounded-2xl font-black text-sm shadow-lg shadow-black/20 active:scale-95 transition-all whitespace-nowrap"
          >
            <Plus size={16} /> Add Cartoon
          </button>
        </div>
      </section>

      {showForm && (
        <form
          onSubmit={submit}
          className="wt-admin-card relative overflow-hidden p-4 sm:p-6 space-y-4"
        >
          <span
            className="absolute top-0 left-0 right-0 h-0.5 bg-[#A78BFA]"
            aria-hidden
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <input
              required
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="wt-admin-input sm:col-span-2"
            />
            <input
              required
              placeholder="YouTube or video URL"
              value={form.videoUrl}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
              className="wt-admin-input sm:col-span-2"
            />
            <ThemedSelect
              variant="admin"
              ariaLabel="Category"
              value={form.category}
              onChange={(v) => setForm({ ...form, category: v })}
              options={[
                { value: "moral", label: "Moral", prefix: "💖" },
                { value: "science", label: "Science", prefix: "🔬" },
                { value: "nature", label: "Nature", prefix: "🌿" },
                { value: "islamic", label: "Islamic", prefix: "🌙" },
              ]}
            />
            <ThemedSelect
              variant="admin"
              ariaLabel="Age group"
              value={form.ageGroup}
              onChange={(v) => setForm({ ...form, ageGroup: v })}
              options={[
                { value: "3-5", label: "Ages 3-5" },
                { value: "5-8", label: "Ages 5-8" },
              ]}
            />
            <ThemedSelect
              variant="admin"
              ariaLabel="Language"
              value={form.language}
              onChange={(v) => setForm({ ...form, language: v })}
              options={[
                { value: "english", label: "English", prefix: "🇬🇧" },
                { value: "urdu", label: "Urdu", prefix: "🇵🇰" },
              ]}
            />
            <input
              type="number"
              placeholder="Duration (seconds)"
              value={form.duration || ""}
              onChange={(e) =>
                setForm({ ...form, duration: Number(e.target.value) })
              }
              className="wt-admin-input"
            />
          </div>
          {error && (
            <div className="p-3 bg-red-500/15 border-2 border-red-400/40 text-red-200 rounded-xl text-sm font-bold">
              {error}
            </div>
          )}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="wt-admin-btn-ghost w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="wt-admin-btn-primary w-full sm:w-auto"
            >
              Create Cartoon
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/45 pointer-events-none"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title or category..."
            className="wt-admin-input pl-9"
          />
        </div>
        <span className="wt-admin-chip whitespace-nowrap">
          {filtered.length.toLocaleString()} match
          {filtered.length === 1 ? "" : "es"}
        </span>
      </div>

      {loading ? (
        <p className="text-white/60 font-black animate-pulse py-12 text-center">
          Loading...
        </p>
      ) : filtered.length === 0 ? (
        <div className="wt-admin-card p-12 text-center">
          <p className="text-white/70 font-black">
            {search
              ? "No cartoons match that search."
              : "No cartoons yet. Add one above."}
          </p>
        </div>
      ) : (
        <div className="wt-admin-card overflow-hidden p-0">
          <ul className="md:hidden space-y-2.5 p-3">
            {pageItems.map((c) => (
              <li
                key={c._id}
                className="wt-admin-row relative overflow-hidden p-3 flex items-start gap-3 min-w-0"
              >
                <span
                  className="absolute top-0 bottom-0 left-0 w-1 bg-[#A78BFA]"
                  aria-hidden
                />
                <div className="flex-1 min-w-0 ml-1">
                  <p className="font-black text-white truncate">{c.title}</p>
                  <div className="text-[11px] font-bold text-white/65 mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                    <span className="capitalize">{c.category}</span>
                    <span>·</span>
                    <span>{c.ageGroup}</span>
                    <span>·</span>
                    <span className="capitalize">{c.language}</span>
                  </div>
                </div>
                <button
                  onClick={() => deleteCartoon(c._id)}
                  aria-label={`Delete ${c.title}`}
                  className="shrink-0 w-9 h-9 rounded-xl text-white/60 hover:text-red-300 hover:bg-red-500/20 transition-colors flex items-center justify-center"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead className="text-[10px] font-black uppercase tracking-[0.18em] bg-white/5 border-b border-white/10">
                <tr className="text-white/55">
                  <th className="p-4 text-left">Title</th>
                  <th className="p-4 text-left">Category</th>
                  <th className="p-4 text-left">Age</th>
                  <th className="p-4 text-left">Language</th>
                  <th className="p-4 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {pageItems.map((c) => (
                  <tr
                    key={c._id}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="p-4 font-black text-white">{c.title}</td>
                    <td className="p-4 text-white/65 font-bold capitalize">
                      {c.category}
                    </td>
                    <td className="p-4 text-white/65 font-bold">
                      {c.ageGroup}
                    </td>
                    <td className="p-4 text-white/65 font-bold capitalize">
                      {c.language}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => deleteCartoon(c._id)}
                        aria-label={`Delete ${c.title}`}
                        className="w-9 h-9 rounded-xl text-white/60 hover:text-red-300 hover:bg-red-500/20 transition-colors flex items-center justify-center"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            page={page}
            total={filtered.length}
            pageSize={PAGE_SIZE}
            onChange={setPage}
            label="Cartoons pagination"
          />
        </div>
      )}
    </div>
  );
}
