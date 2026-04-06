// ─── Debug Log ────────────────────────────────────────────────
// Captures every game event with host timestamps, fruit totals,
// and state snapshots. Only active in dev mode.

import type { Fruit, GameState, BellPress, BellResult, Card } from "./types";
import { countVisibleFruits, checkBellCondition } from "./GameEngine";

export type LogLevel = "info" | "warn" | "error" | "debug";

export type GameLogEntry = {
  id: number;
  timestamp: number;          // performance.now() at host
  relativeMs: number;         // ms since game started
  level: LogLevel;
  event: string;              // e.g. "FLIP", "BELL_RECEIVED", "BELL_RESOLVED"
  playerId?: string;
  playerName?: string;
  detail: string;             // human-readable description
  data?: Record<string, unknown>; // raw data for inspection
};

class GameDebugLog {
  private entries: GameLogEntry[] = [];
  private nextId = 1;
  private gameStartTime = 0;
  private playerNames: Map<string, string> = new Map();
  private listeners: Set<() => void> = new Set();

  /** Call when the game starts to reset logs and set baseline time */
  startGame(players: { id: string; name: string }[]): void {
    this.entries = [];
    this.nextId = 1;
    this.gameStartTime = performance.now();
    this.playerNames.clear();
    for (const p of players) {
      this.playerNames.set(p.id, p.name);
    }
    this.add("info", "GAME_START", undefined, `Jogo iniciado com ${players.length} jogadores`, {
      players: players.map((p) => ({ id: p.id, name: p.name })),
    });
  }

  /** Get human-readable player name */
  private pName(id?: string): string {
    if (!id) return "?";
    return this.playerNames.get(id) ?? id.slice(0, 8);
  }

  /** Log a FLIP event */
  logFlip(state: GameState, playerId: string, card: Card | null): void {
    const totals = countVisibleFruits(state);
    const bellCond = checkBellCondition(state);
    const pName = this.pName(playerId);

    this.add("info", "FLIP", playerId, 
      `${pName} virou ${card ? `${card.count}x ${card.fruit}` : "nenhuma carta"}` +
      ` | Totais: ${this.formatTotals(totals)}` +
      (bellCond ? ` | ⚠️ BELL CONDITION: ${bellCond.fruit}=${bellCond.total}` : ""),
      {
        card,
        fruitTotals: totals,
        bellCondition: bellCond,
        currentTurnIndex: state.currentTurnIndex,
        piles: state.players.map((p) => ({
          id: p.id,
          name: p.name,
          pileTop: p.pile.length > 0 ? p.pile[p.pile.length - 1] : null,
          pileCount: p.pile.length,
          deckCount: p.deck.length,
        })),
      }
    );
  }

  /** Log when a BELL message is received by the host */
  logBellReceived(state: GameState, playerId: string, sentAt: number): void {
    const totals = countVisibleFruits(state);
    const bellCond = checkBellCondition(state);
    const pName = this.pName(playerId);

    this.add("warn", "BELL_RECEIVED", playerId,
      `${pName} tocou o sino (sentAt=${Math.round(sentAt)})` +
      ` | Totais no momento: ${this.formatTotals(totals)}` +
      (bellCond ? ` | ✅ Condição válida: ${bellCond.fruit}=${bellCond.total}` : " | ❌ Nenhuma fruta = 5"),
      {
        sentAt,
        fruitTotals: totals,
        bellCondition: bellCond,
        stateAtBellReceive: {
          currentTurnIndex: state.currentTurnIndex,
          piles: state.players.map((p) => ({
            id: p.id,
            name: p.name,
            pileTop: p.pile.length > 0 ? p.pile[p.pile.length - 1] : null,
            pileCount: p.pile.length,
            deckCount: p.deck.length,
          })),
        },
      }
    );
  }

  /** Log the pending bell presses being collected */
  logBellPending(presses: BellPress[]): void {
    this.add("debug", "BELL_PENDING", undefined,
      `${presses.length} toque(s) pendente(s): ${presses.map(p => `${this.pName(p.playerId)} (t=${Math.round(p.adjustedTime)})`).join(", ")}`,
      { presses }
    );
  }

  /** Log when bell presses are resolved */
  logBellResolved(state: GameState, result: BellResult, presses: BellPress[]): void {
    const totals = countVisibleFruits(state);

    this.add(result.correctRing ? "info" : "error", "BELL_RESOLVED", result.ringerId,
      (result.correctRing
        ? `✅ Sino CORRETO! ${this.pName(result.winnerId ?? undefined)} ganha ${result.potSize} cartas (${result.matchingFruit}=5)`
        : `❌ Sino ERRADO! ${this.pName(result.ringerId)} perde cartas`) +
      ` | Totais usados: ${this.formatTotals(result.fruitTotals)}` +
      ` | Totais reais do state: ${this.formatTotals(totals)}`,
      {
        result,
        pressCount: presses.length,
        presses,
        stateAtResolve: {
          currentTurnIndex: state.currentTurnIndex,
          piles: state.players.map((p) => ({
            id: p.id,
            name: p.name,
            pileTop: p.pile.length > 0 ? p.pile[p.pile.length - 1] : null,
            pileCount: p.pile.length,
            deckCount: p.deck.length,
          })),
        },
      }
    );
  }

  /** Log state updates */
  logStateUpdate(event: string, state: GameState, detail?: string): void {
    const totals = countVisibleFruits(state);
    this.add("debug", event, undefined,
      (detail ?? event) + ` | Totais: ${this.formatTotals(totals)}`,
      {
        fruitTotals: totals,
        currentTurnIndex: state.currentTurnIndex,
        activePlayers: state.players.filter((p) => !p.isEliminated).length,
      }
    );
  }

  /** Log round ready */
  logRoundReady(playerId: string, totalReady: number, totalActive: number): void {
    this.add("info", "ROUND_READY", playerId,
      `${this.pName(playerId)} pronto (${totalReady}/${totalActive})`,
    );
  }

  /** Log generic events */
  log(level: LogLevel, event: string, detail: string, data?: Record<string, unknown>): void {
    this.add(level, event, undefined, detail, data);
  }

  /** Get all entries */
  getEntries(): readonly GameLogEntry[] {
    return this.entries;
  }

  /** Clear all entries */
  clear(): void {
    this.entries = [];
    this.nextId = 1;
    this.notify();
  }

  /** Subscribe to changes */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private add(
    level: LogLevel,
    event: string,
    playerId: string | undefined,
    detail: string,
    data?: Record<string, unknown>
  ): void {
    const now = performance.now();
    const entry: GameLogEntry = {
      id: this.nextId++,
      timestamp: now,
      relativeMs: Math.round(now - this.gameStartTime),
      level,
      event,
      playerId,
      playerName: playerId ? this.pName(playerId) : undefined,
      detail,
      data,
    };
    this.entries.push(entry);
    this.notify();

    // Also log to console in dev
    const prefix = `[GameLog +${entry.relativeMs}ms] [${event}]`;
    switch (level) {
      case "error": console.error(prefix, detail, data ?? ""); break;
      case "warn":  console.warn(prefix, detail, data ?? ""); break;
      case "debug": console.debug(prefix, detail, data ?? ""); break;
      default:      console.log(prefix, detail, data ?? ""); break;
    }
  }

  private formatTotals(totals: Record<Fruit, number>): string {
    return `🍌${totals.banana} 🍓${totals.strawberry} 🍋${totals.lime} 🍇${totals.plum}`;
  }
}

/** Singleton debug log instance */
export const gameLog = new GameDebugLog();
