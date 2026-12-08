import { useCallback, useEffect, useRef, useState } from 'react';
import { Coins, RotateCcw, Sparkles, Target, Trophy, X } from 'lucide-react';
import { Language } from '../game/config';

export type TavernGameKind = 'tavern_darts' | 'tavern_pool' | 'tavern_poker';

export interface TavernMinigameReward {
  goldDelta: number;
  dexterityXp: number;
  summaryToast: string;
}

interface TavernMinigamesModalProps {
  game: TavernGameKind;
  gold: number;
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantReward: (reward: TavernMinigameReward) => void;
}

// Tactile Web Audio synth SFX for tavern tabletop games (zero external dependencies)
function playTableSfx(type: 'thud' | 'bullseye' | 'clack' | 'pocket' | 'card' | 'win' | 'lose'): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'thud') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.08);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'bullseye') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      osc.frequency.setValueAtTime(783.99, now + 0.14);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'clack') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.04);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'pocket') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.12);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === 'card') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'win') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.08);
      osc.frequency.setValueAtTime(659.25, now + 0.16);
      osc.frequency.setValueAtTime(880, now + 0.24);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.start(now);
      osc.stop(now + 0.44);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(135, now + 0.22);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.26);
    }
    setTimeout(() => {
      void ctx.close();
    }, 550);
  } catch {
    // Ignore audio context block if muted
  }
}

/* ============================================================================
 * 1) TAVERN DARTS (20g bet · 3 throws · Oscillating reticle)
 * ============================================================================ */

interface DartThrowMark {
  x: number;
  y: number;
  pts: number;
  label: string;
}

const DARTS_BET = 20;

function TavernDartsView({
  gold,
  language,
  onClose,
  onSpendGold,
  onGrantReward,
}: Omit<TavernMinigamesModalProps, 'game'>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [throws, setThrows] = useState<DartThrowMark[]>([]);
  const [resultText, setResultText] = useState<string>('');
  const [payoutGold, setPayoutGold] = useState<number>(0);

  const reticleRef = useRef({ x: 180, y: 120, t: 0 });
  const throwsRef = useRef<DartThrowMark[]>([]);
  throwsRef.current = throws;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const startMatch = useCallback(() => {
    if (!onSpendGold(DARTS_BET)) return;
    setThrows([]);
    setResultText('');
    setPayoutGold(0);
    reticleRef.current.t = Math.random() * 6;
    setPhase('playing');
  }, [onSpendGold]);

  const throwDart = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const cx = 180;
    const cy = 120;
    const rx = reticleRef.current.x;
    const ry = reticleRef.current.y;
    const dist = Math.hypot(rx - cx, ry - cy);

    let pts = 0;
    let label = language === 'pt-BR' ? 'Fora' : 'Miss';
    if (dist <= 13) {
      pts = 50;
      label = language === 'pt-BR' ? 'NO ALVO! +50' : 'BULLSEYE! +50';
      playTableSfx('bullseye');
    } else if (dist <= 30) {
      pts = 35;
      label = '+35';
      playTableSfx('thud');
    } else if (dist <= 56) {
      pts = 20;
      label = '+20';
      playTableSfx('thud');
    } else if (dist <= 86) {
      pts = 10;
      label = '+10';
      playTableSfx('thud');
    } else {
      playTableSfx('lose');
    }

    const nextThrows = [...throwsRef.current, { x: rx, y: ry, pts, label }];
    setThrows(nextThrows);

    if (nextThrows.length >= 3) {
      const total = nextThrows.reduce((s, d) => s + d.pts, 0);
      const bullseyes = nextThrows.filter((d) => d.pts === 50).length;
      let winGold = 0;
      let xp = 6;
      if (total >= 115) {
        winGold = 80;
        xp = 28;
      } else if (total >= 80) {
        winGold = 55;
        xp = 20;
      } else if (total >= 45) {
        winGold = 30;
        xp = 12;
      } else if (total >= 25) {
        winGold = 15;
        xp = 8;
      }
      if (bullseyes > 0) {
        winGold += bullseyes * 10;
        xp += bullseyes * 6;
      }

      setPayoutGold(winGold);
      setPhase('done');
      if (winGold >= DARTS_BET) playTableSfx('win');
      const msg =
        language === 'pt-BR'
          ? `Dardos: ${total} pts · Prêmio +${winGold}g · +${xp} XP Destreza`
          : `Darts: ${total} pts · Payout +${winGold}g · +${xp} Dexterity XP`;
      setResultText(msg);
      onGrantReward({ goldDelta: winGold, dexterityXp: xp, summaryToast: msg });
    }
  }, [language, onGrantReward]);

  // Animate board & oscillating reticle + poll Gamepad
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let prevA = true;
    let prevB = true;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const curPhase = phaseRef.current;
      const dartCount = throwsRef.current.length;
      const speedMult = 1 + dartCount * 0.24;

      if (curPhase === 'playing') {
        reticleRef.current.t += dt * 2.15 * speedMult;
        const t = reticleRef.current.t;
        reticleRef.current.x = 180 + Math.sin(t * 1.15) * 76 + Math.cos(t * 2.4) * 14;
        reticleRef.current.y = 120 + Math.sin(t * 1.85) * 68;
      }

      // Draw Dartboard
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#241812';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          // Wood plank lines
          ctx.strokeStyle = '#3A251B';
          ctx.lineWidth = 2;
          for (let y = 24; y < canvas.height; y += 28) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
          }

          const cx = 180;
          const cy = 120;
          // Outer dark rim
          ctx.beginPath();
          ctx.arc(cx, cy, 98, 0, Math.PI * 2);
          ctx.fillStyle = '#181412';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#D9B45B';
          ctx.stroke();

          // Concentric alternating sectors
          const sectors = 16;
          for (let i = 0; i < sectors; i++) {
            const a0 = (i / sectors) * Math.PI * 2;
            const a1 = ((i + 1) / sectors) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, 86, a0, a1);
            ctx.closePath();
            ctx.fillStyle = i % 2 === 0 ? '#EFE4CE' : '#1E2421';
            ctx.fill();
          }
          // Rings
          const drawRing = (r: number, stroke: string, width: number) => {
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.strokeStyle = stroke;
            ctx.lineWidth = width;
            ctx.stroke();
          };
          drawRing(86, '#9B2929', 6);
          drawRing(56, '#0F5132', 6);
          drawRing(30, '#D9B45B', 4);
          // Bullseye
          ctx.beginPath();
          ctx.arc(cx, cy, 13, 0, Math.PI * 2);
          ctx.fillStyle = '#C93636';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#F7D269';
          ctx.fill();

          // Stuck darts
          for (const d of throwsRef.current) {
            ctx.fillStyle = '#141414';
            ctx.beginPath();
            ctx.arc(d.x, d.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#D9B45B';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x + 12, d.y - 12);
            ctx.stroke();
            ctx.fillStyle = '#D93838';
            ctx.fillRect(d.x + 10, d.y - 16, 7, 6);
          }

          // Oscillating reticle
          if (curPhase === 'playing') {
            const rx = reticleRef.current.x;
            const ry = reticleRef.current.y;
            ctx.strokeStyle = '#7CE8A5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(rx, ry, 10, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(rx - 15, ry);
            ctx.lineTo(rx + 15, ry);
            ctx.moveTo(rx, ry - 15);
            ctx.lineTo(rx, ry + 15);
            ctx.stroke();
          }
        }
      }

      // Gamepad poll
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        if (bNow && !prevB) {
          onClose();
        } else if (aNow && !prevA) {
          if (phaseRef.current === 'playing') throwDart();
          else startMatch();
        }
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onClose, startMatch, throwDart]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (phaseRef.current === 'playing') throwDart();
        else startMatch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, startMatch, throwDart]);

  const totalScore = throws.reduce((s, d) => s + d.pts, 0);

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <canvas
          ref={canvasRef}
          width={360}
          height={240}
          onClick={() => {
            if (phase === 'playing') throwDart();
            else startMatch();
          }}
          className="w-full max-w-[360px] h-auto border-2 border-[#D9B45B] cursor-crosshair block"
        />
        <div className="flex-1 w-full flex flex-col gap-2 bg-[#1D1816] border border-[#4A3528] p-2.5">
          <div className="flex items-center justify-between font-pixel text-xs text-[#D9B45B]">
            <span>{language === 'pt-BR' ? 'Arremessos' : 'Throws'}</span>
            <span>{throws.length} / 3</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-[#241E1C] border border-[#4A3528] py-1 px-1 text-center font-pixel text-[10px] text-[#EFE4CE]"
              >
                {throws[idx] ? throws[idx].label : '—'}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-[#4A3528] pt-1.5 font-gothic font-bold text-sm text-[#EFE4CE]">
            <span>{language === 'pt-BR' ? 'Pontuação' : 'Score'}</span>
            <span className="text-[#D9B45B]">{totalScore} pts</span>
          </div>
          <p className="font-pixel text-[10px] text-[#EFE4CE]/75 leading-snug">
            {language === 'pt-BR'
              ? 'Aperte [A], [Espaço] ou Clique quando a mira cruzar o centro! No Alvo (+50) garante bônus extra de ouro e Destreza.'
              : 'Press [A], [Space], or Click as the reticle crosses center! Bullseyes (+50) award bonus gold & Dexterity XP.'}
          </p>

          {phase === 'done' && (
            <div className="bg-[#162C25] border border-[#2E7D60] p-2 font-pixel text-[10px] text-[#9FE6C5]">
              {resultText} {payoutGold >= DARTS_BET ? '★' : ''}
            </div>
          )}

          {phase === 'playing' ? (
            <button
              type="button"
              onClick={throwDart}
              className="parchment-cta py-2 font-gothic font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Target className="w-4 h-4" />
              <span>{language === 'pt-BR' ? '[A] Lançar Dardo!' : '[A] Throw Dart!'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={gold < DARTS_BET}
              onClick={startMatch}
              className={`py-2 font-gothic font-bold text-xs flex items-center justify-center gap-1.5 border ${
                gold >= DARTS_BET
                  ? 'parchment-cta cursor-pointer'
                  : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                {gold < DARTS_BET
                  ? language === 'pt-BR'
                    ? `Precisa de ${DARTS_BET}g`
                    : `Need ${DARTS_BET}g`
                  : phase === 'done'
                  ? language === 'pt-BR'
                    ? `[A] Jogar Novamente (${DARTS_BET}g)`
                    : `[A] Play Again (${DARTS_BET}g)`
                  : language === 'pt-BR'
                  ? `[A] Apostar e Começar (${DARTS_BET}g)`
                  : `[A] Bet & Start (${DARTS_BET}g)`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2) TAVERN POOL / BILLIARDS (30g bet · 2D physics · 5 balls · 6 shots)
 * ============================================================================ */

const POOL_BET = 30;
const POOL_MAX_SHOTS = 6;
const POOL_W = 420;
const POOL_H = 220;
const POOL_RAIL = 20;
const BALL_R = 8;

interface PoolBall {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  isCue: boolean;
  sunk: boolean;
}

const POCKETS = [
  { x: POOL_RAIL + 3, y: POOL_RAIL + 3 },
  { x: POOL_W / 2, y: POOL_RAIL - 1 },
  { x: POOL_W - POOL_RAIL - 3, y: POOL_RAIL + 3 },
  { x: POOL_RAIL + 3, y: POOL_H - POOL_RAIL - 3 },
  { x: POOL_W / 2, y: POOL_H - POOL_RAIL + 1 },
  { x: POOL_W - POOL_RAIL - 3, y: POOL_H - POOL_RAIL - 3 },
];

function createPoolBalls(): PoolBall[] {
  const colors = ['#E5C24A', '#C93838', '#3B7DDD', '#9C4CE0', '#E07B39'];
  const startX = 286;
  const cy = POOL_H / 2;
  const d = BALL_R * 2.15;
  const positions = [
    { x: startX, y: cy },
    { x: startX + d * 0.9, y: cy - d * 0.55 },
    { x: startX + d * 0.9, y: cy + d * 0.55 },
    { x: startX + d * 1.8, y: cy - d * 1.05 },
    { x: startX + d * 1.8, y: cy + d * 1.05 },
  ];
  return [
    { id: 0, x: 112, y: cy, vx: 0, vy: 0, color: '#F5F2EB', isCue: true, sunk: false },
    ...positions.map((p, i) => ({
      id: i + 1,
      x: p.x,
      y: p.y,
      vx: 0,
      vy: 0,
      color: colors[i],
      isCue: false,
      sunk: false,
    })),
  ];
}

function TavernPoolView({
  gold,
  language,
  onClose,
  onSpendGold,
  onGrantReward,
}: Omit<TavernMinigamesModalProps, 'game'>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'aim' | 'rolling' | 'done'>('ready');
  const [shotsLeft, setShotsLeft] = useState(POOL_MAX_SHOTS);
  const [sunkCount, setSunkCount] = useState(0);
  const [resultText, setResultText] = useState('');

  const ballsRef = useRef<PoolBall[]>(createPoolBalls());
  const aimAngleRef = useRef(0);
  const chargingRef = useRef(false);
  const powerRef = useRef(0);
  const powerDirRef = useRef(1);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const shotsLeftRef = useRef(shotsLeft);
  shotsLeftRef.current = shotsLeft;
  const keysRef = useRef({ left: false, right: false });

  const finishMatch = useCallback(
    (sunk: number) => {
      let winGold = 0;
      let xp = 6;
      if (sunk >= 5) {
        winGold = 105;
        xp = 36;
      } else if (sunk === 4) {
        winGold = 75;
        xp = 26;
      } else if (sunk === 3) {
        winGold = 55;
        xp = 18;
      } else if (sunk === 2) {
        winGold = 35;
        xp = 12;
      } else if (sunk === 1) {
        winGold = 15;
        xp = 8;
      }
      setPhase('done');
      if (winGold >= POOL_BET) playTableSfx('win');
      else playTableSfx('lose');
      const msg =
        language === 'pt-BR'
          ? `Sinuca: ${sunk}/5 bolas encaçapadas · Prêmio +${winGold}g · +${xp} XP Destreza`
          : `Pool: ${sunk}/5 balls pocketed · Payout +${winGold}g · +${xp} Dexterity XP`;
      setResultText(msg);
      onGrantReward({ goldDelta: winGold, dexterityXp: xp, summaryToast: msg });
    },
    [language, onGrantReward],
  );

  const startMatch = useCallback(() => {
    if (!onSpendGold(POOL_BET)) return;
    ballsRef.current = createPoolBalls();
    aimAngleRef.current = 0;
    chargingRef.current = false;
    powerRef.current = 0;
    setShotsLeft(POOL_MAX_SHOTS);
    setSunkCount(0);
    setResultText('');
    setPhase('aim');
  }, [onSpendGold]);

  const releaseShot = useCallback(() => {
    if (phaseRef.current !== 'aim' || !chargingRef.current) return;
    chargingRef.current = false;
    const cue = ballsRef.current[0];
    if (!cue) return;
    const speed = 150 + Math.max(0.12, powerRef.current) * 460;
    cue.vx = Math.cos(aimAngleRef.current) * speed;
    cue.vy = Math.sin(aimAngleRef.current) * speed;
    powerRef.current = 0;
    playTableSfx('clack');
    setShotsLeft((s) => Math.max(0, s - 1));
    setPhase('rolling');
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let prevA = true;
    let prevB = true;

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - lastTs) / 1000);
      lastTs = now;

      // Gamepad poll
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      let padLeft = false;
      let padRight = false;
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const axX = pad.axes[0] ?? 0;
        padLeft = Boolean(pad.buttons[14]?.pressed) || axX < -0.25;
        padRight = Boolean(pad.buttons[15]?.pressed) || axX > 0.25;

        if (bNow && !prevB) {
          onClose();
        } else if (phaseRef.current === 'ready' || phaseRef.current === 'done') {
          if (aNow && !prevA) startMatch();
        } else if (phaseRef.current === 'aim') {
          if (aNow && !prevA) {
            chargingRef.current = true;
            powerRef.current = 0.08;
            powerDirRef.current = 1;
          } else if (!aNow && prevA && chargingRef.current) {
            releaseShot();
          }
        }
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }

      if (phaseRef.current === 'aim') {
        if (keysRef.current.left || padLeft) aimAngleRef.current -= dt * 1.9;
        if (keysRef.current.right || padRight) aimAngleRef.current += dt * 1.9;
        if (chargingRef.current) {
          powerRef.current += dt * 1.35 * powerDirRef.current;
          if (powerRef.current >= 1) {
            powerRef.current = 1;
            powerDirRef.current = -1;
          } else if (powerRef.current <= 0.1) {
            powerRef.current = 0.1;
            powerDirRef.current = 1;
          }
        }
      }

      // Physics step
      if (phaseRef.current === 'rolling') {
        const balls = ballsRef.current;
        const substeps = 2;
        const subDt = dt / substeps;
        for (let step = 0; step < substeps; step++) {
          for (const b of balls) {
            if (b.sunk) continue;
            b.x += b.vx * subDt;
            b.y += b.vy * subDt;
            const drag = Math.pow(0.986, subDt * 60);
            b.vx *= drag;
            b.vy *= drag;
            if (Math.hypot(b.vx, b.vy) < 7) {
              b.vx = 0;
              b.vy = 0;
            }
            // Wall cushions
            const minX = POOL_RAIL + BALL_R;
            const maxX = POOL_W - POOL_RAIL - BALL_R;
            const minY = POOL_RAIL + BALL_R;
            const maxY = POOL_H - POOL_RAIL - BALL_R;
            if (b.x < minX) {
              b.x = minX;
              b.vx = Math.abs(b.vx) * 0.85;
              playTableSfx('thud');
            } else if (b.x > maxX) {
              b.x = maxX;
              b.vx = -Math.abs(b.vx) * 0.85;
              playTableSfx('thud');
            }
            if (b.y < minY) {
              b.y = minY;
              b.vy = Math.abs(b.vy) * 0.85;
              playTableSfx('thud');
            } else if (b.y > maxY) {
              b.y = maxY;
              b.vy = -Math.abs(b.vy) * 0.85;
              playTableSfx('thud');
            }

            // Pockets
            for (const p of POCKETS) {
              if (Math.hypot(b.x - p.x, b.y - p.y) < 13.5) {
                if (b.isCue) {
                  // Scratch: respawn cue ball cleanly
                  b.x = 112;
                  b.y = POOL_H / 2;
                  b.vx = 0;
                  b.vy = 0;
                  playTableSfx('lose');
                } else {
                  b.sunk = true;
                  b.vx = 0;
                  b.vy = 0;
                  playTableSfx('pocket');
                }
                break;
              }
            }
          }

          // Elastic ball-ball collisions
          for (let i = 0; i < balls.length; i++) {
            const a = balls[i];
            if (a.sunk) continue;
            for (let j = i + 1; j < balls.length; j++) {
              const b = balls[j];
              if (b.sunk) continue;
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const dist = Math.hypot(dx, dy);
              const minDist = BALL_R * 2;
              if (dist > 0.001 && dist < minDist) {
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = (minDist - dist) / 2;
                a.x -= nx * overlap;
                a.y -= ny * overlap;
                b.x += nx * overlap;
                b.y += ny * overlap;
                const rvx = a.vx - b.vx;
                const rvy = a.vy - b.vy;
                const velAlongNormal = rvx * nx + rvy * ny;
                if (velAlongNormal > 0) {
                  const impulse = velAlongNormal * 0.94;
                  a.vx -= impulse * nx;
                  a.vy -= impulse * ny;
                  b.vx += impulse * nx;
                  b.vy += impulse * ny;
                  playTableSfx('clack');
                }
              }
            }
          }
        }

        const moving = balls.some((b) => !b.sunk && (Math.abs(b.vx) > 0.5 || Math.abs(b.vy) > 0.5));
        const sunkNow = balls.filter((b) => !b.isCue && b.sunk).length;
        setSunkCount(sunkNow);

        if (!moving) {
          if (sunkNow >= 5 || shotsLeftRef.current <= 0) {
            finishMatch(sunkNow);
          } else {
            setPhase('aim');
          }
        }
      }

      // Render Pool Table
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Mahogany rail
          ctx.fillStyle = '#3E2723';
          ctx.fillRect(0, 0, POOL_W, POOL_H);
          ctx.strokeStyle = '#D9B45B';
          ctx.lineWidth = 2;
          ctx.strokeRect(2, 2, POOL_W - 4, POOL_H - 4);
          // Classic felt green
          ctx.fillStyle = '#0F5132';
          ctx.fillRect(POOL_RAIL, POOL_RAIL, POOL_W - POOL_RAIL * 2, POOL_H - POOL_RAIL * 2);
          // Subtle baulk line
          ctx.strokeStyle = 'rgba(239,228,206,0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(112, POOL_RAIL);
          ctx.lineTo(112, POOL_H - POOL_RAIL);
          ctx.stroke();

          // 6 Pockets
          for (const p of POCKETS) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
            ctx.fillStyle = '#0B0D0C';
            ctx.fill();
            ctx.strokeStyle = '#8A6B36';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          // Balls
          for (const b of ballsRef.current) {
            if (b.sunk) continue;
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath();
            ctx.arc(b.x + 2, b.y + 2, BALL_R, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = b.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath();
            ctx.arc(b.x - 2.5, b.y - 2.5, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Aim guide & cue stick
          const cue = ballsRef.current[0];
          if (phaseRef.current === 'aim' && cue && !cue.sunk) {
            const ang = aimAngleRef.current;
            ctx.strokeStyle = 'rgba(239,228,206,0.55)';
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(cue.x, cue.y);
            ctx.lineTo(cue.x + Math.cos(ang) * 95, cue.y + Math.sin(ang) * 95);
            ctx.stroke();
            ctx.setLineDash([]);

            // Wooden cue stick pulling back with power
            const pullback = 14 + powerRef.current * 28;
            ctx.strokeStyle = '#DFC08B';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cue.x - Math.cos(ang) * pullback, cue.y - Math.sin(ang) * pullback);
            ctx.lineTo(
              cue.x - Math.cos(ang) * (pullback + 68),
              cue.y - Math.sin(ang) * (pullback + 68),
            );
            ctx.stroke();

            // Power meter bar along bottom rail
            if (chargingRef.current) {
              ctx.fillStyle = '#181412';
              ctx.fillRect(POOL_W / 2 - 60, POOL_H - 14, 120, 8);
              ctx.fillStyle =
                powerRef.current > 0.78
                  ? '#E05252'
                  : powerRef.current > 0.45
                  ? '#D9B45B'
                  : '#5AD18D';
              ctx.fillRect(POOL_W / 2 - 58, POOL_H - 12, Math.round(116 * powerRef.current), 4);
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishMatch, onClose, releaseShot, startMatch]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
      } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        if (phaseRef.current === 'ready' || phaseRef.current === 'done') {
          startMatch();
        } else if (phaseRef.current === 'aim') {
          chargingRef.current = true;
          powerRef.current = 0.1;
          powerDirRef.current = 1;
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      if (e.key === ' ' || e.key === 'Enter') {
        if (chargingRef.current) releaseShot();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onClose, releaseShot, startMatch]);

  const handlePointerAim = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'aim') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * POOL_W;
    const my = ((e.clientY - rect.top) / rect.height) * POOL_H;
    const cue = ballsRef.current[0];
    if (!cue) return;
    aimAngleRef.current = Math.atan2(my - cue.y, mx - cue.x);
  };

  return (
    <div className="flex flex-col gap-2.5 items-center">
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs">
        <span className="text-[#9FE6C5]">
          {language === 'pt-BR' ? `Encaçapadas: ${sunkCount}/5` : `Pocketed: ${sunkCount}/5`}
        </span>
        <span className="text-[#D9B45B]">
          {language === 'pt-BR' ? `Tacadas: ${shotsLeft}` : `Shots Left: ${shotsLeft}`}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={POOL_W}
        height={POOL_H}
        onPointerMove={handlePointerAim}
        onPointerDown={(e) => {
          handlePointerAim(e);
          if (phase === 'aim') {
            chargingRef.current = true;
            powerRef.current = 0.12;
            powerDirRef.current = 1;
          } else if (phase === 'ready' || phase === 'done') {
            startMatch();
          }
        }}
        onPointerUp={() => {
          if (chargingRef.current) releaseShot();
        }}
        className="w-full max-w-[440px] h-auto border-2 border-[#D9B45B] cursor-crosshair block touch-none"
      />

      {phase === 'done' && (
        <div className="w-full bg-[#162C25] border border-[#2E7D60] p-2 text-center font-pixel text-[11px] text-[#9FE6C5]">
          {resultText}
        </div>
      )}

      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'LS / Setas / Mouse: Mirar · Segure e solte [A] / [Espaço] / Clique para dosar força.'
            : 'LS / Arrows / Mouse: Aim · Hold & release [A] / [Space] / Click to set shot power.'}
        </p>
        {(phase === 'ready' || phase === 'done') && (
          <button
            type="button"
            disabled={gold < POOL_BET}
            onClick={startMatch}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= POOL_BET
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {gold < POOL_BET
                ? language === 'pt-BR'
                  ? `Precisa de ${POOL_BET}g`
                  : `Need ${POOL_BET}g`
                : language === 'pt-BR'
                ? `[A] Jogar (${POOL_BET}g)`
                : `[A] Play (${POOL_BET}g)`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3) CINZAVERDE 5-CARD DRAW POKER (25g bet · Hold & Draw)
 * ============================================================================ */

const POKER_BET = 25;

type Suit = '♠' | '♥' | '♦' | '♣';
interface PlayingCard {
  rank: number; // 2..14 (11=J, 12=Q, 13=K, 14=A)
  suit: Suit;
}

const SUITS: readonly Suit[] = ['♠', '♥', '♦', '♣'];
function rankLabel(rank: number): string {
  if (rank === 14) return 'A';
  if (rank === 13) return 'K';
  if (rank === 12) return 'Q';
  if (rank === 11) return 'J';
  return String(rank);
}

function createShuffledDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  for (const suit of SUITS) {
    for (let rank = 2; rank <= 14; rank++) {
      deck.push({ rank, suit });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

function evaluatePokerHand(
  hand: PlayingCard[],
  language: Language,
): { mult: number; name: string } {
  const counts = new Map<number, number>();
  for (const c of hand) counts.set(c.rank, (counts.get(c.rank) ?? 0) + 1);
  const freq = Array.from(counts.values()).sort((a, b) => b - a);
  const isFlush = hand.every((c) => c.suit === hand[0].suit);
  const sortedRanks = hand.map((c) => c.rank).sort((a, b) => a - b);
  const isNormalStraight =
    counts.size === 5 && sortedRanks[4] - sortedRanks[0] === 4;
  const isWheelStraight =
    counts.size === 5 &&
    sortedRanks[0] === 2 &&
    sortedRanks[1] === 3 &&
    sortedRanks[2] === 4 &&
    sortedRanks[3] === 5 &&
    sortedRanks[4] === 14;
  const isStraight = isNormalStraight || isWheelStraight;

  if (isStraight && isFlush) {
    return { mult: 20, name: language === 'pt-BR' ? 'Straight Flush (20×)' : 'Straight Flush (20×)' };
  }
  if (freq[0] === 4) {
    return { mult: 15, name: language === 'pt-BR' ? 'Quadra (15×)' : 'Four of a Kind (15×)' };
  }
  if (freq[0] === 3 && freq[1] === 2) {
    return { mult: 10, name: language === 'pt-BR' ? 'Full House (10×)' : 'Full House (10×)' };
  }
  if (isFlush) {
    return { mult: 6, name: language === 'pt-BR' ? 'Flush (6×)' : 'Flush (6×)' };
  }
  if (isStraight) {
    return { mult: 5, name: language === 'pt-BR' ? 'Sequência (5×)' : 'Straight (5×)' };
  }
  if (freq[0] === 3) {
    return { mult: 3, name: language === 'pt-BR' ? 'Trinca (3×)' : 'Three of a Kind (3×)' };
  }
  if (freq[0] === 2 && freq[1] === 2) {
    return { mult: 2, name: language === 'pt-BR' ? 'Dois Pares (2×)' : 'Two Pair (2×)' };
  }
  if (freq[0] === 2) {
    const pairRank = Array.from(counts.entries()).find(([, c]) => c === 2)?.[0] ?? 0;
    if (pairRank >= 11) {
      return {
        mult: 1,
        name: language === 'pt-BR' ? 'Par Alto J+ (1×)' : 'High Pair J+ (1×)',
      };
    }
  }
  return { mult: 0, name: language === 'pt-BR' ? 'Sem Combinação' : 'No Winning Hand' };
}

function TavernPokerView({
  gold,
  language,
  onClose,
  onSpendGold,
  onGrantReward,
}: Omit<TavernMinigamesModalProps, 'game'>) {
  const [phase, setPhase] = useState<'ready' | 'hold' | 'done'>('ready');
  const [hand, setHand] = useState<PlayingCard[]>([]);
  const [held, setHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [cursor, setCursor] = useState(0);
  const [outcome, setOutcome] = useState<{ name: string; payout: number } | null>(null);
  const deckRef = useRef<PlayingCard[]>([]);

  const stateRef = useRef({ phase, cursor, hand, held });
  stateRef.current = { phase, cursor, hand, held };

  const dealHand = useCallback(() => {
    if (!onSpendGold(POKER_BET)) return;
    const deck = createShuffledDeck();
    const initial = deck.splice(0, 5);
    deckRef.current = deck;
    setHand(initial);
    setHeld([false, false, false, false, false]);
    setCursor(0);
    setOutcome(null);
    setPhase('hold');
    playTableSfx('card');
  }, [onSpendGold]);

  const toggleHold = useCallback((idx: number) => {
    if (stateRef.current.phase !== 'hold') return;
    setHeld((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    playTableSfx('card');
  }, []);

  const drawCards = useCallback(() => {
    if (stateRef.current.phase !== 'hold') return;
    const deck = [...deckRef.current];
    const nextHand = stateRef.current.hand.map((card, idx) =>
      stateRef.current.held[idx] ? card : deck.shift() ?? card,
    );
    deckRef.current = deck;
    setHand(nextHand);
    const evalRes = evaluatePokerHand(nextHand, language);
    const payout = evalRes.mult * POKER_BET;
    setOutcome({ name: evalRes.name, payout });
    setPhase('done');
    if (payout > 0) playTableSfx('win');
    else playTableSfx('lose');
    const xp = payout > 0 ? 12 : 4;
    const toast =
      language === 'pt-BR'
        ? `Pôquer: ${evalRes.name} · +${payout}g`
        : `Poker: ${evalRes.name} · +${payout}g`;
    onGrantReward({ goldDelta: payout, dexterityXp: xp, summaryToast: toast });
  }, [language, onGrantReward]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setCursor((c) => (c + 4) % 5);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setCursor((c) => (c + 1) % 5);
      } else if (e.key === ' ') {
        e.preventDefault();
        if (stateRef.current.phase === 'hold') toggleHold(stateRef.current.cursor);
        else dealHand();
      } else if (e.key === 'x' || e.key === 'X' || e.key === 'Enter') {
        e.preventDefault();
        if (stateRef.current.phase === 'hold') drawCards();
        else dealHand();
      }
    };
    window.addEventListener('keydown', onKey);

    let rafId = 0;
    let prevA = true;
    let prevB = true;
    let prevX = true;
    let lastNav = 0;

    const poll = (now: number) => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const xNow = Boolean(pad.buttons[2]?.pressed);
        const axX = pad.axes[0] ?? 0;
        const left = Boolean(pad.buttons[14]?.pressed) || axX < -0.55;
        const right = Boolean(pad.buttons[15]?.pressed) || axX > 0.55;

        if (now - lastNav > 180) {
          if (left) {
            setCursor((c) => (c + 4) % 5);
            lastNav = now;
          } else if (right) {
            setCursor((c) => (c + 1) % 5);
            lastNav = now;
          }
        }
        if (bNow && !prevB) onClose();
        else if (aNow && !prevA) {
          if (stateRef.current.phase === 'hold') toggleHold(stateRef.current.cursor);
          else dealHand();
        } else if (xNow && !prevX && stateRef.current.phase === 'hold') {
          drawCards();
        }
        prevA = aNow;
        prevB = bNow;
        prevX = xNow;
      } else {
        prevA = false;
        prevB = false;
        prevX = false;
      }
      rafId = requestAnimationFrame(poll);
    };
    rafId = requestAnimationFrame(poll);

    return () => {
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(rafId);
    };
  }, [dealHand, drawCards, onClose, toggleHold]);

  return (
    <div className="flex flex-col gap-2.5">
      {/* Payout Reference Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-[#1D1816] border border-[#4A3528] p-1.5 font-pixel text-[9px] text-center">
        {[
          { pt: 'Par J+ · 1×', en: 'Pair J+ · 1×' },
          { pt: '2 Pares · 2×', en: '2 Pair · 2×' },
          { pt: 'Trinca · 3×', en: '3 Kind · 3×' },
          { pt: 'Seq. · 5×', en: 'Straight · 5×' },
          { pt: 'Flush · 6×', en: 'Flush · 6×' },
          { pt: 'Full · 10×', en: 'Full H. · 10×' },
        ].map((item) => (
          <span key={item.en} className="text-[#D9B45B] bg-[#241E1C] py-0.5 px-1 border border-[#4A3528]/70">
            {language === 'pt-BR' ? item.pt : item.en}
          </span>
        ))}
      </div>

      {/* Green Felt Card Table */}
      <div className="bg-[#0F5132] border-4 border-[#3E2723] p-3 flex flex-col items-center gap-3 shadow-inner">
        <div className="grid grid-cols-5 gap-2 w-full max-w-[440px]">
          {Array.from({ length: 5 }).map((_, idx) => {
            const card = hand[idx];
            const isRed = card && (card.suit === '♥' || card.suit === '♦');
            const isSelected = phase === 'hold' && cursor === idx;
            const isHeld = held[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setCursor(idx);
                  toggleHold(idx);
                }}
                className={`relative aspect-[2/3] flex flex-col items-center justify-between p-1.5 border-2 transition-transform cursor-pointer ${
                  card
                    ? 'bg-[#FBF6EA]'
                    : 'bg-[#2B3E52] border-[#D9B45B]/60'
                } ${
                  isSelected
                    ? 'border-[#D9B45B] -translate-y-1.5 shadow-lg'
                    : isHeld
                    ? 'border-[#7CE8A5]'
                    : 'border-[#3E2723]'
                }`}
              >
                {isHeld && phase === 'hold' && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#D9B45B] text-[#241E1C] font-pixel font-bold text-[8px] px-1.5 py-0.5 whitespace-nowrap">
                    {language === 'pt-BR' ? 'SEGURAR' : 'HOLD'}
                  </span>
                )}
                {card ? (
                  <>
                    <span
                      className={`self-start font-gothic font-bold text-xs sm:text-sm leading-none ${
                        isRed ? 'text-[#B82222]' : 'text-[#18181B]'
                      }`}
                    >
                      {rankLabel(card.rank)}
                    </span>
                    <span
                      className={`text-xl sm:text-2xl leading-none ${
                        isRed ? 'text-[#B82222]' : 'text-[#18181B]'
                      }`}
                    >
                      {card.suit}
                    </span>
                    <span
                      className={`self-end font-gothic font-bold text-xs sm:text-sm leading-none ${
                        isRed ? 'text-[#B82222]' : 'text-[#18181B]'
                      }`}
                    >
                      {rankLabel(card.rank)}
                    </span>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center border border-[#D9B45B]/40">
                    <Sparkles className="w-4 h-4 text-[#D9B45B]/70" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {outcome && (
          <div className="bg-[#181412]/90 border border-[#D9B45B] px-3 py-1.5 font-gothic font-bold text-xs sm:text-sm text-[#EFE4CE] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#D9B45B]" />
            <span>
              {outcome.name} ·{' '}
              <span className={outcome.payout > 0 ? 'text-[#7CE8A5]' : 'text-[#EFE4CE]/60'}>
                +{outcome.payout}g
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {phase === 'hold'
            ? language === 'pt-BR'
              ? 'D-Pad/Setas: Escolher Carta · [A]/Espaço/Clique: Segurar · [X]/Enter: Trocar Cartas'
              : 'D-Pad/Arrows: Select Card · [A]/Space/Click: Hold · [X]/Enter: Draw New Cards'
            : language === 'pt-BR'
            ? `Aposta fixa de ${POKER_BET}g · Pôquer de 5 Cartas (Draw)`
            : `Fixed ${POKER_BET}g bet · 5-Card Draw Video Poker`}
        </span>

        {phase === 'hold' ? (
          <button
            type="button"
            onClick={drawCards}
            className="parchment-cta px-3.5 py-1.5 font-gothic font-bold text-xs cursor-pointer"
          >
            {language === 'pt-BR' ? '[X] Trocar & Revelar!' : '[X] Draw & Reveal!'}
          </button>
        ) : (
          <button
            type="button"
            disabled={gold < POKER_BET}
            onClick={dealHand}
            className={`px-3.5 py-1.5 font-gothic font-bold text-xs border ${
              gold >= POKER_BET
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            {gold < POKER_BET
              ? language === 'pt-BR'
                ? `Precisa de ${POKER_BET}g`
                : `Need ${POKER_BET}g`
              : language === 'pt-BR'
              ? `[A] Dar Cartas (${POKER_BET}g)`
              : `[A] Deal Hand (${POKER_BET}g)`}
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * TAVERN MINIGAMES MODAL SHELL
 * ============================================================================ */

export function TavernMinigamesModal({
  game,
  gold,
  language,
  onClose,
  onSpendGold,
  onGrantReward,
}: TavernMinigamesModalProps) {
  const titles: Record<TavernGameKind, Record<Language, string>> = {
    tavern_darts: { 'pt-BR': 'Taberna · Lançamento de Dardos', en: 'Tavern · Darts Board' },
    tavern_pool: { 'pt-BR': 'Taberna · Mesa de Sinuca / Bilhar', en: 'Tavern · Pool & Billiards' },
    tavern_poker: { 'pt-BR': 'Taberna · Pôquer de Cinzaverde', en: 'Tavern · Cinzaverde Poker' },
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titles[game][language]}
      className="pointer-events-auto relative flex-1 flex items-center justify-center px-3"
    >
      <div className="pointer-events-none fixed inset-0 bg-[#140E0C]/78" aria-hidden="true" />
      <section className="relative z-10 parchment-frame w-full max-w-[600px] p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#4A3528] pb-2">
          <div>
            <h2 className="font-gothic font-bold text-sm sm:text-base text-[#EFE4CE]">
              {titles[game][language]}
            </h2>
            <p className="font-pixel text-[10px] text-[#D9B45B] flex items-center gap-1.5">
              <Coins className="w-3 h-3" aria-hidden="true" />
              <span>
                {language === 'pt-BR'
                  ? `Seu Ouro: ${gold}g · O Lampião Torto`
                  : `Your Gold: ${gold}g · The Crooked Lantern`}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer p-1 bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#D9B45B] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {game === 'tavern_darts' && (
          <TavernDartsView
            gold={gold}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantReward={onGrantReward}
          />
        )}
        {game === 'tavern_pool' && (
          <TavernPoolView
            gold={gold}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantReward={onGrantReward}
          />
        )}
        {game === 'tavern_poker' && (
          <TavernPokerView
            gold={gold}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantReward={onGrantReward}
          />
        )}
      </section>
    </div>
  );
}
