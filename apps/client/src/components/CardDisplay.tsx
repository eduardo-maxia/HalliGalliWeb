// ─── Card Display ─────────────────────────────────────────────
// Renders a single game card with fruit illustration and count.
// Supports flip animation and face-down state.

import type { Card } from "../game/types";
import { FruitIcon, FRUIT_COLORS, FRUIT_BG_COLORS } from "./FruitIcon";

type CardDisplayProps = {
  card: Card | null;
  faceDown?: boolean;
  size?: "sm" | "md" | "lg";
  animate?: boolean;
};

const SIZES = {
  sm: { w: "w-16", h: "h-24", icon: 24, text: "text-sm" },
  md: { w: "w-28", h: "h-40", icon: 40, text: "text-xl" },
  lg: { w: "w-36", h: "h-52", icon: 56, text: "text-3xl" },
};

export function CardDisplay({
  card,
  faceDown = false,
  size = "md",
  animate = false,
}: CardDisplayProps) {
  const s = SIZES[size];

  if (faceDown || !card) {
    return (
      <div
        className={`${s.w} ${s.h} rounded-2xl flex items-center justify-center shadow-xl ${
          animate ? "animate-card-flip" : ""
        }`}
        style={{
          background: "linear-gradient(145deg, #2a2545, #1e1a33)",
          border: "2px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="text-4xl opacity-20">🃏</div>
      </div>
    );
  }

  const borderColor = FRUIT_COLORS[card.fruit];
  const bgColor = FRUIT_BG_COLORS[card.fruit];

  return (
    <div
      className={`${s.w} ${s.h} rounded-2xl flex flex-col items-center justify-center gap-1 shadow-xl relative overflow-hidden ${
        animate ? "animate-card-flip" : ""
      }`}
      style={{
        background: bgColor,
        border: `2px solid ${borderColor}`,
        boxShadow: `0 4px 20px ${borderColor}33, 0 0 40px ${borderColor}11`,
      }}
    >
      {/* Count badge */}
      <div
        className={`absolute top-1.5 left-2 ${s.text} font-bold`}
        style={{ color: borderColor }}
      >
        {card.count}
      </div>
      <div
        className={`absolute bottom-1.5 right-2 ${s.text} font-bold rotate-180`}
        style={{ color: borderColor }}
      >
        {card.count}
      </div>

      {/* Fruit icons */}
      <div className="flex flex-wrap items-center justify-center gap-0.5">
        {Array.from({ length: card.count }).map((_, i) => (
          <FruitIcon
            key={i}
            fruit={card.fruit}
            size={s.icon / (card.count > 3 ? 1.4 : 1)}
          />
        ))}
      </div>
    </div>
  );
}
