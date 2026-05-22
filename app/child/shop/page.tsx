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
        <h2 className="text-lg sm:text-xl md:text-2xl font-black text-[#4D455D] leading-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-[#707070] font-bold truncate">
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

  // Split layout — accent band on top, cream body on bottom. This way
  // pale `item.color` values (e.g. Prayer Cap's white) can't bleed into
  // the body text. Body text is always dark on cream so contrast is
  // guaranteed regardless of which theme colour we ship.
  return (
    <div
      className="relative rounded-3xl overflow-hidden flex flex-col min-h-[210px] shadow-lg border-2"
      style={{
        background: "#FFFEF7",
        borderColor: item.color,
      }}
    >
      {/* === Accent band === */}
      <div
        className="relative flex items-center justify-center h-[92px]"
        style={{
          background: `linear-gradient(135deg, ${item.color} 0%, ${item.color}DD 100%)`,
        }}
      >
        {/* Pattern overlay — radial dots, sized so dense colours look
            textured, pale colours (white prayer-cap) still show some
            grain instead of a flat blank. */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.55) 1px, transparent 1.2px)",
            backgroundSize: "14px 14px",
          }}
        />
        {/* Big emoji on a soft glass chip — always readable against
            its own white-ish chip even when the band is light. */}
        <div className="relative z-10 bg-white/85 backdrop-blur-sm rounded-2xl px-3.5 py-2 -rotate-6 shadow-sm">
          <span className="text-3xl sm:text-4xl leading-none" aria-hidden>
            {item.emoji}
          </span>
        </div>

        {/* Status pin — icon-only when locked so it never clips. */}
        <div className="absolute top-2 right-2 z-10">
          {equipped ? (
            <span
              data-calm-hide
              aria-label="Wearing"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-white shadow"
            >
              <Check size={11} aria-hidden /> On
            </span>
          ) : owned ? (
            <span
              aria-label="Owned"
              className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white text-[#3D3548] shadow"
            >
              Owned
            </span>
          ) : showLock ? (
            <span
              aria-label="Locked"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-black/55 text-white shadow"
            >
              <Lock size={12} aria-hidden />
            </span>
          ) : null}
        </div>
      </div>

      {/* === Body (cream + dark text) === */}
      <div className="flex-1 flex flex-col p-3.5 sm:p-4">
        <h3 className="text-base sm:text-lg font-black leading-tight text-[#3D3548]">
          {item.name}
        </h3>
        {item.nameUrdu && (
          <p
            className="font-urdu text-sm sm:text-base font-black text-[#4D455D] mt-0.5"
            style={{ lineHeight: 1.7 }}
          >
            {item.nameUrdu}
          </p>
        )}
        <p className="text-[11px] sm:text-xs font-bold text-[#707070] mt-1 leading-snug">
          {item.blurb}
        </p>

        {/* CTA row pinned to the bottom of the body */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FFF8DC] text-[#3D3548] font-black text-xs border border-[#FFD93D]">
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
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-black text-xs shadow active:scale-95 disabled:opacity-60 ${
                equipped
                  ? "bg-white text-[#3D3548] border border-[#E5E7EB]"
                  : "bg-emerald-500 text-white"
              }`}
            >
              {equipped ? "Unequip" : "Wear"}
            </button>
          ) : (
            <button
              type="button"
              onClick={onBuy}
              disabled={busy || !loaded || !affordable}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full font-black text-xs shadow active:scale-95 disabled:opacity-60 ${
                affordable
                  ? "bg-[#FFD93D] text-[#3D3548]"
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

      {/* Tiny owl preview for outfits when equipped, so the kid sees
          how Wonder will look without leaving the shop. */}
      {item.kind === "owl_outfit" && equipped && (
        <div
          aria-hidden
          className="absolute -bottom-3 -right-3 opacity-90 pointer-events-none"
        >
          <WonderOwl mood="celebrating" size={56} />
        </div>
      )}
    </div>
  );
}
