// ─── Game Types ───────────────────────────────────────────────
// Pure type definitions for the Halli Galli game engine.
// No runtime code — only shapes.

export type Fruit = "banana" | "strawberry" | "lime" | "plum";

export const ALL_FRUITS: Fruit[] = ["banana", "strawberry", "lime", "plum"];

export type Card = {
  readonly fruit: Fruit;
  readonly count: 1 | 2 | 3 | 4 | 5;
};

export type PlayerId = string;

export type Player = {
  readonly id: PlayerId;
  readonly name: string;
  readonly deck: readonly Card[];   // face-down draw pile
  readonly pile: readonly Card[];   // face-up discard pile (last = top)
  readonly isEliminated: boolean;
};

export type GameStatus = "waiting" | "playing" | "round_end" | "game_over";

export type GameState = {
  readonly players: readonly Player[];
  readonly status: GameStatus;
  readonly currentTurnIndex: number;
  readonly winnerId: PlayerId | null;
  readonly lastBellResult: BellResult | null;
  readonly seed: number;
};

export type BellResult = {
  readonly ringerId: PlayerId;
  readonly winnerId: PlayerId | null;
  readonly isDraw: boolean;
  readonly correctRing: boolean;
  readonly fruitTotals: Record<Fruit, number>;
  readonly matchingFruit: Fruit | null;
  readonly potSize: number; // total cards in all piles at bell time
};

// ─── Sanitized State (sent to clients) ───────────────────────
// Clients see pile tops + deck counts, but NOT other players' deck contents.

export type SanitizedPlayer = {
  readonly id: PlayerId;
  readonly name: string;
  readonly deckCount: number;
  readonly pileCount: number;
  readonly pileTopCard: Card | null;
  readonly isEliminated: boolean;
};

export type SanitizedGameState = {
  readonly players: readonly SanitizedPlayer[];
  readonly status: GameStatus;
  readonly currentTurnIndex: number;
  readonly winnerId: PlayerId | null;
  readonly lastBellResult: BellResult | null;
  readonly myDeckCount: number;
};

// ─── Bell Press Entry (for latency-adjusted resolution) ──────

export type BellPress = {
  readonly playerId: PlayerId;
  readonly adjustedTime: number; // host-side latency-adjusted timestamp
};
