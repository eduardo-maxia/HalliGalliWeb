// ─── Bell Button ──────────────────────────────────────────────
// Large, always-accessible BELL button with haptic & sound feedback.

import { useState, useCallback } from "react";

type BellButtonProps = {
  onRing: () => void;
  disabled?: boolean;
  cooldown?: boolean;
};

export function BellButton({
  onRing,
  disabled = false,
  cooldown = false,
}: BellButtonProps) {
  const [isRinging, setIsRinging] = useState(false);

  const handlePress = useCallback(() => {
    if (disabled || cooldown) return;

    setIsRinging(true);
    onRing();

    setTimeout(() => setIsRinging(false), 600);
  }, [disabled, cooldown, onRing]);

  return (
    <button
      id="bell-button"
      onClick={handlePress}
      disabled={disabled || cooldown}
      className={`
        relative w-full py-7 rounded-3xl font-black text-xl tracking-wider
        transition-all duration-150 select-none
        ${
          disabled || cooldown
            ? "bg-surface-700 text-white/20 cursor-not-allowed"
            : "bg-gradient-to-b from-yellow-400 via-yellow-500 to-amber-600 text-amber-900 shadow-2xl hover:shadow-3xl active:scale-[0.97] cursor-pointer"
        }
        ${isRinging ? "animate-bell-ring" : ""}
      `}
      style={
        !disabled && !cooldown
          ? {
              boxShadow:
                "0 8px 32px rgba(251, 191, 36, 0.3), 0 2px 8px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.3)",
            }
          : undefined
      }
    >
      {/* Metal rim effect */}
      {!disabled && !cooldown && (
        <div
          className="absolute inset-0 rounded-3xl"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 40%, transparent 60%, rgba(0,0,0,0.1) 100%)",
          }}
        />
      )}

      <span className="relative z-10 flex items-center justify-center gap-3">
        <span className="text-4xl" style={{ filter: disabled ? "grayscale(1)" : "none" }}>
          🔔
        </span>
        <span>BELL</span>
        <span className="text-4xl" style={{ filter: disabled ? "grayscale(1)" : "none" }}>
          🔔
        </span>
      </span>
    </button>
  );
}
