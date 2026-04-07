// ─── Game Store ───────────────────────────────────────────────
// Central state management. No server — host client is authority.

import { createStore } from "zustand/vanilla";
import { useStore } from "zustand";
import { createContext, useContext, useRef } from "react";
import type { SanitizedGameState, BellResult, Card } from "../game/types";
import type { PlayerInfo } from "../webrtc/protocol";

export type Screen = "home" | "lobby" | "game" | "result";
export type ConnectionStatus = "disconnected" | "connecting" | "connected";
export type Theme = "light" | "dark";

type GameStore = {
  // Screen routing
  screen: Screen;
  setScreen: (screen: Screen) => void;

  // Theme
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;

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

  // Round ready tracking (who dismissed the round result card)
  roundReadyIds: string[];
  setRoundReadyIds: (ids: string[]) => void;

  // Return to lobby (keep connection, reset game state)
  returnToLobby: (players: PlayerInfo[]) => void;

  // Reset
  reset: () => void;
};

export const createGameStore = () => {
  const initialTheme = (localStorage.getItem("theme") as Theme) || "dark";
  
  if (typeof document !== "undefined") {
    if (initialTheme === "light") {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    }
  }

  return createStore<GameStore>((set) => ({
    screen: "home",
    setScreen: (screen) => set({ screen }),

    theme: initialTheme,
    setTheme: (theme) => {
      localStorage.setItem("theme", theme);
      if (typeof document !== "undefined") {
        if (theme === "light") {
          document.documentElement.classList.add("light");
          document.documentElement.classList.remove("dark");
        } else {
          document.documentElement.classList.add("dark");
          document.documentElement.classList.remove("light");
        }
      }
      set({ theme });
    },
    toggleTheme: () => set((state) => {
      const nextTheme = state.theme === "light" ? "dark" : "light";
      localStorage.setItem("theme", nextTheme);
      if (typeof document !== "undefined") {
        if (nextTheme === "light") {
          document.documentElement.classList.add("light");
          document.documentElement.classList.remove("dark");
        } else {
          document.documentElement.classList.add("dark");
          document.documentElement.classList.remove("light");
        }
      }
      return { theme: nextTheme };
    }),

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

    roundReadyIds: [],
    setRoundReadyIds: (roundReadyIds) => set({ roundReadyIds }),

    returnToLobby: (players) =>
      set({
        screen: "lobby",
        players,
        gameState: null,
        lastFlip: null,
        lastBellResult: null,
        bellCooldown: false,
        latency: 0,
        winnerId: null,
        roundReadyIds: [],
      }),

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
        roundReadyIds: [],
      }),
  }));
};

type GameStoreApi = ReturnType<typeof createGameStore>;

export const GameStoreContext = createContext<GameStoreApi | undefined>(
  undefined
);

export interface GameStoreProviderProps {
  children: React.ReactNode;
}

export const GameStoreProvider = ({ children }: GameStoreProviderProps) => {
  const storeRef = useRef<GameStoreApi>(null);
  if (!storeRef.current) {
    storeRef.current = createGameStore();
  }
  return (
    <GameStoreContext.Provider value={storeRef.current}>
      {children}
    </GameStoreContext.Provider>
  );
};

export function useGameStore<T = GameStore>(
  selector: (store: GameStore) => T = (state) => state as unknown as T
): T {
  const storeContext = useContext(GameStoreContext);
  if (!storeContext) {
    throw new Error("useGameStore must be used within GameStoreProvider");
  }
  return useStore(storeContext, selector);
}
