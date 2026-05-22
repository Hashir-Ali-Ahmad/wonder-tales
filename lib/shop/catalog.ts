/**
 * v6.7 Star Shop — catalog of buyable items.
 *
 * Two item kinds:
 *   - "owl_outfit" — overlays on the WonderOwl mascot (cap, scarf, etc.)
 *   - "theme"      — background skin applied to the child dashboard
 *
 * Economy notes (per §8 risk-mitigation in extreme.md):
 *   - Stars are awarded server-side, 1 per first-time mastery — so a
 *     kid completing the full Reading Ladder English (M1: 50 + M2: 60
 *     + M3: 90 + M4: 50 + M5: 40 + M6: 60 + M7: 20 ≈ 370) earns ~370
 *     stars. Costs are tuned against that budget:
 *       • Easy outfit (50)    → ~2 modules of M1/M2
 *       • Mid outfit (75-150) → ~one Reading Ladder track
 *       • Themes (200-400)    → cross-pillar effort
 *       • Rare crown (500)    → multi-week play
 *
 *   - Earning stars never expires; spending them never bricks gameplay.
 *
 * Item IDs are stable strings — DO NOT rename once shipped or kids who
 * already own them will lose them on the next sync.
 */

export type ShopItemKind = "owl_outfit" | "theme";

export interface ShopItem {
  id: string;
  kind: ShopItemKind;
  /** English label for the parent / sticker book. */
  name: string;
  /** Urdu label rendered in font-urdu where the UI wants both. */
  nameUrdu?: string;
  /** One-line tagline shown on the shop card. */
  blurb: string;
  /** Cost in stars. */
  price: number;
  /** Decorative emoji shown on the shop card. */
  emoji: string;
  /** Solid theme colour for the shop tile (gradients derived in UI). */
  color: string;
}

export const SHOP_CATALOG: ShopItem[] = [
  // --- Owl outfits (cheapest → priciest) ---
  {
    id: "owl_prayer_cap",
    kind: "owl_outfit",
    name: "Prayer Cap",
    nameUrdu: "ٹوپی",
    blurb: "A small white taqiyah for Wonder.",
    price: 50,
    emoji: "🧢",
    color: "#FFFFFF",
  },
  {
    id: "owl_flag_scarf",
    kind: "owl_outfit",
    name: "Pakistan Scarf",
    nameUrdu: "پاکستانی مفلر",
    blurb: "Green-and-white scarf for 14 August.",
    price: 75,
    emoji: "🇵🇰",
    color: "#01411C",
  },
  {
    id: "owl_grad_cap",
    kind: "owl_outfit",
    name: "Graduation Cap",
    nameUrdu: "گریجویشن کیپ",
    blurb: "Wonder is officially a scholar.",
    price: 100,
    emoji: "🎓",
    color: "#1E3A8A",
  },
  {
    id: "owl_iqbal_glasses",
    kind: "owl_outfit",
    name: "Iqbal Glasses",
    nameUrdu: "اقبال کا چشمہ",
    blurb: "Round glasses — channel Allama Iqbal.",
    price: 150,
    emoji: "👓",
    color: "#4B5563",
  },
  {
    id: "owl_eid_lights",
    kind: "owl_outfit",
    name: "Eid Lights",
    nameUrdu: "عید کی لائٹس",
    blurb: "A ring of tiny twinkling lights.",
    price: 200,
    emoji: "✨",
    color: "#F59E0B",
  },
  // --- Themes (dashboard backdrops) ---
  {
    id: "theme_truck_art",
    kind: "theme",
    name: "Pakistani Truck Art",
    nameUrdu: "ٹرک آرٹ",
    blurb: "Vivid hand-painted truck-art tiles.",
    price: 200,
    emoji: "🚚",
    color: "#DC2626",
  },
  {
    id: "theme_jungle",
    kind: "theme",
    name: "Jungle Adventure",
    nameUrdu: "جنگل",
    blurb: "Leafy palms, hidden tigers.",
    price: 250,
    emoji: "🌴",
    color: "#15803D",
  },
  {
    id: "theme_space",
    kind: "theme",
    name: "Space Voyage",
    nameUrdu: "خلائی سفر",
    blurb: "Stars, rockets, gentle nebulae.",
    price: 300,
    emoji: "🚀",
    color: "#312E81",
  },
  {
    id: "theme_mosque_lights",
    kind: "theme",
    name: "Mosque of Lights",
    nameUrdu: "روشنیوں کی مسجد",
    blurb: "Soft minaret lights at dusk.",
    price: 400,
    emoji: "🕌",
    color: "#0F766E",
  },
];

const CATALOG_BY_ID: Record<string, ShopItem> = Object.fromEntries(
  SHOP_CATALOG.map((i) => [i.id, i]),
);

export function getShopItem(id: string): ShopItem | undefined {
  return CATALOG_BY_ID[id];
}

export function isOwlOutfit(id: string): boolean {
  return CATALOG_BY_ID[id]?.kind === "owl_outfit";
}

export function isTheme(id: string): boolean {
  return CATALOG_BY_ID[id]?.kind === "theme";
}
