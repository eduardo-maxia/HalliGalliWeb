// ─── Game Screen ──────────────────────────────────────────────
// Main gameplay view: other players' cards, your card, flip & bell buttons.

import { useGameStore } from "../store/gameStore";
import { useGameActions } from "../hooks/useGameActions";
import { CardDisplay } from "../components/CardDisplay";
import { FlipButton } from "../components/FlipButton";
import { BellButton } from "../components/BellButton";
import { PlayerList } from "../components/PlayerList";
import { RoundResult } from "../components/RoundResult";
import { StatusBar } from "../components/StatusBar";

export function GameScreen() {
  const {
    myPlayerId,
    gameState,
    lastFlip,
    lastBellResult,
    bellCooldown,
    connectionStatus,
    latency,
    setLastBellResult,
  } = useGameStore();

  const { flip, ringBell } = useGameActions();

  if (!gameState) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-white/40 animate-pulse">Loading game...</p>
      </div>
    );
  }

  const myPlayer = gameState.players.find((p) => p.id === myPlayerId);
  const myIndex = gameState.players.findIndex((p) => p.id === myPlayerId);
  const isMyTurn = myIndex === gameState.currentTurnIndex;
  const myTopCard = myPlayer?.pileTopCard ?? null;
  const isAnimatingFlip = lastFlip?.playerId === myPlayerId;

  return (
    <div className="h-full flex flex-col relative">
      {/* Status bar */}
      <div className="px-4 pt-3">
        <StatusBar
          connectionStatus={connectionStatus}
          latency={latency}
          playerCount={gameState.players.length}
        />
      </div>

      {/* Other players' cards */}
      <div className="px-2 pt-3">
        <PlayerList
          players={gameState.players}
          myPlayerId={myPlayerId}
          currentTurnIndex={gameState.currentTurnIndex}
        />
      </div>

      {/* Your card area */}
      <div className="flex-1 flex flex-col items-center justify-center gap-2 px-4">
        {/* Turn indicator */}
        <div
          className={`text-sm font-semibold px-4 py-1.5 rounded-full transition-all duration-300 ${
            isMyTurn
              ? "bg-primary-500/20 text-primary-400 animate-pulse-glow"
              : "text-white/30"
          }`}
        >
          {isMyTurn ? "⚡ Your Turn!" : `Waiting for ${
            gameState.players[gameState.currentTurnIndex]?.name ?? "..."
          }`}
        </div>

        {/* Your card */}
        <div className="relative">
          <CardDisplay
            card={myTopCard}
            size="lg"
            animate={isAnimatingFlip}
          />

          {/* Deck count badge */}
          {myPlayer && (
            <div className="absolute -top-2 -right-2 min-w-[28px] h-7 rounded-full bg-surface-600 border border-white/10 flex items-center justify-center text-xs font-bold text-white/60 px-1.5">
              {gameState.myDeckCount}
            </div>
          )}
        </div>

        {myPlayer?.isEliminated && (
          <p className="text-red-400/60 text-sm font-semibold mt-2">
            You're out of cards! 💀
          </p>
        )}
      </div>

      {/* Action buttons */}
      <div className="p-4 flex flex-col gap-3">
        <FlipButton
          onFlip={flip}
          disabled={myPlayer?.isEliminated ?? true}
          isMyTurn={isMyTurn}
          cardsLeft={gameState.myDeckCount}
        />

        <BellButton
          onRing={ringBell}
          disabled={myPlayer?.isEliminated ?? true}
          cooldown={bellCooldown}
        />
      </div>

      {/* Bell result overlay */}
      {lastBellResult && (
        <RoundResult
          result={lastBellResult}
          myPlayerId={myPlayerId}
          onDismiss={() => setLastBellResult(null)}
        />
      )}
    </div>
  );
}
