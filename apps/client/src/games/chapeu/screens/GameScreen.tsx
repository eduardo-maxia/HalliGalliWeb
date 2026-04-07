import { useEffect, useState } from "react";
import { useChapeuStore } from "../store/chapeuStore";
import { Check, FastForward } from "lucide-react";

export function GameScreen() {
  const { currentCard, timeRemaining, roundTimeSeconds, tickTimer, guessCorrect, skipCard, minSkipTimeSeconds } = useChapeuStore();
  const [cardDrawnAt, setCardDrawnAt] = useState(timeRemaining);

  useEffect(() => {
    const interval = setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [tickTimer]);

  useEffect(() => {
    // When a new card is drawn, reset the drawn tracker
    setCardDrawnAt(timeRemaining);
  }, [currentCard?.id]);

  // If there's no card, meaning the deck is empty, the timer will auto-pause and system moves to verification
  if (!currentCard) {
    return (
      <div className="h-full flex items-center justify-center bg-surface-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-emerald-500"></div>
      </div>
    );
  }

  // Calculate background color dynamically
  // 100% -> Surface 900
  // 0% -> Red 900
  const timeRatio = Math.max(0, timeRemaining / roundTimeSeconds);
  const bgColor = `rgba(${Math.floor(220 - timeRatio * 200)}, ${Math.floor(timeRatio * 40)}, ${Math.floor(timeRatio * 40)}, 0.15)`;
  const isUrgent = timeRemaining <= 10;
  
  // Skip logic: time spent on this card
  const timeOnCard = cardDrawnAt - timeRemaining;
  const canSkip = timeOnCard >= minSkipTimeSeconds;

  return (
    <div 
      className="h-full flex flex-col relative overflow-hidden select-none"
      style={{ backgroundColor: bgColor, transition: "background-color 1s linear" }}
    >
      {/* Header Info */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20 pointer-events-none">
        <div className="bg-surface-800/80 backdrop-blur px-5 py-2 rounded-full border border-surface-600 shadow-sm flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isUrgent ? 'bg-red-500 animate-ping' : 'bg-emerald-500'}`} />
          <span className={`font-black text-2xl tracking-wider ${isUrgent ? 'text-red-400' : 'text-white'}`}>
            {timeRemaining}s
          </span>
        </div>
      </div>

      {/* Main Touch Area */}
      <button 
        onClick={guessCorrect}
        className="flex-1 flex flex-col items-center justify-center w-full focus:outline-none active:scale-[0.98] transition-transform z-10 cursor-pointer"
        aria-label="Acertou"
      >
        <div className="bg-surface-800/90 backdrop-blur-md p-10 rounded-3xl border border-surface-600 shadow-2xl min-w-[80%] max-w-[90%] text-center animate-pop">
          <p className="text-sm font-bold text-emerald-400 mb-4 uppercase tracking-widest">Palavra atual</p>
          <h2 className="text-4xl md:text-5xl font-black text-white break-words">{currentCard.text}</h2>
          
          <div className="mt-12 inline-flex items-center justify-center bg-emerald-500/20 text-emerald-400 rounded-full w-20 h-20">
            <Check size={40} strokeWidth={3} />
          </div>
          <p className="text-text-muted text-sm font-medium mt-4">Toque em qualquer lugar se acertar</p>
        </div>
      </button>
      
      {/* Footer Controls */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center z-20 pointer-events-auto">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (canSkip) skipCard();
          }}
          disabled={!canSkip}
          className={`flex items-center gap-2 px-8 py-4 rounded-full font-bold shadow-lg transition-all
            ${canSkip 
              ? 'bg-surface-800 text-white hover:bg-surface-700 active:scale-95 border border-surface-600' 
              : 'bg-surface-800/50 text-surface-500 border border-surface-700/50 cursor-not-allowed'
            }
          `}
        >
          <FastForward size={20} />
          {canSkip ? 'Pular Palavra' : `Tempo Mín. (${minSkipTimeSeconds - timeOnCard}s)`}
        </button>
      </div>
    </div>
  );
}
