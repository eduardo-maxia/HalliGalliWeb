// ─── Fruit SVG Icons ──────────────────────────────────────────
// Beautiful inline SVG fruit icons for cards.

import type { Fruit } from "../game/types";

type FruitIconProps = {
  fruit: Fruit;
  size?: number;
};

export function FruitIcon({ fruit, size = 48 }: FruitIconProps) {
  switch (fruit) {
    case "banana":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path
            d="M32 8C24 8 16 16 14 28C12 40 16 52 28 56C32 57 36 56 38 54C42 50 44 42 44 32C44 22 40 14 36 10C34 8.5 33 8 32 8Z"
            fill="#FBBF24"
            stroke="#F59E0B"
            strokeWidth="2"
          />
          <path
            d="M32 8C30 12 28 20 28 30C28 38 30 44 34 48"
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="32" cy="7" rx="4" ry="2" fill="#92400E" />
          <path
            d="M20 24C22 20 26 18 30 18"
            stroke="#FDE68A"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.6"
            fill="none"
          />
        </svg>
      );

    case "strawberry":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <path
            d="M32 12C24 12 16 22 16 36C16 48 24 56 32 56C40 56 48 48 48 36C48 22 40 12 32 12Z"
            fill="#EF4444"
            stroke="#DC2626"
            strokeWidth="2"
          />
          {/* Seeds */}
          <circle cx="26" cy="28" r="1.5" fill="#FDE68A" />
          <circle cx="38" cy="28" r="1.5" fill="#FDE68A" />
          <circle cx="24" cy="36" r="1.5" fill="#FDE68A" />
          <circle cx="32" cy="34" r="1.5" fill="#FDE68A" />
          <circle cx="40" cy="36" r="1.5" fill="#FDE68A" />
          <circle cx="28" cy="42" r="1.5" fill="#FDE68A" />
          <circle cx="36" cy="42" r="1.5" fill="#FDE68A" />
          <circle cx="32" cy="48" r="1.5" fill="#FDE68A" />
          {/* Leaves */}
          <path
            d="M32 12L28 6C28 6 32 4 36 6L32 12Z"
            fill="#22C55E"
            stroke="#16A34A"
            strokeWidth="1"
          />
          <path
            d="M32 12L24 8"
            stroke="#22C55E"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M32 12L40 8"
            stroke="#22C55E"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Shine */}
          <path
            d="M22 26C24 22 28 20 30 20"
            stroke="#FCA5A5"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
            fill="none"
          />
        </svg>
      );

    case "lime":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="34" r="20" fill="#84CC16" stroke="#65A30D" strokeWidth="2" />
          {/* Segments */}
          <circle cx="32" cy="34" r="14" fill="#A3E635" opacity="0.6" />
          <line x1="32" y1="20" x2="32" y2="48" stroke="#65A30D" strokeWidth="1" opacity="0.4" />
          <line x1="18" y1="34" x2="46" y2="34" stroke="#65A30D" strokeWidth="1" opacity="0.4" />
          <line x1="22" y1="24" x2="42" y2="44" stroke="#65A30D" strokeWidth="1" opacity="0.4" />
          <line x1="42" y1="24" x2="22" y2="44" stroke="#65A30D" strokeWidth="1" opacity="0.4" />
          {/* Center */}
          <circle cx="32" cy="34" r="4" fill="#BEF264" />
          {/* Stem */}
          <rect x="30" y="10" width="4" height="6" rx="2" fill="#65A30D" />
          {/* Leaf */}
          <path
            d="M34 12C38 8 44 8 44 12C44 16 38 14 34 12Z"
            fill="#22C55E"
          />
          {/* Shine */}
          <path
            d="M24 26C26 24 28 24 30 24"
            stroke="#D9F99D"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
            fill="none"
          />
        </svg>
      );

    case "plum":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <ellipse cx="32" cy="36" rx="18" ry="20" fill="#A855F7" stroke="#9333EA" strokeWidth="2" />
          {/* Crease */}
          <path
            d="M32 16C30 24 30 36 32 56"
            stroke="#7C3AED"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
            fill="none"
          />
          {/* Stem */}
          <path
            d="M32 16C32 16 34 10 36 8"
            stroke="#92400E"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Leaf */}
          <path
            d="M36 10C40 8 44 10 42 14C40 12 38 12 36 10Z"
            fill="#22C55E"
          />
          {/* Shine */}
          <path
            d="M22 28C24 24 28 22 30 22"
            stroke="#C4B5FD"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.4"
            fill="none"
          />
        </svg>
      );
  }
}

// ─── Fruit color mapping ──────────────────────────────────────

export const FRUIT_COLORS: Record<Fruit, string> = {
  banana: "#FBBF24",
  strawberry: "#EF4444",
  lime: "#84CC16",
  plum: "#A855F7",
};

export const FRUIT_BG_COLORS: Record<Fruit, string> = {
  banana: "rgba(251, 191, 36, 0.15)",
  strawberry: "rgba(239, 68, 68, 0.15)",
  lime: "rgba(132, 204, 22, 0.15)",
  plum: "rgba(168, 85, 247, 0.15)",
};

export const FRUIT_LABELS_PT: Record<Fruit, string> = {
  banana: "Banana",
  strawberry: "Morango",
  lime: "Limão",
  plum: "Ameixa",
};

