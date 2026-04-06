// ─── Result Screen ────────────────────────────────────────────
// Game over — winner announcement with celebration animation.

import { useGameStore } from "../store/gameStore";
import { hostRef, clientRef } from "./LobbyScreen";

export function ResultScreen() {
  const { winnerId, myPlayerId, gameState, reset } = useGameStore();

  const winnerPlayer = gameState?.players.find((p) => p.id === winnerId);
  const isMyWin = winnerId === myPlayerId;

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
        <div className="text-8xl animate-float">
          {isMyWin ? "🏆" : "🎮"}
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="text-4xl font-black mb-2">
            {isMyWin ? "You Win!" : "Game Over"}
          </h1>
          <p className="text-white/50 text-lg">
            {isMyWin
              ? "Congratulations! 🎉"
              : `${winnerPlayer?.name ?? "Someone"} wins!`}
          </p>
        </div>

        {/* Scoreboard */}
        {gameState && (
          <div className="w-full max-w-xs">
            <h3 className="text-sm font-semibold text-white/40 mb-2 text-center">
              Final Scores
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
                      <span className="text-lg">
                        {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                      </span>
                      <span className="font-medium text-sm">
                        {player.name}
                        {player.id === myPlayerId && (
                          <span className="text-primary-400 text-xs ml-1">(You)</span>
                        )}
                      </span>
                    </div>
                    <span className="text-sm text-white/50">
                      {player.deckCount} cards
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="w-full max-w-xs flex flex-col gap-3 mt-4">
          <button
            id="play-again-btn"
            onClick={() => {
              hostRef.current?.destroy();
              clientRef.current?.disconnect();
              reset();
            }}
            className="w-full py-4 rounded-2xl font-bold text-lg
              bg-gradient-to-r from-primary-500 to-primary-600 text-white
              shadow-xl hover:shadow-2xl active:scale-[0.98] transition-all cursor-pointer"
          >
            🔄 Play Again
          </button>

          <button
            onClick={() => {
              hostRef.current?.destroy();
              clientRef.current?.disconnect();
              reset();
            }}
            className="text-white/30 text-sm hover:text-white/50 transition-colors cursor-pointer"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
