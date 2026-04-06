// ─── Player List ──────────────────────────────────────────────
// Shows all players' visible pile top cards during gameplay.

import type { SanitizedPlayer } from "../game/types";
import { CardDisplay } from "./CardDisplay";

type PlayerListProps = {
  players: readonly SanitizedPlayer[];
  myPlayerId: string;
  currentTurnIndex: number;
};

export function PlayerList({
  players,
  myPlayerId,
  currentTurnIndex,
}: PlayerListProps) {
  const otherPlayers = players.filter((p) => p.id !== myPlayerId);

  if (otherPlayers.length === 0) return null;

  return (
    <div className="flex gap-3 overflow-x-auto px-2 py-2 scrollbar-thin">
      {otherPlayers.map((player, idx) => {
        const globalIdx = players.findIndex((p) => p.id === player.id);
        const isCurrentTurn = globalIdx === currentTurnIndex;

        return (
          <div
            key={player.id}
            className={`
              flex flex-col items-center gap-1.5 min-w-[80px] p-2 rounded-xl
              transition-all duration-300 animate-slide-up
              ${player.isEliminated ? "opacity-30 grayscale" : ""}
              ${isCurrentTurn ? "ring-2 ring-primary-400 bg-primary-500/10" : "glass"}
            `}
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            {/* Card */}
            <CardDisplay card={player.pileTopCard} size="sm" />

            {/* Name */}
            <span className="text-xs font-medium truncate max-w-[72px] text-center">
              {player.name}
            </span>

            {/* Deck count */}
            <span className="text-[10px] text-white/40">
              {player.deckCount} cartas
            </span>

            {/* Turn indicator */}
            {isCurrentTurn && !player.isEliminated && (
              <div className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
            )}
          </div>
        );
      })}
    </div>
  );
}
