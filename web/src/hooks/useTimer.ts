"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Returns the number of seconds elapsed since `startedAt`.
 * Updates every second while the quiz is active.
 * Returns null when startedAt is null (quiz not started).
 */
export function useTimer(startedAt: number | null, active: boolean): number | null {
  const [elapsed, setElapsed] = useState<number | null>(null);
  const rafRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Clear any existing interval on every dependency change
    if (rafRef.current !== null) {
      clearInterval(rafRef.current);
      rafRef.current = null;
    }

    if (startedAt === null || !active) {
      setElapsed(null);
      return;
    }

    // Immediately compute on mount so there's no 1-second blank
    setElapsed(Math.floor((Date.now() - startedAt) / 1000));

    rafRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);

    return () => {
      if (rafRef.current !== null) clearInterval(rafRef.current);
    };
  }, [startedAt, active]);

  return elapsed;
}

/** Format seconds → "0:00" style */
export function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Format seconds → "Xm Ys" for the results page */
export function formatFinal(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

/** Returns "normal" | "warn" | "urgent" based on elapsed time */
export function timerState(seconds: number): "normal" | "warn" | "urgent" {
  if (seconds >= 600) return "urgent"; // 10 min+
  if (seconds >= 300) return "warn";   // 5 min+
  return "normal";
}
