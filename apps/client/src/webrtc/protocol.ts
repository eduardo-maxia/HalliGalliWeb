// ─── Protocol ─────────────────────────────────────────────────
// Fully typed message definitions for Client ↔ Host communication.
// All messages flow through PeerJS data connections.

import type { Card, BellResult, SanitizedGameState } from "../game/types";

// ─── Client → Host Messages ──────────────────────────────────

export type ClientMessage =
  | { type: "JOIN"; playerId: string; name: string }
  | { type: "READY" }
  | { type: "FLIP" }
  | { type: "BELL"; sentAt: number }
  | { type: "ROUND_READY" }
  | { type: "PONG"; pingId: string; receivedAt: number };

// ─── Host → Client Messages ──────────────────────────────────

export type HostMessage =
  | { type: "PLAYER_JOINED"; players: PlayerInfo[] }
  | { type: "GAME_START"; state: SanitizedGameState }
  | { type: "STATE_UPDATE"; state: SanitizedGameState }
  | { type: "FLIP_RESULT"; playerId: string; card: Card; state: SanitizedGameState }
  | { type: "BELL_RESULT"; result: BellResult; state: SanitizedGameState }
  | { type: "ROUND_READY_UPDATE"; readyPlayerIds: string[] }
  | { type: "GAME_OVER"; winnerId: string; state: SanitizedGameState }
  | { type: "RETURN_TO_LOBBY"; players: PlayerInfo[] }
  | { type: "PING"; pingId: string }
  | { type: "ERROR"; message: string }
  | { type: "KICK"; reason: string };

// ─── Player Info (lobby) ──────────────────────────────────────

export type PlayerInfo = {
  id: string;
  name: string;
  isReady: boolean;
  isHost: boolean;
  order: number; // clockwise seating order (specified in lobby)
};
