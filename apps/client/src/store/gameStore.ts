// ─── Game Store ───────────────────────────────────────────────
// Central state management. No server — host client is authority.

import { create } from "zustand";
import type { SanitizedGameState, BellResult, Card } from "../game/types";
import type { PlayerInfo } from "../webrtc/protocol";

export type Screen = "home" | "lobby" | "game" | "result";
export type ConnectionStatus = "disconnected" | "connecting" | "connected";

type GameStore = {
  // Screen routing
  screen: Screen;
  setScreen: (screen: Screen) => void;

  // Player identity
  myPlayerId: string;
  myName: string;
  setMyInfo: (id: string, name: string) => void;

  // Room
  isHost: boolean;
  hostPeerId: string; // PeerJS peer ID of the host
  setHostInfo: (isHost: boolean, hostPeerId: string) => void;

  // Connection
  connectionStatus: ConnectionStatus;
  setConnectionStatus: (status: ConnectionStatus) => void;

  // Lobby
  players: PlayerInfo[];
  setPlayers: (players: PlayerInfo[]) => void;

  // Game state (sanitized — from host)
  gameState: SanitizedGameState | null;
  setGameState: (state: SanitizedGameState) => void;

  // Flip animation
  lastFlip: { playerId: string; card: Card } | null;
  setLastFlip: (flip: { playerId: string; card: Card } | null) => void;

  // Bell result overlay
  lastBellResult: BellResult | null;
  setLastBellResult: (result: BellResult | null) => void;

  // Bell cooldown
  bellCooldown: boolean;
  setBellCooldown: (cd: boolean) => void;

  // Latency
  latency: number;
  setLatency: (ms: number) => void;

  // Winner
  winnerId: string | null;
  setWinnerId: (id: string | null) => void;

  // Reset
  reset: () => void;
};

export const useGameStore = create<GameStore>((set) => ({
  screen: "home",
  setScreen: (screen) => set({ screen }),

  myPlayerId: "",
  myName: "",
  setMyInfo: (id, name) => set({ myPlayerId: id, myName: name }),

  isHost: false,
  hostPeerId: "",
  setHostInfo: (isHost, hostPeerId) => set({ isHost, hostPeerId }),

  connectionStatus: "disconnected",
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),

  players: [],
  setPlayers: (players) => set({ players }),

  gameState: null,
  setGameState: (gameState) => set({ gameState }),

  lastFlip: null,
  setLastFlip: (lastFlip) => set({ lastFlip }),

  lastBellResult: null,
  setLastBellResult: (lastBellResult) => set({ lastBellResult }),

  bellCooldown: false,
  setBellCooldown: (bellCooldown) => set({ bellCooldown }),

  latency: 0,
  setLatency: (latency) => set({ latency }),

  winnerId: null,
  setWinnerId: (winnerId) => set({ winnerId }),

  reset: () =>
    set({
      screen: "home",
      isHost: false,
      hostPeerId: "",
      connectionStatus: "disconnected",
      players: [],
      gameState: null,
      lastFlip: null,
      lastBellResult: null,
      bellCooldown: false,
      latency: 0,
      winnerId: null,
    }),
}));
