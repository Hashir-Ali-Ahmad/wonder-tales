"use client";

import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

/**
 * Shared hook that fetches the kid's mastery state from
 * `/api/child/learn/trace-attempt` and parses out the numbers for a
 * given prefix.
 *
 * Returns `{ learnt, setLearnt, loaded }`:
 *   - `learnt` — Set of mastered numbers within the given prefix
 *     namespace (e.g. for `prefix = "read_blend:"`, returns the word
 *     numbers 1..50 the kid has mastered)
 *   - `setLearnt` — local setter so modules can do optimistic updates
 *     when the kid taps "I learnt this!" while the POST is in flight
 *   - `loaded` — false until the first fetch resolves (success or
 *     error). Lets the calling page render skeleton placeholders
 *     instead of flashing "all unmastered" state during initial paint.
 *
 * Fetch runs once per page mount (refs prevent duplicates under
 * React Strict Mode dev double-fire).
 */
export function useMasteryFetch(prefix: string): {
  learnt: Set<number>;
  setLearnt: Dispatch<SetStateAction<Set<number>>>;
  loaded: boolean;
} {
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const fetchedOnce = useRef(false);

  useEffect(() => {
    if (fetchedOnce.current) return;
    fetchedOnce.current = true;

    let cancelled = false;
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`^${escaped}(\\d+)$`);

    fetch("/api/child/learn/trace-attempt", {
      method: "GET",
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data: { masteredLetters?: string[] }) => {
        if (cancelled) return;
        const next = new Set<number>();
        for (const key of data.masteredLetters ?? []) {
          const m = re.exec(key);
          if (m) next.add(Number(m[1]));
        }
        setLearnt(next);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [prefix]);

  return { learnt, setLearnt, loaded };
}
