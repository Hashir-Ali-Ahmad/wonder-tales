"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, BookOpen } from "lucide-react";
import axios from "axios";

interface BookItem {
  _id: string;
  title: string;
  author: string;
  language: string;
  ageGroup: string;
  topic: string;
  pageCount?: number;
}

export default function AdminBooksPage() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    author: "WonderTales",
    language: "english",
    ageGroup: "3-5",
    topic: "moral",
    pagesText: "", // Newline-separated page content
  });
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data } = await axios.get("/api/admin/books");
    setBooks(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const pages = form.pagesText
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((text, i) => ({ pageNumber: i + 1, text }));

      if (pages.length === 0) {
        setError("Add at least one page (one paragraph per line).");
        return;
      }

      await axios.post("/api/admin/books", {
        title: form.title,
        author: form.author,
        language: form.language,
        ageGroup: form.ageGroup,
        topic: form.topic,
        pages,
      });
      setForm({ title: "", author: "WonderTales", language: "english", ageGroup: "3-5", topic: "moral", pagesText: "" });
      setShowForm(false);
      load();
    } catch (e) {
      const err = e as { response?: { data?: { error?: string } } };
      setError(err.response?.data?.error || "Failed to create book");
    }
  };

  const deleteBook = async (id: string) => {
    if (!confirm("Delete this book?")) return;
    setDeleting(id);
    await axios.delete(`/api/admin/books?id=${id}`);
    setBooks((prev) => prev.filter((b) => b._id !== id));
    setDeleting(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
          <BookOpen size={22} className="flex-shrink-0" /> Manage Books
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#4D455D] text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-[#3D354D] transition-colors whitespace-nowrap"
        >
          <Plus size={16} /> Add Book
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
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none focus:border-[#4D455D]"
            />
            <input
              placeholder="Author"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none focus:border-[#4D455D]"
            />
            <select
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none"
            >
              <option value="english">English</option>
              <option value="urdu">Urdu</option>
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
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              className="p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none sm:col-span-2"
            >
              <option value="animals">Animals</option>
              <option value="science">Science</option>
              <option value="adventure">Adventure</option>
              <option value="moral">Moral</option>
              <option value="islamic">Islamic</option>
              <option value="nature">Nature</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Pages (one paragraph per line)</label>
            <textarea
              required
              rows={6}
              placeholder={"Once upon a time...\nThe next day...\nAnd they lived happily."}
              value={form.pagesText}
              onChange={(e) => setForm({ ...form, pagesText: e.target.value })}
              className="w-full mt-1 p-3 rounded-xl bg-gray-50 border border-gray-200 font-medium outline-none focus:border-[#4D455D] resize-y"
            />
          </div>
          {error && <p className="text-red-600 text-sm font-bold">{error}</p>}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 text-gray-500 font-bold w-full sm:w-auto">Cancel</button>
            <button type="submit" className="bg-[#4D455D] text-white px-6 py-2.5 rounded-xl font-bold w-full sm:w-auto">Create Book</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-400 animate-pulse py-12 text-center">Loading books...</p>
      ) : books.length === 0 ? (
        <p className="text-gray-400 py-12 text-center">No books yet. Add one above.</p>
      ) : (
        <>
          {/* Phone: card list. Tablet+: a proper table. Two layouts
              swap on the `md:` breakpoint so neither feels squashed. */}
          <ul className="md:hidden space-y-3">
            {books.map((b) => (
              <li
                key={b._id}
                className="bg-white p-4 rounded-2xl border border-gray-200 flex items-start gap-3 min-w-0"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 truncate">{b.title}</p>
                  <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                    <span className="capitalize">{b.language}</span>
                    <span>·</span>
                    <span>{b.ageGroup}</span>
                    <span>·</span>
                    <span className="capitalize">{b.topic}</span>
                    <span>·</span>
                    <span>{b.pageCount || "?"} pages</span>
                  </div>
                </div>
                <button
                  onClick={() => deleteBook(b._id)}
                  disabled={deleting === b._id}
                  aria-label={`Delete ${b.title}`}
                  className="flex-shrink-0 p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>

          <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs font-bold">
                <tr>
                  <th className="p-4 text-left">Title</th>
                  <th className="p-4 text-left">Language</th>
                  <th className="p-4 text-left">Age</th>
                  <th className="p-4 text-left">Topic</th>
                  <th className="p-4 text-left">Pages</th>
                  <th className="p-4 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {books.map((b) => (
                  <tr key={b._id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold text-gray-800">{b.title}</td>
                    <td className="p-4 text-gray-600 capitalize">{b.language}</td>
                    <td className="p-4 text-gray-600">{b.ageGroup}</td>
                    <td className="p-4 text-gray-600 capitalize">{b.topic}</td>
                    <td className="p-4 text-gray-600">{b.pageCount || "?"}</td>
                    <td className="p-4">
                      <button
                        onClick={() => deleteBook(b._id)}
                        disabled={deleting === b._id}
                        aria-label={`Delete ${b.title}`}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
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
