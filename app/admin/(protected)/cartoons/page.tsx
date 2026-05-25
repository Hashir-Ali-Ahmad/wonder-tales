"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Film } from "lucide-react";
import axios from "axios";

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

  useEffect(() => { load(); }, []);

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
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Film size={22} className="flex-shrink-0" /> Manage Cartoons
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#4D455D] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-[#3D354D] transition-colors whitespace-nowrap"
        >
          <Plus size={16} /> Add Cartoon
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-200 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <input
              required
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none focus:border-[#4D455D] sm:col-span-2"
            />
            <input
              required
              placeholder="YouTube or video URL"
              value={form.videoUrl}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none focus:border-[#4D455D] sm:col-span-2"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none"
            >
              <option value="moral">Moral</option>
              <option value="science">Science</option>
              <option value="nature">Nature</option>
              <option value="islamic">Islamic</option>
            </select>
            <select
              value={form.ageGroup}
              onChange={(e) => setForm({ ...form, ageGroup: e.target.value })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none"
            >
              <option value="3-5">Ages 3-5</option>
              <option value="5-8">Ages 5-8</option>
            </select>
            <select
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none"
            >
              <option value="english">English</option>
              <option value="urdu">Urdu</option>
            </select>
            <input
              type="number"
              placeholder="Duration (seconds)"
              value={form.duration || ""}
              onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none focus:border-[#4D455D]"
            />
          </div>
          {error && <p className="text-red-600 text-sm font-bold">{error}</p>}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 text-gray-500 font-bold w-full sm:w-auto">Cancel</button>
            <button type="submit" className="bg-[#4D455D] text-white px-6 py-2.5 rounded-xl font-bold w-full sm:w-auto">Create Cartoon</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-400 animate-pulse py-12 text-center">Loading...</p>
      ) : cartoons.length === 0 ? (
        <p className="text-gray-400 py-12 text-center">No cartoons yet.</p>
      ) : (
        <>
          {/* Phone: card list. Tablet+: table. */}
          <ul className="md:hidden space-y-3">
            {cartoons.map((c) => (
              <li
                key={c._id}
                className="bg-white p-4 rounded-2xl border border-gray-200 flex items-start gap-3 min-w-0"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 truncate">{c.title}</p>
                  <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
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
                  className="flex-shrink-0 p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>

          <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold">
                <tr>
                  <th className="p-4 text-left">Title</th>
                  <th className="p-4 text-left">Category</th>
                  <th className="p-4 text-left">Age</th>
                  <th className="p-4 text-left">Language</th>
                  <th className="p-4 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {cartoons.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold text-gray-800">{c.title}</td>
                    <td className="p-4 text-gray-600 capitalize">{c.category}</td>
                    <td className="p-4 text-gray-600">{c.ageGroup}</td>
                    <td className="p-4 text-gray-600 capitalize">{c.language}</td>
                    <td className="p-4">
                      <button
                        onClick={() => deleteCartoon(c._id)}
                        aria-label={`Delete ${c.title}`}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
