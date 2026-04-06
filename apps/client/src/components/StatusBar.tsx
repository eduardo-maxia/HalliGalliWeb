// ─── Status Bar ───────────────────────────────────────────────
// Connection status, latency, and player count.

import type { ConnectionStatus } from "../store/gameStore";

type StatusBarProps = {
  connectionStatus: ConnectionStatus;
  latency: number;
  playerCount: number;
};

const STATUS_CONFIG: Record<
  ConnectionStatus,
  { color: string; label: string; dot: string }
> = {
  connected: { color: "text-emerald-400", label: "Connected", dot: "bg-emerald-400" },
  connecting: { color: "text-amber-400", label: "Connecting...", dot: "bg-amber-400" },
  disconnected: { color: "text-red-400", label: "Disconnected", dot: "bg-red-400" },
};

export function StatusBar({
  connectionStatus,
  latency,
  playerCount,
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

      {/* Latency */}
      {connectionStatus === "connected" && (
        <div className="text-white/40">
          {Math.round(latency)}ms
        </div>
      )}

      {/* Player count */}
      <div className="text-white/60 flex items-center gap-1">
        <span>👥</span>
        <span>{playerCount}</span>
      </div>
    </div>
  );
}
