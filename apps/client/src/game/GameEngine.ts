// ─── Game Engine ──────────────────────────────────────────────
// Pure, deterministic, zero-side-effect game logic.
// Every function takes state → returns new state. No mutations.

import {
  type Card,
  type Fruit,
  type Player,
  type PlayerId,
  type GameState,
  type BellResult,
  type BellPress,
  type SanitizedGameState,
  type SanitizedPlayer,
  ALL_FRUITS,
} from "./types";
import { mulberry32, seededShuffle } from "./rng";

// ─── Deck Generation ──────────────────────────────────────────
// Official Halli Galli: 56 cards
// 4 fruits × 5 counts (1–5), distributed as follows:
// Count 1: 3 cards, Count 2: 3 cards, Count 3: 3 cards,
// Count 4: 2 cards, Count 5: 3 cards  = 14 per fruit × 4 = 56

const CARD_DISTRIBUTION: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 3,
  2: 3,
  3: 3,
  4: 2,
  5: 3,
};

export function createDeck(seed: number): Card[] {
  const cards: Card[] = [];

  for (const fruit of ALL_FRUITS) {
    for (const [countStr, quantity] of Object.entries(CARD_DISTRIBUTION)) {
      const count = Number(countStr) as 1 | 2 | 3 | 4 | 5;
      for (let i = 0; i < quantity; i++) {
        cards.push({ fruit, count });
      }
    }
  }

  const rng = mulberry32(seed);
  return seededShuffle(cards, rng);
}

// ─── Game Creation ────────────────────────────────────────────

export function createGame(
  playerInfos: { id: PlayerId; name: string }[],
  seed: number,
  cardsPerPlayer?: number
): GameState {
  if (playerInfos.length < 2 || playerInfos.length > 6) {
    throw new Error(`Invalid player count: ${playerInfos.length}. Must be 2–6.`);
  }

  const deck = createDeck(seed);
  const playerCount = playerInfos.length;
  const maxPerPlayer = Math.floor(deck.length / playerCount);
  const perPlayer = cardsPerPlayer
    ? Math.min(cardsPerPlayer, maxPerPlayer)
    : maxPerPlayer;

  const players: Player[] = playerInfos.map((info, i) => ({
    id: info.id,
    name: info.name,
    deck: deck.slice(i * perPlayer, (i + 1) * perPlayer),
    pile: [],
    isEliminated: false,
  }));

  return {
    players,
    status: "playing",
    currentTurnIndex: 0,
    winnerId: null,
    lastBellResult: null,
    seed,
  };
}

// ─── Flip Card ────────────────────────────────────────────────

export function flipCard(state: GameState, playerId: PlayerId): GameState {
  if (state.status !== "playing") {
    return state;
  }

  const playerIndex = state.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1) return state;

  const player = state.players[playerIndex];

  // Can only flip on your turn
  if (playerIndex !== state.currentTurnIndex) return state;

  // Can't flip if eliminated or no cards
  if (player.isEliminated || player.deck.length === 0) return state;

  const newDeck = player.deck.slice(1);
  const flippedCard = player.deck[0];
  const newPile = [...player.pile, flippedCard];

  const newPlayers = state.players.map((p, i) =>
    i === playerIndex ? { ...p, deck: newDeck, pile: newPile } : p
  );

  // Advance to next non-eliminated player
  const nextTurnIndex = getNextPlayerIndex(newPlayers, playerIndex);

  return {
    ...state,
    players: newPlayers,
    currentTurnIndex: nextTurnIndex,
  };
}

// ─── Check for Bell Condition ─────────────────────────────────
// Scans all visible pile tops. Returns the matching fruit if
// any fruit sums to exactly 5, otherwise null.

export function checkBellCondition(
  state: GameState
): { fruit: Fruit; total: number } | null {
  const totals = countVisibleFruits(state);

  for (const fruit of ALL_FRUITS) {
    if (totals[fruit] === 5) {
      return { fruit, total: 5 };
    }
  }

  return null;
}

// ─── Count Visible Fruits ─────────────────────────────────────
// Only counts the TOP card of each player's pile.

export function countVisibleFruits(
  state: GameState
): Record<Fruit, number> {
  const totals: Record<Fruit, number> = {
    banana: 0,
    strawberry: 0,
    lime: 0,
    plum: 0,
  };

  for (const player of state.players) {
    if (player.isEliminated) continue;
    if (player.pile.length === 0) continue;

    const topCard = player.pile[player.pile.length - 1];
    totals[topCard.fruit] += topCard.count;
  }

  return totals;
}

// ─── Press Bell ───────────────────────────────────────────────
// Called when a player rings the bell.
// Returns the result including whether it was correct.

export function pressBell(
  state: GameState,
  ringerId: PlayerId
): BellResult {
  const bellCondition = checkBellCondition(state);
  const totals = countVisibleFruits(state);
  const correctRing = bellCondition !== null;
  const potSize = state.players.reduce((sum, p) => sum + p.pile.length, 0);

  return {
    ringerId,
    winnerId: correctRing ? ringerId : null,
    isDraw: false,
    correctRing,
    fruitTotals: totals,
    matchingFruit: bellCondition?.fruit ?? null,
    potSize,
  };
}

// ─── Resolve Bell with Multiple Presses ───────────────────────
// For simultaneous bell presses with latency adjustment.

export function resolveBellContest(
  state: GameState,
  presses: BellPress[],
  drawThresholdMs: number = 30
): BellResult {
  if (presses.length === 0) {
    throw new Error("No bell presses to resolve");
  }

  const bellCondition = checkBellCondition(state);
  const totals = countVisibleFruits(state);
  const correctRing = bellCondition !== null;
  const potSize = state.players.reduce((sum, p) => sum + p.pile.length, 0);

  if (!correctRing) {
    // Wrong ring — first ringer gets the penalty
    const sorted = [...presses].sort((a, b) => a.adjustedTime - b.adjustedTime);
    return {
      ringerId: sorted[0].playerId,
      winnerId: null,
      isDraw: false,
      correctRing: false,
      fruitTotals: totals,
      matchingFruit: null,
      potSize,
    };
  }

  // Correct ring — find winner by earliest adjusted time
  const sorted = [...presses].sort((a, b) => a.adjustedTime - b.adjustedTime);
  const fastest = sorted[0];
  const second = sorted.length > 1 ? sorted[1] : null;

  const isDraw =
    second !== null &&
    Math.abs(fastest.adjustedTime - second.adjustedTime) < drawThresholdMs;

  return {
    ringerId: fastest.playerId,
    winnerId: fastest.playerId,
    isDraw,
    correctRing: true,
    fruitTotals: totals,
    matchingFruit: bellCondition.fruit,
    potSize,
  };
}

// ─── Resolve Round (correct bell) ─────────────────────────────
// Winner collects ALL face-up piles from ALL players.

export function resolveRoundWin(
  state: GameState,
  winnerId: PlayerId
): GameState {
  // Collect all pile cards
  const collectedCards: Card[] = [];
  for (const player of state.players) {
    collectedCards.push(...player.pile);
  }

  // Winner adds collected cards to bottom of their deck
  const newPlayers = state.players.map((p) => {
    const newPile: Card[] = []; // All piles cleared
    if (p.id === winnerId) {
      return {
        ...p,
        deck: [...p.deck, ...collectedCards],
        pile: newPile,
      };
    }
    return { ...p, pile: newPile };
  });

  return {
    ...state,
    players: newPlayers,
    status: "playing",
    lastBellResult: null,
  };
}

// ─── Resolve Round (wrong bell — penalty) ─────────────────────
// 1. Each player's pile cards return to the bottom of their own deck.
// 2. Then the ringer gives 1 card from their deck to each other active player.

export function resolveRoundPenalty(
  state: GameState,
  ringerId: PlayerId
): GameState {
  const ringerIndex = state.players.findIndex((p) => p.id === ringerId);
  if (ringerIndex === -1) return state;

  // Step 1: Return each player's pile to the bottom of their own deck
  const playersWithPilesReturned = state.players.map((p) => ({
    ...p,
    deck: [...p.deck, ...p.pile],
    pile: [] as Card[],
  }));

  // Step 2: Apply penalty — ringer gives 1 card per active opponent
  const ringer = playersWithPilesReturned[ringerIndex];
  const activePlayers = playersWithPilesReturned.filter(
    (p) => !p.isEliminated && p.id !== ringerId
  );

  const cardsToGive = Math.min(ringer.deck.length, activePlayers.length);
  const givenCards = ringer.deck.slice(0, cardsToGive);
  const remainingDeck = ringer.deck.slice(cardsToGive);

  const activePlayerIds = new Set(activePlayers.map((p) => p.id));
  let givenIndex = 0;
  const newPlayers = playersWithPilesReturned.map((p) => {
    if (p.id === ringerId) {
      return { ...p, deck: remainingDeck };
    }
    if (activePlayerIds.has(p.id) && givenIndex < givenCards.length) {
      const card = givenCards[givenIndex++];
      return { ...p, deck: [...p.deck, card] };
    }
    return p;
  });

  return {
    ...state,
    players: newPlayers,
    status: "playing",
    lastBellResult: null,
  };
}

// ─── Check Eliminations ───────────────────────────────────────

export function checkEliminations(state: GameState): GameState {
  const newPlayers = state.players.map((p) => {
    if (p.isEliminated) return p;
    if (p.deck.length === 0 && p.pile.length === 0) {
      return { ...p, isEliminated: true };
    }
    return p;
  });

  return { ...state, players: newPlayers };
}

// ─── Check Game Over ──────────────────────────────────────────

export function checkGameOver(state: GameState): GameState {
  const activePlayers = state.players.filter((p) => !p.isEliminated);

  if (activePlayers.length <= 1) {
    const winner = activePlayers.length === 1 ? activePlayers[0] : null;
    return {
      ...state,
      status: "game_over",
      winnerId: winner?.id ?? null,
    };
  }

  return state;
}

// ─── Sanitize State for Client ────────────────────────────────

export function sanitizeState(
  state: GameState,
  forPlayerId: PlayerId
): SanitizedGameState {
  const sanitizedPlayers: SanitizedPlayer[] = state.players.map((p) => ({
    id: p.id,
    name: p.name,
    deckCount: p.deck.length,
    pileCount: p.pile.length,
    pileTopCard: p.pile.length > 0 ? p.pile[p.pile.length - 1] : null,
    isEliminated: p.isEliminated,
  }));

  const myPlayer = state.players.find((p) => p.id === forPlayerId);

  return {
    players: sanitizedPlayers,
    status: state.status,
    currentTurnIndex: state.currentTurnIndex,
    winnerId: state.winnerId,
    lastBellResult: state.lastBellResult,
    myDeckCount: myPlayer?.deck.length ?? 0,
  };
}

// ─── Helper: Get Next Player Index ────────────────────────────

function getNextPlayerIndex(
  players: readonly Player[],
  currentIndex: number
): number {
  const count = players.length;
  let next = (currentIndex + 1) % count;

  // Loop to find next non-eliminated player with cards
  for (let i = 0; i < count; i++) {
    const player = players[next];
    if (!player.isEliminated && player.deck.length > 0) {
      return next;
    }
    next = (next + 1) % count;
  }

  return currentIndex; // fallback (shouldn't happen in normal play)
}

// ─── Get Current Turn Player ──────────────────────────────────

export function getCurrentTurnPlayer(state: GameState): Player | null {
  if (state.status !== "playing") return null;
  return state.players[state.currentTurnIndex] ?? null;
}
