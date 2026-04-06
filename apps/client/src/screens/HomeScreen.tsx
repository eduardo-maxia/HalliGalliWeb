// ─── Home Screen ──────────────────────────────────────────────
// Entry point: Create Game (become host) or Join Game (scan QR).
// No server involved — host client is the authority.

import { useState, useCallback } from "react";
import { useGameStore } from "../store/gameStore";
import { QRScanner } from "../components/QRScanner";

export function HomeScreen() {
  const [name, setName] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const { setMyInfo, setHostInfo, setScreen, setConnectionStatus } = useGameStore();

  const generateId = () =>
    `p-${Math.random().toString(36).substring(2, 9)}`;

  const handleCreateGame = useCallback(() => {
    if (!name.trim()) return;
    
    const playerId = generateId();
    setMyInfo(playerId, name.trim());
    setHostInfo(true, ""); // hostPeerId will be set once PeerJS connects
    setScreen("lobby");
  }, [name, setMyInfo, setHostInfo, setScreen]);

  const handleJoinScan = useCallback(
    (hostPeerId: string) => {
      if (!name.trim()) return;

      const playerId = generateId();
      setMyInfo(playerId, name.trim());
      setHostInfo(false, hostPeerId);
      setConnectionStatus("connecting");
      setShowScanner(false);
      setScreen("lobby");
    },
    [name, setMyInfo, setHostInfo, setScreen, setConnectionStatus]
  );

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-32 -right-32 w-80 h-80 rounded-full opacity-10"
          style={{
            background: "radial-gradient(circle, #f97316 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10"
          style={{
            background: "radial-gradient(circle, #8b5cf6 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 w-full max-w-sm">
        {/* Logo */}
        <div className="animate-float">
          <div className="text-7xl mb-2">🔔</div>
        </div>

        <div className="text-center animate-slide-up">
          <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-primary-400 via-yellow-400 to-primary-500 bg-clip-text text-transparent">
            Halli Galli
          </h1>
          <p className="text-white/40 text-sm mt-1 tracking-wide">
            Real-time P2P Card Game
          </p>
        </div>

        {/* Name input */}
        <div className="w-full animate-slide-up" style={{ animationDelay: "100ms" }}>
          <input
            id="player-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            maxLength={16}
            className="w-full bg-surface-700/60 rounded-2xl px-5 py-4 text-center text-lg font-medium
              text-white placeholder-white/25 border border-white/8
              focus:border-primary-400/50 focus:outline-none focus:ring-2 focus:ring-primary-400/20
              transition-all duration-200"
          />
        </div>

        {/* Buttons */}
        <div
          className="w-full flex flex-col gap-3 animate-slide-up"
          style={{ animationDelay: "200ms" }}
        >
          <button
            id="create-game-btn"
            onClick={handleCreateGame}
            disabled={!name.trim()}
            className={`
              w-full py-4 rounded-2xl font-bold text-lg tracking-wide
              transition-all duration-200
              ${
                name.trim()
                  ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-xl hover:shadow-2xl active:scale-[0.98] cursor-pointer"
                  : "bg-surface-700 text-white/25 cursor-not-allowed"
              }
            `}
          >
            🎮 Create Game
          </button>

          <button
            id="join-game-btn"
            onClick={() => {
              if (!name.trim()) return;
              setShowScanner(true);
            }}
            disabled={!name.trim()}
            className={`
              w-full py-4 rounded-2xl font-bold text-lg tracking-wide
              transition-all duration-200
              ${
                name.trim()
                  ? "glass text-white hover:bg-white/10 active:scale-[0.98] cursor-pointer"
                  : "bg-surface-700 text-white/25 cursor-not-allowed"
              }
            `}
          >
            📷 Join Game
          </button>
        </div>

        <p className="text-white/15 text-xs">v1.0.0 • P2P — No server needed</p>
      </div>

      {showScanner && (
        <QRScanner
          onScan={handleJoinScan}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}
