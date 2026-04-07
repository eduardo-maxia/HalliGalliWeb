import { Check, X, RotateCcw } from "lucide-react";
import { useChapeuStore } from "../store/chapeuStore";

export function VerificationScreen() {
  const { turnWords, vetWord, confirmVerification, teams, currentTeamIndex } = useChapeuStore();
  const activeTeam = teams[currentTeamIndex];

  return (
    <div className="h-full flex flex-col p-6 bg-surface-900 relative">
      <div className="mb-8">
        <span className="text-emerald-400 font-bold uppercase text-xs tracking-widest">{activeTeam.name}</span>
        <h2 className="text-3xl font-black text-white mt-1">Verificação</h2>
        <p className="text-text-muted text-sm font-medium mt-1">Confirme se as palavras foram dicas válidas.</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pb-24">
        {turnWords.length === 0 ? (
          <div className="h-full flex items-center justify-center text-text-muted">
            <p>Nenhuma palavra jogada neste turno.</p>
          </div>
        ) : (
          turnWords.map((tw) => (
            <div 
              key={tw.card.id} 
              className={`p-4 rounded-2xl border transition-all ${
                tw.status === 'accepted' ? 'bg-emerald-500/10 border-emerald-500/30' :
                tw.status === 'skipped' ? 'bg-surface-800 border-surface-600' :
                'bg-red-500/10 border-red-500/30'
              }`}
            >
              <div className="flex justify-between items-center mb-4">
                <span className={`font-black text-xl ${
                  tw.status === 'accepted' ? 'text-emerald-400' :
                  tw.status === 'skipped' ? 'text-text-main' :
                  'text-red-400'
                }`}>
                  {tw.card.text}
                </span>
                
                <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                  tw.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-400' :
                  tw.status === 'skipped' ? 'bg-surface-700 text-text-muted' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {tw.status === 'accepted' ? '+1 Ponto' : tw.status === 'skipped' ? 'Volta' : 'Anulada'}
                </span>
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => vetWord(tw.card.id, "accepted")}
                  className={`flex-1 py-2 rounded-xl flex justify-center items-center gap-1 font-bold text-sm transition-colors ${
                    tw.status === 'accepted' ? 'bg-emerald-500 text-white' : 'bg-surface-800 text-text-muted hover:bg-surface-700'
                  }`}
                >
                  <Check size={16} /> Aceita
                </button>
                <button 
                  onClick={() => vetWord(tw.card.id, "skipped")}
                  className={`flex-1 flex justify-center items-center p-2 rounded-xl text-text-muted hover:bg-surface-700 transition-colors ${
                    tw.status === 'skipped' ? 'bg-surface-700 text-white' : 'bg-surface-800'
                  }`}
                  title="Devolver ao caldeirão"
                >
                  <RotateCcw size={16} />
                </button>
                <button 
                  onClick={() => vetWord(tw.card.id, "rejected")}
                  className={`flex-1 py-2 rounded-xl flex justify-center items-center gap-1 font-bold text-sm transition-colors ${
                    tw.status === 'rejected' ? 'bg-red-500 text-white' : 'bg-surface-800 text-text-muted hover:bg-surface-700'
                  }`}
                >
                  <X size={16} /> Regra
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="absolute bottom-6 left-6 right-6">
        <button 
          onClick={confirmVerification}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-lg shadow-lg hover:shadow-emerald-500/25 active:scale-95 transition-all"
        >
          Confirmar e Passar
        </button>
      </div>
    </div>
  );
}

export function ResultScreen() {
  const { teams, resetGame } = useChapeuStore();
  
  // Sort teams by score descending
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const winner = sortedTeams[0];

  return (
    <div className="h-full flex flex-col p-6 bg-surface-900 justify-center text-center">
      <div className="text-6xl mb-6 animate-bounce">🏆</div>
      <h1 className="text-4xl font-black text-white mb-2">Fim de Jogo!</h1>
      <p className="text-emerald-400 font-bold tracking-widest uppercase text-sm mb-12">A grande campeã é...</p>
      
      <div className="bg-surface-800 p-8 rounded-3xl border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.15)] mb-12 transform hover:scale-105 transition-transform">
        <h2 className="text-5xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent mb-4">{winner.name}</h2>
        <p className="text-2xl text-white font-bold">{winner.score} <span className="text-text-muted text-lg">pontos</span></p>
      </div>

      <div className="space-y-3 mb-12">
        {sortedTeams.slice(1).map((team, idx) => (
          <div key={team.id} className="flex justify-between items-center bg-surface-800/50 p-4 rounded-2xl border border-surface-700 text-text-main">
            <span className="font-bold flex items-center gap-3">
              <span className="text-text-muted">{idx + 2}º</span> {team.name}
            </span>
            <span className="font-medium text-text-muted">{team.score} pts</span>
          </div>
        ))}
      </div>
      
      <button 
        onClick={resetGame}
        className="w-full py-4 rounded-2xl bg-surface-800 text-white font-bold text-lg border border-surface-600 hover:bg-surface-700 active:scale-95 transition-all"
      >
        Jogar Novamente
      </button>
    </div>
  );
}
