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
      <p className="text-sm text-[#707070] mb-2">
        Per child: download every record we hold, or permanently delete the
        account and all associated data (stories, history, screen-time logs).
        Deletion is immediate and irreversible.
      </p>

      <ul className="space-y-2">
        {kids.map((c) => (
          <li
            key={c._id}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 bg-[#FFFDD0] border border-[#F4ECDA] rounded-2xl"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-2xl flex-shrink-0">{c.avatar || "🧒"}</span>
              <p className="font-black text-[#2D4356] text-sm sm:text-base truncate flex-1 min-w-0">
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
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E5E5E5] text-[#2D4356] font-bold text-xs hover:border-[#D9536C] active:scale-95 transition-all"
              >
                <Download size={14} aria-hidden />
                Export
              </button>
              <button
                onClick={() => setConfirmFor(c)}
                aria-label={`Delete ${c.name}'s account`}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-600 font-bold text-xs hover:bg-red-100 active:scale-95 transition-all"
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
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-7"
      >
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 flex-shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="text-lg font-black text-[#2D4356]">
              Delete {child.name}&apos;s account?
            </h3>
            <p className="text-sm text-[#707070] mt-1">
              This permanently erases every story, reading history, watch
              history, and screen-time log we have for {child.name}. There
              is no undo.
            </p>
          </div>
        </div>

        <label className="block text-xs font-black text-[#3D3548] mb-1.5 uppercase tracking-wider">
          Type <span className="text-red-600">{child.name}</span> to confirm
        </label>
        <input
          type="text"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoFocus
          className="w-full px-3 py-3 bg-[#F5F5F5] border-2 border-transparent focus:border-red-300 focus:bg-white rounded-xl outline-none transition-all font-medium"
        />

        {error && (
          <p className="mt-3 text-sm font-bold text-red-600">{error}</p>
        )}

        <div className="flex gap-2 mt-5">
          <button
            onClick={onClose}
            disabled={busy}
            className="flex-1 px-4 py-3 rounded-xl bg-[#F5F5F5] text-[#3D3548] font-bold hover:bg-[#EAEAEA] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={confirm}
            disabled={!matches || busy}
            className="flex-1 px-4 py-3 rounded-xl bg-red-600 text-white font-black hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
          >
            {busy ? "Deleting…" : "Delete forever"}
          </button>
        </div>
      </div>
    </div>
  );
}
