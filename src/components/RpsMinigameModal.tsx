import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Hand, RotateCcw, Scissors, Shield, Sparkles, Trophy, X } from 'lucide-react';
import type { Language } from '../game/config';
import type { MatheusMinigameReward } from './FlagQuizModal';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';

type RpsMove = 'rock' | 'paper' | 'scissors';
type RoundOutcome = 'win' | 'lose' | 'draw';

interface RpsMinigameModalProps {
  language: Language;
  matheusPortraitUrl: string | null;
  cardAlreadyOwned: boolean;
  onRoundFeedback?: (outcome: RoundOutcome) => void;
  onCompleteMatch: (wins: number, roundsPlayed: number) => MatheusMinigameReward;
  onClose: () => void;
}

const TARGET_WINS = 10;
const MOVES: readonly RpsMove[] = ['rock', 'paper', 'scissors'];

function resolveRps(player: RpsMove, cpu: RpsMove): RoundOutcome {
  if (player === cpu) return 'draw';
  if (
    (player === 'rock' && cpu === 'scissors') ||
    (player === 'paper' && cpu === 'rock') ||
    (player === 'scissors' && cpu === 'paper')
  ) {
    return 'win';
  }
  return 'lose';
}

function moveLabel(move: RpsMove, isPt: boolean): string {
  if (move === 'rock') return isPt ? 'Pedra' : 'Rock';
  if (move === 'paper') return isPt ? 'Papel' : 'Paper';
  return isPt ? 'Tesoura' : 'Scissors';
}

function MoveGlyph({ move, className = 'w-8 h-8' }: { move: RpsMove; className?: string }) {
  if (move === 'rock') return <Shield className={className} aria-hidden="true" />;
  if (move === 'paper') return <Hand className={className} aria-hidden="true" />;
  return <Scissors className={className} aria-hidden="true" />;
}

export function RpsMinigameModal({
  language,
  matheusPortraitUrl,
  cardAlreadyOwned,
  onRoundFeedback,
  onCompleteMatch,
  onClose,
}: RpsMinigameModalProps) {
  const isPt = language === 'pt-BR';

  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);
  const [draws, setDraws] = useState(0);
  const [phase, setPhase] = useState<'playing' | 'animating' | 'victory'>('playing');
  const [playerMove, setPlayerMove] = useState<RpsMove | null>(null);
  const [matheusMove, setMatheusMove] = useState<RpsMove | null>(null);
  const [lastOutcome, setLastOutcome] = useState<RoundOutcome | null>(null);
  const [clashPulse, setClashPulse] = useState(false);
  const [matchReward, setMatchReward] = useState<MatheusMinigameReward | null>(null);

  const timerRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const roundsRef = useRef(0);
  const winsRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleChooseMove = useCallback(
    (chosen: RpsMove) => {
      if (phase !== 'playing') return;
      setPhase('animating');
      setPlayerMove(chosen);
      setMatheusMove(null);
      setLastOutcome(null);
      setClashPulse(true);

      const cpuMove = MOVES[Math.floor(Math.random() * MOVES.length)];
      timerRef.current = window.setTimeout(() => {
        const outcome = resolveRps(chosen, cpuMove);
        roundsRef.current += 1;
        setMatheusMove(cpuMove);
        setLastOutcome(outcome);
        setClashPulse(false);

        if (outcome === 'win') {
          winsRef.current += 1;
          setWins(winsRef.current);
        } else if (outcome === 'lose') {
          setLosses((l) => l + 1);
        } else {
          setDraws((d) => d + 1);
        }
        onRoundFeedback?.(outcome);

        if (winsRef.current >= TARGET_WINS) {
          setPhase('victory');
          if (!completedRef.current) {
            completedRef.current = true;
            const reward = onCompleteMatch(winsRef.current, roundsRef.current);
            setMatchReward(reward);
          }
        } else {
          setPhase('playing');
        }
      }, 280);
    },
    [onCompleteMatch, onRoundFeedback, phase]
  );

  const handlePlayAgain = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    completedRef.current = false;
    roundsRef.current = 0;
    winsRef.current = 0;
    setWins(0);
    setLosses(0);
    setDraws(0);
    setPlayerMove(null);
    setMatheusMove(null);
    setLastOutcome(null);
    setClashPulse(false);
    setMatchReward(null);
    setPhase('playing');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (phase === 'playing') {
        if (e.key === '1') {
          e.preventDefault();
          handleChooseMove('rock');
        } else if (e.key === '2') {
          e.preventDefault();
          handleChooseMove('paper');
        } else if (e.key === '3') {
          e.preventDefault();
          handleChooseMove('scissors');
        }
      } else if (phase === 'victory' && e.key === 'Enter') {
        e.preventDefault();
        handlePlayAgain();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleChooseMove, handlePlayAgain, onClose, phase]);

  const rewardPreviewText = cardAlreadyOwned
    ? isPt
      ? 'Meta: 10 vitórias → 1x Pirulito Colorido (você já tem a Carta Mão Relâmpago!)'
      : 'Goal: 10 wins → 1x Colorful Lollipop (you already own the Lightning Hand Card!)'
    : isPt
      ? 'Meta: 10 vitórias → Carta Secreta: Carta Mão Relâmpago!'
      : 'Goal: 10 wins → Secret Card: Lightning Hand Card!';

  const matheusLine =
    phase === 'victory'
      ? matchReward?.awardedCardName
        ? isPt
          ? `CARAMBA!! Você me venceu 10 vezes no Jo-Ken-Pô!! Toma a ${matchReward.awardedCardName}!!`
          : `WHOA!! You beat me 10 times at Rock-Paper-Scissors!! Take the ${matchReward.awardedCardName}!!`
        : isPt
          ? 'Mão rápida demais!! Como você já tem a carta, toma 1x Pirulito Colorido!'
          : 'Too fast!! Since you already own the card, take 1x Colorful Lollipop!'
      : phase === 'animating'
        ? isPt
          ? 'Jo... Ken... PÔ!!'
          : 'Rock... Paper... SHOOT!!'
        : lastOutcome === 'win'
          ? isPt
            ? `Aiii, você ganhou essa! (${wins}/${TARGET_WINS} vitórias) Manda a próxima!`
            : `Whoa, you won that round! (${wins}/${TARGET_WINS} wins) Bring on the next!`
          : lastOutcome === 'lose'
            ? isPt
              ? 'Hihi! Ponto pro Matheus! Tenta de novo — você ainda consegue!'
              : 'Hehe! Point for Matheus! Try again — you’ve still got this!'
            : lastOutcome === 'draw'
              ? isPt
                ? 'Empatou!! A gente pensou igualzinho! Joga outra!'
                : 'A tie!! We picked the exact same thing! Go again!'
              : isPt
                ? 'Preparado?! Escolhe Pedra, Papel ou Tesoura! Quem vencer 10 rodadas leva o prêmio!'
                : 'Ready?! Pick Rock, Paper, or Scissors! Win 10 rounds to claim the prize!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPt ? 'Pedra, Papel e Tesoura com Matheus Henrique' : 'Rock, Paper, Scissors with Matheus Henrique'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#0F1724]/82 p-3"
    >
      <div className="parchment-frame w-full max-w-[540px] max-h-[94vh] overflow-y-auto p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId="matheus_henrique"
              expression={phase === 'victory' ? 'happy' : lastOutcome === 'win' ? 'worried' : 'happy'}
              imageUrl={matheusPortraitUrl}
              alt="Matheus Henrique Fernandes"
              sizeClass="w-12 h-12"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#E6FFF5] text-base sm:text-lg leading-tight flex items-center gap-1.5">
                <Scissors className="w-4 h-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isPt ? 'Pedra, Papel e Tesoura — Matheus' : 'Rock, Paper, Scissors — Matheus'}
                </span>
              </h2>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 font-pixel text-[11px] tabular-nums">
                <span className="text-[#3FE0A0] font-bold">
                  {isPt ? `Vitórias: ${wins}/${TARGET_WINS}` : `Wins: ${wins}/${TARGET_WINS}`}
                </span>
                <span aria-hidden="true" className="text-[#EFE4CE]/40">·</span>
                <span className="text-[#FDE68A]">{isPt ? `Empates: ${draws}` : `Draws: ${draws}`}</span>
                <span aria-hidden="true" className="text-[#EFE4CE]/40">·</span>
                <span className="text-[#FCA5A5]">{isPt ? `Matheus: ${losses}` : `Matheus: ${losses}`}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isPt ? 'Desistir e fechar jogo' : 'Give up and close game'}
            className="cursor-pointer p-1.5 bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#F87171] hover:text-[#FEE2E2]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Reward Goal Line */}
        <p className="font-pixel text-[11px] text-[#D9B45B] leading-snug">{rewardPreviewText}</p>

        {/* 10-Win Progress Bar */}
        <div className="grid grid-cols-10 gap-1" aria-hidden="true">
          {Array.from({ length: TARGET_WINS }).map((_, idx) => {
            const filled = idx < wins;
            const isNext = idx === wins && phase !== 'victory';
            const style = filled
              ? 'bg-[#3C2F14] border-[#FBBF24]'
              : isNext
                ? 'bg-[#2C2017] border-[#D9B45B]'
                : 'bg-[#181412] border-[#3D2E25]';
            return <div key={idx} className={`h-2 border ${style}`} />;
          })}
        </div>

        {/* Matheus Speech Bubble */}
        <div className="bg-[#16202A] border border-[#3B596A] px-3 py-2 font-pixel text-xs text-[#E2F5FF] leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{matheusLine}</span>
        </div>

        {phase !== 'victory' ? (
          <div className="bg-[#1B1614] border-2 border-[#4A3528] p-4 flex flex-col items-center gap-4">
            {/* Animated Battle Arena */}
            <div className="w-full grid grid-cols-3 items-center gap-2 text-center">
              <div className="flex flex-col items-center gap-1.5">
                <span className="font-pixel text-[11px] text-[#7CF0C2]">
                  {isPt ? 'Você' : 'You'}
                </span>
                <div
                  className={`w-20 h-20 flex items-center justify-center border-2 transition-transform duration-200 ${
                    clashPulse
                      ? '-translate-y-2 scale-105 bg-[#2A2218] border-[#FBBF24] text-[#FBBF24]'
                      : lastOutcome === 'win'
                        ? 'scale-105 bg-[#123326] border-[#3FE0A0] text-[#3FE0A0]'
                        : lastOutcome === 'lose'
                          ? 'bg-[#2E1618] border-[#F87171] text-[#FCA5A5]'
                          : 'bg-[#151210] border-[#5B4435] text-[#EFE4CE]'
                  }`}
                >
                  {playerMove ? (
                    <MoveGlyph move={playerMove} className="w-9 h-9" />
                  ) : (
                    <span className="font-gothic text-2xl text-[#EFE4CE]/40">?</span>
                  )}
                </div>
                <span className="font-pixel text-[11px] text-[#EFE4CE]/90">
                  {playerMove ? moveLabel(playerMove, isPt) : '—'}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <span className="font-gothic font-bold text-lg text-[#D9B45B]">VS</span>
                {lastOutcome && (
                  <span
                    className={`font-pixel text-[11px] font-bold px-2 py-0.5 border ${
                      lastOutcome === 'win'
                        ? 'bg-[#122B22] border-[#3FE0A0] text-[#3FE0A0]'
                        : lastOutcome === 'lose'
                          ? 'bg-[#2E1618] border-[#F87171] text-[#FCA5A5]'
                          : 'bg-[#2B2516] border-[#FBBF24] text-[#FDE68A]'
                    }`}
                  >
                    {lastOutcome === 'win'
                      ? isPt
                        ? 'VITÓRIA!'
                        : 'WIN!'
                      : lastOutcome === 'lose'
                        ? isPt
                          ? 'MATHEUS!'
                          : 'MATHEUS!'
                        : isPt
                          ? 'EMPATE'
                          : 'DRAW'}
                  </span>
                )}
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <span className="font-pixel text-[11px] text-[#FDE68A]">Matheus</span>
                <div
                  className={`w-20 h-20 flex items-center justify-center border-2 transition-transform duration-200 ${
                    clashPulse
                      ? '-translate-y-2 scale-105 bg-[#2A2218] border-[#FBBF24] text-[#FBBF24]'
                      : lastOutcome === 'lose'
                        ? 'scale-105 bg-[#123326] border-[#3FE0A0] text-[#3FE0A0]'
                        : lastOutcome === 'win'
                          ? 'bg-[#2E1618] border-[#F87171] text-[#FCA5A5]'
                          : 'bg-[#151210] border-[#5B4435] text-[#EFE4CE]'
                  }`}
                >
                  {matheusMove ? (
                    <MoveGlyph move={matheusMove} className="w-9 h-9" />
                  ) : (
                    <span className="font-gothic text-2xl text-[#EFE4CE]/40">?</span>
                  )}
                </div>
                <span className="font-pixel text-[11px] text-[#EFE4CE]/90">
                  {matheusMove ? moveLabel(matheusMove, isPt) : '—'}
                </span>
              </div>
            </div>

            {/* 3 Move Buttons */}
            <div className="grid grid-cols-3 gap-2 w-full">
              {MOVES.map((m, idx) => (
                <button
                  key={m}
                  type="button"
                  disabled={phase === 'animating'}
                  onClick={() => handleChooseMove(m)}
                  className="cursor-pointer disabled:opacity-50 px-2 py-3 bg-[#241D19] hover:bg-[#332720] active:scale-95 border-2 border-[#6E523F] hover:border-[#FBBF24] text-[#EFE4CE] flex flex-col items-center gap-1.5 transition-transform"
                >
                  <MoveGlyph move={m} className="w-6 h-6 text-[#FBBF24]" />
                  <span className="font-pixel text-xs font-bold">{moveLabel(m, isPt)}</span>
                  <span className="font-pixel text-[10px] text-[#EFE4CE]/60">[{idx + 1}]</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-[#1B1614] border-2 border-[#4A3528] p-4 flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-2">
              <Trophy className="w-7 h-7 text-[#FBBF24]" aria-hidden="true" />
              <h3 className="font-gothic font-bold text-xl text-[#EFE4CE] tabular-nums">
                {isPt ? 'Campeão do Jo-Ken-Pô! (10 Vitórias)' : 'RPS Champion! (10 Wins)'}
              </h3>
            </div>

            {matchReward?.awardedCardName ? (
              <div className="w-full bg-[#1C2A24] border-2 border-[#FBBF24] px-3.5 py-3 flex items-center justify-center gap-3">
                <Award className="w-10 h-10 text-[#FBBF24] shrink-0" aria-hidden="true" />
                <div className="text-left">
                  <p className="font-gothic font-bold text-sm sm:text-base text-[#FEF3C7]">
                    {isPt
                      ? `Carta Secreta: ${matchReward.awardedCardName}!`
                      : `Secret Card: ${matchReward.awardedCardName}!`}
                  </p>
                  <p className="font-pixel text-[11px] text-[#7CF0C2]">
                    {isPt
                      ? 'Adicionada ao Álbum das 100 Cartas Lendárias!'
                      : 'Added to your 100 Legend Cards Album!'}
                    {matchReward.affinityBonus > 0
                      ? isPt
                        ? ` · +${matchReward.affinityBonus} Afinidade`
                        : ` · +${matchReward.affinityBonus} Affinity`
                      : ''}
                  </p>
                </div>
              </div>
            ) : (
              <div className="w-full bg-[#132C22] border-2 border-[#3FE0A0] px-3.5 py-3 flex items-center justify-center gap-3">
                <div className="w-12 h-12 bg-[#0D1E18] border border-[#3FE0A0]/70 flex items-center justify-center shrink-0">
                  <HotbarItemIcon itemId="pirulito" className="w-10 h-10" />
                </div>
                <div className="text-left">
                  <p className="font-gothic font-bold text-sm sm:text-base text-[#E6FFF5]">
                    {isPt ? '+1 Pirulito Colorido!' : '+1 Colorful Lollipop!'}
                  </p>
                  <p className="font-pixel text-[11px] text-[#7CF0C2]">
                    {matchReward?.sentToChest
                      ? isPt
                        ? 'Você já tinha a carta — pirulito guardado no baú!'
                        : 'Card already owned — lollipop placed in your farm chest!'
                      : isPt
                        ? 'Você já tinha a carta — pirulito adicionado à mochila!'
                        : 'Card already owned — lollipop added to your inventory!'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Controls — Give Up ALWAYS accessible */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#4A3528]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-4 py-2 bg-[#2B1719] hover:bg-[#3D1E22] border border-[#A65252] text-[#FEE2E2] font-pixel text-xs whitespace-nowrap"
          >
            {phase === 'victory'
              ? isPt
                ? 'Fechar (Esc)'
                : 'Close (Esc)'
              : isPt
                ? 'Desistir (Esc)'
                : 'Give Up (Esc)'}
          </button>

          {phase === 'victory' && (
            <button
              type="button"
              onClick={handlePlayAgain}
              className="cursor-pointer inline-flex items-center gap-1.5 px-5 py-2 bg-[#0F5132] hover:bg-[#146C43] border-2 border-[#3FE0A0] text-[#E6FFF5] font-pixel text-xs font-bold whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isPt ? 'Jogar novamente (Enter)' : 'Play again (Enter)'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
