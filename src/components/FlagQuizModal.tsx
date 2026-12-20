import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Flag, RotateCcw, Sparkles, Trophy, X, XCircle } from 'lucide-react';
import { drawFlagQuizRound, type FlagQuizCountry } from '../data/flagQuizData';
import type { Language } from '../game/config';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';

export interface MatheusMinigameReward {
  awardedCardId: number | null;
  awardedCardName: string | null;
  awardedLollipop: boolean;
  sentToChest: boolean;
  affinityBonus: number;
}

export type FlagQuizMatchReward = MatheusMinigameReward;

interface FlagQuizModalProps {
  language: Language;
  matheusPortraitUrl: string | null;
  cardAlreadyOwned: boolean;
  drawRound: () => FlagQuizCountry[];
  onAnswerFeedback?: (isCorrect: boolean) => void;
  onCompleteMatch: (wins: number, roundsPlayed: number) => MatheusMinigameReward;
  onClose: () => void;
}

interface ShuffledChoice {
  text: string;
  isCorrect: boolean;
}

const TARGET_WINS = 10;

function buildChoicesForCountry(country: FlagQuizCountry, isPt: boolean): [ShuffledChoice, ShuffledChoice] {
  const correct: ShuffledChoice = {
    text: isPt ? country.correctColors.pt : country.correctColors.en,
    isCorrect: true,
  };
  const wrong: ShuffledChoice = {
    text: isPt ? country.wrongColors.pt : country.wrongColors.en,
    isCorrect: false,
  };
  return Math.random() < 0.5 ? [correct, wrong] : [wrong, correct];
}

function toFlagDataUri(flagSvg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(flagSvg)}`;
}

export function FlagQuizModal({
  language,
  matheusPortraitUrl,
  cardAlreadyOwned,
  drawRound,
  onAnswerFeedback,
  onCompleteMatch,
  onClose,
}: FlagQuizModalProps) {
  const isPt = language === 'pt-BR';

  const getSafeBatch = useCallback((): FlagQuizCountry[] => {
    const drawn = drawRound();
    if (drawn && drawn.length >= TARGET_WINS) {
      return drawn;
    }
    return drawFlagQuizRound([], 20).round;
  }, [drawRound]);

  const [deck, setDeck] = useState<FlagQuizCountry[]>(() => getSafeBatch());
  const [deckIndex, setDeckIndex] = useState(0);
  const [wins, setWins] = useState(0);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [phase, setPhase] = useState<'question' | 'victory'>('question');
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [wonCountries, setWonCountries] = useState<FlagQuizCountry[]>([]);
  const [roundNonce, setRoundNonce] = useState(0);
  const [matchReward, setMatchReward] = useState<MatheusMinigameReward | null>(null);
  const completedRef = useRef(false);

  const country = deck[deckIndex] ?? deck[0];

  const choices = useMemo(
    () => buildChoicesForCountry(country, isPt),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [country.id, isPt, roundNonce]
  );

  const flagDataUri = useMemo(() => toFlagDataUri(country.flagSvg), [country.flagSvg]);

  const handleSelectChoice = useCallback(
    (idx: 0 | 1) => {
      if (phase !== 'question' || answered) return;
      const choice = choices[idx];
      setAnswered(true);
      setSelectedIdx(idx);
      setWasCorrect(choice.isCorrect);
      setRoundsPlayed((r) => r + 1);
      if (choice.isCorrect) {
        setWins((w) => w + 1);
        setWonCountries((prev) => [...prev, country]);
      }
      onAnswerFeedback?.(choice.isCorrect);
    },
    [answered, choices, country, onAnswerFeedback, phase]
  );

  const handleAdvance = useCallback(() => {
    if (phase !== 'question' || !answered) return;
    if (wins >= TARGET_WINS) {
      setPhase('victory');
      if (!completedRef.current) {
        completedRef.current = true;
        const reward = onCompleteMatch(wins, roundsPlayed);
        setMatchReward(reward);
      }
      return;
    }

    const nextIdx = deckIndex + 1;
    if (nextIdx >= deck.length) {
      setDeck(getSafeBatch());
      setDeckIndex(0);
    } else {
      setDeckIndex(nextIdx);
    }
    setAnswered(false);
    setSelectedIdx(null);
    setWasCorrect(null);
    setRoundNonce((n) => n + 1);
  }, [answered, deck.length, deckIndex, getSafeBatch, onCompleteMatch, phase, roundsPlayed, wins]);

  const handlePlayAgain = useCallback(() => {
    completedRef.current = false;
    setDeck(getSafeBatch());
    setDeckIndex(0);
    setWins(0);
    setRoundsPlayed(0);
    setPhase('question');
    setAnswered(false);
    setSelectedIdx(null);
    setWasCorrect(null);
    setWonCountries([]);
    setMatchReward(null);
    setRoundNonce((n) => n + 1);
  }, [getSafeBatch]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (phase === 'question') {
        if (!answered) {
          if (e.key === '1') {
            e.preventDefault();
            handleSelectChoice(0);
          } else if (e.key === '2') {
            e.preventDefault();
            handleSelectChoice(1);
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleAdvance();
        }
      } else if (phase === 'victory' && e.key === 'Enter') {
        e.preventDefault();
        handlePlayAgain();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answered, handleAdvance, handlePlayAgain, handleSelectChoice, onClose, phase]);

  const rewardPreviewText = cardAlreadyOwned
    ? isPt
      ? 'Meta: 10 vitórias → 1x Pirulito Colorido (você já tem a Carta País Matheus!)'
      : 'Goal: 10 wins → 1x Colorful Lollipop (you already own Matheus’s Country Card!)'
    : isPt
      ? 'Meta: 10 vitórias → Carta Secreta: Carta País Matheus!'
      : 'Goal: 10 wins → Secret Card: Matheus’s Country Card!';

  const matheusReaction =
    phase === 'victory'
      ? matchReward?.awardedCardName
        ? isPt
          ? `UAU!! Você venceu 10 rodadas de bandeiras!! Toma a minha carta especial: ${matchReward.awardedCardName}!!`
          : `WHOA!! You won 10 flag rounds!! Here is my special card: ${matchReward.awardedCardName}!!`
        : isPt
          ? 'Incrível!! Como você já tem a Carta País Matheus, toma 1x Pirulito Colorido pra comemorar!'
          : 'Awesome!! Since you already own Matheus’s Country Card, take 1x Colorful Lollipop to celebrate!'
      : !answered
        ? isPt
          ? 'Hihi! Eu escondi a bandeira no meu caderno! Qual dessas opções tem as cores certas?'
          : 'Hehe! I hid the flag in my notebook! Which of these choices has the right colors?'
        : wasCorrect
          ? isPt
            ? `Acertou em cheio!! Olha a bandeira de ${country.name.pt}! (${wins}/${TARGET_WINS} vitórias)`
            : `Bullseye!! Look at the flag of ${country.name.en}! (${wins}/${TARGET_WINS} wins)`
          : isPt
            ? `Quase! Olha a bandeira de ${country.name.pt}: as cores certas são ${country.correctColors.pt}! Vamos pra próxima!`
            : `Almost! Look at the flag of ${country.name.en}: the right colors are ${country.correctColors.en}! On to the next one!`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPt ? 'Quiz de Bandeiras com Matheus Henrique' : 'Flag Colors Quiz with Matheus Henrique'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#0F1724]/82 p-3"
    >
      <div className="parchment-frame w-full max-w-[580px] max-h-[94vh] overflow-y-auto p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId="matheus_henrique"
              expression={phase === 'victory' ? 'happy' : answered && !wasCorrect ? 'worried' : 'happy'}
              imageUrl={matheusPortraitUrl}
              alt="Matheus Henrique Fernandes"
              sizeClass="w-12 h-12"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#E6FFF5] text-base sm:text-lg leading-tight flex items-center gap-1.5">
                <Flag className="w-4 h-4 text-[#3FE0A0] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isPt ? 'Quiz de Bandeiras — Matheus Henrique' : 'Flag Colors Quiz — Matheus Henrique'}
                </span>
              </h2>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 font-pixel text-[11px] tabular-nums">
                <span className="text-[#7CF0C2] font-bold">
                  {isPt ? `Vitórias: ${wins} / ${TARGET_WINS}` : `Wins: ${wins} / ${TARGET_WINS}`}
                </span>
                <span aria-hidden="true" className="text-[#EFE4CE]/40">·</span>
                <span className="text-[#FDE68A]">
                  {isPt ? `Rodada ${roundsPlayed + (answered ? 0 : 1)}` : `Round ${roundsPlayed + (answered ? 0 : 1)}`}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isPt ? 'Desistir e fechar quiz' : 'Give up and close quiz'}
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
            const isNext = idx === wins && phase === 'question';
            const style = filled
              ? 'bg-[#174634] border-[#3FE0A0]'
              : isNext
                ? 'bg-[#3A2B18] border-[#FBBF24]'
                : 'bg-[#181412] border-[#3D2E25]';
            return <div key={idx} className={`h-2 border ${style}`} />;
          })}
        </div>

        {/* Matheus Speech Bubble */}
        <div className="bg-[#16202A] border border-[#3B596A] px-3 py-2 font-pixel text-xs text-[#E2F5FF] leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{matheusReaction}</span>
        </div>

        {phase === 'question' ? (
          <div className="bg-[#1B1614] border-2 border-[#4A3528] p-4 flex flex-col items-center gap-3 text-center">
            <h3 className="font-gothic font-bold text-base sm:text-lg text-[#EFE4CE]">
              {isPt ? country.question.pt : country.question.en}
            </h3>

            {/* Flag Reveal Area (hidden until answered) */}
            {!answered ? (
              <div className="w-[198px] h-[132px] bg-[#131720] border-2 border-dashed border-[#4A5B6E] flex flex-col items-center justify-center gap-1.5 text-[#94A3B8]">
                <Flag className="w-7 h-7 text-[#D9B45B]/80" aria-hidden="true" />
                <span className="font-pixel text-[10px]">
                  {isPt ? 'Bandeira escondida!' : 'Flag hidden!'}
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="p-1.5 bg-[#0F131A] border-2 border-[#D9B45B] shadow-lg">
                  <img
                    src={flagDataUri}
                    alt={isPt ? `Bandeira de ${country.name.pt}` : `Flag of ${country.name.en}`}
                    className="w-[198px] h-[132px] block object-cover"
                  />
                </div>
                <div
                  className={`inline-flex items-center gap-1.5 font-pixel text-xs font-bold px-2.5 py-1 border ${
                    wasCorrect
                      ? 'bg-[#122B22] border-[#3FE0A0] text-[#3FE0A0]'
                      : 'bg-[#2E1618] border-[#F87171] text-[#FCA5A5]'
                  }`}
                >
                  {wasCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {isPt ? country.name.pt : country.name.en} —{' '}
                    {wasCorrect
                      ? isPt
                        ? 'Correto! (+1 Vitória)'
                        : 'Correct! (+1 Win)'
                      : isPt
                        ? 'Incorreto'
                        : 'Incorrect'}
                  </span>
                </div>
              </div>
            )}

            {/* 2 Shuffled Choice Buttons */}
            <div className="grid grid-cols-1 gap-2 w-full mt-1">
              {choices.map((choice, idx) => {
                const isSelected = selectedIdx === idx;
                let btnStyle =
                  'bg-[#231D1A] border border-[#5B4435] text-[#EFE4CE] hover:border-[#D9B45B] hover:bg-[#2F2621]';
                if (answered) {
                  if (choice.isCorrect) {
                    btnStyle = 'bg-[#153328] border-2 border-[#3FE0A0] text-[#E6FFF5]';
                  } else if (isSelected && !choice.isCorrect) {
                    btnStyle = 'bg-[#361A1D] border-2 border-[#F87171] text-[#FEE2E2]';
                  } else {
                    btnStyle = 'bg-[#191513] border border-[#3B2C24] text-[#EFE4CE]/45';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectChoice(idx as 0 | 1)}
                    className={`cursor-pointer disabled:cursor-default w-full px-3.5 py-2.5 text-left font-pixel text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${btnStyle}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center w-5 h-5 bg-[#120F0E] border border-[#6E523F] text-[#D9B45B] text-[11px] shrink-0">
                        {idx + 1}
                      </span>
                      <span>{choice.text}</span>
                    </span>
                    {answered && choice.isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-[#3FE0A0] shrink-0" aria-hidden="true" />
                    )}
                    {answered && isSelected && !choice.isCorrect && (
                      <XCircle className="w-4 h-4 text-[#F87171] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-[#1B1614] border-2 border-[#4A3528] p-4 flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-2">
              <Trophy className="w-7 h-7 text-[#FBBF24]" aria-hidden="true" />
              <h3 className="font-gothic font-bold text-xl text-[#EFE4CE] tabular-nums">
                {isPt
                  ? `10 Vitórias Conquistadas! (${roundsPlayed} rodadas)`
                  : `10 Wins Achieved! (${roundsPlayed} rounds)`}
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

            {/* 10 Won Flags Recap */}
            <div className="grid grid-cols-5 gap-1.5 w-full pt-1">
              {wonCountries.slice(0, TARGET_WINS).map((c, idx) => (
                <div
                  key={`${c.id}-${idx}`}
                  className="p-1 border bg-[#12261E] border-[#3FE0A0]/65 flex flex-col items-center gap-0.5"
                >
                  <img
                    src={toFlagDataUri(c.flagSvg)}
                    alt={isPt ? c.name.pt : c.name.en}
                    className="w-full aspect-[3/2] object-cover border border-black/40"
                  />
                  <span className="font-pixel text-[9px] text-[#EFE4CE] truncate w-full text-center">
                    {isPt ? c.name.pt : c.name.en}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Controls — Give Up ALWAYS accessible on every turn */}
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

          {phase === 'question' && answered && (
            <button
              type="button"
              onClick={handleAdvance}
              className="cursor-pointer px-5 py-2 bg-[#0F5132] hover:bg-[#146C43] border-2 border-[#3FE0A0] text-[#E6FFF5] font-pixel text-xs font-bold whitespace-nowrap"
            >
              {wins >= TARGET_WINS
                ? isPt
                  ? 'Receber prêmio! (Enter)'
                  : 'Claim reward! (Enter)'
                : isPt
                  ? 'Próxima bandeira (Enter)'
                  : 'Next flag (Enter)'}
            </button>
          )}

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
