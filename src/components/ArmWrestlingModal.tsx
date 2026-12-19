import { useCallback, useEffect, useRef, useState } from 'react';
import { Dumbbell, Flame, ShieldAlert, Trophy, X } from 'lucide-react';
import { MAX_STRENGTH } from '../game/characterStats';
import type { Language } from '../game/config';
import { PortraitView } from './PortraitView';

export interface ArmWrestlingResult {
  won: boolean;
  peakProgress: number;
  strengthUsed: number;
}

interface ArmWrestlingModalProps {
  language: Language;
  playerStrength: number;
  brutoPortraitUrl: string | null;
  onComplete: (result: ArmWrestlingResult) => void;
  onClose: () => void;
}

const MATCH_DURATION_SEC = 14;

export function ArmWrestlingModal({
  language,
  playerStrength,
  brutoPortraitUrl,
  onComplete,
  onClose,
}: ArmWrestlingModalProps) {
  const isPt = language === 'pt-BR';
  const canWin = playerStrength >= MAX_STRENGTH;
  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [meter, setMeter] = useState(50); // 0 = Bruto wins, 100 = Player wins
  const [timeLeft, setTimeLeft] = useState(MATCH_DURATION_SEC);
  const [won, setWon] = useState(false);
  const [pushFlash, setPushFlash] = useState(false);

  const meterRef = useRef(50);
  const peakRef = useRef(50);
  const timeLeftRef = useRef(MATCH_DURATION_SEC);
  const finishedRef = useRef(false);

  const finalize = useCallback(
    (playerWon: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      // Strict safety guard: impossible to win when strength < MAX_STRENGTH
      const verifiedWin = canWin && playerWon;
      setWon(verifiedWin);
      setPhase('finished');
      onComplete({
        won: verifiedWin,
        peakProgress: Math.round(peakRef.current),
        strengthUsed: playerStrength,
      });
    },
    [canWin, onComplete, playerStrength]
  );

  const startDuel = useCallback(() => {
    meterRef.current = 50;
    peakRef.current = 50;
    timeLeftRef.current = MATCH_DURATION_SEC;
    finishedRef.current = false;
    setMeter(50);
    setTimeLeft(MATCH_DURATION_SEC);
    setWon(false);
    setPhase('playing');
  }, []);

  const pushArm = useCallback(() => {
    if (phase !== 'playing' || finishedRef.current) return;
    setPushFlash(true);
    window.setTimeout(() => setPushFlash(false), 75);

    const strRatio = Math.max(0, Math.min(1, (playerStrength - 1) / Math.max(1, MAX_STRENGTH - 1)));
    // Higher strength grants noticeably stronger pushes
    let pushDelta = 3.2 + strRatio * 4.4;

    if (!canWin) {
      // Below MAX_STRENGTH (20): allow dramatic struggle up to ~74–86% depending on Strength,
      // then Mestre Bruto locks his elbow with an insurmountable wall so victory is strictly impossible.
      const softCap = 66 + strRatio * 20; // Lv.1 ~66%, Lv.19 ~85%
      if (meterRef.current >= softCap - 8) {
        const proximity = Math.max(0, (meterRef.current - (softCap - 8)) / 10);
        pushDelta *= Math.max(0.04, 1 - proximity * 0.92);
      }
      meterRef.current = Math.min(softCap, meterRef.current + pushDelta);
    } else {
      // At MAX_STRENGTH (20): no cap — intense, fair, winnable clash!
      meterRef.current = Math.min(100, meterRef.current + pushDelta);
    }

    if (meterRef.current > peakRef.current) {
      peakRef.current = meterRef.current;
    }
    setMeter(meterRef.current);

    if (canWin && meterRef.current >= 100) {
      finalize(true);
    }
  }, [canWin, finalize, phase, playerStrength]);

  // Continuous tug-of-war physics loop
  useEffect(() => {
    if (phase !== 'playing') return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      timeLeftRef.current = Math.max(0, timeLeftRef.current - dt);
      setTimeLeft(timeLeftRef.current);

      const strRatio = Math.max(0, Math.min(1, (playerStrength - 1) / Math.max(1, MAX_STRENGTH - 1)));
      // Bruto's base pull gets easier as Strength increases
      let brutoPullPerSec = 31 - strRatio * 10.5; // Lv.1 ~31/s, Lv.20 ~20.5/s

      if (!canWin) {
        // When strength < 20, Bruto digs in whenever player climbs high or in the final 4 seconds
        if (meterRef.current > 68) {
          brutoPullPerSec += (meterRef.current - 68) * 1.45;
        }
        if (timeLeftRef.current < 4.2) {
          brutoPullPerSec += 14;
        }
      } else {
        // At Max Strength (20), Bruto still fights hard near the edge for exciting tension!
        if (meterRef.current > 80) {
          brutoPullPerSec += 3.5;
        }
      }

      meterRef.current = Math.max(0, meterRef.current - brutoPullPerSec * dt);
      setMeter(meterRef.current);

      if (meterRef.current <= 0) {
        finalize(false);
        return;
      }
      if (timeLeftRef.current <= 0) {
        // On timeout, player only wins if at MAX_STRENGTH and dominating > 50% (otherwise Bruto holds!)
        finalize(canWin && meterRef.current >= 65);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [canWin, finalize, phase, playerStrength]);

  // Keyboard support (Space / E to push, Esc to exit)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (phase === 'ready' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startDuel();
        return;
      }
      if (phase === 'finished' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onClose();
        return;
      }
      if (phase === 'playing' && !e.repeat && (e.key === ' ' || e.key.toLowerCase() === 'e')) {
        e.preventDefault();
        pushArm();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, phase, pushArm, startDuel]);

  const brutoLine =
    phase === 'ready'
      ? canWin
        ? isPt
          ? 'Ha! Essa aura de Força máxima... hoje vamos ver quem manda nesta mesa!'
          : 'Ha! That aura of maximum Strength... today we find out who rules this table!'
        : isPt
          ? 'Mostre o que seus treinos renderam! Firme o cotovelo e empurre com tudo!'
          : 'Show me what your workouts built! Plant your elbow and push with all you have!'
      : phase === 'playing'
        ? meter > 72 && !canWin
          ? isPt
            ? 'Quase lá... mas meu braço de ferro ainda não cede!'
            : 'Almost there... but my iron arm won’t budge yet!'
          : meter > 70 && canWin
            ? isPt
              ? 'GRRR! Que força monstruosa! Segure firme!'
              : 'GRRR! What monstrous strength! Hold steady!'
            : isPt
              ? 'Força! Respira fundo e empurra!'
              : 'Push! Breathe deep and drive it!'
        : won
          ? isPt
            ? 'INACREDITÁVEL! Você derrubou o Mestre Bruto! Respeito eterno, campeão!'
            : 'UNBELIEVABLE! You pinned Master Bruto! Eternal respect, champion!'
          : isPt
            ? 'Boa pegada! Mas para me derrubar, você precisa atingir a Força máxima treinando na Academia!'
            : 'Good grip! But to beat me, you need to reach maximum Strength by training at the Gym!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPt ? 'Queda de Braço com Mestre Bruto Valente' : 'Arm-Wrestling with Master Bruto Valente'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#120D0A]/80 p-3"
    >
      <div className="parchment-frame w-full max-w-[520px] p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId="bruto"
              expression={won ? 'happy' : 'neutral'}
              imageUrl={brutoPortraitUrl}
              alt="Mestre Bruto Valente"
              sizeClass="w-12 h-12"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#FEF3C7] text-base sm:text-lg leading-tight flex items-center gap-1.5">
                <Dumbbell className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isPt ? 'Queda de Braço — Mestre Bruto' : 'Arm-Wrestling — Master Bruto'}
                </span>
              </h2>
              <p className="font-pixel text-[11px] text-[#FCD34D] truncate">{brutoLine}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isPt ? 'Fechar' : 'Close'}
            className="cursor-pointer p-1.5 bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#F59E0B] hover:text-[#FEF3C7]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Strength Indicator Row */}
        <div className="flex items-center justify-between gap-2 bg-[#1D1510] border border-[#5A3D2B] px-3 py-2 font-pixel text-xs">
          <div className="flex items-center gap-2">
            <Flame
              className={`w-4 h-4 ${canWin ? 'text-[#3FE0A0]' : 'text-[#F59E0B]'}`}
              aria-hidden="true"
            />
            <span className="text-[#EFE4CE]">
              {isPt ? 'Sua Força:' : 'Your Strength:'}{' '}
              <strong className={canWin ? 'text-[#3FE0A0]' : 'text-[#FBBF24]'}>
                Nv. {playerStrength} / {MAX_STRENGTH}
              </strong>
            </span>
          </div>
          <span className="text-[11px] text-[#EFE4CE]/75">
            {isPt ? `Tempo: ${timeLeft.toFixed(1)}s` : `Time: ${timeLeft.toFixed(1)}s`}
          </span>
        </div>

        {phase === 'ready' && (
          <div className="bg-[#19130F] border border-[#5A3D2B] p-5 flex flex-col items-center gap-3 text-center">
            <p className="font-pixel text-xs text-[#EFE4CE]/90 max-w-[400px]">
              {isPt
                ? 'Pressione ESPAÇO, E ou clique rapidamente no botão EMPURRAR para derrubar o braço de Mestre Bruto antes que o tempo acabe!'
                : 'Mash SPACE, E, or rapidly click the PUSH button to pin Master Bruto’s arm before time runs out!'}
            </p>
            {!canWin && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#2A1912] border border-[#B45309] text-[#FCD34D] font-pixel text-[11px]">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isPt
                    ? `Mestre Bruto exige Força máxima (Nv. ${MAX_STRENGTH}) para ser derrotado — mas testar sua força rende experiência!`
                    : `Master Bruto requires max Strength (Lv. ${MAX_STRENGTH}) to defeat — but testing your might still grants experience!`}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={startDuel}
              className="cursor-pointer mt-1 px-6 py-2.5 bg-[#92400E] hover:bg-[#B45309] border-2 border-[#F59E0B] text-[#FEF3C7] font-pixel text-sm font-bold"
            >
              {isPt ? 'Encarar Desafio!' : 'Start Match!'}
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="flex flex-col gap-3">
            {/* Tug-of-war bar */}
            <div className="bg-[#16100D] border-2 border-[#5A3D2B] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between font-pixel text-[11px]">
                <span className="text-[#F87171] font-bold">
                  {isPt ? 'MESTRE BRUTO' : 'MASTER BRUTO'}
                </span>
                <span className="text-[#EFE4CE]/70">{Math.round(meter)}%</span>
                <span className="text-[#3FE0A0] font-bold">
                  {isPt ? 'VOCÊ' : 'YOU'}
                </span>
              </div>

              <div className="relative h-8 w-full bg-[#2A1B16] border border-[#4A3528] overflow-hidden">
                {/* Bruto side */}
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#991B1B] to-[#DC2626] transition-[width] duration-75"
                  style={{ width: `${Math.max(0, 100 - meter)}%` }}
                />
                {/* Player side */}
                <div
                  className="absolute inset-y-0 right-0 bg-gradient-to-l from-[#047857] to-[#3FE0A0] transition-[width] duration-75"
                  style={{ width: `${Math.max(0, meter)}%` }}
                />
                {/* Center marker */}
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-[#FEF3C7]/60" />
                {/* Clash emblem */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-[#FEF3C7] border-2 border-[#92400E] flex items-center justify-center shadow"
                  style={{ left: `${Math.max(4, Math.min(96, meter))}%` }}
                >
                  <Dumbbell className="w-3.5 h-3.5 text-[#78350F]" aria-hidden="true" />
                </div>
              </div>
            </div>

            {/* Big Mash Button */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                pushArm();
              }}
              className={`cursor-pointer w-full py-4 border-2 font-gothic font-bold text-base sm:text-lg tracking-wide transition-transform select-none ${
                pushFlash
                  ? 'scale-95 bg-[#D97706] border-[#FEF3C7] text-[#1D1816]'
                  : 'bg-[#92400E] hover:bg-[#B45309] border-[#F59E0B] text-[#FEF3C7]'
              }`}
            >
              {isPt ? 'EMPURRAR! (ESPAÇO / E / CLIQUE)' : 'PUSH! (SPACE / E / CLICK)'}
            </button>
          </div>
        )}

        {phase === 'finished' && (
          <div className="bg-[#19130F] border border-[#5A3D2B] p-5 flex flex-col items-center gap-3 text-center">
            {won ? (
              <>
                <div className="flex items-center gap-2 text-[#3FE0A0] font-gothic font-bold text-lg">
                  <Trophy className="w-5 h-5 text-[#FBBF24]" aria-hidden="true" />
                  <span>
                    {isPt ? 'VITÓRIA! Braço de Ferro de Cinzaverde!' : 'VICTORY! Iron Arm of Cinzaverde!'}
                  </span>
                </div>
                <p className="font-pixel text-xs text-[#EFE4CE]/90 max-w-[400px]">
                  {isPt
                    ? 'Você superou o lendário Mestre Bruto Valente! Sua força máxima conquistou o respeito de toda a Academia.'
                    : 'You defeated the legendary Master Bruto Valente! Your maximum strength earned the respect of the entire Gym.'}
                </p>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-[#F59E0B] font-gothic font-bold text-lg">
                  <Dumbbell className="w-5 h-5 text-[#F59E0B]" aria-hidden="true" />
                  <span>
                    {isPt ? 'Mestre Bruto Venceu Desta Vez!' : 'Master Bruto Won This Round!'}
                  </span>
                </div>
                <p className="font-pixel text-xs text-[#EFE4CE]/85 max-w-[400px]">
                  {canWin
                    ? isPt
                      ? 'Por pouco! Você já tem Força máxima — tente novamente com ritmo ainda mais rápido!'
                      : 'So close! You already have max Strength — try again with an even faster mash!'
                    : isPt
                      ? `Seu pico foi ${Math.round(peakRef.current)}%. Continue treinando nos aparelhos da Academia até alcançar Força Nv. ${MAX_STRENGTH} para derrotar o Mestre!`
                      : `Your peak reached ${Math.round(peakRef.current)}%. Keep training on the Gym equipment until Strength Lv. ${MAX_STRENGTH} to defeat the Master!`}
                </p>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer mt-1 px-6 py-2 bg-[#92400E] hover:bg-[#B45309] border-2 border-[#F59E0B] text-[#FEF3C7] font-pixel text-xs font-bold"
            >
              {isPt ? 'Conversar com Mestre Bruto' : 'Talk to Master Bruto'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
