// ─── WebRTC Client (PeerJS) ───────────────────────────────────
// Connects to host via PeerJS data connection.
// Sends intents only. Receives authoritative state updates.
// No server required — PeerJS handles signaling.

import Peer, { type DataConnection } from "peerjs";
import type { SanitizedGameState, BellResult, Card } from "../game/types";
import type { ClientMessage, HostMessage, PlayerInfo } from "./protocol";

export type ClientEventHandler = {
  onConnected?: () => void;
  onDisconnected?: () => void;
  onPlayerListUpdate?: (players: PlayerInfo[]) => void;
  onGameStart?: (state: SanitizedGameState) => void;
  onStateUpdate?: (state: SanitizedGameState) => void;
  onFlipResult?: (playerId: string, card: Card, state: SanitizedGameState) => void;
  onBellResult?: (result: BellResult, state: SanitizedGameState) => void;
  onRoundReadyUpdate?: (readyPlayerIds: string[]) => void;
  onGameOver?: (winnerId: string, state: SanitizedGameState) => void;
  onReturnToLobby?: (players: PlayerInfo[]) => void;
  onError?: (message: string) => void;
};

export class GameClient {
  private peer: Peer | null = null;
  private connection: DataConnection | null = null;
  private playerId: string;
  private playerName: string;
  private eventHandlers: ClientEventHandler = {};

  constructor(playerId: string, playerName: string) {
    this.playerId = playerId;
    this.playerName = playerName;
  }

  setEventHandlers(handlers: ClientEventHandler): void {
    this.eventHandlers = handlers;
  }

  async connect(hostPeerId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.peer = import.meta.env.DEV
        ? new Peer({
            host: window.location.hostname,
            port: 9000,
            path: "/",
          })
        : new Peer();

      this.peer.on("open", () => {
        console.log(`[Client] PeerJS ready. Connecting to host: ${hostPeerId}`);

        const conn = this.peer!.connect(hostPeerId, { reliable: true });
        this.connection = conn;

        conn.on("open", () => {
          console.log("[Client] Connected to host");
          this.eventHandlers.onConnected?.();

          // Auto-send JOIN
          this.send({
            type: "JOIN",
            playerId: this.playerId,
            name: this.playerName,
          });

          resolve();
        });

        conn.on("data", (data) => {
          try {
            const msg = data as HostMessage;
            this.handleHostMessage(msg);
          } catch (err) {
            console.error("[Client] Bad message:", err);
          }
        });

        conn.on("close", () => {
          console.log("[Client] Connection closed");
          this.eventHandlers.onDisconnected?.();
        });

        conn.on("error", (err) => {
          console.error("[Client] Connection error:", err);
          this.eventHandlers.onError?.(err.message || "Connection error");
        });
      });

      this.peer.on("error", (err) => {
        console.error("[Client] PeerJS error:", err);
        this.eventHandlers.onError?.(err.message || "Peer error");
        reject(err);
      });
    });
  }

  private handleHostMessage(msg: HostMessage): void {
    switch (msg.type) {
      case "PLAYER_JOINED":
        this.eventHandlers.onPlayerListUpdate?.(msg.players);
        break;

      case "GAME_START":
        this.eventHandlers.onGameStart?.(msg.state);
        break;

      case "STATE_UPDATE":
        this.eventHandlers.onStateUpdate?.(msg.state);
        break;

      case "FLIP_RESULT":
        this.eventHandlers.onFlipResult?.(msg.playerId, msg.card, msg.state);
        break;

      case "BELL_RESULT":
        this.eventHandlers.onBellResult?.(msg.result, msg.state);
        break;

      case "ROUND_READY_UPDATE":
        this.eventHandlers.onRoundReadyUpdate?.(msg.readyPlayerIds);
        break;

      case "GAME_OVER":
        this.eventHandlers.onGameOver?.(msg.winnerId, msg.state);
        break;

      case "RETURN_TO_LOBBY":
        this.eventHandlers.onReturnToLobby?.(msg.players);
        break;

      case "PING":
        this.send({
          type: "PONG",
          pingId: msg.pingId,
          receivedAt: performance.now(),
        });
        break;

      case "ERROR":
        this.eventHandlers.onError?.(msg.message);
        break;

      case "KICK":
        console.warn("[Client] Kicked:", msg.reason);
        this.disconnect();
        this.eventHandlers.onError?.(`Kicked: ${msg.reason}`);
        break;
    }
  }

  // ─── Intent Sending ─────────────────────────────────────

  sendReady(): void {
    this.send({ type: "READY" });
  }

  sendRoundReady(): void {
    this.send({ type: "ROUND_READY" });
  }

  sendFlip(): void {
    this.send({ type: "FLIP" });
  }

  sendBell(): void {
    this.send({ type: "BELL", sentAt: performance.now() });
  }

  private send(msg: ClientMessage): void {
    if (this.connection?.open) {
      this.connection.send(msg);
    } else {
      console.warn("[Client] Cannot send — not connected");
    }
  }

  // ─── Cleanup ────────────────────────────────────────────

  disconnect(): void {
    this.connection?.close();
    this.peer?.destroy();
    this.connection = null;
    this.peer = null;
  }

  getPlayerId(): string {
    return this.playerId;
  }

  get isConnected(): boolean {
    return this.connection?.open ?? false;
  }
}
