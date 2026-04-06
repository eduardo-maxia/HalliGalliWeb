// ─── App ──────────────────────────────────────────────────────
// Simple state-machine router — no react-router needed.

import { useGameStore } from "./store/gameStore";
import { HomeScreen } from "./screens/HomeScreen";
import { LobbyScreen } from "./screens/LobbyScreen";
import { GameScreen } from "./screens/GameScreen";
import { ResultScreen } from "./screens/ResultScreen";

export default function App() {
  const screen = useGameStore((s) => s.screen);

  return (
    <div className="h-full w-full max-w-lg mx-auto">
      {screen === "home" && <HomeScreen />}
      {screen === "lobby" && <LobbyScreen />}
      {screen === "game" && <GameScreen />}
      {screen === "result" && <ResultScreen />}
    </div>
  );
}
