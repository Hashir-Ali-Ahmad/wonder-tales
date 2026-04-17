/**
 * Avatar configuration for WonderTales.
 * Stored as JSON string in child.avatar field.
 * Backwards compatible: if avatar is a single emoji, render as-is.
 */

export interface AvatarConfig {
  skinTone: string;
  face: string;
  accessory: string;
  bg: string;
}

export const SKIN_TONES = [
  { id: "light", color: "#FDEBD0" },
  { id: "medium-light", color: "#F5CBA7" },
  { id: "medium", color: "#D4A574" },
  { id: "medium-dark", color: "#A0522D" },
  { id: "dark", color: "#6B3A2A" },
];

export const FACES = [
  { id: "happy", emoji: "😊" },
  { id: "cool", emoji: "😎" },
  { id: "star", emoji: "🤩" },
  { id: "laugh", emoji: "😄" },
  { id: "wink", emoji: "😉" },
  { id: "love", emoji: "🥰" },
];

export const ACCESSORIES = [
  { id: "none", label: "None", emoji: "" },
  { id: "crown", label: "Crown", emoji: "👑" },
  { id: "hat", label: "Hat", emoji: "🎩" },
  { id: "glasses", label: "Glasses", emoji: "👓" },
  { id: "bow", label: "Bow", emoji: "🎀" },
  { id: "star", label: "Star", emoji: "⭐" },
  { id: "flower", label: "Flower", emoji: "🌸" },
  { id: "rocket", label: "Rocket", emoji: "🚀" },
];

export const BG_COLORS = [
  { id: "yellow", color: "#FFD93D" },
  { id: "pink", color: "#FD72AF" },
  { id: "blue", color: "#4D96FF" },
  { id: "green", color: "#6BCB77" },
  { id: "purple", color: "#9575CD" },
  { id: "orange", color: "#FF8F56" },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skinTone: "medium-light",
  face: "happy",
  accessory: "none",
  bg: "yellow",
};

/**
 * Parse an avatar string. Returns AvatarConfig if JSON, null if emoji.
 */
export function parseAvatar(avatar: string | undefined): AvatarConfig | null {
  if (!avatar) return null;
  try {
    const parsed = JSON.parse(avatar);
    if (parsed.skinTone && parsed.face) return parsed as AvatarConfig;
    return null;
  } catch {
    return null; // It's an emoji string — render directly.
  }
}

/**
 * Get the face emoji for a config.
 */
export function getFaceEmoji(config: AvatarConfig): string {
  return FACES.find((f) => f.id === config.face)?.emoji || "😊";
}

/**
 * Get the accessory emoji for a config.
 */
export function getAccessoryEmoji(config: AvatarConfig): string {
  return ACCESSORIES.find((a) => a.id === config.accessory)?.emoji || "";
}

/**
 * Get the background color for a config.
 */
export function getBgColor(config: AvatarConfig): string {
  return BG_COLORS.find((b) => b.id === config.bg)?.color || "#FFD93D";
}

/**
 * Get the skin tone color for a config.
 */
export function getSkinColor(config: AvatarConfig): string {
  return SKIN_TONES.find((s) => s.id === config.skinTone)?.color || "#F5CBA7";
}
