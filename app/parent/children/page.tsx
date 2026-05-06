"use client";

import { useState, useEffect } from "react";
import { Plus, User, Lock, Trash2, Smile, ShieldCheck, AlertTriangle, Target } from "lucide-react";
import axios from "axios";
import Link from "next/link";
import AvatarBuilder from "@/components/AvatarBuilder";
import AvatarDisplay from "@/components/AvatarDisplay";

export default function ChildrenPage() {
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    avatar: "🎨",
  });
  const [error, setError] = useState("");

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
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#4D455D]">Family Management</h1>
          <p className="text-[#707070]">Create and manage secure accounts for your kids.</p>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 bg-[#E96479] text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:shadow-red-200 transition-all active:scale-95"
          >
            <Plus size={20} /> Add Child
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white p-8 rounded-3xl border-2 border-[#FFD93D] shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-[#FFD93D] rounded-xl flex items-center justify-center text-[#E96479]">
              <ShieldCheck size={24} />
            </div>
            <h2 className="text-xl font-bold text-[#4D455D]">Create New Child Profile</h2>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {error && <div className="md:col-span-2 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium">{error}</div>}
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#707070] ml-1">Kid's Real Name</label>
              <div className="relative">
                <Smile className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={18} />
                <input
                  type="text"
                  placeholder="e.g. Sarah"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-[#707070] ml-1">Magical Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={18} />
                <input
                  type="text"
                  placeholder="sarah_star123"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s/g, "") })}
                  minLength={3}
                  maxLength={20}
                  pattern="[a-z0-9_]+"
                  className="w-full pl-12 pr-4 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium text-blue-600"
                  required
                  aria-describedby="username-hint"
                />
              </div>
              <p id="username-hint" className="text-xs text-[#A0A0A0] ml-1">
                3–20 characters, lowercase letters, numbers, and underscore only
                {formData.username.length > 0 && formData.username.length < 3 && (
                  <span className="text-red-500 font-bold"> · too short</span>
                )}
                {formData.username.length >= 3 && (
                  <span className="text-green-600 font-bold"> ✓ looks good</span>
                )}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-[#707070] ml-1">Simple Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A0A0A0]" size={18} />
                <input
                  type="password"
                  placeholder="Secret magic word"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 bg-[#F8F9FA] rounded-2xl border-2 border-transparent focus:border-[#FFD93D] outline-none font-medium"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-bold text-[#707070] ml-1">Kid&apos;s Avatar</label>
              <AvatarBuilder
                initialValue={formData.avatar}
                onSelect={(val) => setFormData({ ...formData, avatar: val })}
              />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-6 py-3 rounded-2xl font-bold text-[#707070] hover:bg-gray-100 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#E96479] text-white px-8 py-3 rounded-2xl font-bold shadow-lg hover:shadow-red-200 transition-all active:scale-95 disabled:opacity-50"
              >
                {loading ? "Creating..." : "Create Account"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Children List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading && !isAdding && (
          <div className="col-span-2 py-12 text-center text-[#707070] animate-pulse">Loading magical accounts...</div>
        )}
        
        {!loading && children.length === 0 && !isAdding && (
          <div className="col-span-2 py-12 text-center text-[#707070] bg-white rounded-3xl border-2 border-dashed border-[#E5E5E5]">
            No children added yet. Click the button above to start!
          </div>
        )}

        {children.map((child) => (
          <div key={child._id} className="bg-white p-6 rounded-3xl border border-[#E5E5E5] flex items-center gap-5 hover:border-[#FFD93D] transition-all relative group shadow-sm">
            <AvatarDisplay avatar={child.avatar} size="lg" className="group-hover:rotate-12 transition-transform" />
            <div className="flex-1">
              <h3 className="text-xl font-bold text-[#4D455D]">{child.name}</h3>
              <p className="text-sm font-bold text-red-ink mt-1">@{child.username}</p>
              <div className="flex gap-4 mt-3">
                 <div className="text-center">
                    <p className="text-[10px] font-bold text-[#A0A0A0] uppercase">Level</p>
                    <p className="text-sm font-bold text-[#4D455D]">{child.progress?.level || 1}</p>
                 </div>
                 <div className="text-center">
                    <p className="text-[10px] font-bold text-[#A0A0A0] uppercase">XP</p>
                    <p className="text-sm font-bold text-[#4D455D]">{child.progress?.xp || 0}</p>
                 </div>
                 <div className="text-center border-l pl-4">
                    <p className="text-[10px] font-bold text-[#A0A0A0] uppercase">Status</p>
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                 </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href={`/parent/children/${child._id}`}
                className="p-2 text-[#707070] hover:text-[#E96479] transition-colors"
                title="Assign mission & view details"
              >
                <Target size={20} />
              </Link>
              <button
                onClick={() => setDeleteTarget(child)}
                className="p-2 text-[#707070] hover:text-red-500 transition-colors"
                title="Remove child"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} className="text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-[#4D455D] mb-2">Remove {deleteTarget.name}?</h3>
            <p className="text-[#707070] mb-6">
              This will permanently delete <strong>{deleteTarget.name}&apos;s</strong> profile and all their stories. This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-6 py-3 rounded-2xl font-bold text-[#707070] hover:bg-gray-100 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="bg-red-500 text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-red-600 transition-all active:scale-95 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
