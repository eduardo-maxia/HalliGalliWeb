import { GameStoreProvider, useGameStore } from "./store/gameStore";
import { HomeScreen } from "./screens/HomeScreen";
import { LobbyScreen } from "./screens/LobbyScreen";
import { GameScreen } from "./screens/GameScreen";
import { ResultScreen } from "./screens/ResultScreen";

function AppInner() {
  const screen = useGameStore((s) => s.screen);

  return (
    <div className="flex flex-col h-full w-full max-w-lg mx-auto overflow-hidden relative">
      {screen === "home" && <HomeScreen />}
      {screen === "lobby" && <LobbyScreen />}
      {screen === "game" && <GameScreen />}
      {screen === "result" && <ResultScreen />}
    </div>
  );
}

export function HalliGalliApp() {
  return (
    <GameStoreProvider>
      <AppInner />
    </GameStoreProvider>
  );
}
