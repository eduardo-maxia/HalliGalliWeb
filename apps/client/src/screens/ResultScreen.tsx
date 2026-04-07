// ─── Result Screen ────────────────────────────────────────────
// Game over — winner announcement with celebration animation.

import { Trophy, Gamepad2, Medal, RotateCcw, ArrowLeft } from "lucide-react";
import { useGameStore } from "../store/gameStore";
import { hostRef, clientRef } from "./LobbyScreen";

export function ResultScreen() {
  const { winnerId, myPlayerId, gameState, isHost, reset } = useGameStore((s) => s);

  const winnerPlayer = gameState?.players.find((p) => p.id === winnerId);
  const isMyWin = winnerId === myPlayerId;

  const handlePlayAgain = () => {
    // Host sends everyone back to the lobby (keeps connections alive)
    if (hostRef.current) {
      hostRef.current.returnToLobby();
    }
    // Clients just wait for the RETURN_TO_LOBBY message from host
  };

  const handleLeaveRoom = () => {
    hostRef.current?.destroy();
    hostRef.current = null;
    clientRef.current?.disconnect();
    clientRef.current = null;
    reset();
  };

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Confetti particles */}
      {isMyWin && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 rounded-sm"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: [
                  "#FBBF24",
                  "#EF4444",
                  "#84CC16",
                  "#A855F7",
                  "#F97316",
                  "#22C55E",
                ][Math.floor(Math.random() * 6)],
                animation: `confetti-fall ${2 + Math.random() * 3}s linear ${
                  Math.random() * 2
                }s infinite`,
                transform: `rotate(${Math.random() * 360}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Background glow */}
      <div
        className="absolute w-96 h-96 rounded-full opacity-20 blur-3xl"
        style={{
          background: isMyWin
            ? "radial-gradient(circle, #f97316 0%, transparent 70%)"
            : "radial-gradient(circle, #6366f1 0%, transparent 70%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 animate-scale-in">
        {/* Trophy */}
        <div className="animate-float">
          {isMyWin ? <Trophy size={96} color="#facc15" className="drop-shadow-xl" strokeWidth={1.5} /> : <Gamepad2 size={96} color="rgba(255,255,255,0.3)" strokeWidth={1.5} />}
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="text-4xl font-black mb-2 text-text-main">
            {isMyWin ? "Você Ganhou!" : "Fim de Jogo"}
          </h1>
          <p className="text-text-muted text-lg font-medium">
            {isMyWin
              ? "Parabéns! 🎉"
              : `${winnerPlayer?.name ?? "Alguém"} ganhou!`}
          </p>
        </div>

        {/* Scoreboard */}
        {gameState && (
          <div className="w-full max-w-xs">
            <h3 className="text-sm font-semibold text-text-muted mb-2 text-center">
              Placar Final
            </h3>
            <div className="flex flex-col gap-2">
              {[...gameState.players]
                .sort((a, b) => b.deckCount - a.deckCount)
                .map((player, i) => (
                  <div
                    key={player.id}
                    className={`
                      glass rounded-xl px-4 py-3 flex items-center justify-between
                      animate-slide-up
                      ${player.id === winnerId ? "ring-2 ring-primary-400" : ""}
                    `}
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-8">
                        {i === 0 ? <Medal size={20} color="#facc15" /> : 
                         i === 1 ? <Medal size={20} color="#cbd5e1" /> : 
                         i === 2 ? <Medal size={20} color="#d97706" /> : 
                         <span className="text-sm font-bold text-text-muted">#{i + 1}</span>}
                      </span>
                      <span className="font-bold text-sm text-text-main">
                        {player.name}
                        {player.id === myPlayerId && (
                          <span className="text-primary-400 text-xs ml-1">(Você)</span>
                        )}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-text-muted">
                      {player.deckCount} cartas
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="w-full max-w-xs flex flex-col gap-3 mt-4">
          {/* Only host can trigger "play again" — clients will be sent back automatically */}
          {isHost ? (
            <button
              id="play-again-btn"
              onClick={handlePlayAgain}
              className="w-full py-4 rounded-2xl font-bold text-lg
                bg-gradient-to-r from-primary-500 to-primary-600 text-white
                shadow-xl hover:shadow-2xl active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <RotateCcw size={20} /> Jogar Novamente
            </button>
          ) : (
            <div className="w-full py-4 rounded-2xl font-bold text-lg
              bg-surface-700/60 text-text-muted flex items-center justify-center gap-2">
              <RotateCcw size={20} className="animate-spin" style={{ animationDuration: '2s' }} />
              Aguardando host...
            </div>
          )}

          <button
            onClick={handleLeaveRoom}
            className="text-text-muted text-sm hover:text-text-main transition-colors cursor-pointer flex items-center justify-center gap-1 mx-auto"
          >
            <ArrowLeft size={16} /> Sair da Sala
          </button>
        </div>
      </div>
    </div>
  );
}

