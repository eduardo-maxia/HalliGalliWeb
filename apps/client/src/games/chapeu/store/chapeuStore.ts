import { create } from "zustand";

export type ScreenState = "lobby" | "word_input" | "phase_intro" | "turn_intro" | "game" | "verification" | "result";

export type GamePhase = "FREE_DESCRIPTION" | "ONE_WORD" | "MIME";

export interface Player {
  id: string;
  name: string;
  teamId: string;
}

export interface Team {
  id: string;
  name: string;
  score: number;
}

export interface WordCard {
  id: string;
  text: string;
  authorId: string;
}

export interface TurnWord {
  card: WordCard;
  status: "accepted" | "skipped" | "rejected";
}

interface ChapeuState {
  screen: ScreenState;
  
  // Config
  wordsPerPlayer: number;
  roundTimeSeconds: number;
  minSkipTimeSeconds: number;
  
  // Game Entities
  teams: Team[];
  players: Player[];
  
  // Deck State
  allWords: WordCard[];
  deck: WordCard[];
  discardPile: WordCard[];
  
  // Phase State
  phases: GamePhase[];
  currentPhaseIndex: number;
  
  // Turn State
  currentTeamIndex: number;
  activePlayerIndexByTeam: Record<string, number>;
  timeRemaining: number;
  carriedOverTime: number | null;
  currentCard: WordCard | null;
  turnWords: TurnWord[]; // Words interacted with this turn

  // Actions
  setScreen: (screen: ScreenState) => void;
  setConfig: (config: Partial<Pick<ChapeuState, "wordsPerPlayer" | "roundTimeSeconds" | "minSkipTimeSeconds">>) => void;
  
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  generateTeams: (numTeams: number) => void;
  
  submitWords: (playerId: string, words: string[]) => void;
  
  startPhase: () => void;
  startTurn: () => void;
  
  drawCard: () => void;
  guessCorrect: () => void;
  skipCard: () => void;
  
  tickTimer: () => void;
  endTurnTimer: () => void;
  
  vetWord: (wordId: string, status: "accepted" | "skipped" | "rejected") => void;
  confirmVerification: () => void; // Ends the verification and either goes to next turn, or starts new phase, or game over.
  
  resetGame: () => void;
}

function shuffle<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export const useChapeuStore = create<ChapeuState>((set, get) => ({
  screen: "lobby",
  
  wordsPerPlayer: 5,
  roundTimeSeconds: 60,
  minSkipTimeSeconds: 15,
  
  teams: [],
  players: [],
  
  allWords: [],
  deck: [],
  discardPile: [],
  
  phases: ["FREE_DESCRIPTION", "ONE_WORD", "MIME"],
  currentPhaseIndex: 0,
  
  currentTeamIndex: 0,
  activePlayerIndexByTeam: {},
  timeRemaining: 0,
  carriedOverTime: null,
  currentCard: null,
  turnWords: [],

  setScreen: (screen) => set({ screen }),
  
  setConfig: (config) => set((s) => ({ ...s, ...config })),
  
  addPlayer: (name) => {
    const id = `p-${Math.random().toString(36).substring(2, 9)}`;
    set((s) => ({ players: [...s.players, { id, name, teamId: "" }] }));
  },
  
  removePlayer: (id) => {
    set((s) => ({ players: s.players.filter(p => p.id !== id) }));
  },
  
  generateTeams: (numTeams) => {
    const { players } = get();
    if (players.length < numTeams) return;
    
    const shuffledPlayers = shuffle(players);
    const teams: Team[] = Array.from({ length: numTeams }, (_, i) => ({
      id: `t-${i + 1}`,
      name: `Equipe ${["A", "B", "C", "D"][i]}`,
      score: 0,
    }));
    
    const updatedPlayers = shuffledPlayers.map((p, i) => ({
      ...p,
      teamId: teams[i % numTeams].id
    }));
    
    const activePlayerIndexByTeam: Record<string, number> = {};
    teams.forEach(t => { activePlayerIndexByTeam[t.id] = 0; });
    
    set({ teams, players: updatedPlayers, activePlayerIndexByTeam, screen: "word_input" });
  },
  
  submitWords: (playerId, wordsText) => {
    const newWords: WordCard[] = wordsText.map(t => ({
      id: `w-${Math.random().toString(36).substring(2, 9)}`,
      text: t.trim(),
      authorId: playerId
    }));
    
    set((s) => {
      const allWords = [...s.allWords, ...newWords];
      // Check if all players have submitted
      const submittedPlayersCount = new Set(allWords.map(w => w.authorId)).size;
      if (submittedPlayersCount === s.players.length) {
        // Everyone submitted, let's prepare for Phase 1
        return { 
          allWords, 
          deck: shuffle(allWords), 
          screen: "phase_intro",
          currentPhaseIndex: 0 
        };
      }
      return { allWords };
    });
  },
  
  startPhase: () => {
    set({ screen: "game" });
    const { startTurn } = get();
    startTurn();
  },
  
  startTurn: () => {
    const { roundTimeSeconds, carriedOverTime } = get();
    const timeToPlay = carriedOverTime !== null ? carriedOverTime : roundTimeSeconds;
    
    set({ 
      timeRemaining: timeToPlay, 
      carriedOverTime: null,
      currentCard: null,
      turnWords: [] 
    });
    
    get().drawCard();
  },
  
  drawCard: () => {
    set((s) => {
      if (s.deck.length === 0) {
        // Deck empty! Turn pauses automatically.
        // We will resolve this in `endTurnTimer` logic.
        return s; 
      }
      const newDeck = [...s.deck];
      const card = newDeck.pop()!;
      return { deck: newDeck, currentCard: card };
    });
  },
  
  guessCorrect: () => {
    const { currentCard, drawCard } = get();
    if (!currentCard) return;
    
    set((s) => ({
      turnWords: [...s.turnWords, { card: currentCard, status: "accepted" }],
      currentCard: null
    }));
    drawCard();
  },
  
  skipCard: () => {
    const { currentCard, drawCard } = get();
    if (!currentCard) return;
    
    set((s) => ({
      turnWords: [...s.turnWords, { card: currentCard, status: "skipped" }],
      currentCard: null
    }));
    drawCard();
  },
  
  tickTimer: () => {
    set((s) => {
      // If deck is empty, time stops ticking
      if (s.deck.length === 0 && !s.currentCard) {
        return { screen: "verification" }; 
      }
      if (s.timeRemaining <= 1) {
        // Time's up! Unanswered card counts as skipped? No, it goes to verification as skipped or goes back.
        // Usually, the card in hand is just put back into the deck or discard pile.
        // Let's put the card in hand directly into `turnWords` as 'skipped' so the team can decide if it was valid or if it just returns to deck.
        // Let's just return it to turnWords as accepted=false (skipped) by default.
        return { timeRemaining: 0, screen: "verification" };
      }
      return { timeRemaining: s.timeRemaining - 1 };
    });
  },
  
  endTurnTimer: () => {
    // Manually force end. 
    set({ screen: "verification" });
  },
  
  vetWord: (wordId, status) => {
    set((s) => ({
      turnWords: s.turnWords.map(tw => tw.card.id === wordId ? { ...tw, status } : tw)
    }));
  },
  
  confirmVerification: () => {
    const { turnWords, timeRemaining, currentCard, deck, discardPile, currentPhaseIndex, teams, currentTeamIndex, players, activePlayerIndexByTeam, phases } = get();
    
    // Process Words
    const newDiscardPile = [...discardPile];
    let scoreGained = 0;
    
    // If there was a current Card in hand when timer expired, it goes back to deck or discard.
    // Let's treat it as "skipped" automatically.
    const allTurnWords = [...turnWords];
    if (currentCard) {
      allTurnWords.push({ card: currentCard, status: "skipped" });
    }
    
    allTurnWords.forEach(tw => {
      if (tw.status === "accepted") {
        // Point scored! And word is permanently out for this phase.
        scoreGained += 1;
        // Don't add to discardPile until next phase? Wait!
        // The rule says: " SAME words are reused each round". So accepted words go to discard pile, to be used NEXT round.
        newDiscardPile.push(tw.card);
      } else if (tw.status === "skipped") {
        // Goes back to current deck (or current phase pot)
        // Wait! Actually, in Chapéu, skipped words go back to the current pile so they can be drawn again THIS phase.
        // But for simplicity, they usually go to the "bottom" or mixed into the current deck.
        deck.push(tw.card);
      } else if (tw.status === "rejected") {
        // Rejected -> rule violation. No points, and usually stays in the deck for another try.
        deck.push(tw.card);
      }
    });

    const activeTeam = teams[currentTeamIndex];
    const newTeams = teams.map(t => t.id === activeTeam.id ? { ...t, score: t.score + scoreGained } : t);
    
    // Next state calculations
    const deckIsEmpty = deck.length === 0;
    let nextPhaseIndex = currentPhaseIndex;
    let nextCarriedTime: number | null = null;
    let nextTeamIndex = currentTeamIndex;
    let nextActivePlayers = { ...activePlayerIndexByTeam };
    let newDeck = [...deck];
    let nextDiscardPile = [...newDiscardPile];
    
    if (deckIsEmpty) {
      // Phase completely over!
      if (currentPhaseIndex + 1 >= phases.length) {
        // Game Over!
        set({ teams: newTeams, screen: "result", currentCard: null });
        return;
      } else {
        // Next phase!
        nextPhaseIndex = currentPhaseIndex + 1;
        // The deck becomes the ENTIRE set of words again (which is discardPile).
        newDeck = shuffle(nextDiscardPile);
        nextDiscardPile = [];
        nextCarriedTime = timeRemaining > 0 ? timeRemaining : null; // carry over time
        
        // If time didn't carry over (time === 0), we rotate player
        if (nextCarriedTime === null) {
          // Rotate player for THIS team
          const teamPlayers = players.filter(p => p.teamId === activeTeam.id);
          nextActivePlayers[activeTeam.id] = (nextActivePlayers[activeTeam.id] + 1) % teamPlayers.length;
          // Rotate team
          nextTeamIndex = (currentTeamIndex + 1) % teams.length;
        }
        
        set({ 
          teams: newTeams, 
          deck: newDeck, 
          discardPile: nextDiscardPile, 
          currentPhaseIndex: nextPhaseIndex,
          carriedOverTime: nextCarriedTime,
          currentTeamIndex: nextTeamIndex,
          activePlayerIndexByTeam: nextActivePlayers,
          currentCard: null,
          screen: "phase_intro"
        });
        return;
      }
    } else {
      // Rotate Team and Player
      const teamPlayers = players.filter(p => p.teamId === activeTeam.id);
      nextActivePlayers[activeTeam.id] = (nextActivePlayers[activeTeam.id] + 1) % teamPlayers.length;
      nextTeamIndex = (currentTeamIndex + 1) % teams.length;
      
      set({ 
        teams: newTeams, 
        deck: shuffle(newDeck),
        discardPile: nextDiscardPile,
        currentTeamIndex: nextTeamIndex,
        activePlayerIndexByTeam: nextActivePlayers,
        carriedOverTime: null,
        currentCard: null,
        screen: "turn_intro"
      });
    }
  },
  
  resetGame: () => {
    set({
      screen: "lobby",
      teams: [],
      players: [],
      allWords: [],
      deck: [],
      discardPile: [],
      currentPhaseIndex: 0,
      currentTeamIndex: 0,
      turnWords: [],
      timeRemaining: 0,
      carriedOverTime: null,
      currentCard: null,
    });
  }
}));
