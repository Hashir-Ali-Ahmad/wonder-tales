"use client";

import { useState } from "react";
import { Download, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "@/components/Toast";

interface ChildOption {
  _id: string;
  name: string;
  avatar?: string;
}

async function downloadExport(child: ChildOption) {
  try {
    const res = await fetch(`/api/parent/children/${child._id}/export`, {
      credentials: "include",
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Export failed (${res.status})`);
    }
    const blob = await res.blob();
    // Try to pull the filename out of the Content-Disposition header,
    // fall back to a sensible default.
    const dispo = res.headers.get("Content-Disposition") || "";
    const match = dispo.match(/filename="?([^";]+)"?/);
    const filename =
      match?.[1] ||
      `wondertales-export-${child.name}-${new Date().toISOString().slice(0, 10)}.json`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${child.name}'s data`);
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Download failed");
  }
}

/**
 * Per-child data export + delete controls. Export is a JSON download
 * via Content-Disposition: attachment. Delete requires the parent to
 * type the child's name as a confirmation guard against tap mistakes.
 */
export default function PrivacyPanel({ kids }: { kids: ChildOption[] }) {
  const [confirmFor, setConfirmFor] = useState<ChildOption | null>(null);

  if (kids.length === 0) {
    return (
      <p className="text-sm text-[#707070]">
        Add a child profile first — these controls operate per kid.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-bold text-white/65 mb-2 leading-relaxed">
        Per child: download every record we hold, or permanently delete the
        account and all associated data (stories, history, screen-time logs).
        Deletion is immediate and irreversible.
      </p>

      <ul className="space-y-2">
        {kids.map((c) => (
          <li
            key={c._id}
            className="wt-row flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl flex-shrink-0">{c.avatar || "🧒"}</span>
              <p className="font-black text-white text-sm sm:text-base truncate flex-1 min-w-0">
                {c.name}
              </p>
            </div>
            {/* On phones the buttons get a row of their own — each
                button gets equal share via flex-1 so they're tappable
                without the kid name shrinking to "h..." */}
            <div className="flex items-center gap-2 sm:flex-shrink-0">
              <button
                onClick={() => downloadExport(c)}
                aria-label={`Export ${c.name}'s data`}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-xs hover:border-[#FFD93D] hover:bg-white/15 active:scale-95 transition-all"
              >
                <Download size={14} aria-hidden />
                Export
              </button>
              <button
                onClick={() => setConfirmFor(c)}
                aria-label={`Delete ${c.name}'s account`}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 font-bold text-xs hover:bg-red-500/25 active:scale-95 transition-all"
              >
                <Trash2 size={14} aria-hidden />
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {confirmFor && (
        <DeleteConfirm
          child={confirmFor}
          onClose={() => setConfirmFor(null)}
        />
      )}
    </div>
  );
}

function DeleteConfirm({
  child,
  onClose,
}: {
  child: ChildOption;
  onClose: () => void;
}) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const matches = typed.trim() === child.name;

  async function confirm() {
    if (!matches || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/child/${child._id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to delete");
      }
      // Hard-refresh so the sidebar / kid lists reflect the deletion.
      window.location.href = "/parent/dashboard";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete");
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="wt-card max-w-md w-full p-7 relative overflow-hidden"
      >
        <span
          className="absolute top-0 left-0 right-0 h-1 bg-red-500"
          aria-hidden
        />
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-500/15 border border-red-400/40 flex items-center justify-center text-red-300 flex-shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">
              Delete {child.name}&apos;s account?
            </h3>
            <p className="text-sm font-bold text-white/65 mt-1 leading-relaxed">
              This permanently erases every story, reading history, watch
              history, and screen-time log we have for {child.name}. There
              is no undo.
            </p>
          </div>
        </div>

        <label className="block text-xs font-black text-white mb-1.5 uppercase tracking-[0.18em]">
          Type <span className="text-red-300">{child.name}</span> to confirm
        </label>
        <input
          type="text"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoFocus
          className="wt-input"
        />

        {error && (
          <p className="mt-3 text-sm font-bold text-red-300">{error}</p>
        )}

        <div className="flex gap-2 mt-5">
          <button
            onClick={onClose}
            disabled={busy}
            className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white font-black hover:bg-white/15 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={confirm}
            disabled={!matches || busy}
            className="flex-1 px-4 py-3 rounded-xl bg-red-500 text-white font-black hover:bg-red-600 shadow-lg shadow-red-500/30 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none transition-all active:scale-95"
          >
            {busy ? "Deleting…" : "Delete forever"}
          </button>
        </div>
      </div>
    </div>
  );
}
