import { useState, useMemo } from "react";
import { useChapeuStore } from "../store/chapeuStore";
import { Send, Hand } from "lucide-react";

export function WordInputScreen() {
  const { players, teams, allWords, wordsPerPlayer, submitWords } = useChapeuStore();
  
  // Find which player is currently supposed to input words
  // A player needs to input if they don't have records in `allWords`
  const playersWithSubmittedWords = useMemo(() => {
    const set = new Set(allWords.map(w => w.authorId));
    return set;
  }, [allWords]);
  
  const currentPlayer = useMemo(() => {
    return players.find(p => !playersWithSubmittedWords.has(p.id));
  }, [players, playersWithSubmittedWords]);
  
  const currentTeam = useMemo(() => {
    if (!currentPlayer) return null;
    return teams.find(t => t.id === currentPlayer.teamId);
  }, [currentPlayer, teams]);

  const [isHandover, setIsHandover] = useState(true);
  const [words, setWords] = useState<string[]>(Array(wordsPerPlayer).fill(""));

  // Reset local state when currentPlayer changes
  useMemo(() => {
    setIsHandover(true);
    setWords(Array(wordsPerPlayer).fill(""));
  }, [currentPlayer, wordsPerPlayer]);

  if (!currentPlayer) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-surface-900">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin mb-4"></div>
          <p className="text-text-muted font-medium">Preparando palavras...</p>
        </div>
      </div>
    );
  }

  if (isHandover) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-surface-900 text-center animate-fade-in">
        <Hand size={64} className="text-emerald-500 mb-6 animate-float" />
        <h2 className="text-2xl font-bold text-white mb-2">Passe o dispositivo para</h2>
        <p className="text-5xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent mb-4">{currentPlayer.name}</p>
        {currentTeam && (
          <div className="bg-surface-800 px-4 py-2 rounded-full border border-surface-700 mb-12">
            <span className="text-text-muted text-sm font-medium">{currentTeam.name}</span>
          </div>
        )}
        
        <button 
          onClick={() => setIsHandover(false)}
          className="w-full max-w-xs py-4 rounded-2xl bg-emerald-500 text-white font-bold text-lg tracking-wide shadow-lg hover:bg-emerald-600 active:scale-95 transition-all"
        >
          Sou eu, continuar!
        </button>
      </div>
    );
  }

  const allFilled = words.every(w => w.trim().length > 0);

  return (
    <div className="h-full flex flex-col p-6 bg-surface-900 animate-slide-up relative">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white mb-1">Suas Palavras</h2>
        <p className="text-text-muted text-sm">Digite {wordsPerPlayer} palavras para o jogo. Ninguém mais vai ver!</p>
      </div>
      
      <div className="flex-1 space-y-3 overflow-y-auto custom-scrollbar pb-24">
        {words.map((word, index) => (
          <div key={index} className="bg-surface-800 rounded-2xl border border-surface-600 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 overflow-hidden transition-all">
            <input 
              type="text"
              value={word}
              placeholder={`Palavra ${index + 1}`}
              onChange={(e) => {
                const newWords = [...words];
                newWords[index] = e.target.value;
                setWords(newWords);
              }}
              className="w-full bg-transparent px-5 py-4 text-white placeholder-surface-500 focus:outline-none font-medium"
            />
          </div>
        ))}
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-surface-900 via-surface-900 to-transparent">
        <button 
          disabled={!allFilled}
          onClick={() => submitWords(currentPlayer.id, words)}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-500 text-white font-bold text-lg shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
        >
          Enviar Palavras <Send size={20} />
        </button>
      </div>
    </div>
  );
}
