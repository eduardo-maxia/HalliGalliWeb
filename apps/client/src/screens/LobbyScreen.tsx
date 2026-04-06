// ─── Lobby Screen ─────────────────────────────────────────────
// Host: shows QR, manages player order, starts game.
// Client: shows ready button, waits for host to start.
// Player ordering: host can drag-reorder to set clockwise seating.

import { useEffect, useCallback, useState, useRef } from "react";
import { Bot, Crown, ArrowLeft, Gamepad2, Hand } from "lucide-react";
import { useGameStore } from "../store/gameStore";
import { QRDisplay } from "../components/QRDisplay";
import { StatusBar } from "../components/StatusBar";
import { GameHost } from "../webrtc/host";
import { GameClient } from "../webrtc/client";
import { setGameActionSenders } from "../hooks/useGameActions";
import { useSound } from "../hooks/useSound";
import { sanitizeState } from "../game/GameEngine";
import type { PlayerInfo } from "../webrtc/protocol";

// Exported refs so other screens can access them
export let hostRef: { current: GameHost | null } = { current: null };
export let clientRef: { current: GameClient | null } = { current: null };

export function LobbyScreen() {
  const {
    myPlayerId,
    myName,
    isHost,
    hostPeerId,
    players,
    connectionStatus,
    latency,
    setPlayers,
    setConnectionStatus,
    setGameState,
    setScreen,
    setLastFlip,
    setLastBellResult,
    setWinnerId,
    setHostInfo,
    setRoundReadyIds,
    reset,
  } = useGameStore((s) => s);

  const [orderedPlayerIds, setOrderedPlayerIds] = useState<string[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const { play } = useSound();

  // Keep orderedPlayerIds in sync with player list
  useEffect(() => {
    setOrderedPlayerIds((prev) => {
      const currentIds = players.map((p) => p.id);
      // Add new players that aren't in the order yet
      const newOrder = [...prev.filter((id) => currentIds.includes(id))];
      for (const id of currentIds) {
        if (!newOrder.includes(id)) {
          newOrder.push(id);
        }
      }
      return newOrder;
    });
  }, [players]);

  const setupDone = useRef(false);

  useEffect(() => {
    if (setupDone.current) return;

    if (isHost) {
      // ─── HOST MODE ──────────────────────────────────────
      setupDone.current = true;
      const host = new GameHost(myPlayerId, myName);
      hostRef.current = host;

      host.setEventHandlers({
        onHostReady: (peerId) => {
          console.log('host ready', peerId)
          setHostInfo(true, peerId);
          setConnectionStatus("connected");
          setPlayers([
            { id: myPlayerId, name: myName, isReady: true, isHost: true, order: 0 },
          ]);
        },
        onPlayerJoined: (playerList) => {
          setPlayers(playerList);
          play("join");
        },
        onGameStart: (fullState) => {
          // Host sees its own sanitized state
          const sanitized = sanitizeState(fullState, myPlayerId);
          setGameState(sanitized);
          setScreen("game");
        },
        onStateUpdate: (fullState) => {
          const sanitized = sanitizeState(fullState, myPlayerId);
          setGameState(sanitized);
        },
        onFlipResult: (playerId, card, fullState) => {
          setLastFlip({ playerId, card });
          const sanitized = sanitizeState(fullState, myPlayerId);
          setGameState(sanitized);
          setTimeout(() => setLastFlip(null), 500);
        },
        onBellResult: (result, fullState) => {
          setLastBellResult(result);
          setRoundReadyIds([]);
          const sanitized = sanitizeState(fullState, myPlayerId);
          setGameState(sanitized);
        },
        onRoundReadyUpdate: (ids) => {
          setRoundReadyIds(ids);
        },
        onGameOver: (winnerId) => {
          setWinnerId(winnerId);
          setScreen("result");
        },
        onError: (err) => console.error("[Lobby] Host error:", err),
      });

      setGameActionSenders(
        () => host.hostFlip(),
        () => host.hostBell()
      );

      host.start().catch((err) => {
        console.error("[Lobby] Failed to start host:", err);
      });
    } else if (hostPeerId) {
      // ─── CLIENT MODE ────────────────────────────────────
      setupDone.current = true;
      const client = new GameClient(myPlayerId, myName);
      clientRef.current = client;

      client.setEventHandlers({
        onConnected: () => {
          setConnectionStatus("connected");
          play("join");
        },
        onDisconnected: () => {
          setConnectionStatus("disconnected");
        },
        onPlayerListUpdate: (playerList) => {
          setPlayers(playerList);
          play("join");
        },
        onGameStart: (state) => {
          setGameState(state);
          setScreen("game");
        },
        onStateUpdate: (state) => {
          setGameState(state);
        },
        onFlipResult: (playerId, card, state) => {
          setLastFlip({ playerId, card });
          setGameState(state);
          setTimeout(() => setLastFlip(null), 500);
        },
        onBellResult: (result, state) => {
          setLastBellResult(result);
          setRoundReadyIds([]);
          setGameState(state);
        },
        onRoundReadyUpdate: (ids) => {
          setRoundReadyIds(ids);
        },
        onGameOver: (winnerId, state) => {
          setGameState(state);
          setWinnerId(winnerId);
          setTimeout(() => setScreen("result"), 1000);
        },
        onError: (msg) => console.error("[Lobby] Client error:", msg),
      });

      setGameActionSenders(
        () => client.sendFlip(),
        () => client.sendBell()
      );

      client.connect(hostPeerId).catch((err) => {
        console.error("[Lobby] Failed to connect:", err);
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost, myPlayerId, myName, hostPeerId]);

  // ─── Player Reordering (host only) ───────────────────────

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;

    const newOrder = [...orderedPlayerIds];
    const [moved] = newOrder.splice(dragIndex, 1);
    newOrder.splice(index, 0, moved);
    setOrderedPlayerIds(newOrder);
    setDragIndex(index);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
  };

  // Move player up/down (mobile-friendly alternative to drag)
  const movePlayer = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= orderedPlayerIds.length) return;

    const newOrder = [...orderedPlayerIds];
    [newOrder[index], newOrder[newIndex]] = [newOrder[newIndex], newOrder[index]];
    setOrderedPlayerIds(newOrder);
    play("tick");
  };

  const handleReady = useCallback(() => {
    if (!isHost && clientRef.current) {
      clientRef.current.sendReady();
    }
  }, [isHost]);

  const handleStartGame = useCallback(() => {
    if (isHost && hostRef.current) {
      hostRef.current.startGame(orderedPlayerIds);
    }
  }, [isHost, orderedPlayerIds]);

  const allReady = players.length >= 2 && players.every((p) => p.isReady);

  // Build ordered player list for display
  const orderedPlayers: PlayerInfo[] = orderedPlayerIds
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is PlayerInfo => p !== undefined);

  return (
    <div className="h-full flex flex-col p-4 gap-4">
      {/* Status */}
      <StatusBar
        connectionStatus={connectionStatus}
        latency={latency}
        playerCount={players.length}
      />

      {/* Header */}
      <div className="text-center animate-slide-down">
        <h2 className="text-2xl font-bold text-text-main">
          {isHost ? "Sua Sala de Jogo" : "Entrando no Jogo..."}
        </h2>
        <p className="text-text-muted text-sm font-medium">
          {isHost
            ? "Compartilhe o QR • Arraste para definir a ordem"
            : "Aguardando o host iniciar"}
        </p>
      </div>

      {/* QR Code (host only — shows once PeerJS assigns ID) */}
      {isHost && hostPeerId && (
        <div className="flex justify-center">
          <QRDisplay hostPeerId={hostPeerId} />
        </div>
      )}

      {/* Player list with ordering */}
      <div className="flex-1 overflow-y-auto">
        <h3 className="text-sm font-semibold text-text-muted mb-2 px-1 flex items-center justify-between">
          <span>Jogadores ({players.length}/6)</span>
          <div className="flex gap-2">
            {isHost && players.length < 6 && (
              <button
                onClick={() => hostRef.current?.addBot()}
                className="text-xs bg-surface-600/50 hover:bg-surface-600 border border-surface-500 text-text-main px-2 py-1 rounded cursor-pointer transition-colors flex items-center gap-1 shadow-sm"
                title="Adicionar um bot à partida"
              >
                <Bot size={14} /> Bot
              </button>
            )}
            {isHost && players.length > 1 && (
              <span className="text-xs text-primary-400 font-normal self-center pt-1">
                ↕ Sentido horário
              </span>
            )}
          </div>
        </h3>

        <div className="flex flex-col gap-2">
          {orderedPlayers.map((player, i) => (
            <div
              key={player.id}
              draggable={isHost}
              onDragStart={() => handleDragStart(i)}
              onDragOver={(e) => handleDragOver(e, i)}
              onDragEnd={handleDragEnd}
              className={`
                glass rounded-xl px-4 py-3 flex items-center justify-between
                animate-slide-up transition-all duration-200 shadow-sm
                ${isHost ? "cursor-grab active:cursor-grabbing" : ""}
                ${dragIndex === i ? "opacity-50 scale-95" : ""}
              `}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center font-bold text-sm">
                  {player.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="font-bold text-sm text-text-main mb-0.5">
                    {player.name}
                    {player.id === myPlayerId && (
                      <span className="text-primary-400 text-xs ml-1">(Você)</span>
                    )}
                  </p>
                  <p className="text-xs text-text-muted flex items-center gap-1 font-medium">
                    {player.isHost ? (
                      <>
                        <Crown size={12} color="#facc15" /> Host
                      </>
                    ) : (
                      "Jogador"
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Reorder buttons (host only, mobile-friendly) */}
                {isHost && players.length > 1 && (
                  <div className="flex flex-col gap-0.5">
                    <button
                      onClick={() => movePlayer(i, -1)}
                      disabled={i === 0}
                      className="text-xs text-text-muted hover:text-text-main disabled:opacity-20 cursor-pointer"
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => movePlayer(i, 1)}
                      disabled={i === orderedPlayers.length - 1}
                      className="text-xs text-text-muted hover:text-text-main disabled:opacity-20 cursor-pointer"
                    >
                      ▼
                    </button>
                  </div>
                )}

                {/* Kick Button (host only) */}
                {isHost && !player.isHost && (
                  <button
                    onClick={() => hostRef.current?.kickPlayer(player.id)}
                    className="text-xs text-red-500/50 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 px-2 py-1 rounded transition-colors ml-1"
                    title="Remover jogador"
                  >
                    Expulsar
                  </button>
                )}

                {/* Ready status */}
                <div
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    player.isReady
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                      : "bg-surface-600/30 text-text-muted border-surface-600/30"
                  }`}
                >
                  {player.isReady ? "Pronto ✓" : "Aguardando..."}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom actions */}
      <div className="flex flex-col gap-3">
        {!isHost && (
          <button
            id="ready-btn"
            onClick={handleReady}
            className="w-full py-4 rounded-2xl font-bold text-lg
              bg-gradient-to-r from-emerald-500 to-emerald-600 text-white
              shadow-lg hover:shadow-xl active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Hand size={20} /> Pronto!
          </button>
        )}

        {isHost && (
          <button
            id="start-game-btn"
            onClick={handleStartGame}
            disabled={!allReady || players.length < 2}
            className={`
              w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-md
              ${
                allReady && players.length >= 2
                  ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg active:scale-[0.98] cursor-pointer"
                  : "bg-surface-700 text-text-muted cursor-not-allowed opacity-50"
              }
            `}
          >
            <span className="flex items-center justify-center gap-2">
              <Gamepad2 size={24} />
              Iniciar Jogo
              {players.length >= 2
                ? `(${players.length} jogadores)`
                : "(precisa de 2+ jogadores)"}
            </span>
          </button>
        )}

        <button
          onClick={() => {
            hostRef.current?.destroy();
            clientRef.current?.disconnect();
            hostRef.current = null;
            clientRef.current = null;
            reset();
          }}
          className="text-text-muted text-sm hover:text-text-main transition-colors cursor-pointer flex items-center justify-center gap-1 mx-auto"
        >
          <ArrowLeft size={16} /> Sair da Sala
        </button>
      </div>
    </div>
  );
}
