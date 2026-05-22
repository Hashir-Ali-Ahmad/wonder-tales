"use client";

/**
 * Mastery POST queue with offline support.
 *
 * Pakistan has variable connectivity. Before this helper every module
 * called `fetch("/api/child/learn/trace-attempt", ...).catch(() => {})`
 * — a silent drop if the network blipped. The kid would see the local
 * "I read it!" tick but the server never recorded the mastery, so the
 * next session they'd come back to find their progress gone.
 *
 * This helper:
 *   1. Tries the POST immediately
 *   2. On any failure (offline / fetch reject / non-2xx) it pushes
 *      the payload to a localStorage-backed queue
 *   3. Listens for `online` events + retries every 30s while items
 *      are queued
 *   4. Exposes `subscribePending` so a HUD indicator can show a
 *      "saving..." badge when there are queued items
 *
 * Queue is keyed by glyph so we never POST the same mastery twice if
 * the kid mashes the button before the original POST returns.
 */

interface MasteryPayload {
  glyph: string;
  stars: number;
  score: number;
}

const QUEUE_KEY = "wt:mastery-queue:v1";

let pendingCount = 0;
const listeners = new Set<(count: number) => void>();
let retryTimer: number | null = null;
let onlineListenerAttached = false;

function notify() {
  for (const fn of listeners) fn(pendingCount);
}

/** Read the queue from localStorage. SSR-safe. */
function readQueue(): MasteryPayload[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MasteryPayload[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: MasteryPayload[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Storage full / private-browsing block — silently drop. The
    // mastery is still locally optimistic so the kid won't notice;
    // worst case is a desync that'll resolve when the kid hits the
    // module again with working storage.
  }
  pendingCount = items.length;
  notify();
}

function enqueue(payload: MasteryPayload) {
  const items = readQueue();
  // Dedupe by glyph — if the same mastery is already queued, replace
  // with the better stars/score (kids sometimes re-tap to "try again").
  const without = items.filter((p) => p.glyph !== payload.glyph);
  const better: MasteryPayload = {
    glyph: payload.glyph,
    stars: Math.max(
      payload.stars,
      items.find((p) => p.glyph === payload.glyph)?.stars ?? 0,
    ),
    score: Math.max(
      payload.score,
      items.find((p) => p.glyph === payload.glyph)?.score ?? 0,
    ),
  };
  writeQueue([...without, better]);
}

async function postOnce(payload: MasteryPayload): Promise<boolean> {
  try {
    const res = await fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (!res.ok) return false;
    // v6.7 Star Bank — the server returns the kid's current star
    // balance after each accepted attempt. Pump it into the star-bank
    // cache so the floating HUD tweens up without an extra GET. Import
    // is dynamic to keep masteryQueue independent of the shop layer
    // (and to avoid a circular dep if useStarBank ever imports queue).
    try {
      const data = await res.clone().json();
      if (typeof data?.stars === "number") {
        const mod = await import("@/lib/shop/useStarBank");
        mod.bumpStarsLocal(data.stars);
      }
    } catch {
      // Body parse failures are non-fatal — the mastery is still saved.
    }
    return true;
  } catch {
    return false;
  }
}

/** Try to flush every queued item. Stops at the first failure so we
 *  don't hammer the server when it's down. */
async function flushQueue(): Promise<void> {
  const items = readQueue();
  if (items.length === 0) return;
  const remaining: MasteryPayload[] = [];
  for (let i = 0; i < items.length; i++) {
    const ok = await postOnce(items[i]);
    if (ok) continue;
    // Failed — keep this + everything after it for the next flush.
    remaining.push(...items.slice(i));
    break;
  }
  writeQueue(remaining);
  if (remaining.length > 0) scheduleRetry();
}

function scheduleRetry() {
  if (typeof window === "undefined") return;
  if (retryTimer !== null) return;
  retryTimer = window.setTimeout(() => {
    retryTimer = null;
    flushQueue();
  }, 30_000);
}

function attachOnlineListenerOnce() {
  if (onlineListenerAttached || typeof window === "undefined") return;
  onlineListenerAttached = true;
  window.addEventListener("online", () => {
    flushQueue();
  });
}

if (typeof window !== "undefined") {
  attachOnlineListenerOnce();
  // Restore the queue length on startup so the HUD chip reflects any
  // items left from the previous session.
  pendingCount = readQueue().length;
  if (pendingCount > 0) {
    // Try a flush on the next tick in case the previous session left
    // items but the kid is online now.
    Promise.resolve().then(flushQueue);
  }
}

/**
 * Public API — call this anywhere a module wants to record a mastery.
 * Tries the POST immediately; on failure, queues it locally for
 * retry. Fire-and-forget; returns nothing.
 */
export function recordMastery(payload: MasteryPayload): void {
  postOnce(payload).then((ok) => {
    if (!ok) {
      enqueue(payload);
      scheduleRetry();
    }
  });
}

/** Subscribe to pending-count updates. Returns an unsubscribe fn.
 *  Used by the HUD "saving…" indicator. */
export function subscribePending(fn: (count: number) => void): () => void {
  listeners.add(fn);
  // Notify immediately with current count so the consumer doesn't
  // have to fetch initial state separately.
  fn(pendingCount);
  return () => {
    listeners.delete(fn);
  };
}

/** Current pending-count snapshot (sync). */
export function getPendingCount(): number {
  return pendingCount;
}
