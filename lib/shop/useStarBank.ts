"use client";

import { useEffect, useState } from "react";

/**
 * v6.7 Star Bank — shared client store + hook.
 *
 * The kid's star balance, inventory, and equipped items live on the
 * server; this module is a tiny in-memory cache + pub-sub so every
 * widget that reads it (StarHud, Shop, OwlCompanion outfit overlay,
 * Dashboard theme) renders the same number without each one issuing
 * its own fetch.
 *
 * Mutators (`spendOnPurchase`, `equipItem`, `bumpStarsLocal`) update
 * the cache optimistically and broadcast to listeners so the HUD
 * tweens immediately, then the actual fetch reconciles.
 *
 * Star awards happen server-side in /api/child/learn/trace-attempt;
 * the masteryQueue hook calls `bumpStarsLocal(serverStars)` whenever
 * an attempt returns a fresh balance so the HUD pops without a
 * second roundtrip.
 */

export interface StarBank {
  stars: number;
  ownedItems: string[];
  equippedOwlOutfit: string;
  equippedTheme: string;
  loaded: boolean;
}

const INITIAL: StarBank = {
  stars: 0,
  ownedItems: [],
  equippedOwlOutfit: "",
  equippedTheme: "",
  loaded: false,
};

type Listener = (s: StarBank) => void;
const listeners = new Set<Listener>();
let current: StarBank = INITIAL;
let fetchPromise: Promise<void> | null = null;

function broadcast() {
  listeners.forEach((l) => l(current));
}

async function fetchOnce(): Promise<void> {
  if (current.loaded || typeof window === "undefined") return;
  if (fetchPromise) return fetchPromise;

  fetchPromise = (async () => {
    try {
      const r = await fetch("/api/child/stars", {
        credentials: "include",
        cache: "no-store",
      });
      if (r.ok) {
        const data = await r.json();
        current = {
          stars: data.stars ?? 0,
          ownedItems: data.ownedItems ?? [],
          equippedOwlOutfit: data.equippedOwlOutfit ?? "",
          equippedTheme: data.equippedTheme ?? "",
          loaded: true,
        };
        broadcast();
      } else {
        // 401 (not a kid session) — mark loaded so the HUD silently
        // stays hidden instead of spinning forever.
        current = { ...current, loaded: true };
        broadcast();
      }
    } catch {
      current = { ...current, loaded: true };
      broadcast();
    }
  })();
  return fetchPromise;
}

/** Background refresh — used after a purchase to reconcile. */
async function refresh(): Promise<void> {
  try {
    const r = await fetch("/api/child/stars", {
      credentials: "include",
      cache: "no-store",
    });
    if (r.ok) {
      const data = await r.json();
      current = {
        stars: data.stars ?? 0,
        ownedItems: data.ownedItems ?? [],
        equippedOwlOutfit: data.equippedOwlOutfit ?? "",
        equippedTheme: data.equippedTheme ?? "",
        loaded: true,
      };
      broadcast();
    }
  } catch {}
}

/**
 * Server hit: buy an item. On success the cache is updated and the
 * resolved promise carries the post-purchase snapshot. On insufficient
 * funds / already-owned the promise resolves with `success: false` and
 * a code — the shop UI shows the right toast.
 */
export async function purchaseItem(
  itemId: string,
): Promise<
  | { success: true; bank: StarBank }
  | { success: false; code: string; stars?: number; needed?: number }
> {
  try {
    const r = await fetch("/api/child/stars/purchase", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ itemId }),
    });
    const data = await r.json().catch(() => ({}));
    if (r.ok && data?.success) {
      current = {
        stars: data.stars ?? 0,
        ownedItems: data.ownedItems ?? [],
        equippedOwlOutfit: data.equippedOwlOutfit ?? "",
        equippedTheme: data.equippedTheme ?? "",
        loaded: true,
      };
      broadcast();
      return { success: true, bank: current };
    }
    return {
      success: false,
      code: data?.code ?? "error",
      stars: data?.stars,
      needed: data?.needed,
    };
  } catch {
    return { success: false, code: "network" };
  }
}

/**
 * Equip (or unequip with itemId="") an owned item. The server is
 * authoritative on ownership; on success the cache flips and every
 * widget rerenders.
 */
export async function equipItem(
  itemId: string,
  kind?: "owl_outfit" | "theme",
): Promise<boolean> {
  try {
    const r = await fetch("/api/child/stars/equip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ itemId, kind }),
    });
    const data = await r.json().catch(() => ({}));
    if (r.ok && data?.success) {
      current = {
        stars: data.stars ?? current.stars,
        ownedItems: data.ownedItems ?? current.ownedItems,
        equippedOwlOutfit: data.equippedOwlOutfit ?? "",
        equippedTheme: data.equippedTheme ?? "",
        loaded: true,
      };
      broadcast();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Called from the mastery-queue's success path with the server's
 * post-update `stars` value. Skips a roundtrip — the HUD pops as
 * soon as the kid finishes a letter.
 */
export function bumpStarsLocal(serverStars: number) {
  if (typeof serverStars !== "number") return;
  if (serverStars === current.stars) return;
  current = { ...current, stars: serverStars, loaded: true };
  broadcast();
}

export function useStarBank(): StarBank & {
  refresh: () => Promise<void>;
} {
  const [, force] = useState(0);

  useEffect(() => {
    fetchOnce();
    const l: Listener = () => force((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  return { ...current, refresh };
}
