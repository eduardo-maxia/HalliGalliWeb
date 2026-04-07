import { useState } from "react";
import { useChapeuStore } from "../store/chapeuStore";
import { Settings, Users, ArrowRight, X } from "lucide-react";

export function LobbyScreen() {
  const [playerName, setPlayerName] = useState("");
  const [numTeams, setNumTeams] = useState(2);
  const [showSettings, setShowSettings] = useState(false);
  
  const store = useChapeuStore();
  const { players, addPlayer, removePlayer, generateTeams, setConfig } = store;
  const config = {
    wordsPerPlayer: store.wordsPerPlayer,
    roundTimeSeconds: store.roundTimeSeconds,
    minSkipTimeSeconds: store.minSkipTimeSeconds,
  };

  const handleAddPlayer = () => {
    if (!playerName.trim()) return;
    addPlayer(playerName.trim());
    setPlayerName("");
  };

  const handleStart = () => {
    if (players.length < numTeams) return;
    generateTeams(numTeams);
  };

  return (
    <div className="h-full flex flex-col p-6 relative overflow-hidden bg-surface-900">
      <div className="flex justify-between items-center mb-8 relative z-10">
        <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-emerald-400 to-teal-500 bg-clip-text text-transparent drop-shadow-sm">Chapéu!</h1>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-3 glass rounded-full text-text-muted hover:text-white transition-colors"
        >
          <Settings size={20} />
        </button>
      </div>

      {showSettings ? (
        <div className="flex-1 animate-fade-in flex flex-col gap-6 z-10">
          <h2 className="text-xl font-bold text-white mb-2">Configurações</h2>
          
          <div className="space-y-4">
            <div className="bg-surface-800 p-4 rounded-2xl border border-surface-600">
              <label className="text-sm font-medium text-text-muted block mb-2">Palavras por jogador</label>
              <input 
                type="number" 
                value={config.wordsPerPlayer}
                onChange={(e) => setConfig({ wordsPerPlayer: Math.max(1, parseInt(e.target.value) || 5) })}
                className="w-full bg-surface-700 rounded-xl px-4 py-3 text-text-main focus:ring-2 focus:ring-emerald-500/50 outline-none"
              />
            </div>
            
            <div className="bg-surface-800 p-4 rounded-2xl border border-surface-600">
              <label className="text-sm font-medium text-text-muted block mb-2">Tempo da rodada (segundos)</label>
              <input 
                type="number" 
                value={config.roundTimeSeconds}
                onChange={(e) => setConfig({ roundTimeSeconds: Math.max(10, parseInt(e.target.value) || 60) })}
                className="w-full bg-surface-700 rounded-xl px-4 py-3 text-text-main focus:ring-2 focus:ring-emerald-500/50 outline-none"
              />
            </div>
            
            <div className="bg-surface-800 p-4 rounded-2xl border border-surface-600">
              <label className="text-sm font-medium text-text-muted block mb-2">Tempo mínimo p/ Pular (segundos)</label>
              <input 
                type="number" 
                value={config.minSkipTimeSeconds}
                onChange={(e) => setConfig({ minSkipTimeSeconds: Math.max(0, parseInt(e.target.value) || 15) })}
                className="w-full bg-surface-700 rounded-xl px-4 py-3 text-text-main focus:ring-2 focus:ring-emerald-500/50 outline-none"
              />
            </div>
          </div>
          
          <button 
            onClick={() => setShowSettings(false)}
            className="mt-4 py-4 rounded-2xl bg-surface-700 text-white font-bold tracking-wide active:scale-95 transition-transform"
          >
            Voltar
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col z-10 animate-fade-in">
          <div className="flex items-center gap-4 bg-surface-800 p-2 rounded-2xl border border-surface-600 mb-6">
            <input 
              type="text" 
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddPlayer()}
              placeholder="Nome do Jogador"
              className="flex-1 bg-transparent px-4 py-2 text-text-main focus:outline-none"
            />
            <button 
              onClick={handleAddPlayer}
              className="bg-emerald-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-600 transition-colors"
            >
              Adicionar
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {players.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-text-muted opacity-50">
                <Users size={48} className="mb-4" />
                <p>Nenhum jogador na sala</p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-bold text-emerald-400 mb-4">{players.length} Jogadores</p>
                {players.map(p => (
                  <div key={p.id} className="flex justify-between items-center bg-surface-800/80 p-4 rounded-xl border border-surface-700 animate-slide-up">
                    <span className="font-medium text-white">{p.name}</span>
                    <button onClick={() => removePlayer(p.id)} className="text-red-400 hover:text-red-300 p-1">
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-6 border-t border-surface-700">
            <div className="flex justify-between items-center mb-4">
              <span className="text-text-muted font-medium">Equipes</span>
              <div className="flex items-center gap-3 bg-surface-800 p-1 rounded-xl">
                {[2, 3, 4].map(n => (
                  <button 
                    key={n}
                    onClick={() => setNumTeams(n)}
                    className={`w-10 h-10 rounded-lg font-bold transition-colors ${numTeams === n ? 'bg-emerald-500 text-white shadow-md' : 'text-text-muted hover:text-white'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            
            <button 
              onClick={handleStart}
              disabled={players.length < numTeams}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-lg tracking-wide shadow-lg hover:shadow-emerald-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:grayscale"
            >
              Gerar Equipes <ArrowRight size={20} />
            </button>
            {players.length > 0 && players.length < numTeams && (
              <p className="text-center text-xs text-red-400 mt-2">É necessário pelo menos {numTeams} jogadores.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
