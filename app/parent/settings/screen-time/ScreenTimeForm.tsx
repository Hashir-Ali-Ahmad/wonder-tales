"use client";

import { useState } from "react";
import { Save, Check } from "lucide-react";
import { emitParentSettingsUpdated } from "@/lib/socket";
import ThemedTimePicker from "@/components/ThemedTimePicker";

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
    distanceWarningEnabled: boolean;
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
      const res = await fetch("/api/child/screen-safety", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId: child._id, ...cfg }),
      });
      if (res.ok) {
        // Push the change to the kid's open tabs in real-time —
        // no waiting for the next 30s poll.
        emitParentSettingsUpdated(child._id);
      }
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
    <div className="wt-card relative overflow-hidden p-4 sm:p-6 space-y-4 sm:space-y-5">
      <span
        className="absolute top-0 left-0 right-0 h-0.5 bg-[#FFD93D]"
        aria-hidden
      />
      <div className="flex items-center gap-3 pb-3 sm:pb-4 border-b border-white/10">
        <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#FFD93D]/25 border-2 border-[#FFD93D] rounded-2xl flex items-center justify-center text-xl sm:text-2xl shrink-0 shadow-sm">
          {child.avatar}
        </div>
        <h2 className="text-lg sm:text-xl font-black text-white truncate">
          {child.name}
        </h2>
      </div>

      {/* Session limits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label={`Max session: ${cfg.maxSessionMinutes} min`}>
          <input
            type="range"
            min={1}
            max={120}
            step={1}
            value={cfg.maxSessionMinutes}
            onChange={(e) => update("maxSessionMinutes", parseInt(e.target.value, 10))}
            className="w-full accent-[#FFD93D]"
          />
          <p className="text-xs text-white/45 mt-1">
            AAP: ≤60 min for ages 3-5, ≤120 min for 6-8. (1 min available for testing.)
          </p>
        </Field>
        <Field label={`Cool-down: ${cfg.cooldownMinutes} min`}>
          <input
            type="range"
            min={1}
            max={60}
            step={1}
            value={cfg.cooldownMinutes}
            onChange={(e) => update("cooldownMinutes", parseInt(e.target.value, 10))}
            className="w-full accent-[#FFD93D]"
          />
          <p className="text-xs text-white/45 mt-1">
            How long the app stays locked after the daily cap is reached.
          </p>
        </Field>
      </div>

      {/* Bedtime */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Bedtime starts at">
          <ThemedTimePicker
            value={cfg.bedtimeStart}
            onChange={(v) => update("bedtimeStart", v)}
            ariaLabel="Bedtime start time"
          />
        </Field>
        <Field label="Bedtime ends at">
          <ThemedTimePicker
            value={cfg.bedtimeEnd}
            onChange={(v) => update("bedtimeEnd", v)}
            ariaLabel="Bedtime end time"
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
        <Toggle
          label="Sit-back / distance reminder"
          checked={cfg.distanceWarningEnabled}
          onChange={(v) => update("distanceWarningEnabled", v)}
        />
      </div>

      <div className="flex justify-end pt-3">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] disabled:opacity-60 text-[#2D2740] px-6 py-3 rounded-2xl font-black shadow-lg shadow-[#FFD93D]/40 hover:-translate-y-0.5 active:scale-95 transition-all"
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
      <span className="block text-sm font-bold text-white mb-2">{label}</span>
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
    <label className="flex items-center justify-between gap-3 sm:gap-4 cursor-pointer py-1">
      <span className="font-bold text-white text-sm flex-1 min-w-0">{label}</span>
      <span
        role="switch"
        tabIndex={0}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onChange(!checked);
          }
        }}
        style={{
          position: "relative",
          display: "inline-block",
          // 56×30px is wide enough for a comfortable thumb tap on phone
          // (Apple HIG: 44pt min) and still readable on desktop.
          width: "56px",
          height: "30px",
          minWidth: "56px",
          borderRadius: "9999px",
          background: checked ? "#FFD93D" : "rgba(255, 255, 255, 0.15)",
          transition: "background 0.2s",
          flexShrink: 0,
          padding: 0,
          margin: 0,
          border: checked ? "1px solid #FFD93D" : "1px solid rgba(255, 255, 255, 0.25)",
          boxSizing: "border-box",
          cursor: "pointer",
          outline: "none",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "3px",
            left: checked ? "29px" : "3px",
            width: "24px",
            height: "24px",
            background: "#FFFFFF",
            borderRadius: "9999px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
            transition: "left 0.2s",
            display: "block",
          }}
        />
      </span>
    </label>
  );
}
