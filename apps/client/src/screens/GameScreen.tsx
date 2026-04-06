// ─── Game Screen ──────────────────────────────────────────────
// Main gameplay view: other players' cards, your card, flip & bell buttons.

import { useState } from "react";
import { Layers } from "lucide-react";
import { useGameStore } from "../store/gameStore";
import { useGameActions } from "../hooks/useGameActions";
import { CardDisplay } from "../components/CardDisplay";
import { BellButton } from "../components/BellButton";
import { RoundResult } from "../components/RoundResult";
import { StatusBar } from "../components/StatusBar";
import { DebugLogViewer } from "../components/DebugLogViewer";
import { hostRef, clientRef } from "../screens/LobbyScreen";

export function GameScreen() {
  const {
    myPlayerId,
    gameState,
    lastFlip,
    lastBellResult,
    bellCooldown,
    connectionStatus,
    latency,
    roundReadyIds,
    setLastBellResult,
  } = useGameStore((s) => s);

  const { flip, ringBell } = useGameActions();
  const [showDebugLog, setShowDebugLog] = useState(false);

  if (!gameState) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-text-muted animate-pulse">Carregando jogo...</p>
      </div>
    );
  }

  const myPlayer = gameState.players.find((p) => p.id === myPlayerId);
  const myIndex = gameState.players.findIndex((p) => p.id === myPlayerId);
  const isMyTurn = myIndex === gameState.currentTurnIndex;
  const myTopCard = myPlayer?.pileTopCard ?? null;
  const isAnimatingFlip = lastFlip?.playerId === myPlayerId;
  const canFlip = isMyTurn && myPlayer && !myPlayer.isEliminated && gameState.myDeckCount > 0;
  
  const totalPot = gameState.players.reduce((sum, p) => sum + p.pileCount, 0);

  // Cards in pot at time of bell — captured in BellResult.potSize before piles are cleared
  const cardsWon = lastBellResult?.correctRing ? (lastBellResult.potSize ?? 0) : 0;

  return (
    <div className="h-full flex flex-col relative">
      {/* Status bar */}
      <div className="px-4 pt-3">
        <StatusBar
          connectionStatus={connectionStatus}
          latency={latency}
          players={gameState.players}
          roundReadyIds={roundReadyIds}
          onDebugOpen={() => setShowDebugLog(true)}
        />
      </div>

      {/* Other players' cards */}
      {/* <div className="px-2 pt-3">
        <PlayerList
          players={gameState.players}
          myPlayerId={myPlayerId}
          currentTurnIndex={gameState.currentTurnIndex}
        />
      </div> */}

      {/* Your card area */}
      <div className="flex-1 flex flex-col items-center justify-start p-4 min-h-0">
        
        {/* Pot Counter */}
        <div className="mb-4 animate-slide-down flex items-center justify-center gap-2 px-6 py-2 rounded-full glass-strong border border-primary-500/30 shadow-[0_0_20px_rgba(249,115,22,0.15)]">
          <Layers size={18} color="#fb923c" />
          <span className="text-text-main font-medium text-sm">Cartas em Jogo:</span>
          <span className="text-xl font-bold text-primary-400">{totalPot}</span>
        </div>

        {/* Turn indicator */}
        <div
          className={`text-sm font-semibold px-4 py-1.5 rounded-full transition-all duration-300 mb-4 ${
            isMyTurn
              ? "bg-primary-500/20 text-primary-400 shadow-[0_0_15px_rgba(249,115,22,0.4)]"
              : "text-text-muted"
          }`}
        >
          {isMyTurn ? "⚡ Sua vez! Toque na carta para virar!" : `Aguardando ${
            gameState.players[gameState.currentTurnIndex]?.name ?? "..."
          }`}
        </div>

        {/* Your card - Click to Flip */}
        <div 
          className={`relative w-full max-w-sm flex-1 max-h-[65vh] flex items-stretch justify-center transition-transform duration-200 ${canFlip ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]' : ''} ${isMyTurn ? 'animate-pulse-glow rounded-3xl' : ''}`}
          onClick={() => {
            if (canFlip) {
              flip();
            }
          }}
        >
          <CardDisplay
            card={myTopCard}
            size="full"
            animate={isAnimatingFlip}
          />

          {/* Deck count badge */}
          {myPlayer && (
            <div className="absolute -top-3 -right-3 min-w-[36px] h-9 rounded-full bg-surface-600 border-2 border-surface-900 flex items-center justify-center text-sm font-bold text-text-main shadow-lg px-2 z-10">
              {gameState.myDeckCount}
            </div>
          )}
          
          {/* Flip Target Overlay - visually reinforces it's clickable */}
          {canFlip && (
            <div className="absolute inset-0 rounded-3xl border-4 border-primary-500/40 border-dashed pointer-events-none animate-pulse opacity-50 z-20"></div>
          )}
        </div>

        {myPlayer?.isEliminated && (
          <p className="text-red-400/60 text-sm font-semibold mt-4">
            Você está sem cartas! 💀
          </p>
        )}
      </div>

      {/* Floating Bell Button */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 w-full max-w-[200px] px-4 flex justify-center pb-4">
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
          players={gameState.players}
          cardsWon={cardsWon}
          roundReadyIds={roundReadyIds}
          onDismiss={() => {
            setLastBellResult(null);
            // Notify host that this player is ready for the next round
            if (hostRef.current) {
              hostRef.current.markHostRoundReady();
            } else if (clientRef.current) {
              clientRef.current.sendRoundReady();
            }
          }}
        />
      )}

      {/* Debug log viewer (dev-only) */}
      {showDebugLog && (
        <DebugLogViewer onClose={() => setShowDebugLog(false)} />
      )}
    </div>
  );
}
