// ─── WebRTC Host (PeerJS) ─────────────────────────────────────
// The host client acts as the authoritative game server.
// Uses PeerJS for signaling — no separate server needed.
// Star topology: all clients connect to host peer.

import Peer, { type DataConnection } from "peerjs";
import type { GameState } from "../game/types";
import type { ClientMessage, HostMessage, PlayerInfo } from "./protocol";
import {
  createGame,
  flipCard,
  pressBell,
  resolveBellContest,
  resolveRoundWin,
  resolveRoundPenalty,
  checkEliminations,
  checkGameOver,
  sanitizeState,
  checkBellCondition,
} from "../game/GameEngine";
import { generateSeed } from "../game/rng";
import type { BellPress } from "../game/types";
import { gameLog } from "../game/debugLog";

type PeerClient = {
  peerId: string;
  connection: DataConnection;
  playerId: string;
  name: string;
  isReady: boolean;
  latency: number;
  order: number;
  __lastPingSent?: number;
  __lastPingId?: string;
};

export type HostEventHandler = {
  onPlayerJoined?: (players: PlayerInfo[]) => void;
  onGameStart?: (state: GameState) => void;
  onStateUpdate?: (state: GameState) => void;
  onFlipResult?: (playerId: string, card: any, state: GameState) => void;
  onBellResult?: (result: any, state: GameState) => void;
  onRoundReadyUpdate?: (readyPlayerIds: string[]) => void;
  onGameOver?: (winnerId: string) => void;
  onReturnToLobby?: (players: PlayerInfo[]) => void;
  onError?: (error: string) => void;
  onHostReady?: (hostPeerId: string) => void;
};

export class GameHost {
  private peer: Peer | null = null;
  private clients: Map<string, PeerClient> = new Map();
  private hostId: string;
  private hostName: string;
  private gameState: GameState | null = null;
  private pingIntervals: Map<string, ReturnType<typeof setInterval>> = new Map();
  private pendingBellPresses: BellPress[] = [];
  private bellWindowTimeout: ReturnType<typeof setTimeout> | null = null;
  private readonly BELL_WINDOW_MS = 100;
  private eventHandlers: HostEventHandler = {};
  private roundReadyPlayerIds: Set<string> = new Set();
  private waitingForRoundReady = false;

  constructor(hostId: string, hostName: string) {
    this.hostId = hostId;
    this.hostName = hostName;
  }

  setEventHandlers(handlers: HostEventHandler): void {
    this.eventHandlers = handlers;
  }

  async start(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.peer = import.meta.env.DEV
        ? new Peer({
            host: window.location.hostname,
            port: 9000,
            path: "/",
          })
        : new Peer();

      this.peer.on("open", (id) => {
        console.log(`[Host] PeerJS ready. Peer ID: ${id}`);
        this.eventHandlers.onHostReady?.(id);
        resolve(id);
      });

      this.peer.on("connection", (conn) => {
        this.handleConnection(conn);
      });

      this.peer.on("error", (err) => {
        console.error("[Host] PeerJS error:", err);
        this.eventHandlers.onError?.(err.message || "Connection error");
        reject(err);
      });
    });
  }

  private handleConnection(conn: DataConnection): void {
    conn.on("open", () => {
      console.log(`[Host] Client connected: ${conn.peer}`);

      const client: PeerClient = {
        peerId: conn.peer,
        connection: conn,
        playerId: "",
        name: "",
        isReady: false,
        latency: 0,
        order: this.clients.size + 1, // assign next order
      };

      this.clients.set(conn.peer, client);

      // Start ping loop
      this.startPingLoop(conn.peer);
    });

    conn.on("data", (data) => {
      try {
        const msg = data as ClientMessage;
        this.handleClientMessage(conn.peer, msg);
      } catch (err) {
        console.error(`[Host] Bad message from ${conn.peer}:`, err);
      }
    });

    conn.on("close", () => {
      this.handlePeerLeft(conn.peer);
    });

    conn.on("error", (err) => {
      console.error(`[Host] Connection error with ${conn.peer}:`, err);
      this.handlePeerLeft(conn.peer);
    });
  }

  // ─── Bots ────────────────────────────────────────────────

  addBot(): void {
    const botId = `bot-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const botName = `Bot ${Math.floor(Math.random() * 100)}`;
    
    // Simulate connection for UI/Player list
    const botClient: PeerClient = {
      peerId: botId,
      connection: { open: true, send: () => {}, close: () => {} } as any, // Mock connection
      playerId: botId,
      name: botName,
      isReady: true,
      latency: 0,
      order: this.clients.size + 1,
    };
    
    this.clients.set(botId, botClient);
    this.broadcastPlayerList();
  }

  private isBot(playerId: string): boolean {
    return playerId.startsWith("bot-");
  }

  private triggerBots(): void {
    if (!this.gameState || this.gameState.status !== "playing") return;

    // Don't let bots act while waiting for round ready (bell result overlay)
    if (this.waitingForRoundReady) return;

    // 1. Bots check if they should ring the bell
    const bellCondition = checkBellCondition(this.gameState);
    if (bellCondition !== null) {
      // Find all bot players and make them race for the bell
      for (const player of this.gameState.players) {
        if (this.isBot(player.id) && !player.isEliminated) {
          const reactionTime = 400 + Math.random() * 800; // Human-like reaction time
          setTimeout(() => {
            // Ensure state is still valid and not changed before ringing
            if (this.gameState?.status === "playing" && !this.waitingForRoundReady) {
              this.handleBell(player.id, performance.now());
            }
          }, reactionTime);
        }
      }
    } else {
      // 2. No bell to ring, so the bot whose turn it is should flip
      const currentTurnIndex = this.gameState.currentTurnIndex;
      const currentPlayer = this.gameState.players[currentTurnIndex];
      
      if (currentPlayer && this.isBot(currentPlayer.id) && !currentPlayer.isEliminated) {
        const flipTime = 600 + Math.random() * 600;
        setTimeout(() => {
          if (
            this.gameState?.status === "playing" &&
            this.gameState.currentTurnIndex === currentTurnIndex &&
            !this.waitingForRoundReady
          ) {
            this.handleFlip(currentPlayer.id);
          }
        }, flipTime);
      }
    }
  }

  /** Auto-mark bots as round-ready after a human-like delay */
  private triggerBotRoundReady(): void {
    if (!this.gameState) return;
    for (const player of this.gameState.players) {
      if (this.isBot(player.id) && !player.isEliminated) {
        const delay = 800 + Math.random() * 1200;
        setTimeout(() => {
          if (this.waitingForRoundReady) {
            this.handleRoundReady(player.id);
          }
        }, delay);
      }
    }
  }

  kickPlayer(playerId: string): void {
    if (this.isBot(playerId)) {
      this.clients.delete(playerId);
      this.broadcastPlayerList();
    } else {
      for (const [peerId, client] of this.clients.entries()) {
        if (client.playerId === playerId) {
          client.connection.send({ type: "KICK", reason: "Host removed you" });
          client.connection.close();
          this.handlePeerLeft(peerId);
          break;
        }
      }
    }
  }

  private handleClientMessage(peerId: string, msg: ClientMessage): void {
    const client = this.clients.get(peerId);
    if (!client) return;

    switch (msg.type) {
      case "JOIN":
        client.playerId = msg.playerId;
        client.name = msg.name;
        this.broadcastPlayerList();
        break;

      case "READY":
        client.isReady = true;
        this.broadcastPlayerList();
        break;

      case "ROUND_READY":
        this.handleRoundReady(client.playerId);
        break;

      case "FLIP":
        this.handleFlip(client.playerId);
        break;

      case "BELL":
        gameLog.log("debug", "BELL_MSG_RECEIVED", `Mensagem BELL recebida de ${client.name} (peer: ${peerId})`, { playerId: client.playerId, sentAt: msg.sentAt });
        this.handleBell(client.playerId, msg.sentAt);
        break;

      case "PONG":
        this.handlePong(peerId, msg.pingId);
        break;
    }
  }

  private handleRoundReady(playerId: string): void {
    this.roundReadyPlayerIds.add(playerId);
    const readyIds = Array.from(this.roundReadyPlayerIds);

    const activeCount = this.gameState?.players.filter((p) => !p.isEliminated).length ?? 0;
    gameLog.logRoundReady(playerId, readyIds.length, activeCount);

    // Broadcast updated ready list to all clients
    this.clients.forEach((c) => {
      if (c.connection.open) {
        c.connection.send({ type: "ROUND_READY_UPDATE", readyPlayerIds: readyIds } as HostMessage);
      }
    });
    this.eventHandlers.onRoundReadyUpdate?.(readyIds);

    // Check if all active (non-eliminated) players are ready
    if (this.gameState) {
      const activePlayers = this.gameState.players.filter((p) => !p.isEliminated);
      const allReady = activePlayers.every((p) => this.roundReadyPlayerIds.has(p.id));
      if (allReady) {
        this.roundReadyPlayerIds.clear();
        this.waitingForRoundReady = false;
        gameLog.logStateUpdate("ROUND_RESUME", this.gameState, "Todos prontos, resumindo jogo");
        // Resume game: broadcast clean state
        this.broadcastToAll((playerId) => ({
          type: "STATE_UPDATE",
          state: sanitizeState(this.gameState!, playerId),
        }));
        this.eventHandlers.onStateUpdate?.(this.gameState);
        this.triggerBots();
      }
    }
  }

  private handleFlip(playerId: string): void {
    if (!this.gameState || this.gameState.status !== "playing") return;

    const newState = flipCard(this.gameState, playerId);
    if (newState === this.gameState) return; // no change

    this.gameState = newState;

    const player = newState.players.find((p) => p.id === playerId);
    const flippedCard =
      player && player.pile.length > 0
        ? player.pile[player.pile.length - 1]
        : null;

    // Debug log the flip with full state snapshot
    gameLog.logFlip(newState, playerId, flippedCard);

    // Broadcast to each client
    this.clients.forEach((c) => {
      if (c.connection.open) {
        const sanitized = sanitizeState(newState, c.playerId);
        const msg: HostMessage = flippedCard
          ? { type: "FLIP_RESULT", playerId, card: flippedCard, state: sanitized }
          : { type: "STATE_UPDATE", state: sanitized };
        c.connection.send(msg);
      }
    });

    if (flippedCard) {
      this.eventHandlers.onFlipResult?.(playerId, flippedCard, newState);
    } else {
      this.eventHandlers.onStateUpdate?.(newState);
    }
    
    this.triggerBots();
  }

  private handleBell(playerId: string, sentAt: number): void {
    if (!this.gameState || this.gameState.status !== "playing") return;

    // Log bell received with current state
    gameLog.logBellReceived(this.gameState, playerId, sentAt);

    // Find latency for this player
    let latency = 0;
    for (const client of this.clients.values()) {
      if (client.playerId === playerId) {
        latency = client.latency;
        break;
      }
    }

    const now = performance.now();
    this.pendingBellPresses.push({
      playerId,
      adjustedTime: now - latency,
    });

    gameLog.log("debug", "BELL_QUEUED", `Queued bell press for ${playerId} (latency=${Math.round(latency)}ms, adjustedTime=${Math.round(now - latency)})`, { playerId, latency, adjustedTime: now - latency });

    if (this.bellWindowTimeout === null) {
      gameLog.log("debug", "BELL_WINDOW_START", `Iniciando janela de ${this.BELL_WINDOW_MS}ms para coletar toques`);
      this.bellWindowTimeout = setTimeout(() => {
        this.resolveBellPresses();
      }, this.BELL_WINDOW_MS);
    }
  }

  private resolveBellPresses(): void {
    if (!this.gameState) return;

    const presses = [...this.pendingBellPresses];
    this.pendingBellPresses = [];
    this.bellWindowTimeout = null;

    if (presses.length === 0) return;

    // Log the presses being resolved
    gameLog.logBellPending(presses);

    let result;
    if (presses.length === 1) {
      result = pressBell(this.gameState, presses[0].playerId);
    } else {
      result = resolveBellContest(this.gameState, presses);
    }

    // Log the resolution with full state snapshot BEFORE modifying state
    gameLog.logBellResolved(this.gameState, result, presses);

    let newState: GameState;
    if (result.correctRing && result.winnerId) {
      newState = resolveRoundWin(this.gameState, result.winnerId);
    } else {
      newState = resolveRoundPenalty(this.gameState, result.ringerId);
    }

    newState = checkEliminations(newState);
    newState = checkGameOver(newState);
    newState = { ...newState, lastBellResult: result };
    this.gameState = newState;

    if (newState.status === "game_over") {
      gameLog.log("info", "GAME_OVER", `Jogo terminou! Vencedor: ${newState.winnerId}`, { winnerId: newState.winnerId });
      this.broadcastToAll((playerId) => ({
        type: "GAME_OVER",
        winnerId: newState.winnerId!,
        state: sanitizeState(newState, playerId),
      }));
      this.eventHandlers.onGameOver?.(newState.winnerId!);
    } else {
      // Enter round-ready waiting state — bots and humans must all "dismiss"
      this.waitingForRoundReady = true;
      gameLog.log("debug", "ROUND_WAIT", "Aguardando todos os jogadores confirmarem resultado do round");

      this.broadcastToAll((playerId) => ({
        type: "BELL_RESULT",
        result,
        state: sanitizeState(newState, playerId),
      }));
      this.eventHandlers.onBellResult?.(result, newState);

      // Bots auto-dismiss the round result after a human-like delay
      this.triggerBotRoundReady();
    }
  }

  // ─── Ping / Pong ─────────────────────────────────────────

  private startPingLoop(peerId: string): void {
    const interval = setInterval(() => {
      const client = this.clients.get(peerId);
      if (!client || !client.connection.open) {
        this.stopPingLoop(peerId);
        return;
      }

      const pingId = `${peerId}-${Date.now()}`;
      client.__lastPingSent = performance.now();
      client.__lastPingId = pingId;

      client.connection.send({ type: "PING", pingId } as HostMessage);
    }, 2000);

    this.pingIntervals.set(peerId, interval);
  }

  private stopPingLoop(peerId: string): void {
    const interval = this.pingIntervals.get(peerId);
    if (interval) {
      clearInterval(interval);
      this.pingIntervals.delete(peerId);
    }
  }

  private handlePong(peerId: string, pingId: string): void {
    const client = this.clients.get(peerId);
    if (!client) return;

    if (client.__lastPingId === pingId && client.__lastPingSent) {
      const rtt = performance.now() - client.__lastPingSent;
      client.latency = rtt / 2;
    }
  }

  // ─── Game Lifecycle ─────────────────────────────────────

  startGame(orderedPlayerIds: string[], cardsPerPlayer?: number): void {
    const playerInfos = orderedPlayerIds.map((id) => {
      if (id === this.hostId) {
        return { id: this.hostId, name: this.hostName };
      }
      for (const client of this.clients.values()) {
        if (client.playerId === id) {
          return { id: client.playerId, name: client.name };
        }
      }
      return { id, name: "Unknown" };
    });

    if (playerInfos.length < 2 || playerInfos.length > 6) {
      this.eventHandlers.onError?.(
        `Need 2–6 players, got ${playerInfos.length}`
      );
      return;
    }

    const seed = generateSeed();
    this.gameState = createGame(playerInfos, seed, cardsPerPlayer);

    // Initialize debug log for this game
    gameLog.startGame(playerInfos);

    // Broadcast start
    this.broadcastToAll((playerId) => ({
      type: "GAME_START",
      state: sanitizeState(this.gameState!, playerId),
    }));

    this.eventHandlers.onGameStart?.(this.gameState);
    this.waitingForRoundReady = false;
    this.triggerBots();
  }

  // ─── Host as Player ─────────────────────────────────────

  hostFlip(): void {
    this.handleFlip(this.hostId);
  }

  hostBell(): void {
    this.handleBell(this.hostId, performance.now());
  }

  markHostRoundReady(): void {
    this.handleRoundReady(this.hostId);
  }

  /** Reset game state and send all players (including host) back to the lobby */
  returnToLobby(): void {
    // Reset game state
    this.gameState = null;
    this.pendingBellPresses = [];
    this.roundReadyPlayerIds.clear();
    this.waitingForRoundReady = false;
    if (this.bellWindowTimeout) {
      clearTimeout(this.bellWindowTimeout);
      this.bellWindowTimeout = null;
    }

    // Reset all client ready states (so they need to re-ready up)
    for (const client of this.clients.values()) {
      // Bots stay ready
      if (!this.isBot(client.playerId)) {
        client.isReady = false;
      }
    }

    const playerList = this.buildPlayerList();

    // Broadcast return-to-lobby to all connected clients
    const msg: HostMessage = { type: "RETURN_TO_LOBBY", players: playerList };
    this.clients.forEach((c) => {
      if (c.connection.open) {
        c.connection.send(msg);
      }
    });

    this.eventHandlers.onReturnToLobby?.(playerList);
  }

  // ─── Player List ────────────────────────────────────────

  private buildPlayerList(): PlayerInfo[] {
    const hostPlayer: PlayerInfo = {
      id: this.hostId,
      name: this.hostName,
      isReady: true,
      isHost: true,
      order: 0,
    };

    const clientPlayers: PlayerInfo[] = Array.from(this.clients.values())
      .filter((c) => c.name) // only show joined clients
      .map((c) => ({
        id: c.playerId,
        name: c.name,
        isReady: c.isReady,
        isHost: false,
        order: c.order,
      }));

    return [hostPlayer, ...clientPlayers];
  }

  private broadcastPlayerList(): void {
    const players = this.buildPlayerList();
    const msg: HostMessage = { type: "PLAYER_JOINED", players };

    this.clients.forEach((c) => {
      if (c.connection.open) {
        c.connection.send(msg);
      }
    });

    this.eventHandlers.onPlayerJoined?.(players);
  }

  private broadcastToAll(
    msgFactory: (playerId: string) => HostMessage
  ): void {
    this.clients.forEach((c) => {
      if (c.connection.open) {
        c.connection.send(msgFactory(c.playerId));
      }
    });
  }

  private handlePeerLeft(peerId: string): void {
    console.log(`[Host] Peer left: ${peerId}`);
    this.stopPingLoop(peerId);
    const client = this.clients.get(peerId);
    this.clients.delete(peerId);

    if (this.gameState && client) {
      const newPlayers = this.gameState.players.map((p) =>
        p.id === client.playerId ? { ...p, isEliminated: true } : p
      );
      this.gameState = checkGameOver({ ...this.gameState, players: newPlayers });

      this.broadcastToAll((playerId) => ({
        type: "STATE_UPDATE",
        state: sanitizeState(this.gameState!, playerId),
      }));
    } else {
      this.broadcastPlayerList();
    }
  }

  // ─── Reorder Players ───────────────────────────────────

  reorderPlayers(orderedIds: string[]): void {
    orderedIds.forEach((id, index) => {
      if (id === this.hostId) return; // host is always order 0
      for (const client of this.clients.values()) {
        if (client.playerId === id) {
          client.order = index;
          break;
        }
      }
    });
    this.broadcastPlayerList();
  }

  // ─── Cleanup ────────────────────────────────────────────

  destroy(): void {
    this.pingIntervals.forEach((interval) => clearInterval(interval));
    this.pingIntervals.clear();

    if (this.bellWindowTimeout) clearTimeout(this.bellWindowTimeout);

    this.clients.forEach((c) => c.connection.close());
    this.clients.clear();

    this.peer?.destroy();
    this.peer = null;
  }

  getGameState(): GameState | null {
    return this.gameState;
  }

  getHostPeerId(): string | null {
    return this.peer?.id ?? null;
  }

  getPlayerCount(): number {
    return this.clients.size + 1;
  }
}
