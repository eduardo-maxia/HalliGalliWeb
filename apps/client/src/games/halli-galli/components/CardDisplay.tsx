// ─── Card Display ─────────────────────────────────────────────
// Renders a single game card with fruit illustration and count.
// Supports flip animation and face-down state.

import type { Card } from "../game/types";
import { FruitIcon, FRUIT_COLORS, FRUIT_BG_COLORS } from "./FruitIcon";

type CardDisplayProps = {
  card: Card | null;
  faceDown?: boolean;
  size?: "sm" | "md" | "lg" | "full";
  animate?: boolean;
};

const SIZES = {
  sm: { w: "w-16 w-min-16", h: "h-24", icon: 24, text: "text-sm", flex: "flex-none" },
  md: { w: "w-28 w-min-28", h: "h-40", icon: 40, text: "text-xl", flex: "flex-none" },
  lg: { w: "w-36 w-min-36", h: "h-52", icon: 56, text: "text-3xl", flex: "flex-none" },
  full: { w: "w-full max-w-sm", h: "h-full min-h-[30vh]", icon: 120, text: "text-5xl", flex: "flex-1" }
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
        className={`${s.flex} ${s.w} ${s.h} rounded-2xl flex items-center justify-center shadow-xl ${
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

  const renderFruits = () => {
    let iconSize = s.icon;
    if (card.count <= 2) iconSize *= 1.35;
    else if (card.count > 3) iconSize *= 0.85;

    const icon = (key: number) => <FruitIcon key={key} fruit={card.fruit} size={iconSize} />;

    switch (card.count) {
      case 1:
        return <div className="flex items-center justify-center w-full h-full">{icon(0)}</div>;
      case 2:
        return (
          <div className="flex flex-col justify-between h-[55%] w-[45%]">
            <div className="self-start flex-none">{icon(0)}</div>
            <div className="self-end flex-none">{icon(1)}</div>
          </div>
        );
      case 3:
        return (
          <div className="flex flex-col justify-between h-[65%] w-[75%]">
            <div className="self-start flex-none">{icon(0)}</div>
            <div className="self-center flex-none">{icon(1)}</div>
            <div className="self-end flex-none">{icon(2)}</div>
          </div>
        );
      case 4:
        return (
          <div className="flex flex-col justify-around h-[65%] w-[60%]">
            <div className="flex justify-between w-full flex-none">{icon(0)}{icon(1)}</div>
            <div className="flex justify-between w-full flex-none">{icon(2)}{icon(3)}</div>
          </div>
        );
      case 5:
        return (
          <div className="flex flex-col justify-between h-[70%] w-[65%] relative">
            <div className="flex justify-between w-full flex-none">{icon(0)}{icon(1)}</div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">{icon(2)}</div>
            <div className="flex justify-between w-full flex-none">{icon(3)}{icon(4)}</div>
          </div>
        );
      default:
        return (
          <div className="flex flex-wrap items-center justify-center gap-1">
            {Array.from({ length: card.count }).map((_, i) => icon(i))}
          </div>
        );
    }
  };

  return (
    <div
      className={`${s.flex} ${s.w} ${s.h} rounded-3xl flex flex-col items-center justify-center gap-2 shadow-2xl relative overflow-hidden ${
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

      {/* Fruit Layout */}
      <div className="w-full flex-1 flex items-center justify-center relative p-2 z-10">
        {renderFruits()}
      </div>
    </div>
  );
}
