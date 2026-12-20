import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, Flag, RotateCcw, Sparkles, Trophy, X, XCircle } from 'lucide-react';
import { drawFlagQuizRound, type FlagQuizCountry } from '../data/flagQuizData';
import type { Language } from '../game/config';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';

export interface FlagQuizMatchReward {
  awardedLollipop: boolean;
  sentToChest: boolean;
  affinityBonus: number;
}

interface FlagQuizModalProps {
  language: Language;
  matheusPortraitUrl: string | null;
  drawRound: () => FlagQuizCountry[];
  onAnswerFeedback?: (isCorrect: boolean) => void;
  onCompleteMatch: (correctCount: number, totalQuestions: number) => FlagQuizMatchReward;
  onClose: () => void;
}

interface ShuffledChoice {
  text: string;
  isCorrect: boolean;
}

const QUESTIONS_PER_MATCH = 5;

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
  drawRound,
  onAnswerFeedback,
  onCompleteMatch,
  onClose,
}: FlagQuizModalProps) {
  const isPt = language === 'pt-BR';

  const getSafeRound = useCallback((): FlagQuizCountry[] => {
    const drawn = drawRound();
    if (drawn && drawn.length >= QUESTIONS_PER_MATCH) {
      return drawn.slice(0, QUESTIONS_PER_MATCH);
    }
    return drawFlagQuizRound([], QUESTIONS_PER_MATCH).round;
  }, [drawRound]);

  const [roundCountries, setRoundCountries] = useState<FlagQuizCountry[]>(() => getSafeRound());
  const [questionIndex, setQuestionIndex] = useState(0);
  const [phase, setPhase] = useState<'question' | 'result'>('question');
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [results, setResults] = useState<Array<boolean | null>>(() => Array(QUESTIONS_PER_MATCH).fill(null));
  const [roundNonce, setRoundNonce] = useState(0);
  const [matchReward, setMatchReward] = useState<FlagQuizMatchReward | null>(null);
  const completedRoundRef = useRef(false);

  const country = roundCountries[questionIndex] ?? roundCountries[0];
  const correctCount = useMemo(() => results.filter((r) => r === true).length, [results]);
  const isLastQuestion = questionIndex >= QUESTIONS_PER_MATCH - 1;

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
      setResults((prev) => {
        const next = [...prev];
        next[questionIndex] = choice.isCorrect;
        return next;
      });
      onAnswerFeedback?.(choice.isCorrect);
    },
    [answered, choices, onAnswerFeedback, phase, questionIndex]
  );

  const handleAdvance = useCallback(() => {
    if (phase !== 'question' || !answered) return;
    if (!isLastQuestion) {
      setQuestionIndex((prev) => prev + 1);
      setAnswered(false);
      setSelectedIdx(null);
      setWasCorrect(null);
      setRoundNonce((n) => n + 1);
    } else {
      setPhase('result');
      if (!completedRoundRef.current) {
        completedRoundRef.current = true;
        const finalScore = results.filter((r) => r === true).length;
        const reward = onCompleteMatch(finalScore, QUESTIONS_PER_MATCH);
        setMatchReward(reward);
      }
    }
  }, [answered, isLastQuestion, onCompleteMatch, phase, results]);

  const handlePlayAnotherRound = useCallback(() => {
    completedRoundRef.current = false;
    setRoundCountries(getSafeRound());
    setQuestionIndex(0);
    setPhase('question');
    setAnswered(false);
    setSelectedIdx(null);
    setWasCorrect(null);
    setResults(Array(QUESTIONS_PER_MATCH).fill(null));
    setMatchReward(null);
    setRoundNonce((n) => n + 1);
  }, [getSafeRound]);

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
      } else if (phase === 'result' && e.key === 'Enter') {
        e.preventDefault();
        handlePlayAnotherRound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answered, handleAdvance, handlePlayAnotherRound, handleSelectChoice, onClose, phase]);

  const isPerfectScore = correctCount === QUESTIONS_PER_MATCH;

  const matheusReaction =
    phase === 'result'
      ? isPerfectScore
        ? isPt
          ? 'UAU!! Você acertou TODAS as 5 bandeiras!! Promessa é dívida — aqui está o seu Pirulito Colorido!'
          : 'WHOA!! You got ALL 5 flags right!! A promise is a promise — here is your Colorful Lollipop!'
        : isPt
          ? `Boa tentativa! Você acertou ${correctCount} de ${QUESTIONS_PER_MATCH}! Tenta de novo — se acertar todas as 5, eu te dou o pirulito!`
          : `Nice try! You got ${correctCount} out of ${QUESTIONS_PER_MATCH}! Try again — if you get all 5 right, I'll give you the lollipop!`
      : !answered
        ? isPt
          ? 'Hihi! Eu escondi a bandeira! Qual dessas opções tem as cores certas?'
          : 'Hehe! I hid the flag! Which of these choices has the right colors?'
        : wasCorrect
          ? isPt
            ? `Acertou em cheio!! Olha como a bandeira de ${country.name.pt} é bonita!`
            : `Bullseye!! Look how awesome the flag of ${country.name.en} is!`
          : isPt
            ? `Quase! Olha a bandeira de ${country.name.pt}: as cores certas são ${country.correctColors.pt}!`
            : `Almost! Look at the flag of ${country.name.en}: the right colors are ${country.correctColors.en}!`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPt ? 'Quiz das Bandeiras com Matheus Henrique' : 'Flag Colors Quiz with Matheus Henrique'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#0F1724]/82 p-3"
    >
      <div className="parchment-frame w-full max-w-[560px] max-h-[94vh] overflow-y-auto p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId="matheus_henrique"
              expression={
                phase === 'result'
                  ? 'happy'
                  : answered
                    ? wasCorrect
                      ? 'happy'
                      : 'worried'
                    : 'happy'
              }
              imageUrl={matheusPortraitUrl}
              alt="Matheus Henrique Fernandes"
              sizeClass="w-12 h-12"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#E6FFF5] text-base sm:text-lg leading-tight flex items-center gap-1.5">
                <Flag className="w-4 h-4 text-[#3FE0A0] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isPt ? 'Quiz das Bandeiras — Matheus Henrique' : 'Flag Colors Quiz — Matheus Henrique'}
                </span>
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 font-pixel text-[11px]">
                <span className="text-[#FDE68A] font-bold">
                  {phase === 'result'
                    ? isPt
                      ? 'Resultado Final'
                      : 'Final Results'
                    : isPt
                      ? `Pergunta ${questionIndex + 1} / ${QUESTIONS_PER_MATCH}`
                      : `Question ${questionIndex + 1} / ${QUESTIONS_PER_MATCH}`}
                </span>
                <span className="text-[#7CF0C2]">
                  {isPt
                    ? `Acertos: ${correctCount} / ${QUESTIONS_PER_MATCH}`
                    : `Score: ${correctCount} / ${QUESTIONS_PER_MATCH}`}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isPt ? 'Fechar quiz' : 'Close quiz'}
            className="cursor-pointer p-1.5 bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#3FE0A0] hover:text-[#E6FFF5]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 5-Question Progress Bar */}
        <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {results.map((res, idx) => {
            const isCurrent = phase === 'question' && idx === questionIndex;
            const style =
              res === true
                ? 'bg-[#174634] border-[#3FE0A0]'
                : res === false
                  ? 'bg-[#481B20] border-[#F87171]'
                  : isCurrent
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
          /* ================= QUESTION PHASE ================= */
          <div className="bg-[#1B1614] border-2 border-[#4A3528] p-4 flex flex-col items-center gap-3 text-center">
            <h3 className="font-gothic font-bold text-base sm:text-lg text-[#EFE4CE]">
              {isPt ? country.question.pt : country.question.en}
            </h3>

            {/* Flag Reveal Area (STRICTLY hidden until player chooses an option) */}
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
                        ? 'Resposta Correta!'
                        : 'Correct Answer!'
                      : isPt
                        ? 'Resposta Incorreta'
                        : 'Wrong Answer'}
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
          /* ================= FINAL RESULT PHASE ================= */
          <div className="bg-[#1B1614] border-2 border-[#4A3528] p-4 flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-2">
              {isPerfectScore ? (
                <Trophy className="w-7 h-7 text-[#FBBF24]" aria-hidden="true" />
              ) : (
                <Award className="w-7 h-7 text-[#7CF0C2]" aria-hidden="true" />
              )}
              <h3 className="font-gothic font-bold text-xl text-[#EFE4CE]">
                {isPt
                  ? `Pontuação: ${correctCount} / ${QUESTIONS_PER_MATCH}`
                  : `Score: ${correctCount} / ${QUESTIONS_PER_MATCH}`}
              </h3>
            </div>

            {isPerfectScore ? (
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
                        ? 'Mochila cheia — guardado no baú da fazenda!'
                        : 'Bag full — placed in your farm chest!'
                      : isPt
                        ? 'Adicionado ao seu inventário!'
                        : 'Added to your inventory!'}
                    {matchReward && matchReward.affinityBonus > 0
                      ? isPt
                        ? ` · +${matchReward.affinityBonus} Afinidade com Matheus`
                        : ` · +${matchReward.affinityBonus} Affinity with Matheus`
                      : ''}
                  </p>
                </div>
              </div>
            ) : (
              <div className="w-full bg-[#241C18] border border-[#6E523F] px-3.5 py-2.5 flex items-center justify-center gap-3">
                <div className="w-10 h-10 bg-[#181311] border border-[#4A3528] flex items-center justify-center opacity-65 shrink-0">
                  <HotbarItemIcon itemId="pirulito" className="w-8 h-8" />
                </div>
                <p className="font-pixel text-xs text-[#E5D3B3] text-left leading-relaxed">
                  {isPt
                    ? 'Acerte todas as 5 perguntas em uma rodada para ganhar um Pirulito Colorido do Matheus!'
                    : 'Get all 5 questions right in a round to win a Colorful Lollipop from Matheus!'}
                </p>
              </div>
            )}

            {/* Mini-Recap of all 5 flags from this round */}
            <div className="grid grid-cols-5 gap-1.5 w-full pt-1">
              {roundCountries.map((c, idx) => {
                const ok = results[idx] === true;
                return (
                  <div
                    key={c.id}
                    className={`p-1 border flex flex-col items-center gap-1 ${
                      ok ? 'bg-[#12261E] border-[#3FE0A0]/70' : 'bg-[#291517] border-[#F87171]/70'
                    }`}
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
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#4A3528]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-4 py-2 bg-[#1D1816] hover:bg-[#2C221E] border border-[#5B4435] text-[#EFE4CE]/85 font-pixel text-xs"
          >
            {isPt ? 'Fechar (Esc)' : 'Close (Esc)'}
          </button>

          {phase === 'question' && answered && (
            <button
              type="button"
              onClick={handleAdvance}
              className="cursor-pointer px-5 py-2 bg-[#0F5132] hover:bg-[#146C43] border-2 border-[#3FE0A0] text-[#E6FFF5] font-pixel text-xs font-bold"
            >
              {isLastQuestion
                ? isPt
                  ? 'Ver resultado (Enter)'
                  : 'See results (Enter)'
                : isPt
                  ? 'Próxima pergunta (Enter)'
                  : 'Next question (Enter)'}
            </button>
          )}

          {phase === 'result' && (
            <button
              type="button"
              onClick={handlePlayAnotherRound}
              className="cursor-pointer inline-flex items-center gap-1.5 px-5 py-2 bg-[#0F5132] hover:bg-[#146C43] border-2 border-[#3FE0A0] text-[#E6FFF5] font-pixel text-xs font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isPerfectScore
                  ? isPt
                    ? 'Jogar outra rodada (Enter)'
                    : 'Play another round (Enter)'
                  : isPt
                    ? 'Tentar novamente (Enter)'
                    : 'Try again (Enter)'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
