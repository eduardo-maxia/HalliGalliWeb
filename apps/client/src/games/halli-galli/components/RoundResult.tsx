// ─── Round Result Overlay ─────────────────────────────────────
// Modal mostrando o resultado do sino — vencedor, penalidade ou empate.
// Tem 4s de cooldown antes de ser dispensado para evitar taps acidentais.

import { useEffect, useState, useRef } from "react";
import type { BellResult, SanitizedPlayer } from "../game/types";
import { FRUIT_COLORS, FRUIT_LABELS_PT } from "./FruitIcon";
import { useGameStore } from "../store/gameStore";

type RoundResultProps = {
  result: BellResult;
  myPlayerId: string;
  players: readonly SanitizedPlayer[];
  cardsWon: number;
  roundReadyIds: string[];
  onDismiss: () => void;
};

const COOLDOWN_MS = 4000;

export function RoundResult({
  result,
  myPlayerId,
  players,
  cardsWon,
  roundReadyIds,
  onDismiss,
}: RoundResultProps) {
  const [visible, setVisible] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(COOLDOWN_MS / 1000);
  const [canDismiss, setCanDismiss] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const theme = useGameStore((state) => state.theme);
  const isLightMode = theme === "light";

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));

    const start = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, COOLDOWN_MS - elapsed);
      setCooldownLeft(Math.ceil(remaining / 1000));
      if (remaining === 0) {
        setCanDismiss(true);
        if (timerRef.current) clearInterval(timerRef.current);
      }
    }, 200);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleDismiss = () => {
    if (!canDismiss || dismissed) return;
    setDismissed(true);
    setVisible(false);
    setTimeout(onDismiss, 300);
  };

  const winnerPlayer = players.find((p) => p.id === result.winnerId);
  const ringerPlayer = players.find((p) => p.id === result.ringerId);
  const isMyRing = result.ringerId === myPlayerId;
  const isMyWin = result.winnerId === myPlayerId;
  const isWrongRing = !result.correctRing;

  // ─── Título ─────────────────────────────────────────────────
  const titleText = result.correctRing
    ? result.isDraw
      ? "Empate! 🤝"
      : isMyWin
      ? "Você ganhou o round! 🎉"
      : `${winnerPlayer?.name ?? "?"} ganhou!`
    : isMyRing
    ? "Sino errado! 🔕"
    : `${ringerPlayer?.name ?? "?"} tocou errado!`;

  // ─── Subtítulo ──────────────────────────────────────────────
  const subtitleText = result.correctRing && result.matchingFruit
    ? `${FRUIT_LABELS_PT[result.matchingFruit] ?? result.matchingFruit} = 5 ✓  •  +${cardsWon} cartas coletadas`
    : isMyRing
    ? "Nenhuma fruta soma 5 — você dá cartas de penitência"
    : `${ringerPlayer?.name ?? "?"} dá cartas de penitência`;

  // ─── Cor do card baseada no resultado ───────────────────────
  const cardAccent = isWrongRing
    ? "border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.15)]"
    : isMyWin
    ? "border-primary-500/40 shadow-[0_0_30px_rgba(249,115,22,0.15)]"
    : "border-surface-600/40";

  return (
    <div
      className={`
        fixed inset-0 z-50 flex items-center justify-center p-4
        transition-all duration-300
        ${visible ? "opacity-100" : "opacity-0"}
      `}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 backdrop-blur-sm"
        style={{
          background: isWrongRing
            ? "rgba(127,29,29,0.55)"
            : "rgba(0,0,0,0.70)",
        }}
      />

      {/* Content */}
      <div
        className={`
          relative glass-strong rounded-3xl p-6 max-w-sm w-full text-center
          transition-all duration-300 flex flex-col gap-4 border ${cardAccent}
          ${visible ? "scale-100 translate-y-0" : "scale-90 translate-y-4"}
        `}
        style={{backgroundColor: isLightMode?'white': undefined}}
      >
        {/* Ícone + Título */}
        <div>
          <div className="text-5xl mb-2">
            {result.correctRing
              ? isMyWin ? "🎉" : "🔔"
              : isMyRing ? "😬" : "😏"}
          </div>
          <h2
            className={`text-2xl font-black ${
              isWrongRing ? "text-red-400" : "text-text-main"
            }`}
          >
            {titleText}
          </h2>
          <p className="text-text-muted text-sm mt-1">{subtitleText}</p>
        </div>

        {/* Highlight de quem tocou errado */}
        {isWrongRing && (
          <div className="flex items-center justify-center gap-3 py-2 px-4 rounded-2xl bg-red-500/10 border border-red-500/25">
            <span className="text-2xl">🚫</span>
            <div className="text-left">
              <p className="text-red-400 font-bold text-sm">
                {isMyRing ? "Você tocou o sino errado!" : `${ringerPlayer?.name ?? "?"} tocou errado`}
              </p>
              <p className="text-red-400/60 text-xs mt-0.5">
                {isMyRing
                  ? "Você perde 1 carta para cada jogador"
                  : "Ele/Ela perde 1 carta para cada jogador"}
              </p>
            </div>
          </div>
        )}

        {/* Totais de frutas */}
        <div className="flex justify-center gap-3">
          {(Object.entries(result.fruitTotals) as [string, number][]).map(([fruit, count]) => (
            <div key={fruit} className="flex flex-col items-center gap-1">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shadow"
                style={{
                  background: `${FRUIT_COLORS[fruit as keyof typeof FRUIT_COLORS]}22`,
                  color: FRUIT_COLORS[fruit as keyof typeof FRUIT_COLORS],
                  border: count === 5
                    ? `2px solid ${FRUIT_COLORS[fruit as keyof typeof FRUIT_COLORS]}`
                    : "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {count}
              </div>
              <span className="text-[10px] text-text-muted capitalize">
                {FRUIT_LABELS_PT[fruit as keyof typeof FRUIT_LABELS_PT] ?? fruit}
              </span>
            </div>
          ))}
        </div>

        {/* Cartas na mão de cada jogador */}
        <div className="glass rounded-2xl p-3 flex flex-col gap-2">
          <p className="text-xs text-text-muted font-semibold uppercase tracking-wider">Cartas na mão</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {players.map((p) => {
              const isReady = roundReadyIds.includes(p.id);
              const isWinner = p.id === result.winnerId;
              const isRingerWrong = isWrongRing && p.id === result.ringerId;
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    isRingerWrong
                      ? "bg-red-500/15 border-red-500/40 text-red-400"
                      : isWinner
                      ? "bg-primary-500/15 border-primary-500/40 text-primary-400"
                      : "bg-surface-700/60 border-surface-600/40 text-text-main"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full flex-none ${
                      isReady ? "bg-emerald-400" : "bg-surface-500"
                    }`}
                  />
                  <span>{p.name}</span>
                  <span className="opacity-60">·</span>
                  <span>{p.deckCount}</span>
                  {isRingerWrong && <span>🚫</span>}
                  {isWinner && <span>🏆</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Botão continuar / cooldown */}
        <button
          onClick={handleDismiss}
          disabled={!canDismiss || dismissed}
          className={`
            w-full py-3 rounded-2xl font-bold text-base transition-all duration-200
            ${canDismiss && !dismissed
              ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg hover:shadow-xl active:scale-[0.98] cursor-pointer"
              : "bg-surface-700 text-text-muted cursor-not-allowed"
            }
          `}
        >
          {dismissed
            ? "Aguardando outros..."
            : canDismiss
            ? "Continuar ✓"
            : `Continuar em ${cooldownLeft}s`}
        </button>

        {/* Indicador de prontos */}
        <p className="text-xs text-text-muted">
          {roundReadyIds.length}/{players.filter((p) => !p.isEliminated).length} prontos
        </p>
      </div>
    </div>
  );
}
