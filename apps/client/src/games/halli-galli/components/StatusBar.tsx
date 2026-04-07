// ─── Status Bar ───────────────────────────────────────────────
// Connection status, latency, and per-player round-ready dots.

import { Bug } from "lucide-react";
import type { ConnectionStatus } from "../store/gameStore";
import type { SanitizedPlayer } from "../game/types";

type StatusBarProps = {
  connectionStatus: ConnectionStatus;
  latency: number;
  // Optional: when in-game, show player ready dots instead of a plain count
  players?: readonly SanitizedPlayer[];
  roundReadyIds?: string[];
  // Fallback when players array is not available (lobby)
  playerCount?: number;
  // Dev-only: open debug log viewer
  onDebugOpen?: () => void;
};

const STATUS_CONFIG: Record<
  ConnectionStatus,
  { color: string; label: string; dot: string }
> = {
  connected: { color: "text-emerald-400", label: "Conectado", dot: "bg-emerald-400" },
  connecting: { color: "text-amber-400", label: "Conectando...", dot: "bg-amber-400" },
  disconnected: { color: "text-red-400", label: "Desconectado", dot: "bg-red-400" },
};

export function StatusBar({
  connectionStatus,
  latency,
  players,
  roundReadyIds = [],
  playerCount,
  onDebugOpen,
}: StatusBarProps) {
  const config = STATUS_CONFIG[connectionStatus];

  return (
    <div className="flex items-center justify-between px-4 py-2 glass rounded-xl text-xs">
      {/* Connection status */}
      <div className={`flex items-center gap-1.5 ${config.color}`}>
        <div
          className={`w-2 h-2 rounded-full ${config.dot} ${
            connectionStatus === "connecting" ? "animate-pulse" : ""
          }`}
        />
        <span>{config.label}</span>
      </div>

      {/* Latency + Debug button */}
      <div className="flex items-center gap-2">
        {connectionStatus === "connected" && (
          <div className="text-text-muted">
            {Math.round(latency)}ms
          </div>
        )}

        {/* Dev-only debug log button */}
        {import.meta.env.DEV && onDebugOpen && (
          <button
            onClick={onDebugOpen}
            className="w-6 h-6 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center cursor-pointer hover:bg-amber-500/25 transition-colors"
            title="Debug Log"
          >
            <Bug size={12} className="text-amber-400" />
          </button>
        )}
      </div>

      {/* Player indicator */}
      {players && players.length > 0 ? (
        // In-game: show colored dots per player (green = ready for next round)
        <div className="flex items-center gap-1.5">
          {players.map((p) => {
            const isReady = roundReadyIds.includes(p.id);
            const isEliminated = p.isEliminated;
            return (
              <div key={p.id} className="flex flex-col items-center gap-0.5" title={p.name}>
                <div
                  className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${
                    isEliminated
                      ? "bg-red-500/40"
                      : isReady
                      ? "bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.6)]"
                      : "bg-surface-500"
                  }`}
                />
              </div>
            );
          })}
        </div>
      ) : (
        // Lobby: plain count
        <div className="text-text-main flex items-center gap-1">
          <span>👥</span>
          <span>{playerCount ?? 0}</span>
        </div>
      )}
    </div>
  );
}

