"use client";

import { useState } from "react";
import { Star, Check, Lock, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import AnimatedSectionBg from "@/components/premium/AnimatedSectionBg";
import { WonderOwl } from "@/components/Mascot";
import {
  SHOP_CATALOG,
  type ShopItem,
  type ShopItemKind,
} from "@/lib/shop/catalog";
import {
  useStarBank,
  purchaseItem,
  equipItem,
} from "@/lib/shop/useStarBank";
import { formatStars } from "@/lib/shop/formatStars";
import { playChime, playClick } from "@/lib/sounds";

/**
 * v6.7 Star Shop — kid-facing store at /child/shop.
 *
 * Two sections (owl outfits, themes). Each item card shows:
 *   • Emoji + name + Urdu name
 *   • Price OR a banner: "OWNED" (already in inventory, not equipped)
 *     or "WEARING" (currently equipped — tap to unequip)
 *   • "Buy" CTA disabled when balance < price
 *
 * On purchase a success chime + a brief Wonder-Owl "wow" preview slides
 * in from the bottom. Confetti is reserved for the first-ever buy.
 *
 * All star math is authoritative on the server — this page is pure
 * presentation + dispatch.
 */
export default function ShopPage() {
  const {
    stars,
    ownedItems,
    equippedOwlOutfit,
    equippedTheme,
    loaded,
  } = useStarBank();

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    kind: "ok" | "owned" | "short";
    text: string;
  } | null>(null);

  function showToast(kind: "ok" | "owned" | "short", text: string) {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 2400);
  }

  function isEquipped(id: string, kind: ShopItemKind): boolean {
    return kind === "owl_outfit"
      ? equippedOwlOutfit === id
      : equippedTheme === id;
  }

  async function onBuy(item: ShopItem) {
    if (pendingId) return;
    setPendingId(item.id);
    playClick();
    const result = await purchaseItem(item.id);
    setPendingId(null);
    if (result.success) {
      playChime();
      showToast("ok", `${item.name} unlocked!`);
      return;
    }
    if (result.code === "insufficient") {
      const need = (result.needed ?? item.price) - (result.stars ?? stars);
      showToast(
        "short",
        `Earn ${Math.max(need, 1)} more ⭐ to unlock ${item.name}.`,
      );
      return;
    }
    if (result.code === "already_owned") {
      showToast("owned", `You already have ${item.name}.`);
      return;
    }
    showToast("short", "Couldn't buy — try again in a moment.");
  }

  async function onEquip(item: ShopItem) {
    if (pendingId) return;
    setPendingId(item.id);
    playClick();
    const equipping = !isEquipped(item.id, item.kind);
    const ok = await equipItem(
      equipping ? item.id : "",
      item.kind,
    );
    setPendingId(null);
    if (ok) {
      playChime();
      showToast(
        "ok",
        equipping ? `${item.name} on!` : `${item.name} off.`,
      );
    }
  }

  const outfits = SHOP_CATALOG.filter((i) => i.kind === "owl_outfit");
  const themes = SHOP_CATALOG.filter((i) => i.kind === "theme");

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8 relative">
      <AnimatedSectionBg theme="learn" density="medium" />

      <div className="max-w-6xl mx-auto relative z-10">
        <PageHeader
          backHref="/child/dashboard"
          title="Star Shop"
          subtitle="ستاروں کی دکان · spend earned stars on Wonder's wardrobe + themes"
          rightSlot={
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-2 border-[#FFD93D] shadow"
              aria-label={`${stars} stars`}
            >
              <Star
                size={16}
                fill="#FFD93D"
                stroke="#F59E0B"
                strokeWidth={2}
                aria-hidden
              />
              <span
                className="font-black text-sm text-[#3D3548] tabular-nums text-center"
                style={{ minWidth: "2.5rem", display: "inline-block" }}
              >
                {formatStars(stars)}
              </span>
            </div>
          }
        />

        <SectionHeading
          title="Wonder's Wardrobe"
          subtitle="Pick what the owl wears across the app."
        />
        <EntranceStagger
          className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
          amount={22}
        >
          {outfits.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              stars={stars}
              owned={ownedItems.includes(item.id)}
              equipped={isEquipped(item.id, item.kind)}
              busy={pendingId === item.id}
              loaded={loaded}
              onBuy={() => onBuy(item)}
              onEquip={() => onEquip(item)}
            />
          ))}
        </EntranceStagger>

        <SectionHeading
          className="mt-8"
          title="Dashboard Themes"
          subtitle="Re-skin your home screen — applies behind the cards."
        />
        <EntranceStagger
          className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
          amount={22}
        >
          {themes.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              stars={stars}
              owned={ownedItems.includes(item.id)}
              equipped={isEquipped(item.id, item.kind)}
              busy={pendingId === item.id}
              loaded={loaded}
              onBuy={() => onBuy(item)}
              onEquip={() => onEquip(item)}
            />
          ))}
        </EntranceStagger>

        <p className="text-center text-[11px] sm:text-xs text-[#707070] mt-8 max-w-2xl mx-auto leading-relaxed">
          Earn one ⭐ each time you master a new letter, word, surah,
          or province for the first time. Spending stars is free —
          you keep everything you buy forever.
        </p>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            bottom: "max(96px, env(safe-area-inset-bottom, 24px) + 96px)",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 90,
          }}
          className={`px-4 py-2.5 rounded-full font-black text-sm shadow-xl border-2 ${
            toast.kind === "ok"
              ? "bg-emerald-100 text-emerald-800 border-emerald-300"
              : toast.kind === "owned"
                ? "bg-amber-100 text-amber-800 border-amber-300"
                : "bg-rose-50 text-rose-700 border-rose-300"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

function SectionHeading({
  title,
  subtitle,
  className = "",
}: {
  title: string;
  subtitle: string;
  className?: string;
}) {
  return (
    <div className={`flex items-end justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#E96479] mb-1">
          <span className="w-2 h-2 rounded-full bg-[#FFD93D]" />
          Star Shop
        </p>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#3D3548] leading-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-[#707070] font-bold truncate mt-0.5">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

interface ItemCardProps {
  item: ShopItem;
  stars: number;
  owned: boolean;
  equipped: boolean;
  busy: boolean;
  loaded: boolean;
  onBuy: () => void;
  onEquip: () => void;
}

function ItemCard({
  item,
  stars,
  owned,
  equipped,
  busy,
  loaded,
  onBuy,
  onEquip,
}: ItemCardProps) {
  const affordable = stars >= item.price;
  const showLock = !owned && !affordable;

  // Detect items whose own colour is so light it would disappear into
  // the white card (Prayer Cap, certain pale themes). For those we
  // fall back to the brand gold so every card still has visual depth.
  function hexBrightness(hex: string): number {
    const m = hex.match(/^#?([0-9a-f]{6})$/i);
    if (!m) return 0;
    const n = parseInt(m[1], 16);
    return ((n >> 16) & 0xff) * 0.299 + ((n >> 8) & 0xff) * 0.587 + (n & 0xff) * 0.114;
  }
  const tint =
    hexBrightness(item.color) > 220 ? "#FFD93D" : item.color;

  return (
    <div
      className={`group relative rounded-3xl flex flex-col min-h-[230px] shadow-[0_10px_28px_-12px_rgba(45,39,64,0.18)] hover:shadow-[0_18px_40px_-12px_rgba(45,39,64,0.25)] hover:-translate-y-1 transition-all overflow-hidden border ${
        equipped
          ? "border-emerald-400 ring-2 ring-emerald-400/30"
          : owned
            ? "border-[#FFD93D]/60"
            : "border-black/5"
      }`}
      style={{
        // Soft cream→white base gradient gives the card body inherent
        // depth so even pale-tinted items aren't flat slabs of white.
        background:
          "linear-gradient(180deg, #FFFCEC 0%, #FFFFFF 55%, #FFFFFF 100%)",
      }}
    >
      {/* Coloured aurora behind the emoji — boosted opacity + always
          uses a tint that has enough chroma to register. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-32 pointer-events-none"
        style={{
          background: `radial-gradient(120% 100% at 50% 0%, ${tint}55 0%, ${tint}1F 55%, transparent 85%)`,
        }}
      />
      {/* Subtle dot pattern over the wash for premium texture */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-32 opacity-50 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(45,39,64,0.07) 1px, transparent 1.2px)",
          backgroundSize: "16px 16px",
          maskImage:
            "linear-gradient(to bottom, black 0%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, transparent 100%)",
        }}
      />

      {/* Status pin (top-right) */}
      <div className="absolute top-2.5 right-2.5 z-20">
        {equipped ? (
          <span
            data-calm-hide
            aria-label="Wearing"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-white shadow-md"
          >
            <Check size={11} aria-hidden /> On
          </span>
        ) : owned ? (
          <span
            aria-label="Owned"
            className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FFD93D] text-[#3D3548] shadow-md"
          >
            Owned
          </span>
        ) : showLock ? (
          <span
            aria-label="Locked"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#3D3548] text-white shadow-md"
          >
            <Lock size={12} aria-hidden />
          </span>
        ) : null}
      </div>

      {/* Emoji disc — floating, centered above the body. The disc
          surface uses cream (not white) so even on a white card it
          reads as a distinct floating tile. */}
      <div className="relative z-10 flex justify-center pt-5">
        <div
          className="relative w-[78px] h-[78px] sm:w-[88px] sm:h-[88px] rounded-2xl flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-transform"
          style={{
            background:
              "linear-gradient(135deg, #FFFFFF 0%, #FFF5D6 100%)",
            boxShadow: `0 10px 26px -8px ${tint}55, 0 2px 6px -2px rgba(45,39,64,0.18), inset 0 1px 0 rgba(255,255,255,0.9)`,
            border: `2px solid ${tint}40`,
          }}
        >
          <span className="text-3xl sm:text-4xl leading-none drop-shadow-sm" aria-hidden>
            {item.emoji}
          </span>
        </div>
      </div>

      {/* === Body === */}
      <div className="flex-1 flex flex-col px-4 pt-3 pb-4 text-center">
        <h3 className="text-base sm:text-lg font-black leading-tight text-[#3D3548]">
          {item.name}
        </h3>
        {item.nameUrdu && (
          <p
            className="font-urdu text-sm sm:text-base font-black text-[#7C3AED] mt-0.5"
            style={{ lineHeight: 1.7 }}
            dir="rtl"
            lang="ur"
          >
            {item.nameUrdu}
          </p>
        )}
        <p className="text-[11px] sm:text-xs font-bold text-[#707070] mt-1.5 leading-snug line-clamp-2">
          {item.blurb}
        </p>

        {/* CTA row pinned to bottom */}
        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FFF8DC] text-[#3D3548] font-black text-xs border border-[#FFD93D]/70 shadow-sm">
            <Star
              size={12}
              fill="#FFD93D"
              stroke="#F59E0B"
              strokeWidth={2}
              aria-hidden
            />
            {item.price}
          </span>
          {owned ? (
            <button
              type="button"
              onClick={onEquip}
              disabled={busy || !loaded}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-black text-xs shadow-md active:scale-95 hover:-translate-y-0.5 transition-all disabled:opacity-60 ${
                equipped
                  ? "bg-white text-[#3D3548] border border-emerald-300"
                  : "bg-gradient-to-br from-emerald-400 to-emerald-600 text-white"
              }`}
            >
              {equipped ? "Unequip" : "Wear"}
            </button>
          ) : (
            <button
              type="button"
              onClick={onBuy}
              disabled={busy || !loaded || !affordable}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-black text-xs shadow-md active:scale-95 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0 ${
                affordable
                  ? "bg-gradient-to-br from-[#FFD93D] to-[#F5B800] text-[#3D3548]"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {affordable ? (
                <>
                  <Sparkles size={12} aria-hidden /> Buy
                </>
              ) : (
                "Locked"
              )}
            </button>
          )}
        </div>
      </div>

      {/* Equipped outfit preview — small owl badge in the corner that
          doesn't crash into the CTA. Sits inside the card frame, not
          peeking out, so it never overlaps buttons. */}
      {item.kind === "owl_outfit" && equipped && (
        <div
          aria-hidden
          className="absolute bottom-2 left-2 opacity-90 pointer-events-none"
        >
          <WonderOwl mood="celebrating" size={36} />
        </div>
      )}
    </div>
  );
}
