"use client";

import { useState } from "react";
import { Save, Check } from "lucide-react";

interface ChildConfig {
  _id: string;
  name: string;
  avatar: string;
  screenSafety: {
    maxSessionMinutes: number;
    cooldownMinutes: number;
    bedtimeStart: string;
    bedtimeEnd: string;
    eyeBreakEnabled: boolean;
    blinkReminderEnabled: boolean;
    calmMode: boolean;
    colorBlindMode: boolean;
  };
}

export default function ScreenTimeForm({ child }: { child: ChildConfig }) {
  const [cfg, setCfg] = useState(child.screenSafety);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    setSaved(false);
    try {
      await fetch("/api/child/screen-safety", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId: child._id, ...cfg }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  function update<K extends keyof ChildConfig["screenSafety"]>(
    key: K,
    value: ChildConfig["screenSafety"][K]
  ) {
    setCfg((c) => ({ ...c, [key]: value }));
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-5">
      <div className="flex items-center gap-3 pb-4 border-b border-[#F0F0F0]">
        <div className="w-12 h-12 bg-[#FFD93D]/20 rounded-2xl flex items-center justify-center text-2xl">
          {child.avatar}
        </div>
        <h2 className="text-xl font-bold text-[#2D4356]">{child.name}</h2>
      </div>

      {/* Session limits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label={`Max session: ${cfg.maxSessionMinutes} min`}>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={cfg.maxSessionMinutes}
            onChange={(e) => update("maxSessionMinutes", parseInt(e.target.value, 10))}
            className="w-full accent-[#D9536C]"
          />
          <p className="text-xs text-[#A0A0A0] mt-1">
            AAP: ≤60 min for ages 3-5, ≤120 min for 6-8.
          </p>
        </Field>
        <Field label={`Cool-down: ${cfg.cooldownMinutes} min`}>
          <input
            type="range"
            min={5}
            max={60}
            step={5}
            value={cfg.cooldownMinutes}
            onChange={(e) => update("cooldownMinutes", parseInt(e.target.value, 10))}
            className="w-full accent-[#D9536C]"
          />
          <p className="text-xs text-[#A0A0A0] mt-1">
            How long the app stays locked after the daily cap is reached.
          </p>
        </Field>
      </div>

      {/* Bedtime */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Bedtime starts at">
          <input
            type="time"
            value={cfg.bedtimeStart}
            onChange={(e) => update("bedtimeStart", e.target.value)}
            className="w-full px-4 py-2 border-2 border-[#E5E5E5] rounded-xl font-bold text-[#2D4356] focus:border-[#D9536C] outline-none"
          />
        </Field>
        <Field label="Bedtime ends at">
          <input
            type="time"
            value={cfg.bedtimeEnd}
            onChange={(e) => update("bedtimeEnd", e.target.value)}
            className="w-full px-4 py-2 border-2 border-[#E5E5E5] rounded-xl font-bold text-[#2D4356] focus:border-[#D9536C] outline-none"
          />
        </Field>
      </div>

      {/* Toggles */}
      <div className="space-y-3 pt-2">
        <Toggle
          label="20-20-20 eye-break reminder"
          checked={cfg.eyeBreakEnabled}
          onChange={(v) => update("eyeBreakEnabled", v)}
        />
        <Toggle
          label="Blink reminder during reading"
          checked={cfg.blinkReminderEnabled}
          onChange={(v) => update("blinkReminderEnabled", v)}
        />
        <Toggle
          label="Calm Mode (no animations / confetti)"
          checked={cfg.calmMode}
          onChange={(v) => update("calmMode", v)}
        />
        <Toggle
          label="Color-blind-friendly palette &amp; labels"
          checked={cfg.colorBlindMode}
          onChange={(v) => update("colorBlindMode", v)}
        />
      </div>

      <div className="flex justify-end pt-3">
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 bg-[#D9536C] hover:bg-[#B84158] disabled:opacity-60 text-white px-6 py-3 rounded-2xl font-black transition-colors"
        >
          {saved ? <Check size={18} /> : <Save size={18} />}
          {saved ? "Saved!" : saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-bold text-[#2D4356] mb-2">{label}</span>
      {children}
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer">
      <span className="font-bold text-[#2D4356] text-sm">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors ${
          checked ? "bg-[#D9536C]" : "bg-[#E5E5E5]"
        }`}
        aria-pressed={checked}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-0.5"
          }`}
        />
      </button>
    </label>
  );
}
