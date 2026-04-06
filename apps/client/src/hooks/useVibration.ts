// ─── Vibration Hook ───────────────────────────────────────────
// Wrapper around navigator.vibrate() with predefined patterns.

import { useCallback } from "react";

type VibrationPattern = "tap" | "bell" | "success" | "fail" | "short";

const PATTERNS: Record<VibrationPattern, number | number[]> = {
  tap: 10,
  bell: [50, 30, 80],
  success: [30, 50, 30, 50, 100],
  fail: [100, 50, 200],
  short: 5,
};

export function useVibration() {
  const vibrate = useCallback((pattern: VibrationPattern) => {
    try {
      if ("vibrate" in navigator) {
        navigator.vibrate(PATTERNS[pattern]);
      }
    } catch {
      // Silently fail
    }
  }, []);

  const cancel = useCallback(() => {
    try {
      if ("vibrate" in navigator) {
        navigator.vibrate(0);
      }
    } catch {
      // Silently fail
    }
  }, []);

  return { vibrate, cancel };
}
