// ─── Game Screen ──────────────────────────────────────────────
// Main gameplay view: other players' cards, your card, flip & bell buttons.

import { useState } from "react";
import { Layers, LogOut, X, AlertTriangle } from "lucide-react";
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
    reset,
  } = useGameStore((s) => s);

  const { flip, ringBell } = useGameActions();
  const [showDebugLog, setShowDebugLog] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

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

  const handleLeaveRoom = () => {
    hostRef.current?.destroy();
    hostRef.current = null;
    clientRef.current?.disconnect();
    clientRef.current = null;
    reset();
  };

  return (
    <div className="h-full flex flex-col relative">
      {/* Status bar */}
      <div className="px-4 pt-3 flex items-start gap-2">
        <div className="flex-1">
          <StatusBar
            connectionStatus={connectionStatus}
            latency={latency}
            players={gameState.players}
            roundReadyIds={roundReadyIds}
            onDebugOpen={() => setShowDebugLog(true)}
          />
        </div>

        {/* Leave room button */}
        <button
          onClick={() => setShowLeaveModal(true)}
          className="mt-0.5 p-2 rounded-xl glass border border-surface-600/30 text-text-muted hover:text-red-400 hover:border-red-500/30 transition-all cursor-pointer active:scale-95"
          title="Sair da sala"
        >
          <LogOut size={16} />
        </button>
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

      {/* ─── Leave Room Confirmation Modal ─── */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowLeaveModal(false)}
          />

          {/* Modal */}
          <div className="relative glass-strong rounded-3xl p-6 max-w-sm w-full text-center border border-surface-600/40 animate-scale-in flex flex-col gap-5">
            {/* Close button */}
            <button
              onClick={() => setShowLeaveModal(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-main transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            {/* Icon */}
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-red-500/15 border border-red-500/25 flex items-center justify-center">
                <AlertTriangle size={32} color="#ef4444" />
              </div>
            </div>

            {/* Text */}
            <div>
              <h2 className="text-xl font-bold text-text-main mb-1">Sair da Sala?</h2>
              <p className="text-text-muted text-sm">
                Você perderá o progresso desta partida. Tem certeza?
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <button
                onClick={handleLeaveRoom}
                className="w-full py-3 rounded-2xl font-bold text-base
                  bg-gradient-to-r from-red-500 to-red-600 text-white
                  shadow-lg hover:shadow-xl active:scale-[0.98] transition-all cursor-pointer"
              >
                Sim, Sair
              </button>
              <button
                onClick={() => setShowLeaveModal(false)}
                className="w-full py-3 rounded-2xl font-bold text-base
                  glass border border-surface-600/30 text-text-main
                  hover:bg-surface-600/30 active:scale-[0.98] transition-all cursor-pointer"
              >
                Continuar Jogando
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

