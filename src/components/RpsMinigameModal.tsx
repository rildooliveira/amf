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
  onCompleteMatch: (wins: number, totalRounds: number) => MatheusMinigameReward;
  onClose: () => void;
}

const TOTAL_ROUNDS = 5;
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
  const [roundResults, setRoundResults] = useState<Array<'win' | 'lose'>>([]);
  const [phase, setPhase] = useState<'playing' | 'animating' | 'summary'>('playing');
  const [playerMove, setPlayerMove] = useState<RpsMove | null>(null);
  const [matheusMove, setMatheusMove] = useState<RpsMove | null>(null);
  const [lastOutcome, setLastOutcome] = useState<RoundOutcome | null>(null);
  const [clashPulse, setClashPulse] = useState(false);
  const [matchReward, setMatchReward] = useState<MatheusMinigameReward | null>(null);

  const timerRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const winsRef = useRef(0);
  const decidedRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const isUndefeated = losses === 0;
  const isPerfectMatch = wins === TOTAL_ROUNDS && losses === 0;
  const currentRoundDisplay = Math.min(roundResults.length + 1, TOTAL_ROUNDS);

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
        setMatheusMove(cpuMove);
        setLastOutcome(outcome);
        setClashPulse(false);
        onRoundFeedback?.(outcome);

        if (outcome === 'draw') {
          // Tie does NOT consume a round — replay until a winner is decided
          setDraws((d) => d + 1);
          setPhase('playing');
          return;
        }

        decidedRef.current += 1;
        if (outcome === 'win') {
          winsRef.current += 1;
          setWins(winsRef.current);
          setRoundResults((prev) => [...prev, 'win']);
        } else {
          setLosses((l) => l + 1);
          setRoundResults((prev) => [...prev, 'lose']);
        }

        if (decidedRef.current >= TOTAL_ROUNDS) {
          setPhase('summary');
          if (!completedRef.current) {
            completedRef.current = true;
            const reward = onCompleteMatch(winsRef.current, TOTAL_ROUNDS);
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
    winsRef.current = 0;
    decidedRef.current = 0;
    setWins(0);
    setLosses(0);
    setDraws(0);
    setRoundResults([]);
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
      } else if (phase === 'summary' && e.key === 'Enter') {
        e.preventDefault();
        handlePlayAgain();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleChooseMove, handlePlayAgain, onClose, phase]);

  const statusBadgeText = isUndefeated
    ? cardAlreadyOwned
      ? isPt
        ? 'Invicto — 5/5 (Carta já obtida → +1 Pirulito!)'
        : 'Undefeated — 5/5 (Card already owned → +1 Lollipop!)'
      : isPt
        ? 'Invicto — Carta garantida!'
        : 'Undefeated — Secret Card guaranteed!'
    : isPt
      ? 'Termine para ganhar um Pirulito!'
      : 'Finish the match to earn a Lollipop!';

  const matheusLine =
    phase === 'summary'
      ? matchReward?.awardedCardName
        ? isPt
          ? `CARAMBA!! 5 DE 5 PERFEITO NO JO-KEN-PÔ!! Toma a ${matchReward.awardedCardName}!!`
          : `WHOA!! A PERFECT 5/5 AT ROCK-PAPER-SCISSORS!! Take the ${matchReward.awardedCardName}!!`
        : isPerfectMatch
          ? isPt
            ? '5 de 5 perfeito!! Como você já tem a Carta Mão Relâmpago, toma 1x Pirulito Colorido!'
            : 'Perfect 5 out of 5!! Since you already own the Lightning Hand Card, take 1x Colorful Lollipop!'
          : isPt
            ? `Que partida divertida (${wins}×${losses})! Valeu demais por jogar as 5 rodadas — toma 1x Pirulito Colorido!`
            : `What a fun match (${wins}–${losses})! Thanks for playing all 5 rounds—take 1x Colorful Lollipop!`
      : phase === 'animating'
        ? isPt
          ? 'Jo... Ken... PÔ!!'
          : 'Rock... Paper... SHOOT!!'
        : lastOutcome === 'win'
          ? isPt
            ? `Aiii, você venceu essa rodada!! Manda a próxima!`
            : `Whoa, you won that round!! Bring on the next!`
          : lastOutcome === 'lose'
            ? isPt
              ? 'Hihi! Ponto pro Matheus! Bora terminar as 5 rodadas — ainda tem Pirulito no final!'
              : 'Hehe! Point for Matheus! Let’s finish all 5 rounds—there’s still a Lollipop at the end!'
            : lastOutcome === 'draw'
              ? isPt
                ? 'Empatou!! Essa rodada não conta — joga de novo até alguém vencer!'
                : 'A tie!! That round doesn’t count—go again until someone wins!'
              : isPt
                ? 'Preparado?! São 5 rodadas (empate repete)! 5/5 vitórias vale minha Carta Secreta, e terminar vale um Pirulito!'
                : 'Ready?! 5 rounds (ties replay)! 5/5 wins earns my Secret Card, and finishing earns a Lollipop!';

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
              expression={phase === 'summary' ? 'happy' : lastOutcome === 'win' ? 'worried' : 'happy'}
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
                <span className="text-[#FDE68A] font-bold">
                  {phase === 'summary'
                    ? isPt
                      ? `Rodada ${TOTAL_ROUNDS} / ${TOTAL_ROUNDS}`
                      : `Round ${TOTAL_ROUNDS} / ${TOTAL_ROUNDS}`
                    : isPt
                      ? `Rodada ${currentRoundDisplay} / ${TOTAL_ROUNDS}`
                      : `Round ${currentRoundDisplay} / ${TOTAL_ROUNDS}`}
                </span>
                <span aria-hidden="true" className="text-[#EFE4CE]/40">·</span>
                <span className="text-[#3FE0A0] font-bold">
                  {isPt ? `Vitórias: ${wins}` : `Wins: ${wins}`}
                </span>
                <span aria-hidden="true" className="text-[#EFE4CE]/40">·</span>
                <span className="text-[#FCA5A5]">{isPt ? `Matheus: ${losses}` : `Matheus: ${losses}`}</span>
                {draws > 0 && (
                  <>
                    <span aria-hidden="true" className="text-[#EFE4CE]/40">·</span>
                    <span className="text-[#EFE4CE]/70">{isPt ? `Empates: ${draws}` : `Ties: ${draws}`}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isPt ? 'Desistir e fechar jogo' : 'Quit and close game'}
            className="cursor-pointer p-1.5 bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#F87171] hover:text-[#FEE2E2]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Perfect-Card vs Lollipop Bonus Status Banner */}
        <div
          className={`px-3 py-1.5 border font-pixel text-[11px] font-bold flex items-center gap-2 ${
            isUndefeated
              ? 'bg-[#122D22] border-[#3FE0A0] text-[#7CF0C2]'
              : 'bg-[#2E1F28] border-[#F472B6] text-[#FBCFE8]'
          }`}
        >
          {isUndefeated ? (
            <Award className="w-4 h-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles className="w-4 h-4 text-[#F472B6] shrink-0" aria-hidden="true" />
          )}
          <span>{statusBadgeText}</span>
        </div>

        {/* 5-Round Progress Bar */}
        <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
            const res = roundResults[idx];
            const isCurrent = idx === roundResults.length && phase !== 'summary';
            const style =
              res === 'win'
                ? 'bg-[#174634] border-[#3FE0A0]'
                : res === 'lose'
                  ? 'bg-[#3A1C1F] border-[#F87171]'
                  : isCurrent
                    ? 'bg-[#3A2B18] border-[#FBBF24]'
                    : 'bg-[#181412] border-[#3D2E25]';
            return <div key={idx} className={`h-2.5 border transition-colors ${style}`} />;
          })}
        </div>

        {/* Matheus Speech Bubble */}
        <div className="bg-[#16202A] border border-[#3B596A] px-3 py-2 font-pixel text-xs text-[#E2F5FF] leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{matheusLine}</span>
        </div>

        {phase !== 'summary' ? (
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
                        ? 'MATHEUS!'
                        : isPt
                          ? 'EMPATE · REPETE'
                          : 'TIE · REPLAY'}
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
                  disabled={phase !== 'playing'}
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
                {isPerfectMatch
                  ? isPt
                    ? 'Campeão Perfeito do Jo-Ken-Pô! (5 / 5)'
                    : 'Perfect RPS Champion! (5 / 5)'
                  : isPt
                    ? `Partida Concluída! (${wins} / ${TOTAL_ROUNDS} vitórias)`
                    : `Match Finished! (${wins} / ${TOTAL_ROUNDS} wins)`}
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
                    {isPerfectMatch
                      ? matchReward?.sentToChest
                        ? isPt
                          ? 'Você já tinha a carta — pirulito guardado no baú!'
                          : 'Card already owned — lollipop placed in your farm chest!'
                        : isPt
                          ? 'Você já tinha a carta — pirulito adicionado à mochila!'
                          : 'Card already owned — lollipop added to your inventory!'
                      : matchReward?.sentToChest
                        ? isPt
                          ? 'Prêmio por completar as 5 rodadas — guardado no baú!'
                          : 'Completion reward for finishing all 5 rounds — placed in chest!'
                        : isPt
                          ? 'Prêmio por completar as 5 rodadas — adicionado à mochila!'
                          : 'Completion reward for finishing all 5 rounds — added to bag!'}
                    {matchReward && matchReward.affinityBonus > 0
                      ? isPt
                        ? ` · +${matchReward.affinityBonus} Afinidade`
                        : ` · +${matchReward.affinityBonus} Affinity`
                      : ''}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Controls — Quit ALWAYS accessible */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#4A3528]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-4 py-2 bg-[#2B1719] hover:bg-[#3D1E22] border border-[#A65252] text-[#FEE2E2] font-pixel text-xs whitespace-nowrap"
          >
            {phase === 'summary'
              ? isPt
                ? 'Fechar (Esc)'
                : 'Close (Esc)'
              : isPt
                ? 'Desistir (Esc)'
                : 'Quit (Esc)'}
          </button>

          {phase === 'summary' && (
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
