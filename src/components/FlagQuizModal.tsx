import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Flag, Sparkles, X, XCircle } from 'lucide-react';
import { FLAG_QUIZ_COUNTRIES, type FlagQuizCountry } from '../data/flagQuizData';
import type { Language } from '../game/config';
import { PortraitView } from './PortraitView';

interface FlagQuizModalProps {
  language: Language;
  matheusPortraitUrl: string | null;
  onCorrectAnswer: () => void;
  onClose: () => void;
}

interface ShuffledChoice {
  text: string;
  isCorrect: boolean;
}

function buildShuffledIndices(total: number): number[] {
  const arr = Array.from({ length: total }, (_, idx) => idx);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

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

export function FlagQuizModal({
  language,
  matheusPortraitUrl,
  onCorrectAnswer,
  onClose,
}: FlagQuizModalProps) {
  const isPt = language === 'pt-BR';
  const [deck, setDeck] = useState<number[]>(() => buildShuffledIndices(FLAG_QUIZ_COUNTRIES.length));
  const [deckIndex, setDeckIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [answeredTotal, setAnsweredTotal] = useState(0);
  const [roundNonce, setRoundNonce] = useState(0);

  const country = FLAG_QUIZ_COUNTRIES[deck[deckIndex]];

  const choices = useMemo(
    () => buildChoicesForCountry(country, isPt),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [country.id, isPt, roundNonce]
  );

  const flagDataUri = useMemo(
    () => `data:image/svg+xml;utf8,${encodeURIComponent(country.flagSvg)}`,
    [country.flagSvg]
  );

  const handleSelectChoice = useCallback(
    (idx: 0 | 1) => {
      if (answered) return;
      const choice = choices[idx];
      setAnswered(true);
      setSelectedIdx(idx);
      setWasCorrect(choice.isCorrect);
      setAnsweredTotal((prev) => prev + 1);
      if (choice.isCorrect) {
        setCorrectTotal((prev) => prev + 1);
        onCorrectAnswer();
      }
    },
    [answered, choices, onCorrectAnswer]
  );

  const handleNextQuestion = useCallback(() => {
    setAnswered(false);
    setSelectedIdx(null);
    setWasCorrect(null);
    setRoundNonce((n) => n + 1);
    if (deckIndex + 1 < deck.length) {
      setDeckIndex(deckIndex + 1);
    } else {
      // Completed full 30-country cycle without repeats — reshuffle!
      setDeck(buildShuffledIndices(FLAG_QUIZ_COUNTRIES.length));
      setDeckIndex(0);
    }
  }, [deck.length, deckIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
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
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answered, handleNextQuestion, handleSelectChoice, onClose]);

  const matheusReaction = !answered
    ? isPt
      ? 'Hihi! Eu escondi a bandeira! Qual dessas opções tem as cores certas?'
      : 'Hehe! I hid the flag! Which of these choices has the right colors?'
    : wasCorrect
      ? isPt
        ? `Acertou em cheio!! Olha como a bandeira de ${country.name.pt} é bonita!`
        : `Bullseye!! Look how awesome the flag of ${country.name.en} is!`
      : isPt
        ? `Quase! Olha a bandeira de ${country.name.pt}: as cores são ${country.correctColors.pt}!`
        : `Almost! Look at the flag of ${country.name.en}: the colors are ${country.correctColors.en}!`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPt ? 'Quiz das Bandeiras com Matheus Henrique' : 'Flag Colors Quiz with Matheus Henrique'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#0F1724]/80 p-3"
    >
      <div className="parchment-frame w-full max-w-[540px] p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId="matheus_henrique"
              expression={answered ? (wasCorrect ? 'happy' : 'worried') : 'happy'}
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
              <p className="font-pixel text-[11px] text-[#7CF0C2]">
                {isPt
                  ? `Placar da sessão: ${correctTotal} / ${answeredTotal} acertos (${deckIndex + 1}/30)`
                  : `Session score: ${correctTotal} / ${answeredTotal} correct (${deckIndex + 1}/30)`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isPt ? 'Encerrar quiz' : 'End quiz'}
            className="cursor-pointer p-1.5 bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#3FE0A0] hover:text-[#E6FFF5]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Matheus Speech Bubble */}
        <div className="bg-[#16202A] border border-[#3B596A] px-3 py-2 font-pixel text-xs text-[#E2F5FF] leading-relaxed flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{matheusReaction}</span>
        </div>

        {/* Question Card */}
        <div className="bg-[#1B1614] border-2 border-[#4A3528] p-4 flex flex-col items-center gap-3 text-center">
          <h3 className="font-gothic font-bold text-base sm:text-lg text-[#EFE4CE]">
            {isPt ? country.question.pt : country.question.en}
          </h3>

          {/* Flag Reveal Area (STRICTLY hidden until player chooses an option) */}
          {!answered ? (
            <div className="w-[180px] h-[120px] bg-[#131720] border-2 border-dashed border-[#4A5B6E] flex flex-col items-center justify-center gap-1.5 text-[#94A3B8]">
              <Flag className="w-7 h-7 text-[#D9B45B]/75" aria-hidden="true" />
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
                  className="w-[192px] h-[128px] block object-cover"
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

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#4A3528]">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer px-4 py-2 bg-[#1D1816] hover:bg-[#2C221E] border border-[#5B4435] text-[#EFE4CE]/85 font-pixel text-xs"
          >
            {isPt ? 'Encerrar quiz (Esc)' : 'End quiz (Esc)'}
          </button>
          {answered && (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="cursor-pointer px-5 py-2 bg-[#0F5132] hover:bg-[#146C43] border-2 border-[#3FE0A0] text-[#E6FFF5] font-pixel text-xs font-bold"
            >
              {isPt ? 'Próxima pergunta (Enter)' : 'Next question (Enter)'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
