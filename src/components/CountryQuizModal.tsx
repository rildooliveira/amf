import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Globe2,
  MapPin,
  Mountain,
  RotateCcw,
  Sparkles,
  Trophy,
  Waves,
  X,
  XCircle,
} from 'lucide-react';
import {
  buildShuffledGeographyOptions,
  drawGeographyQuizBatch,
  GEOGRAPHY_QUIZ_QUESTIONS,
  GEOGRAPHY_TYPE_META,
  getGeographyText,
  type GeographyQuestion,
  type GeographyQuestionType,
} from '../data/geographyQuizData';
import type { Language } from '../game/config';
import type { MatheusMinigameReward } from './FlagQuizModal';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';

interface CountryQuizModalProps {
  language: Language;
  matheusPortraitUrl: string | null;
  cardAlreadyOwned: boolean;
  drawBatch: () => GeographyQuestion[];
  onAnswerFeedback?: (isCorrect: boolean) => void;
  onCompleteMatch: (wins: number, totalRounds: number) => MatheusMinigameReward;
  onClose: () => void;
}

const TOTAL_QUESTIONS = 10;

function CategoryIcon({ type, className = 'w-3.5 h-3.5' }: { type: GeographyQuestionType; className?: string }) {
  if (type === 'continent') return <Compass className={className} aria-hidden="true" />;
  if (type === 'ocean') return <Waves className={className} aria-hidden="true" />;
  if (type === 'neighbor') return <MapPin className={className} aria-hidden="true" />;
  return <Mountain className={className} aria-hidden="true" />;
}

export function CountryQuizModal({
  language,
  matheusPortraitUrl,
  cardAlreadyOwned,
  drawBatch,
  onAnswerFeedback,
  onCompleteMatch,
  onClose,
}: CountryQuizModalProps) {
  const isPt = language === 'pt-BR';

  const getSafeMatchDeck = useCallback((): GeographyQuestion[] => {
    const drawn = drawBatch();
    if (drawn && drawn.length >= TOTAL_QUESTIONS) {
      return drawn.slice(0, TOTAL_QUESTIONS);
    }
    return drawGeographyQuizBatch([], TOTAL_QUESTIONS).batch;
  }, [drawBatch]);

  const [deck, setDeck] = useState<GeographyQuestion[]>(() => getSafeMatchDeck());
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [phase, setPhase] = useState<'question' | 'summary'>('question');
  const [answered, setAnswered] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [roundNonce, setRoundNonce] = useState(0);
  const [matchReward, setMatchReward] = useState<MatheusMinigameReward | null>(null);
  const completedRef = useRef(false);

  const item = deck[questionIndex] ?? deck[0];
  const typeMeta = GEOGRAPHY_TYPE_META[item.type];

  const shuffledOptions = useMemo(
    () => buildShuffledGeographyOptions(item),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item.id, roundNonce]
  );

  const isUndefeated = wrongCount === 0;
  const isPerfectMatch = correctCount === TOTAL_QUESTIONS && wrongCount === 0;

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (phase !== 'question' || answered) return;
      const opt = shuffledOptions[optionIndex];
      if (!opt) return;

      setAnswered(true);
      setSelectedOptionId(opt.id);
      setWasCorrect(opt.isCorrect);
      setResults((prev) => [...prev, opt.isCorrect]);
      if (opt.isCorrect) {
        setCorrectCount((c) => c + 1);
      } else {
        setWrongCount((w) => w + 1);
      }
      onAnswerFeedback?.(opt.isCorrect);
    },
    [answered, onAnswerFeedback, phase, shuffledOptions]
  );

  const handleAdvance = useCallback(() => {
    if (phase !== 'question' || !answered) return;
    if (questionIndex + 1 >= TOTAL_QUESTIONS) {
      setPhase('summary');
      if (!completedRef.current) {
        completedRef.current = true;
        const reward = onCompleteMatch(correctCount, TOTAL_QUESTIONS);
        setMatchReward(reward);
      }
      return;
    }

    setQuestionIndex((idx) => idx + 1);
    setAnswered(false);
    setSelectedOptionId(null);
    setWasCorrect(null);
    setRoundNonce((n) => n + 1);
  }, [answered, correctCount, onCompleteMatch, phase, questionIndex]);

  const handlePlayAgain = useCallback(() => {
    completedRef.current = false;
    setDeck(getSafeMatchDeck());
    setQuestionIndex(0);
    setCorrectCount(0);
    setWrongCount(0);
    setResults([]);
    setPhase('question');
    setAnswered(false);
    setSelectedOptionId(null);
    setWasCorrect(null);
    setMatchReward(null);
    setRoundNonce((n) => n + 1);
  }, [getSafeMatchDeck]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (phase === 'question') {
        if (!answered) {
          const num = Number(e.key);
          if (num >= 1 && num <= 4) {
            e.preventDefault();
            handleSelectOption(num - 1);
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleAdvance();
        }
      } else if (phase === 'summary' && e.key === 'Enter') {
        e.preventDefault();
        handlePlayAgain();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answered, handleAdvance, handlePlayAgain, handleSelectOption, onClose, phase]);

  const correctLabel = getGeographyText(item.correctOption, language);
  const explanationText = getGeographyText(item.explanation, language);
  const totalBankSize = GEOGRAPHY_QUIZ_QUESTIONS.length;

  const statusBadgeText = isUndefeated
    ? cardAlreadyOwned
      ? isPt
        ? 'Invicto — 10/10 (Carta já obtida → +1 Pirulito!)'
        : 'Undefeated — 10/10 (Card already owned → +1 Lollipop!)'
      : isPt
        ? 'Invicto — Carta garantida!'
        : 'Undefeated — Secret Card guaranteed!'
    : isPt
      ? 'Termine para ganhar um Pirulito!'
      : 'Finish the match to earn a Lollipop!';

  const matheusReaction =
    phase === 'summary'
      ? matchReward?.awardedCardName
        ? isPt
          ? `INCRÍVEL!! 10 DE 10 PERFEITO NO ATLAS!! Você domina o mapa-múndi inteiro! Toma a ${matchReward.awardedCardName}!!`
          : `AMAZING!! A PERFECT 10/10 ON THE ATLAS!! You know the whole world map! Take the ${matchReward.awardedCardName}!!`
        : isPerfectMatch
          ? isPt
            ? '10 de 10 perfeito!! Como você já tem a Carta Atlas dos Continentes, toma 1x Pirulito Colorido!'
            : 'Perfect 10 out of 10!! Since you already own the Continents Atlas Card, take 1x Colorful Lollipop!'
          : isPt
            ? `Show por terminar todas as 10 perguntas (${correctCount}/10)! Adorei jogar com você — toma 1x Pirulito Colorido!`
            : `Awesome job finishing all 10 questions (${correctCount}/10)! I had so much fun—take 1x Colorful Lollipop!`
      : !answered
        ? isPt
          ? 'Girei meu globo mágico com continentes, mares, vizinhos e países sem mar! 10/10 vale minha Carta e terminar vale um Pirulito!'
          : 'I spun my magic globe with continents, seas, neighbors, and landlocked nations! 10/10 wins my Card and finishing earns a Lollipop!'
        : wasCorrect
          ? isPt
            ? `Isso mesmo!! ${explanationText}`
            : `Spot on!! ${explanationText}`
          : isPt
            ? `Quase! A resposta certa era "${correctLabel}". Vamos continuar até a 10ª pergunta!`
            : `Close! The right answer was "${correctLabel}". Let’s keep going to question #10!`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPt ? 'Quiz de Geografia — Matheus Henrique' : 'Geography Quiz — Matheus Henrique'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#0F1724]/82 p-3"
    >
      <div className="parchment-frame w-full max-w-[590px] max-h-[94vh] overflow-y-auto p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId="matheus_henrique"
              expression={phase === 'summary' ? 'happy' : answered && !wasCorrect ? 'worried' : 'happy'}
              imageUrl={matheusPortraitUrl}
              alt="Matheus Henrique Fernandes"
              sizeClass="w-12 h-12"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#E6FFF5] text-base sm:text-lg leading-tight flex items-center gap-1.5">
                <Globe2 className="w-4 h-4 text-[#6EC6E6] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isPt
                    ? `Quiz de Geografia (${totalBankSize} Questões) — Matheus`
                    : `Geography Quiz (${totalBankSize} Qs) — Matheus`}
                </span>
              </h2>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 font-pixel text-[11px] tabular-nums">
                <span className="text-[#FDE68A] font-bold">
                  {phase === 'summary'
                    ? isPt
                      ? `Pergunta ${TOTAL_QUESTIONS} / ${TOTAL_QUESTIONS}`
                      : `Question ${TOTAL_QUESTIONS} / ${TOTAL_QUESTIONS}`
                    : isPt
                      ? `Pergunta ${questionIndex + 1} / ${TOTAL_QUESTIONS}`
                      : `Question ${questionIndex + 1} / ${TOTAL_QUESTIONS}`}
                </span>
                <span aria-hidden="true" className="text-[#EFE4CE]/40">·</span>
                <span className="text-[#7CF0C2] font-bold">
                  {isPt ? `Acertos: ${correctCount}` : `Correct: ${correctCount}`}
                </span>
                {wrongCount > 0 && (
                  <>
                    <span aria-hidden="true" className="text-[#EFE4CE]/40">·</span>
                    <span className="text-[#FCA5A5]">
                      {isPt ? `Erros: ${wrongCount}` : `Misses: ${wrongCount}`}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isPt ? 'Desistir e fechar quiz' : 'Quit and close quiz'}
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

        {/* 10-Question Progress Bar */}
        <div className="grid grid-cols-10 gap-1" aria-hidden="true">
          {Array.from({ length: TOTAL_QUESTIONS }).map((_, idx) => {
            const res = results[idx];
            const isCurrent = idx === questionIndex && phase === 'question';
            const style =
              res === true
                ? 'bg-[#174634] border-[#3FE0A0]'
                : res === false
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
          <span>{matheusReaction}</span>
        </div>

        {phase === 'question' ? (
          <div className="bg-[#1B1614] border-2 border-[#4A3528] p-4 flex flex-col items-center gap-3 text-center">
            {/* Category Badge */}
            <div className="w-full flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-pixel text-[11px] font-bold uppercase tracking-wide ${typeMeta.badgeBgClass} ${typeMeta.badgeBorderClass} ${typeMeta.accentTextClass}`}
              >
                <CategoryIcon type={item.type} className="w-3.5 h-3.5 shrink-0" />
                <span>{getGeographyText(typeMeta.badge, language)}</span>
              </span>
              <span className="font-pixel text-[10px] text-[#EFE4CE]/60">
                {isPt ? '4 opções · 1 correta' : '4 choices · 1 correct'}
              </span>
            </div>

            <h3 className="font-gothic font-bold text-base sm:text-lg text-[#EFE4CE] leading-snug w-full text-left">
              {getGeographyText(item.prompt, language)}
            </h3>

            {answered && (
              <div
                className={`w-full flex flex-col items-start gap-1 text-left font-pixel text-xs px-3 py-2 border ${
                  wasCorrect
                    ? 'bg-[#122B22] border-[#3FE0A0] text-[#3FE0A0]'
                    : 'bg-[#2E1618] border-[#F87171] text-[#FCA5A5]'
                }`}
              >
                <div className="inline-flex items-center gap-1.5 font-bold">
                  {wasCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {wasCorrect
                      ? isPt
                        ? 'Correto!'
                        : 'Correct!'
                      : isPt
                        ? `Incorreto — Resposta certa: ${correctLabel}`
                        : `Incorrect — Right answer: ${correctLabel}`}
                  </span>
                </div>
                <p className="text-[11px] text-[#EFE4CE]/90 font-normal leading-snug">{explanationText}</p>
              </div>
            )}

            {/* 4 Shuffled Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
              {shuffledOptions.map((opt, idx) => {
                const isSelected = selectedOptionId === opt.id;
                let btnStyle =
                  'bg-[#231D1A] border border-[#5B4435] text-[#EFE4CE] hover:border-[#6EC6E6] hover:bg-[#1E2A33]';
                if (answered) {
                  if (opt.isCorrect) {
                    btnStyle = 'bg-[#153328] border-2 border-[#3FE0A0] text-[#E6FFF5]';
                  } else if (isSelected && !opt.isCorrect) {
                    btnStyle = 'bg-[#361A1D] border-2 border-[#F87171] text-[#FEE2E2]';
                  } else {
                    btnStyle = 'bg-[#191513] border border-[#3B2C24] text-[#EFE4CE]/45';
                  }
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`cursor-pointer disabled:cursor-default w-full px-3 py-2.5 text-left font-pixel text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${btnStyle}`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-flex items-center justify-center w-5 h-5 bg-[#120F0E] border border-[#6E523F] text-[#6EC6E6] text-[11px] shrink-0">
                        {idx + 1}
                      </span>
                      <span className="truncate">{getGeographyText(opt.label, language)}</span>
                    </span>
                    {answered && opt.isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-[#3FE0A0] shrink-0" aria-hidden="true" />
                    )}
                    {answered && isSelected && !opt.isCorrect && (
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
                {isPerfectMatch
                  ? isPt
                    ? 'Mestre da Geografia! (10 / 10)'
                    : 'Geography Master! (10 / 10)'
                  : isPt
                    ? `Partida Concluída! (${correctCount} / ${TOTAL_QUESTIONS} acertos)`
                    : `Match Finished! (${correctCount} / ${TOTAL_QUESTIONS} correct)`}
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
                          ? 'Prêmio por completar as 10 perguntas — guardado no baú!'
                          : 'Completion reward for finishing all 10 questions — placed in chest!'
                        : isPt
                          ? 'Prêmio por completar as 10 perguntas — adicionado à mochila!'
                          : 'Completion reward for finishing all 10 questions — added to bag!'}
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

        {/* Footer Controls — Quit always enabled */}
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

          {phase === 'question' && answered && (
            <button
              type="button"
              onClick={handleAdvance}
              className="cursor-pointer px-5 py-2 bg-[#0F5132] hover:bg-[#146C43] border-2 border-[#3FE0A0] text-[#E6FFF5] font-pixel text-xs font-bold whitespace-nowrap"
            >
              {questionIndex + 1 >= TOTAL_QUESTIONS
                ? isPt
                  ? 'Ver prêmio! (Enter)'
                  : 'See reward! (Enter)'
                : isPt
                  ? 'Próxima pergunta (Enter)'
                  : 'Next question (Enter)'}
            </button>
          )}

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
