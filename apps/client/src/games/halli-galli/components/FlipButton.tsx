// ─── Flip Button ──────────────────────────────────────────────
// Large, thumb-friendly FLIP button.

type FlipButtonProps = {
  onFlip: () => void;
  disabled?: boolean;
  isMyTurn: boolean;
  cardsLeft: number;
};

export function FlipButton({
  onFlip,
  disabled = false,
  isMyTurn,
  cardsLeft,
}: FlipButtonProps) {
  const isActive = isMyTurn && !disabled && cardsLeft > 0;

  return (
    <button
      id="flip-button"
      onClick={onFlip}
      disabled={!isActive}
      className={`
        relative w-full py-5 rounded-2xl font-bold text-lg tracking-wide
        transition-all duration-200 overflow-hidden
        ${
          isActive
            ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg hover:shadow-xl active:scale-95 animate-pulse-glow cursor-pointer"
            : "bg-surface-700 text-white/30 cursor-not-allowed"
        }
      `}
    >
      {/* Shimmer effect when active */}
      {isActive && (
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              "linear-gradient(90deg, transparent 30%, rgba(255,255,255,0.4) 50%, transparent 70%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 2s infinite",
          }}
        />
      )}

      <span className="relative z-10 flex items-center justify-center gap-2">
        <span className="text-2xl">🃏</span>
        <span>VIRAR</span>
        <span className="text-sm opacity-60">({cardsLeft})</span>
      </span>
    </button>
  );
}
