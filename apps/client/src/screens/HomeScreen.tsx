// ─── Home Screen ──────────────────────────────────────────────
// Entry point: Create Game (become host) or Join Game (scan QR).
// No server involved — host client is the authority.

import { useState, useCallback } from "react";
import { Gamepad2, KeyRound, Camera, BellRing, Moon, Sun, X, ClipboardPaste } from "lucide-react";
import { useGameStore } from "../store/gameStore";
import { QRScanner } from "../components/QRScanner";

export function HomeScreen() {
  const [name, setName] = useState(() => localStorage.getItem("playerName") || "");
  const [showScanner, setShowScanner] = useState(false);
  const [showRoomIdModal, setShowRoomIdModal] = useState(false);
  const [roomIdInput, setRoomIdInput] = useState("");
  const { setMyInfo, setHostInfo, setScreen, setConnectionStatus, theme, toggleTheme } = useGameStore((s) => s);

  const generateId = () =>
    `p-${Math.random().toString(36).substring(2, 9)}`;

  const handleCreateGame = useCallback(() => {
    if (!name.trim()) return;
    
    const playerId = generateId();
    setMyInfo(playerId, name.trim());
    setHostInfo(true, ""); // hostPeerId will be set once PeerJS connects
    setScreen("lobby");
  }, [name, setMyInfo, setHostInfo, setScreen]);

  const handleJoin = useCallback(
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

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-3 glass rounded-full text-text-muted hover:text-text-main focus:outline-none transition-colors z-50 cursor-pointer shadow-sm"
        title="Toggle Theme"
      >
        {theme === "light" ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 w-full max-w-sm">
        {/* Logo */}
        <div className="animate-float">
          <div className="bg-primary-500/20 p-4 rounded-full shadow-lg border border-primary-500/30">
            <BellRing size={64} strokeWidth={1.5} color="#f97316" fill="#f97316" className="drop-shadow-md" />
          </div>
        </div>

        <div className="text-center animate-slide-up">
          <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-primary-400 from-[-30%] via-yellow-400 via-[50%] to-primary-500 to-[130%] bg-clip-text text-transparent drop-shadow-sm">
            Halli Galli
          </h1>
          <p className="text-text-muted text-sm mt-2 tracking-wide font-medium">
            Jogo de Cartas P2P em Tempo Real
          </p>
        </div>

        {/* Name input */}
        <div className="w-full animate-slide-up" style={{ animationDelay: "100ms" }}>
          <input
            id="player-name-input"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              localStorage.setItem("playerName", e.target.value);
            }}
            placeholder="Digite seu nome"
            maxLength={16}
            className="w-full bg-surface-700/60 rounded-2xl px-5 py-4 text-center text-lg font-bold
              text-text-main placeholder-text-muted border border-surface-600
              focus:border-primary-400/50 focus:outline-none focus:ring-2 focus:ring-primary-400/20
              transition-all duration-200 shadow-sm"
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
              transition-all duration-200 bg-primary-500 text-white shadow-md hover:bg-primary-600 hover:shadow-lg active:scale-[0.98] cursor-pointer border border-primary-600 disabled:bg-surface-800 disabled:text-text-muted disabled:cursor-not-allowed disabled:border disabled:border-surface-600
            `}
          >
            <span className="flex items-center justify-center gap-2">
              <Gamepad2 size={20} />
              Criar Partida
            </span>
          </button>

          <div className="flex gap-2 w-full">
            <button
              onClick={() => setShowRoomIdModal(true)}
              disabled={!name.trim()}
              className={`
                flex-1 py-4 rounded-2xl font-bold text-sm tracking-wide
                transition-all duration-200
                ${
                  name.trim()
                    ? "glass text-text-main hover:bg-surface-600/30 active:scale-[0.98] cursor-pointer shadow-sm"
                    : "bg-surface-700 text-text-muted cursor-not-allowed opacity-50"
                }
              `}
            >
              <span className="flex items-center justify-center gap-2">
                <KeyRound size={18} />
                Entrar (ID)
              </span>
            </button>
            <button
              id="join-game-btn"
              onClick={() => {
                if (!name.trim()) return;
                setShowScanner(true);
              }}
              disabled={!name.trim()}
              className={`
                flex-1 py-4 rounded-2xl font-bold text-sm tracking-wide
                transition-all duration-200
                ${
                  name.trim()
                    ? "glass text-text-main hover:bg-surface-600/30 active:scale-[0.98] cursor-pointer shadow-sm"
                    : "bg-surface-700 text-text-muted cursor-not-allowed opacity-50"
                }
              `}
            >
              <span className="flex items-center justify-center gap-2">
                <Camera size={18} />
                Entrar (QR)
              </span>
            </button>
          </div>
        </div>

        <p className="text-text-muted text-xs font-medium">v1.0.0 • P2P — Sem servidor necessário</p>
      </div>

      {showRoomIdModal && (
        <div className="fixed inset-0 z-50 bg-surface-900/95 flex flex-col items-center justify-center p-6 animate-fade-in backdrop-blur-sm">
          <button
            onClick={() => {
              setShowRoomIdModal(false);
              setRoomIdInput("");
            }}
            className="absolute top-4 right-4 w-10 h-10 rounded-full glass flex items-center justify-center text-text-muted hover:text-text-main transition-colors cursor-pointer shadow-sm"
          >
            <X size={20} />
          </button>

          <h2 className="text-2xl font-bold mb-8 text-text-main text-center">Entrar com ID da Sala</h2>
          
          <div className="w-full max-w-sm flex flex-col gap-4">
             <div className="flex bg-surface-800 rounded-xl border border-surface-600 shadow-md focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-400/20 overflow-hidden transition-all">
               <input
                 type="text"
                 value={roomIdInput}
                 onChange={(e) => setRoomIdInput(e.target.value)}
                 placeholder="Digite ou cole o ID da Sala"
                 className="flex-1 bg-transparent px-4 py-4 text-base text-text-main placeholder-text-muted focus:outline-none font-medium"
               />
               <button
                 onClick={async () => {
                   try {
                     const text = await navigator.clipboard.readText();
                     if (text) setRoomIdInput(text.trim());
                   } catch (e) {
                     console.error("Clipboard access denied", e);
                   }
                 }}
                 className="px-5 py-4 text-primary-500 hover:bg-surface-700/50 transition-colors text-sm font-bold tracking-wider border-l border-surface-600 cursor-pointer flex items-center justify-center"
               >
                 <ClipboardPaste size={18} />
               </button>
             </div>
             
             <button
               onClick={() => {
                 if (roomIdInput.trim()) {
                   handleJoin(roomIdInput.trim());
                   setShowRoomIdModal(false);
                   setRoomIdInput("");
                 }
               }}
               disabled={!roomIdInput.trim()}
               className={`w-full py-4 rounded-xl font-bold text-lg tracking-wide transition-all shadow-md ${
                 roomIdInput.trim() 
                   ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer" 
                   : "bg-surface-700 text-text-muted cursor-not-allowed opacity-50"
               }`}
             >
               Entrar no Jogo
             </button>
          </div>
        </div>
      )}

      {showScanner && (
        <QRScanner
          onScan={handleJoin}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}
