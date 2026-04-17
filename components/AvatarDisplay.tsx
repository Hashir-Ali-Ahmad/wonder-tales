import { parseAvatar, getFaceEmoji, getAccessoryEmoji, getBgColor, getSkinColor } from "@/lib/avatar";

interface Props {
  avatar?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: { container: "w-10 h-10", face: "text-xl", accessory: "text-[10px] -top-1 -right-1 w-5 h-5" },
  md: { container: "w-16 h-16", face: "text-3xl", accessory: "text-sm -top-1 -right-1 w-7 h-7" },
  lg: { container: "w-20 h-20", face: "text-5xl", accessory: "text-lg -top-1 -right-1 w-8 h-8" },
};

export default function AvatarDisplay({ avatar, size = "md", className = "" }: Props) {
  const config = parseAvatar(avatar);
  const s = SIZES[size];

  // Emoji fallback (backwards compatible).
  if (!config) {
    return (
      <div
        className={`${s.container} rounded-full flex items-center justify-center bg-[#FFD93D]/20 border-2 border-[#FFD93D] ${s.face} ${className}`}
      >
        {avatar || "👶"}
      </div>
    );
  }

  // Custom avatar.
  const accessoryEmoji = getAccessoryEmoji(config);

  return (
    <div
      className={`${s.container} rounded-full flex items-center justify-center relative border-4 border-white shadow-md ${className}`}
      style={{ backgroundColor: getBgColor(config) }}
    >
      {/* Skin circle */}
      <div
        className="absolute inset-[15%] rounded-full"
        style={{ backgroundColor: getSkinColor(config) }}
      />
      {/* Face */}
      <span className={`relative z-10 ${s.face}`}>
        {getFaceEmoji(config)}
      </span>
      {/* Accessory */}
      {accessoryEmoji && (
        <span className={`absolute ${s.accessory} bg-white rounded-full flex items-center justify-center shadow-sm z-20`}>
          {accessoryEmoji}
        </span>
      )}
    </div>
  );
}
