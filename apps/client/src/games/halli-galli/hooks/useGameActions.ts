// ─── Game Actions Hook ────────────────────────────────────────
// Exposes flip() and ringBell() — sends intents via WebRTC.

import { useCallback, useRef } from "react";
import { useGameStore } from "../store/gameStore";
import { useSound } from "./useSound";
import { useVibration } from "./useVibration";

type GameActions = {
  flip: () => void;
  ringBell: () => void;
};

// These will be set by the connection hook
let _sendFlip: (() => void) | null = null;
let _sendBell: (() => void) | null = null;

export function setGameActionSenders(
  sendFlip: () => void,
  sendBell: () => void
) {
  _sendFlip = sendFlip;
  _sendBell = sendBell;
}

export function useGameActions(): GameActions {
  const { play } = useSound();
  const { vibrate } = useVibration();
  const setBellCooldown = useGameStore((s) => s.setBellCooldown);
  const bellCooldown = useGameStore((s) => s.bellCooldown);
  const cooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flip = useCallback(() => {
    if (_sendFlip) {
      _sendFlip();
      play("flip");
      vibrate("tap");
    }
  }, [play, vibrate]);

  const ringBell = useCallback(() => {
    if (bellCooldown) return;
    if (_sendBell) {
      _sendBell();
      play("bell");
      vibrate("bell");

      // Cooldown
      setBellCooldown(true);
      if (cooldownRef.current) clearTimeout(cooldownRef.current);
      cooldownRef.current = setTimeout(() => {
        setBellCooldown(false);
      }, 100);
    }
  }, [bellCooldown, play, vibrate, setBellCooldown]);

  return { flip, ringBell };
}
