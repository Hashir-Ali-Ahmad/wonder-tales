"use client";

import { useEffect, useRef, useState } from "react";

/**
 * useHubProgress — fetches the kid's mastery once and returns a
 * `{ [tileKey]: count }` map of how many items the kid has mastered
 * per tile. The caller provides a `tileConfig` mapping each tile to
 * its mastery prefix.
 *
 * Used by pillar hubs (Pakistan, Islamic, Science) to overlay a
 * small progress ring on each tile.
 */

export interface HubTileConfig {
  /** Mastery key prefix (e.g. "pk_flag:") */
  prefix: string;
  /** Total items in this module so the ring can compute percent. */
  total: number;
}

export function useHubProgress(
  tileConfig: Record<string, HubTileConfig>,
): {
  counts: Record<string, number> | null;
  loaded: boolean;
} {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [loaded, setLoaded] = useState(false);
  const fetchedOnce = useRef(false);

  useEffect(() => {
    if (fetchedOnce.current) return;
    fetchedOnce.current = true;
    let cancelled = false;

    fetch("/api/child/learn/trace-attempt", {
      method: "GET",
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data: { masteredLetters?: string[] }) => {
        if (cancelled) return;
        const mastered = data.masteredLetters ?? [];
        const next: Record<string, number> = {};
        for (const [key, cfg] of Object.entries(tileConfig)) {
          next[key] = mastered.filter((k) => k.startsWith(cfg.prefix)).length;
        }
        setCounts(next);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
    // tileConfig is a stable object literal in practice; deps array
    // intentionally empty so this only fetches once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { counts, loaded };
}
