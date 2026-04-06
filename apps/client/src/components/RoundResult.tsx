// ─── Round Result Overlay ─────────────────────────────────────
// Modal showing bell result — winner, penalty, or draw.

import { useEffect, useState } from "react";
import type { BellResult } from "../game/types";
import { FRUIT_COLORS } from "./FruitIcon";

type RoundResultProps = {
  result: BellResult;
  myPlayerId: string;
  onDismiss: () => void;
};

export function RoundResult({ result, myPlayerId, onDismiss }: RoundResultProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Animate in
    requestAnimationFrame(() => setVisible(true));

    // Auto-dismiss
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, 2500);

    return () => clearTimeout(timer);
  }, [onDismiss]);

  const isMyRing = result.ringerId === myPlayerId;
  const isMyWin = result.winnerId === myPlayerId;

  return (
    <div
      className={`
        fixed inset-0 z-50 flex items-center justify-center p-6
        transition-all duration-300
        ${visible ? "opacity-100" : "opacity-0"}
      `}
      onClick={() => {
        setVisible(false);
        setTimeout(onDismiss, 300);
      }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Content */}
      <div
        className={`
          relative glass-strong rounded-3xl p-8 max-w-sm w-full text-center
          transition-all duration-300
          ${visible ? "scale-100 translate-y-0" : "scale-90 translate-y-4"}
        `}
      >
        {/* Icon */}
        <div className="text-6xl mb-4">
          {result.correctRing ? (isMyWin ? "🎉" : "😮") : (isMyRing ? "😬" : "😏")}
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold mb-2">
          {result.correctRing
            ? result.isDraw
              ? "Draw!"
              : isMyWin
              ? "You Win the Round!"
              : "Round Won!"
            : isMyRing
            ? "Wrong Bell! 🔕"
            : "False Ring!"}
        </h2>

        {/* Subtitle */}
        <p className="text-white/60 text-sm mb-4">
          {result.correctRing && result.matchingFruit
            ? `${result.matchingFruit} = 5 ✓`
            : "No fruit totals exactly 5"}
        </p>

        {/* Fruit totals */}
        <div className="flex justify-center gap-4 mb-4">
          {(Object.entries(result.fruitTotals) as [string, number][]).map(
            ([fruit, count]) => (
              <div key={fruit} className="flex flex-col items-center gap-1">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{
                    background: `${FRUIT_COLORS[fruit as keyof typeof FRUIT_COLORS]}22`,
                    color: FRUIT_COLORS[fruit as keyof typeof FRUIT_COLORS],
                    border: count === 5 ? `2px solid ${FRUIT_COLORS[fruit as keyof typeof FRUIT_COLORS]}` : "none",
                  }}
                >
                  {count}
                </div>
                <span className="text-[10px] text-white/40 capitalize">
                  {fruit}
                </span>
              </div>
            )
          )}
        </div>

        <p className="text-xs text-white/30">Tap to dismiss</p>
      </div>
    </div>
  );
}
