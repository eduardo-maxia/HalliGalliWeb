import { Play, Hand, RefreshCcw } from "lucide-react";
import { useChapeuStore } from "../store/chapeuStore";

export function PhaseIntroScreen() {
  const { currentPhaseIndex, phases, startPhase } = useChapeuStore();
  
  const currentPhase = phases[currentPhaseIndex];
  
  const phaseDetails = {
    FREE_DESCRIPTION: {
      title: "1ª Fase: Descrição Livre",
      desc: "Descreva a palavra usando qualquer outra palavra, menos a própria palavra ou partes dela.",
      icon: "🗣️"
    },
    ONE_WORD: {
      title: "2ª Fase: Apenas Uma Palavra",
      desc: "Você só pode dizer UMA única palavra para sua equipe adivinhar. Pense bem!",
      icon: "☝️"
    },
    MIME: {
      title: "3ª Fase: Mímica",
      desc: "Sem sons! Use apenas seu corpo para fazer sua equipe adivinhar a palavra.",
      icon: "🎭"
    }
  };

  const details = phaseDetails[currentPhase];

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-surface-900 text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-emerald-500/5 blur-3xl pointer-events-none" />
      
      <div className="text-8xl mb-6 animate-float">{details.icon}</div>
      <h1 className="text-3xl font-black text-white mb-4 leading-tight">{details.title}</h1>
      <p className="text-lg text-text-muted mb-12 max-w-sm font-medium">{details.desc}</p>
      
      <button 
        onClick={startPhase}
        className="w-full max-w-xs py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
      >
        <Play fill="currentColor" size={24} /> Começar Fase
      </button>
    </div>
  );
}

export function TurnIntroScreen() {
  const { teams, currentTeamIndex, players, activePlayerIndexByTeam, carriedOverTime, startTurn } = useChapeuStore();
  
  const activeTeam = teams[currentTeamIndex];
  const teamPlayers = players.filter(p => p.teamId === activeTeam.id);
  const activePlayer = teamPlayers[activePlayerIndexByTeam[activeTeam.id]];

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-surface-900 text-center animate-fade-in relative">
      <Hand size={64} className="text-emerald-500 mb-6 animate-float" />
      <h2 className="text-xl font-bold text-text-muted mb-1">Vez da Equipe</h2>
      <div className="bg-surface-800 px-6 py-2 rounded-2xl border border-surface-700 mb-8 inline-block shadow-sm">
        <h3 className="text-2xl font-black text-white">{activeTeam.name}</h3>
      </div>
      
      <p className="text-lg text-text-muted mb-2">Passe o dispositivo para:</p>
      <p className="text-5xl font-black bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent mb-10">{activePlayer.name}</p>
      
      {carriedOverTime !== null && (
        <div className="flex items-center gap-2 text-yellow-400 mb-8 bg-yellow-400/10 px-4 py-2 rounded-xl border border-yellow-400/20">
          <RefreshCcw size={18} className="animate-spin-slow" />
          <span className="font-bold">Tempo Restante Desta Vez: {carriedOverTime}s</span>
        </div>
      )}
      
      <button 
        onClick={startTurn}
        className="w-full max-w-xs py-4 rounded-2xl bg-emerald-500 text-white font-bold text-lg tracking-wide shadow-lg hover:bg-emerald-600 active:scale-95 transition-all"
      >
        Sou eu, Iniciar Turno!
      </button>
    </div>
  );
}
