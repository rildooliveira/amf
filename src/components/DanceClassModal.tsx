import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Music, Sparkles, Trophy, X } from 'lucide-react';
import type { Language } from '../game/config';
import { PortraitView } from './PortraitView';

export interface DanceClassResult {
  score: number;
  perfectCount: number;
  goodCount: number;
  missCount: number;
  maxCombo: number;
  accuracy: number;
  grade: 'S' | 'A' | 'B' | 'C';
}

interface DanceClassModalProps {
  language: Language;
  camilaPortraitUrl: string | null;
  onComplete: (result: DanceClassResult) => void;
  onClose: () => void;
}

type LaneDir = 'left' | 'down' | 'up' | 'right';
type HitJudgment = 'perfect' | 'good' | 'miss';

interface DanceNote {
  id: number;
  dir: LaneDir;
  hitTime: number; // seconds from start
  resolved: boolean;
  judgment?: HitJudgment;
}

const LANES: readonly {
  dir: LaneDir;
  label: string;
  keyHint: string;
  color: string;
  glow: string;
}[] = [
  { dir: 'left', label: '←', keyHint: '← / A', color: '#F472B6', glow: 'rgba(244,114,182,0.45)' },
  { dir: 'down', label: '↓', keyHint: '↓ / S', color: '#38BDF8', glow: 'rgba(56,189,248,0.45)' },
  { dir: 'up', label: '↑', keyHint: '↑ / W', color: '#3FE0A0', glow: 'rgba(63,224,160,0.45)' },
  { dir: 'right', label: '→', keyHint: '→ / D', color: '#FBBF24', glow: 'rgba(251,191,36,0.45)' },
];

const BPM = 108;
const BEAT_SEC = 60 / BPM; // ~0.555s per beat
const LEAD_TIME = 1.65; // seconds note takes to travel from top to hit line
const PERFECT_WINDOW = 0.11;
const GOOD_WINDOW = 0.22;
const TRACK_HEIGHT = 272;
const HIT_LINE_Y = 224;

function buildDanceChart(): DanceNote[] {
  // 28 rhythmic steps arranged in playful phrases with natural pauses
  const pattern: { beat: number; dir: LaneDir }[] = [
    { beat: 3, dir: 'left' },
    { beat: 4, dir: 'right' },
    { beat: 5, dir: 'up' },
    { beat: 6, dir: 'down' },
    { beat: 8, dir: 'left' },
    { beat: 9, dir: 'down' },
    { beat: 10, dir: 'up' },
    { beat: 11, dir: 'right' },
    { beat: 13, dir: 'up' },
    { beat: 14, dir: 'left' },
    { beat: 15, dir: 'right' },
    { beat: 16, dir: 'down' },
    { beat: 17.5, dir: 'up' },
    { beat: 19, dir: 'left' },
    { beat: 20, dir: 'right' },
    { beat: 21, dir: 'down' },
    { beat: 22, dir: 'up' },
    { beat: 23.5, dir: 'right' },
    { beat: 25, dir: 'left' },
    { beat: 26, dir: 'up' },
    { beat: 27, dir: 'down' },
    { beat: 28, dir: 'right' },
    { beat: 29.5, dir: 'left' },
    { beat: 31, dir: 'down' },
    { beat: 32, dir: 'up' },
    { beat: 33, dir: 'right' },
    { beat: 34.5, dir: 'left' },
    { beat: 36, dir: 'up' },
  ];
  return pattern.map((entry, idx) => ({
    id: idx + 1,
    dir: entry.dir,
    hitTime: entry.beat * BEAT_SEC,
    resolved: false,
  }));
}

function playBeatTone(
  ctx: AudioContext | null,
  freq: number,
  duration: number,
  gainValue: number,
  type: OscillatorType = 'triangle'
): void {
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Audio playback optional if blocked by browser policy
  }
}

function renderDirIcon(dir: LaneDir, className = 'w-5 h-5') {
  switch (dir) {
    case 'left':
      return <ArrowLeft className={className} aria-hidden="true" />;
    case 'down':
      return <ArrowDown className={className} aria-hidden="true" />;
    case 'up':
      return <ArrowUp className={className} aria-hidden="true" />;
    case 'right':
      return <ArrowRight className={className} aria-hidden="true" />;
  }
}

export function DanceClassModal({
  language,
  camilaPortraitUrl,
  onComplete,
  onClose,
}: DanceClassModalProps) {
  const isPt = language === 'pt-BR';
  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [elapsed, setElapsed] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);
  const [goodCount, setGoodCount] = useState(0);
  const [missCount, setMissCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    judgment: HitJudgment;
    lane: LaneDir;
    id: number;
  } | null>(null);
  const [laneFlash, setLaneFlash] = useState<Record<LaneDir, number>>({
    left: 0,
    down: 0,
    up: 0,
    right: 0,
  });
  const [finalResult, setFinalResult] = useState<DanceClassResult | null>(null);

  const notesRef = useRef<DanceNote[]>(buildDanceChart());
  const startPerfRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const lastBeatIndexRef = useRef<number>(-1);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const statsRef = useRef({ score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0 });
  const feedbackSeqRef = useRef(0);
  const rewardSubmittedRef = useRef(false);

  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const startSession = useCallback(() => {
    ensureAudio();
    notesRef.current = buildDanceChart();
    statsRef.current = { score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0 };
    lastBeatIndexRef.current = -1;
    rewardSubmittedRef.current = false;
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setPerfectCount(0);
    setGoodCount(0);
    setMissCount(0);
    setFeedback(null);
    setFinalResult(null);
    startPerfRef.current = performance.now();
    elapsedRef.current = 0;
    setElapsed(0);
    setPhase('playing');
  }, [ensureAudio]);

  const finishSession = useCallback(() => {
    const s = statsRef.current;
    const total = Math.max(1, notesRef.current.length);
    const accuracy = Math.round(((s.perfect + s.good * 0.65) / total) * 100);
    const grade: 'S' | 'A' | 'B' | 'C' =
      accuracy >= 90 ? 'S' : accuracy >= 74 ? 'A' : accuracy >= 52 ? 'B' : 'C';
    const result: DanceClassResult = {
      score: s.score,
      perfectCount: s.perfect,
      goodCount: s.good,
      missCount: s.miss,
      maxCombo: s.maxCombo,
      accuracy,
      grade,
    };
    setFinalResult(result);
    setPhase('finished');
    if (!rewardSubmittedRef.current) {
      rewardSubmittedRef.current = true;
      onComplete(result);
    }
  }, [onComplete]);

  const triggerLane = useCallback(
    (dir: LaneDir) => {
      if (phase !== 'playing') return;
      ensureAudio();
      const nowSec = elapsedRef.current;
      setLaneFlash((prev) => ({ ...prev, [dir]: performance.now() }));

      // Find nearest unresolved note in this lane within GOOD_WINDOW
      let bestNote: DanceNote | null = null;
      let bestDelta = Infinity;
      for (const note of notesRef.current) {
        if (note.resolved || note.dir !== dir) continue;
        const delta = Math.abs(note.hitTime - nowSec);
        if (delta <= GOOD_WINDOW && delta < bestDelta) {
          bestDelta = delta;
          bestNote = note;
        }
      }

      if (!bestNote) {
        // Light miss penalty only if pressing wildly
        playBeatTone(audioCtxRef.current, 165, 0.08, 0.06, 'sawtooth');
        return;
      }

      bestNote.resolved = true;
      const isPerfect = bestDelta <= PERFECT_WINDOW;
      const judgment: HitJudgment = isPerfect ? 'perfect' : 'good';
      bestNote.judgment = judgment;

      const s = statsRef.current;
      s.combo += 1;
      if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      const comboBonus = Math.min(80, s.combo * 8);
      if (isPerfect) {
        s.perfect += 1;
        s.score += 100 + comboBonus;
        playBeatTone(audioCtxRef.current, 660, 0.11, 0.11, 'triangle');
      } else {
        s.good += 1;
        s.score += 60 + Math.round(comboBonus * 0.5);
        playBeatTone(audioCtxRef.current, 494, 0.1, 0.09, 'triangle');
      }

      setScore(s.score);
      setCombo(s.combo);
      setMaxCombo(s.maxCombo);
      setPerfectCount(s.perfect);
      setGoodCount(s.good);
      feedbackSeqRef.current += 1;
      setFeedback({ judgment, lane: dir, id: feedbackSeqRef.current });
    },
    [ensureAudio, phase]
  );

  // Animation loop + musical beat synth + automatic miss detection
  useEffect(() => {
    if (phase !== 'playing') return;
    let rafId = 0;
    const lastNoteTime =
      notesRef.current.length > 0 ? notesRef.current[notesRef.current.length - 1].hitTime : 20;
    const endTime = lastNoteTime + 1.35;

    const melodyNotes = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66];

    const tick = (now: number) => {
      const sec = (now - startPerfRef.current) / 1000;
      elapsedRef.current = sec;
      setElapsed(sec);

      // Rhythmic metronome + cheerful bass/melody pulse on each beat
      const beatIdx = Math.floor(sec / BEAT_SEC);
      if (beatIdx > lastBeatIndexRef.current && sec <= lastNoteTime + 0.4) {
        lastBeatIndexRef.current = beatIdx;
        const isDownbeat = beatIdx % 4 === 0;
        playBeatTone(
          audioCtxRef.current,
          isDownbeat ? 130.81 : 196.0,
          0.11,
          isDownbeat ? 0.09 : 0.05,
          'sine'
        );
        playBeatTone(
          audioCtxRef.current,
          melodyNotes[beatIdx % melodyNotes.length],
          0.14,
          0.035,
          'triangle'
        );
      }

      // Check missed notes past the hit window
      let missedAny = false;
      let lastMissedDir: LaneDir = 'up';
      for (const note of notesRef.current) {
        if (!note.resolved && sec - note.hitTime > GOOD_WINDOW) {
          note.resolved = true;
          note.judgment = 'miss';
          statsRef.current.miss += 1;
          statsRef.current.combo = 0;
          missedAny = true;
          lastMissedDir = note.dir;
        }
      }
      if (missedAny) {
        setCombo(0);
        setMissCount(statsRef.current.miss);
        feedbackSeqRef.current += 1;
        setFeedback({ judgment: 'miss', lane: lastMissedDir, id: feedbackSeqRef.current });
      }

      if (sec >= endTime) {
        finishSession();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [finishSession, phase]);

  // Keyboard support (Arrow keys + WASD + Esc + Enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (phase === 'ready' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startSession();
        return;
      }
      if (phase === 'finished' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onClose();
        return;
      }
      if (phase !== 'playing' || e.repeat) return;

      const key = e.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        triggerLane('left');
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        triggerLane('down');
      } else if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        triggerLane('up');
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        triggerLane('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, phase, startSession, triggerLane]);

  const nowPerf = performance.now();
  const judgmentLabel =
    feedback?.judgment === 'perfect'
      ? isPt
        ? 'PERFEITO!'
        : 'PERFECT!'
      : feedback?.judgment === 'good'
        ? isPt
          ? 'BOM!'
          : 'GOOD!'
        : feedback?.judgment === 'miss'
          ? isPt
            ? 'ERROU'
            : 'MISS'
          : '';

  const judgmentColor =
    feedback?.judgment === 'perfect'
      ? 'text-[#3FE0A0]'
      : feedback?.judgment === 'good'
        ? 'text-[#FBBF24]'
        : 'text-[#F87171]';

  const camilaComment =
    phase === 'ready'
      ? isPt
        ? 'Solte os ombros e siga as setas no tempo da música! Vamos brilhar no tapete!'
        : 'Loosen your shoulders and hit the arrows on the beat! Let’s shine on the mat!'
      : phase === 'playing'
        ? combo >= 8
          ? isPt
            ? 'Isso! Que ritmo incrível, não pare agora!'
            : 'Yes! Incredible rhythm, keep it going!'
          : feedback?.judgment === 'miss'
            ? isPt
              ? 'Sem problema, respire e volte na próxima batida!'
              : 'No worries, breathe and catch the next beat!'
            : isPt
              ? 'Um, dois, três e... siga as setas!'
              : 'One, two, three and... follow the arrows!'
        : finalResult && (finalResult.grade === 'S' || finalResult.grade === 'A')
          ? isPt
            ? 'Espetacular! Você tem um talento natural para a dança!'
            : 'Spectacular! You have a natural gift for dance!'
          : isPt
            ? 'Ótimo treino! Cada aula deixa seu ritmo ainda mais afinado!'
            : 'Great practice! Every class sharpens your rhythm even more!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPt ? 'Aula de Dança com Camila Ritmo' : 'Dance Class with Camila Ritmo'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#0D101B]/80 p-3"
    >
      <div className="parchment-frame w-full max-w-[540px] p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId="camila"
              expression={combo >= 5 || phase === 'finished' ? 'happy' : 'neutral'}
              imageUrl={camilaPortraitUrl}
              alt="Camila Ritmo"
              sizeClass="w-12 h-12"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#FCE7F3] text-base sm:text-lg leading-tight flex items-center gap-1.5">
                <Music className="w-4 h-4 text-[#F472B6] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isPt ? 'Aula de Dança — Camila Ritmo' : 'Dance Class — Camila Ritmo'}
                </span>
              </h2>
              <p className="font-pixel text-[11px] text-[#F9A8D4] truncate">{camilaComment}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isPt ? 'Fechar' : 'Close'}
            className="cursor-pointer p-1.5 bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#F472B6] hover:text-[#FCE7F3]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Score / Combo HUD */}
        <div className="grid grid-cols-4 gap-2 text-center font-pixel text-xs">
          <div className="bg-[#18141C] border border-[#4A3528] py-1.5 px-2">
            <div className="text-[10px] text-[#EFE4CE]/65">{isPt ? 'Pontos' : 'Score'}</div>
            <div className="text-sm font-bold text-[#FBBF24]">{score}</div>
          </div>
          <div className="bg-[#18141C] border border-[#4A3528] py-1.5 px-2">
            <div className="text-[10px] text-[#EFE4CE]/65">Combo</div>
            <div className="text-sm font-bold text-[#3FE0A0]">{combo}x</div>
          </div>
          <div className="bg-[#18141C] border border-[#4A3528] py-1.5 px-2">
            <div className="text-[10px] text-[#EFE4CE]/65">{isPt ? 'Perfeito' : 'Perfect'}</div>
            <div className="text-sm font-bold text-[#F472B6]">{perfectCount}</div>
          </div>
          <div className="bg-[#18141C] border border-[#4A3528] py-1.5 px-2">
            <div className="text-[10px] text-[#EFE4CE]/65">{isPt ? 'Erros' : 'Miss'}</div>
            <div className="text-sm font-bold text-[#F87171]">{missCount}</div>
          </div>
        </div>

        {/* Ready Screen */}
        {phase === 'ready' && (
          <div className="bg-[#15121C] border border-[#5B3D60] p-5 flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-2 text-[#F9A8D4] font-pixel text-xs">
              <Sparkles className="w-4 h-4 text-[#F472B6]" aria-hidden="true" />
              <span>
                {isPt
                  ? 'Acerte as setas quando chegarem na linha brilhante!'
                  : 'Hit the arrows when they reach the glowing line!'}
              </span>
            </div>
            <p className="font-pixel text-[11px] text-[#EFE4CE]/75 max-w-[400px]">
              {isPt
                ? 'Use as setas do teclado (← ↓ ↑ →), WASD ou toque/clique nos botões abaixo. Quanto melhor o ritmo, maior o ganho de Carisma, Resistência e amizade com Camila!'
                : 'Use keyboard arrows (← ↓ ↑ →), WASD, or tap/click the buttons below. Higher rhythm accuracy awards more Charisma, Endurance, and friendship with Camila!'}
            </p>
            <button
              type="button"
              onClick={startSession}
              className="cursor-pointer mt-1 px-6 py-2.5 bg-[#831843] hover:bg-[#9D174D] border-2 border-[#F472B6] text-[#FCE7F3] font-pixel text-sm font-bold"
            >
              {isPt ? 'Começar Aula!' : 'Start Class!'}
            </button>
          </div>
        )}

        {/* Active Rhythm Track */}
        {phase === 'playing' && (
          <div className="flex flex-col gap-2">
            <div
              className="relative w-full bg-[#120F1A] border-2 border-[#5B3D60] overflow-hidden select-none"
              style={{ height: `${TRACK_HEIGHT}px` }}
            >
              {/* Vertical lane dividers */}
              <div className="absolute inset-0 grid grid-cols-4 pointer-events-none">
                {LANES.map((lane) => {
                  const isFlashing = nowPerf - laneFlash[lane.dir] < 130;
                  return (
                    <div
                      key={lane.dir}
                      className="relative border-r last:border-r-0 border-[#2D223C] transition-colors"
                      style={{
                        backgroundColor: isFlashing ? lane.glow : 'transparent',
                      }}
                    />
                  );
                })}
              </div>

              {/* Target Hit Line */}
              <div
                className="absolute left-0 right-0 h-11 border-y-2 border-[#F472B6]/80 bg-[#F472B6]/10 grid grid-cols-4 items-center pointer-events-none"
                style={{ top: `${HIT_LINE_Y - 22}px` }}
              >
                {LANES.map((lane) => (
                  <div
                    key={lane.dir}
                    className="flex items-center justify-center opacity-70"
                    style={{ color: lane.color }}
                  >
                    <div
                      className="w-9 h-9 rounded-md border-2 flex items-center justify-center"
                      style={{ borderColor: lane.color }}
                    >
                      {renderDirIcon(lane.dir, 'w-5 h-5')}
                    </div>
                  </div>
                ))}
              </div>

              {/* Falling Arrow Notes */}
              {notesRef.current.map((note) => {
                if (note.resolved) return null;
                const timeUntilHit = note.hitTime - elapsed;
                if (timeUntilHit > LEAD_TIME || timeUntilHit < -GOOD_WINDOW) return null;
                const progress = 1 - timeUntilHit / LEAD_TIME;
                const y = progress * HIT_LINE_Y;
                const laneIdx = LANES.findIndex((l) => l.dir === note.dir);
                const lane = LANES[laneIdx];
                return (
                  <div
                    key={note.id}
                    className="absolute flex items-center justify-center pointer-events-none"
                    style={{
                      left: `${laneIdx * 25}%`,
                      width: '25%',
                      top: `${Math.round(y - 18)}px`,
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-md flex items-center justify-center text-[#120F1A] font-bold shadow-md"
                      style={{
                        backgroundColor: lane.color,
                        boxShadow: `0 0 12px ${lane.glow}`,
                      }}
                    >
                      {renderDirIcon(note.dir, 'w-5 h-5')}
                    </div>
                  </div>
                );
              })}

              {/* Hit Judgment Callout */}
              {feedback && (
                <div
                  key={feedback.id}
                  className={`pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 font-pixel text-sm sm:text-base font-bold tracking-wider px-3 py-0.5 bg-[#120F1A]/85 border border-[#4A3528] ${judgmentColor}`}
                >
                  {judgmentLabel}
                </div>
              )}
            </div>

            {/* Click / Touch Directional Buttons */}
            <div className="grid grid-cols-4 gap-2">
              {LANES.map((lane) => (
                <button
                  key={lane.dir}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    triggerLane(lane.dir);
                  }}
                  className="cursor-pointer py-2.5 px-2 bg-[#1D1726] hover:bg-[#2B2038] active:scale-95 border-2 flex flex-col items-center justify-center gap-0.5 transition-transform select-none"
                  style={{ borderColor: lane.color, color: lane.color }}
                >
                  {renderDirIcon(lane.dir, 'w-5 h-5')}
                  <span className="font-pixel text-[10px] text-[#EFE4CE]/80">{lane.keyHint}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results Screen */}
        {phase === 'finished' && finalResult && (
          <div className="bg-[#15121C] border border-[#5B3D60] p-4 flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-2 text-[#FBBF24] font-gothic font-bold text-lg">
              <Trophy className="w-5 h-5 text-[#FBBF24]" aria-hidden="true" />
              <span>
                {isPt ? `Aula Concluída — Nota ${finalResult.grade}!` : `Class Complete — Grade ${finalResult.grade}!`}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full font-pixel text-xs">
              <div className="bg-[#1F1828] border border-[#4A3528] p-2">
                <div className="text-[10px] text-[#EFE4CE]/65">{isPt ? 'Precisão' : 'Accuracy'}</div>
                <div className="text-sm font-bold text-[#3FE0A0]">{finalResult.accuracy}%</div>
              </div>
              <div className="bg-[#1F1828] border border-[#4A3528] p-2">
                <div className="text-[10px] text-[#EFE4CE]/65">{isPt ? 'Combo Máx' : 'Max Combo'}</div>
                <div className="text-sm font-bold text-[#FBBF24]">{finalResult.maxCombo}x</div>
              </div>
              <div className="bg-[#1F1828] border border-[#4A3528] p-2">
                <div className="text-[10px] text-[#EFE4CE]/65">{isPt ? 'Perfeitos' : 'Perfect'}</div>
                <div className="text-sm font-bold text-[#F472B6]">{finalResult.perfectCount}</div>
              </div>
              <div className="bg-[#1F1828] border border-[#4A3528] p-2">
                <div className="text-[10px] text-[#EFE4CE]/65">{isPt ? 'Bons' : 'Good'}</div>
                <div className="text-sm font-bold text-[#38BDF8]">{finalResult.goodCount}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={startSession}
                className="cursor-pointer px-4 py-2 bg-[#2A1D33] hover:bg-[#3A2746] border border-[#F472B6] text-[#FCE7F3] font-pixel text-xs"
              >
                {isPt ? 'Dançar Novamente' : 'Dance Again'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer px-5 py-2 bg-[#831843] hover:bg-[#9D174D] border-2 border-[#F472B6] text-[#FCE7F3] font-pixel text-xs font-bold"
              >
                {isPt ? 'Concluir' : 'Finish'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
