import { useChapeuStore } from "./store/chapeuStore";
import { LobbyScreen } from "./screens/LobbyScreen";
import { WordInputScreen } from "./screens/WordInputScreen";
import { PhaseIntroScreen, TurnIntroScreen } from "./screens/IntroScreens";
import { GameScreen } from "./screens/GameScreen";
import { VerificationScreen, ResultScreen } from "./screens/PostTurnScreens";

export function ChapeuApp() {
  const screen = useChapeuStore((s) => s.screen);

  return (
    <div className="flex flex-col h-full w-full max-w-lg mx-auto overflow-hidden relative">
      {screen === "lobby" && <LobbyScreen />}
      {screen === "word_input" && <WordInputScreen />}
      {screen === "phase_intro" && <PhaseIntroScreen />}
      {screen === "turn_intro" && <TurnIntroScreen />}
      {screen === "game" && <GameScreen />}
      {screen === "verification" && <VerificationScreen />}
      {screen === "result" && <ResultScreen />}
    </div>
  );
}
