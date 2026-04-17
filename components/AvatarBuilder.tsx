"use client";

import { useState } from "react";
import {
  SKIN_TONES, FACES, ACCESSORIES, BG_COLORS,
  DEFAULT_AVATAR, AvatarConfig,
  getFaceEmoji, getAccessoryEmoji, getBgColor, getSkinColor,
} from "@/lib/avatar";

interface Props {
  initialValue?: string; // JSON string or emoji
  onSelect: (value: string) => void; // Returns JSON string
}

const LEGACY_EMOJIS = ["🎨", "🚀", "🐱", "🦁", "🦖", "🦄", "⚽", "🍦"];

export default function AvatarBuilder({ initialValue, onSelect }: Props) {
  // Try to parse existing config; fall back to default.
  let initial: AvatarConfig = DEFAULT_AVATAR;
  if (initialValue) {
    try {
      const parsed = JSON.parse(initialValue);
      if (parsed.skinTone) initial = parsed;
    } catch {}
  }

  const [config, setConfig] = useState<AvatarConfig>(initial);
  const [mode, setMode] = useState<"builder" | "emoji">("builder");

  const update = (patch: Partial<AvatarConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    onSelect(JSON.stringify(next));
  };

  const accessoryEmoji = getAccessoryEmoji(config);

  return (
    <div className="space-y-4">
      {/* Mode toggle */}
      <div className="flex gap-2 text-xs">
        <button
          type="button"
          onClick={() => setMode("builder")}
          className={`px-3 py-1 rounded-lg font-bold transition-all ${
            mode === "builder" ? "bg-[#FFD93D] text-[#4D455D]" : "bg-gray-100 text-gray-500"
          }`}
        >
          Build Avatar
        </button>
        <button
          type="button"
          onClick={() => setMode("emoji")}
          className={`px-3 py-1 rounded-lg font-bold transition-all ${
            mode === "emoji" ? "bg-[#FFD93D] text-[#4D455D]" : "bg-gray-100 text-gray-500"
          }`}
        >
          Quick Emoji
        </button>
      </div>

      {mode === "emoji" ? (
        <div className="flex gap-2 flex-wrap">
          {LEGACY_EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => onSelect(e)}
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-gray-50 hover:bg-[#FFD93D]/30 transition-all active:scale-90"
            >
              {e}
            </button>
          ))}
        </div>
      ) : (
        <>
          {/* Preview */}
          <div className="flex justify-center">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center relative border-4 border-white shadow-xl"
              style={{ backgroundColor: getBgColor(config) }}
            >
              <div
                className="absolute inset-[15%] rounded-full"
                style={{ backgroundColor: getSkinColor(config) }}
              />
              <span className="relative z-10 text-5xl">{getFaceEmoji(config)}</span>
              {accessoryEmoji && (
                <span className="absolute -top-2 -right-2 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm z-20 text-xl">
                  {accessoryEmoji}
                </span>
              )}
            </div>
          </div>

          {/* Skin Tone */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Skin</label>
            <div className="flex gap-2 mt-1">
              {SKIN_TONES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => update({ skinTone: s.id })}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    config.skinTone === s.id ? "border-[#4D455D] scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: s.color }}
                />
              ))}
            </div>
          </div>

          {/* Face */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Face</label>
            <div className="flex gap-2 mt-1">
              {FACES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => update({ face: f.id })}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all ${
                    config.face === f.id ? "bg-[#FFD93D] shadow-md scale-110" : "bg-gray-50"
                  }`}
                >
                  {f.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Accessory */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Accessory</label>
            <div className="flex gap-2 mt-1 flex-wrap">
              {ACCESSORIES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => update({ accessory: a.id })}
                  className={`px-3 py-1 rounded-xl text-sm font-bold transition-all ${
                    config.accessory === a.id
                      ? "bg-[#FFD93D] text-[#4D455D] shadow-md"
                      : "bg-gray-50 text-gray-500"
                  }`}
                >
                  {a.emoji || "—"} {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* Background */}
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Background</label>
            <div className="flex gap-2 mt-1">
              {BG_COLORS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => update({ bg: b.id })}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    config.bg === b.id ? "border-[#4D455D] scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: b.color }}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
