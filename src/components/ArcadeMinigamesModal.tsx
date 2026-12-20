import { useCallback, useEffect, useRef, useState } from 'react';
import { Coins, Gift, RotateCcw, Sparkles, Ticket, Trophy, X } from 'lucide-react';
import { getLoadedAssetUrl } from '../assetManager';
import { PlushieDef, PlushieItemId, rollRandomPlushie } from '../data/plushies';
import { ARCADE_PRIZE_CATALOG, FurnitureId } from '../data/shops';
import { ARCADE_CARD_TARGET_BY_GAME, LEGEND_CARDS_CATALOG } from '../game/cards';
import { Language } from '../game/config';
import { ItemId } from '../game/farming';

export type ArcadeStationKind =
  | 'arcade_shooter'
  | 'arcade_snake'
  | 'arcade_breakout'
  | 'arcade_fishing'
  | 'arcade_racing'
  | 'arcade_memory'
  | 'arcade_claw'
  | 'arcade_prizes';

export interface ArcadeRewardEvent {
  ticketsEarned: number;
  bonusItemId?: ItemId;
  bonusFurnitureId?: FurnitureId;
  summaryToast: string;
}

interface ArcadeMinigamesModalProps {
  station: ArcadeStationKind;
  gold: number;
  tickets: number;
  ownedFurniture: FurnitureId[];
  unlockedPlushieIds: PlushieItemId[];
  arcadeHighScores: Record<string, number>;
  unlockedCardIds: number[];
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantArcadeReward: (reward: ArcadeRewardEvent) => void;
  onRecordArcadeScore: (gameId: string, score: number) => void;
  onGrantPlushie: (plushieId: PlushieItemId, rollNumber: number) => void;
  onRedeemPrize: (prizeId: string) => void;
}

const ARCADE_COIN_COST = 100;

// Retro Chiptune Web Audio SFX
function playArcadeSfx(
  type: 'pew' | 'hit' | 'eat' | 'claw' | 'win' | 'over' | 'tone0' | 'tone1' | 'tone2' | 'tone3'
): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'pew') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(105, now + 0.08);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.095);
    } else if (type === 'eat') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(460, now);
      osc.frequency.setValueAtTime(680, now + 0.05);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'claw') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(520, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === 'win') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.07);
      osc.frequency.setValueAtTime(784, now + 0.14);
      osc.frequency.setValueAtTime(1046, now + 0.21);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.start(now);
      osc.stop(now + 0.38);
    } else if (type.startsWith('tone')) {
      const freqs = [330, 440, 554, 659];
      const idx = Number(type.slice(4)) || 0;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freqs[idx] ?? 440, now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(90, now + 0.25);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.start(now);
      osc.stop(now + 0.28);
    }
    setTimeout(() => {
      void ctx.close();
    }, 450);
  } catch {
    // Ignore audio context block
  }
}

/* ============================================================================
 * 1) CHUVA DE METEOROS (Left-Back Orange Cabinet) — Space Shooter (1g)
 * ============================================================================ */

const SHOOTER_W = 360;
const SHOOTER_H = 224;

interface ShooterBullet {
  x: number;
  y: number;
}
interface ShooterEnemy {
  x: number;
  y: number;
  vy: number;
  kind: 'meteor' | 'comet' | 'star';
  pts: number;
}

function ArcadeShooterView({
  gold,
  highScore,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
  onRecordArcadeScore,
}: {
  gold: number;
  highScore: number;
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantArcadeReward: (reward: ArcadeRewardEvent) => void;
  onRecordArcadeScore: (gameId: string, score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [ticketsWon, setTicketsWon] = useState(0);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const shipXRef = useRef(SHOOTER_W / 2);
  const bulletsRef = useRef<ShooterBullet[]>([]);
  const enemiesRef = useRef<ShooterEnemy[]>([]);
  const scoreRef = useRef(0);
  const timerRef = useRef(30);
  const spawnCdRef = useRef(0.3);
  const fireCdRef = useRef(0);
  const keysRef = useRef({ left: false, right: false, fire: false });

  const startGame = useCallback(() => {
    if (!onSpendGold(ARCADE_COIN_COST)) return;
    shipXRef.current = SHOOTER_W / 2;
    bulletsRef.current = [];
    enemiesRef.current = [];
    scoreRef.current = 0;
    timerRef.current = 30;
    spawnCdRef.current = 0.22;
    fireCdRef.current = 0;
    setScore(0);
    setTimeLeft(30);
    setTicketsWon(0);
    setPhase('playing');
  }, [onSpendGold]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let prevA = true;
    let prevB = true;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      let padLeft = false;
      let padRight = false;
      let padFire = false;
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const axX = pad.axes[0] ?? 0;
        padLeft = Boolean(pad.buttons[14]?.pressed) || axX < -0.25;
        padRight = Boolean(pad.buttons[15]?.pressed) || axX > 0.25;
        padFire = aNow || Boolean(pad.buttons[2]?.pressed);
        if (bNow && !prevB) onClose();
        else if ((phaseRef.current === 'ready' || phaseRef.current === 'done') && aNow && !prevA) {
          startGame();
        }
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }

      if (phaseRef.current === 'playing') {
        timerRef.current = Math.max(0, timerRef.current - dt);
        setTimeLeft(Math.ceil(timerRef.current));

        if (keysRef.current.left || padLeft) shipXRef.current -= 220 * dt;
        if (keysRef.current.right || padRight) shipXRef.current += 220 * dt;
        shipXRef.current = Math.max(18, Math.min(SHOOTER_W - 18, shipXRef.current));

        fireCdRef.current = Math.max(0, fireCdRef.current - dt);
        if ((keysRef.current.fire || padFire) && fireCdRef.current <= 0) {
          bulletsRef.current.push({ x: shipXRef.current, y: SHOOTER_H - 28 });
          fireCdRef.current = 0.16;
          playArcadeSfx('pew');
        }

        spawnCdRef.current -= dt;
        if (spawnCdRef.current <= 0) {
          const r = Math.random();
          const kind: ShooterEnemy['kind'] = r < 0.56 ? 'meteor' : r < 0.86 ? 'comet' : 'star';
          enemiesRef.current.push({
            x: 24 + Math.random() * (SHOOTER_W - 48),
            y: -12,
            vy: kind === 'star' ? 98 : kind === 'comet' ? 74 : 56,
            kind,
            pts: kind === 'star' ? 40 : kind === 'comet' ? 20 : 10,
          });
          spawnCdRef.current = 0.36 + Math.random() * 0.28;
        }

        bulletsRef.current = bulletsRef.current
          .map((b) => ({ x: b.x, y: b.y - 300 * dt }))
          .filter((b) => b.y > -8);

        const alive: ShooterEnemy[] = [];
        for (const en of enemiesRef.current) {
          en.y += en.vy * dt;
          if (en.kind === 'comet') en.x += Math.sin(now / 240 + en.y * 0.05) * 44 * dt;
          if (en.y > SHOOTER_H + 14) continue;
          let hit = false;
          for (let bi = bulletsRef.current.length - 1; bi >= 0; bi--) {
            const b = bulletsRef.current[bi];
            if (Math.abs(b.x - en.x) < 15 && Math.abs(b.y - en.y) < 14) {
              bulletsRef.current.splice(bi, 1);
              hit = true;
              scoreRef.current += en.pts;
              setScore(scoreRef.current);
              playArcadeSfx('hit');
              break;
            }
          }
          if (!hit) alive.push(en);
        }
        enemiesRef.current = alive;

        if (timerRef.current <= 0) {
          const earned = Math.max(6, Math.floor(scoreRef.current / 12));
          setTicketsWon(earned);
          setPhase('done');
          playArcadeSfx('win');
          onRecordArcadeScore('arcade_shooter', scoreRef.current);
          const msg =
            language === 'pt-BR'
              ? `Chuva de Meteoros: ${scoreRef.current} pts · +${earned} Tickets!`
              : `Meteor Shower: ${scoreRef.current} pts · +${earned} Tickets!`;
          onGrantArcadeReward({ ticketsEarned: earned, summaryToast: msg });
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#0D1322';
          ctx.fillRect(0, 0, SHOOTER_W, SHOOTER_H);
          ctx.fillStyle = 'rgba(247, 201, 72, 0.35)';
          for (let i = 0; i < 28; i++) {
            const sx = (i * 53 + 17) % SHOOTER_W;
            const sy = (i * 37 + Math.floor(now * 0.04)) % SHOOTER_H;
            ctx.fillRect(sx, sy, 2, 2);
          }

          ctx.fillStyle = '#7CE8A5';
          for (const b of bulletsRef.current) {
            ctx.fillRect(Math.round(b.x - 2), Math.round(b.y - 6), 4, 10);
          }

          for (const en of enemiesRef.current) {
            const ex = Math.round(en.x);
            const ey = Math.round(en.y);
            if (en.kind === 'meteor') {
              ctx.fillStyle = '#D97B48';
              ctx.fillRect(ex - 9, ey - 7, 18, 14);
              ctx.fillStyle = '#8F4422';
              ctx.fillRect(ex - 5, ey - 3, 5, 5);
              ctx.fillStyle = '#F7C948';
              ctx.fillRect(ex - 3, ey - 10, 6, 3);
            } else if (en.kind === 'comet') {
              ctx.fillStyle = '#56CFE1';
              ctx.fillRect(ex - 8, ey - 8, 16, 14);
              ctx.fillStyle = '#D6F8FF';
              ctx.fillRect(ex - 3, ey - 13, 6, 5);
            } else {
              ctx.fillStyle = '#F7C948';
              ctx.fillRect(ex - 10, ey - 4, 20, 8);
              ctx.fillRect(ex - 4, ey - 10, 8, 20);
              ctx.fillStyle = '#FFF7DC';
              ctx.fillRect(ex - 3, ey - 3, 6, 6);
            }
          }

          const sx = Math.round(shipXRef.current);
          const sy = SHOOTER_H - 18;
          ctx.fillStyle = '#E8A849';
          ctx.fillRect(sx - 3, sy - 10, 6, 12);
          ctx.fillStyle = '#EFE4CE';
          ctx.fillRect(sx - 12, sy - 2, 24, 6);
          ctx.fillStyle = '#56CFE1';
          ctx.fillRect(sx - 2, sy - 6, 4, 4);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [language, onClose, onGrantArcadeReward, onRecordArcadeScore, startGame]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (phaseRef.current !== 'playing') startGame();
        else keysRef.current.fire = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      else if (e.key === ' ' || e.key === 'Enter') keysRef.current.fire = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [onClose, startGame]);

  return (
    <div className="flex flex-col gap-2.5 items-center">
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs font-num tabular-nums">
        <span className="text-[#7CE8A5]">SCORE: {score}</span>
        <span className="text-[#EFE4CE]/80">HI: {Math.max(highScore, score)}</span>
        <span className="text-[#D9B45B]">
          {language === 'pt-BR' ? `TEMPO: ${timeLeft}s` : `TIME: ${timeLeft}s`}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={SHOOTER_W}
        height={SHOOTER_H}
        onPointerMove={(e) => {
          if (phase !== 'playing') return;
          const rect = e.currentTarget.getBoundingClientRect();
          shipXRef.current = Math.max(
            18,
            Math.min(SHOOTER_W - 18, ((e.clientX - rect.left) / rect.width) * SHOOTER_W)
          );
        }}
        onPointerDown={() => {
          if (phase === 'playing') keysRef.current.fire = true;
          else startGame();
        }}
        onPointerUp={() => {
          keysRef.current.fire = false;
        }}
        className="w-full max-w-[400px] h-auto border-2 border-[#E8A849] block pixel-canvas cursor-crosshair touch-none"
      />

      {phase === 'done' && (
        <div className="w-full bg-[#162C25] border border-[#2E7D60] p-2 text-center font-pixel text-xs text-[#9FE6C5]">
          {language === 'pt-BR'
            ? `Fim! ${score} pontos convertidos em +${ticketsWon} Tickets!`
            : `Finished! ${score} points converted into +${ticketsWon} Tickets!`}
        </div>
      )}

      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'Setas/Mouse: Mover · [Espaço]/[A]/Clique: Atirar (100g)'
            : 'Arrows/Mouse: Move · [Space]/[A]/Click: Fire (100g)'}
        </span>
        {phase !== 'playing' && (
          <button
            type="button"
            disabled={gold < ARCADE_COIN_COST}
            onClick={startGame}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= ARCADE_COIN_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'pt-BR' ? 'Inserir Ficha (100g)' : 'Insert Coin (100g)'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2) COBRA DA BRUMA (Left-Front Green Cabinet) — Retro Snake (100g)
 * ============================================================================ */

const GRID_W = 20;
const GRID_H = 13;
const CELL = 18;

function ArcadeSnakeView({
  gold,
  highScore,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
  onRecordArcadeScore,
}: {
  gold: number;
  highScore: number;
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantArcadeReward: (reward: ArcadeRewardEvent) => void;
  onRecordArcadeScore: (gameId: string, score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [ticketsWon, setTicketsWon] = useState(0);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const snakeRef = useRef<Array<{ x: number; y: number }>>([
    { x: 9, y: 6 },
    { x: 8, y: 6 },
    { x: 7, y: 6 },
  ]);
  const dirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const queuedDirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const foodRef = useRef<{ x: number; y: number; golden: boolean }>({ x: 14, y: 6, golden: false });
  const scoreRef = useRef(0);

  const spawnFood = useCallback((body: Array<{ x: number; y: number }>) => {
    for (let tries = 0; tries < 80; tries++) {
      const fx = Math.floor(Math.random() * GRID_W);
      const fy = Math.floor(Math.random() * GRID_H);
      if (!body.some((s) => s.x === fx && s.y === fy)) {
        foodRef.current = { x: fx, y: fy, golden: Math.random() < 0.22 };
        return;
      }
    }
  }, []);

  const startGame = useCallback(() => {
    if (!onSpendGold(ARCADE_COIN_COST)) return;
    const init = [
      { x: 9, y: 6 },
      { x: 8, y: 6 },
      { x: 7, y: 6 },
    ];
    snakeRef.current = init;
    dirRef.current = { x: 1, y: 0 };
    queuedDirRef.current = { x: 1, y: 0 };
    scoreRef.current = 0;
    spawnFood(init);
    setScore(0);
    setTicketsWon(0);
    setPhase('playing');
  }, [onSpendGold, spawnFood]);

  const setDir = useCallback((nx: number, ny: number) => {
    const cur = dirRef.current;
    if (cur.x === -nx && cur.y === -ny) return;
    queuedDirRef.current = { x: nx, y: ny };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let stepAcc = 0;
    let prevA = true;
    let prevB = true;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        if (bNow && !prevB) onClose();
        if (phaseRef.current === 'playing') {
          if (pad.buttons[12]?.pressed || axY < -0.5) setDir(0, -1);
          else if (pad.buttons[13]?.pressed || axY > 0.5) setDir(0, 1);
          else if (pad.buttons[14]?.pressed || axX < -0.5) setDir(-1, 0);
          else if (pad.buttons[15]?.pressed || axX > 0.5) setDir(1, 0);
        } else if (aNow && !prevA) {
          startGame();
        }
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }

      if (phaseRef.current === 'playing') {
        const stepInterval = Math.max(0.08, 0.14 - Math.floor(scoreRef.current / 30) * 0.004);
        stepAcc += dt;
        if (stepAcc >= stepInterval) {
          stepAcc -= stepInterval;
          dirRef.current = queuedDirRef.current;
          const body = snakeRef.current;
          const head = { x: body[0].x + dirRef.current.x, y: body[0].y + dirRef.current.y };

          const hitWall = head.x < 0 || head.x >= GRID_W || head.y < 0 || head.y >= GRID_H;
          const hitSelf = body.some((seg) => seg.x === head.x && seg.y === head.y);

          if (hitWall || hitSelf) {
            const earned = Math.max(4, Math.floor(scoreRef.current / 10));
            setTicketsWon(earned);
            setPhase('done');
            playArcadeSfx(scoreRef.current >= 40 ? 'win' : 'over');
            onRecordArcadeScore('arcade_snake', scoreRef.current);
            const msg =
              language === 'pt-BR'
                ? `Cobra da Bruma: ${scoreRef.current} pts · +${earned} Tickets!`
                : `Mist Serpent: ${scoreRef.current} pts · +${earned} Tickets!`;
            onGrantArcadeReward({ ticketsEarned: earned, summaryToast: msg });
          } else {
            const nextBody = [head, ...body];
            if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
              scoreRef.current += foodRef.current.golden ? 30 : 15;
              setScore(scoreRef.current);
              playArcadeSfx('eat');
              spawnFood(nextBody);
            } else {
              nextBody.pop();
            }
            snakeRef.current = nextBody;
          }
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#0F1F18';
          ctx.fillRect(0, 0, GRID_W * CELL, GRID_H * CELL);
          ctx.strokeStyle = 'rgba(124, 232, 165, 0.08)';
          ctx.lineWidth = 1;
          for (let gx = 0; gx <= GRID_W; gx++) {
            ctx.beginPath();
            ctx.moveTo(gx * CELL, 0);
            ctx.lineTo(gx * CELL, GRID_H * CELL);
            ctx.stroke();
          }
          for (let gy = 0; gy <= GRID_H; gy++) {
            ctx.beginPath();
            ctx.moveTo(0, gy * CELL);
            ctx.lineTo(GRID_W * CELL, gy * CELL);
            ctx.stroke();
          }
          const f = foodRef.current;
          ctx.fillStyle = f.golden ? '#F7C948' : '#E39CF7';
          ctx.fillRect(f.x * CELL + 3, f.y * CELL + 5, CELL - 6, CELL - 8);
          ctx.fillStyle = '#52D17A';
          ctx.fillRect(f.x * CELL + 6, f.y * CELL + 2, 6, 4);

          snakeRef.current.forEach((seg, idx) => {
            ctx.fillStyle = idx === 0 ? '#9FE6C5' : idx % 2 === 0 ? '#42B883' : '#2E8F64';
            ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
            if (idx === 0) {
              ctx.fillStyle = '#0F1F18';
              ctx.fillRect(seg.x * CELL + 4, seg.y * CELL + 4, 3, 3);
              ctx.fillRect(seg.x * CELL + 11, seg.y * CELL + 4, 3, 3);
            }
          });
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [language, onClose, onGrantArcadeReward, onRecordArcadeScore, setDir, spawnFood, startGame]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setDir(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setDir(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setDir(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setDir(1, 0);
      } else if ((e.key === ' ' || e.key === 'Enter') && phaseRef.current !== 'playing') {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, [onClose, setDir, startGame]);

  return (
    <div className="flex flex-col gap-2.5 items-center">
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs font-num tabular-nums">
        <span className="text-[#7CE8A5]">SCORE: {score}</span>
        <span className="text-[#D9B45B]">HI: {Math.max(highScore, score)}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={GRID_W * CELL}
        height={GRID_H * CELL}
        className="w-full max-w-[390px] h-auto border-2 border-[#42B883] block pixel-canvas"
      />
      {phase === 'done' && (
        <div className="w-full bg-[#162C25] border border-[#2E7D60] p-2 text-center font-pixel text-xs text-[#9FE6C5]">
          {language === 'pt-BR'
            ? `Fim de jogo! ${score} pontos · +${ticketsWon} Tickets!`
            : `Game over! ${score} points · +${ticketsWon} Tickets!`}
        </div>
      )}
      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'WASD / Setas / D-Pad: Guiar Cobra da Bruma (100g)'
            : 'WASD / Arrows / D-Pad: Steer Mist Serpent (100g)'}
        </span>
        {phase !== 'playing' && (
          <button
            type="button"
            disabled={gold < ARCADE_COIN_COST}
            onClick={startGame}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= ARCADE_COIN_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'pt-BR' ? 'Inserir Ficha (100g)' : 'Insert Coin (100g)'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3) QUEBRA-BLOCOS ARCANO (Back 1 Green Cabinet) — Breakout (100g)
 * ============================================================================ */

const BRK_W = 360;
const BRK_H = 224;

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  alive: boolean;
}

function makeBricks(): Brick[] {
  const rows = ['#E39CF7', '#56CFE1', '#3FE0A0', '#E8A849'];
  const bricks: Brick[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      bricks.push({
        x: 16 + c * 42,
        y: 22 + r * 18,
        w: 36,
        h: 12,
        color: rows[r],
        alive: true,
      });
    }
  }
  return bricks;
}

function ArcadeBreakoutView({
  gold,
  highScore,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
  onRecordArcadeScore,
}: {
  gold: number;
  highScore: number;
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantArcadeReward: (reward: ArcadeRewardEvent) => void;
  onRecordArcadeScore: (gameId: string, score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [ticketsWon, setTicketsWon] = useState(0);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const paddleXRef = useRef(BRK_W / 2);
  const ballRef = useRef({ x: BRK_W / 2, y: 170, vx: 135, vy: -145 });
  const bricksRef = useRef<Brick[]>(makeBricks());
  const scoreRef = useRef(0);
  const keysRef = useRef({ left: false, right: false });

  const finishGame = useCallback(
    (cleared: boolean) => {
      if (cleared) scoreRef.current += 100;
      const finalScore = scoreRef.current;
      const earned = Math.max(5, Math.floor(finalScore / 15));
      setScore(finalScore);
      setTicketsWon(earned);
      setPhase('done');
      playArcadeSfx(cleared ? 'win' : 'over');
      onRecordArcadeScore('arcade_breakout', finalScore);
      onGrantArcadeReward({
        ticketsEarned: earned,
        summaryToast:
          language === 'pt-BR'
            ? `Quebra-Blocos Arcano: ${finalScore} pts · +${earned} Tickets!`
            : `Arcane Breakout: ${finalScore} pts · +${earned} Tickets!`,
      });
    },
    [language, onGrantArcadeReward, onRecordArcadeScore]
  );

  const startGame = useCallback(() => {
    if (!onSpendGold(ARCADE_COIN_COST)) return;
    paddleXRef.current = BRK_W / 2;
    ballRef.current = { x: BRK_W / 2, y: 174, vx: (Math.random() < 0.5 ? -1 : 1) * 140, vy: -150 };
    bricksRef.current = makeBricks();
    scoreRef.current = 0;
    setScore(0);
    setTicketsWon(0);
    setPhase('playing');
  }, [onSpendGold]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let prevA = true;
    let prevB = true;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      let padL = false;
      let padR = false;
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const axX = pad.axes[0] ?? 0;
        padL = Boolean(pad.buttons[14]?.pressed) || axX < -0.25;
        padR = Boolean(pad.buttons[15]?.pressed) || axX > 0.25;
        if (bNow && !prevB) onClose();
        else if (aNow && !prevA && phaseRef.current !== 'playing') startGame();
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }

      if (phaseRef.current === 'playing') {
        if (keysRef.current.left || padL) paddleXRef.current -= 255 * dt;
        if (keysRef.current.right || padR) paddleXRef.current += 255 * dt;
        paddleXRef.current = Math.max(36, Math.min(BRK_W - 36, paddleXRef.current));

        const b = ballRef.current;
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        if (b.x < 6) {
          b.x = 6;
          b.vx = Math.abs(b.vx);
        } else if (b.x > BRK_W - 6) {
          b.x = BRK_W - 6;
          b.vx = -Math.abs(b.vx);
        }
        if (b.y < 6) {
          b.y = 6;
          b.vy = Math.abs(b.vy);
        }

        // Paddle bounce
        if (b.vy > 0 && b.y >= 198 && b.y <= 208 && Math.abs(b.x - paddleXRef.current) <= 38) {
          const offset = (b.x - paddleXRef.current) / 36;
          b.vy = -Math.min(230, Math.abs(b.vy) * 1.03);
          b.vx = offset * 210;
          playArcadeSfx('pew');
        }

        // Brick collisions
        let remaining = 0;
        for (const br of bricksRef.current) {
          if (!br.alive) continue;
          if (b.x + 5 >= br.x && b.x - 5 <= br.x + br.w && b.y + 5 >= br.y && b.y - 5 <= br.y + br.h) {
            br.alive = false;
            b.vy = -b.vy;
            scoreRef.current += 20;
            setScore(scoreRef.current);
            playArcadeSfx('eat');
          } else {
            remaining += 1;
          }
        }

        if (remaining === 0) {
          finishGame(true);
        } else if (b.y > BRK_H + 10) {
          finishGame(false);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#101824';
          ctx.fillRect(0, 0, BRK_W, BRK_H);
          for (const br of bricksRef.current) {
            if (!br.alive) continue;
            ctx.fillStyle = br.color;
            ctx.fillRect(br.x, br.y, br.w, br.h);
            ctx.fillStyle = 'rgba(255,255,255,0.28)';
            ctx.fillRect(br.x + 2, br.y + 2, br.w - 4, 3);
          }
          // Paddle
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(Math.round(paddleXRef.current - 34), 202, 68, 8);
          ctx.fillStyle = '#3FE0A0';
          ctx.fillRect(Math.round(paddleXRef.current - 20), 204, 40, 4);
          // Ball
          ctx.fillStyle = '#FFF7DC';
          ctx.fillRect(Math.round(ballRef.current.x - 4), Math.round(ballRef.current.y - 4), 8, 8);
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishGame, onClose, startGame]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      else if ((e.key === ' ' || e.key === 'Enter') && phaseRef.current !== 'playing') {
        e.preventDefault();
        startGame();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [onClose, startGame]);

  return (
    <div className="flex flex-col gap-2.5 items-center">
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs font-num tabular-nums">
        <span className="text-[#3FE0A0]">SCORE: {score}</span>
        <span className="text-[#D9B45B]">HI: {Math.max(highScore, score)}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={BRK_W}
        height={BRK_H}
        onPointerMove={(e) => {
          if (phase !== 'playing') return;
          const rect = e.currentTarget.getBoundingClientRect();
          paddleXRef.current = Math.max(
            36,
            Math.min(BRK_W - 36, ((e.clientX - rect.left) / rect.width) * BRK_W)
          );
        }}
        onClick={() => {
          if (phase !== 'playing') startGame();
        }}
        className="w-full max-w-[400px] h-auto border-2 border-[#3FE0A0] block pixel-canvas touch-none"
      />
      {phase === 'done' && (
        <div className="w-full bg-[#162C25] border border-[#2E7D60] p-2 text-center font-pixel text-xs text-[#9FE6C5]">
          {language === 'pt-BR'
            ? `Partida encerrada! ${score} pts · +${ticketsWon} Tickets!`
            : `Round complete! ${score} pts · +${ticketsWon} Tickets!`}
        </div>
      )}
      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'Setas / Mouse: Rebater a esfera e quebrar os blocos arcanos (100g)'
            : 'Arrows / Mouse: Bounce orb & shatter arcane bricks (100g)'}
        </span>
        {phase !== 'playing' && (
          <button
            type="button"
            disabled={gold < ARCADE_COIN_COST}
            onClick={startGame}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= ARCADE_COIN_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'pt-BR' ? 'Inserir Ficha (100g)' : 'Insert Coin (100g)'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4) PESCA RELÂMPAGO (Back 2 Blue Cabinet) — Green-Zone Reflex Fishing (100g)
 * ============================================================================ */

function ArcadeFishingView({
  gold,
  highScore,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
  onRecordArcadeScore,
}: {
  gold: number;
  highScore: number;
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantArcadeReward: (reward: ArcadeRewardEvent) => void;
  onRecordArcadeScore: (gameId: string, score: number) => void;
}) {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [fishPos, setFishPos] = useState(50);
  const [zoneCenter, setZoneCenter] = useState(50);
  const [zoneHalf, setZoneHalf] = useState(14);
  const [feedback, setFeedback] = useState('');
  const [ticketsWon, setTicketsWon] = useState(0);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const fishPosRef = useRef(50);
  const fishDirRef = useRef(1);
  const speedRef = useRef(78);
  const zoneCenterRef = useRef(50);
  const zoneHalfRef = useRef(14);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);

  const startGame = useCallback(() => {
    if (!onSpendGold(ARCADE_COIN_COST)) return;
    scoreRef.current = 0;
    livesRef.current = 3;
    speedRef.current = 118;
    fishPosRef.current = 12;
    fishDirRef.current = 1;
    zoneCenterRef.current = 35 + Math.random() * 30;
    zoneHalfRef.current = 10.5;
    setScore(0);
    setLives(3);
    setZoneCenter(zoneCenterRef.current);
    setZoneHalf(10.5);
    setFeedback('');
    setTicketsWon(0);
    setPhase('playing');
  }, [onSpendGold]);

  const strikeFish = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const dist = Math.abs(fishPosRef.current - zoneCenterRef.current);
    if (dist <= zoneHalfRef.current) {
      const perfect = dist <= zoneHalfRef.current * 0.36;
      const pts = perfect ? 35 : 20;
      scoreRef.current += pts;
      setScore(scoreRef.current);
      playArcadeSfx('eat');
      setFeedback(
        perfect
          ? language === 'pt-BR'
            ? 'PERFEITO! +35 pts'
            : 'PERFECT! +35 pts'
          : language === 'pt-BR'
          ? 'FISGOU! +20 pts'
          : 'CAUGHT! +20 pts'
      );
      // Challenging speed ramp + narrower green zone + occasional sudden direction flip!
      speedRef.current = Math.min(265, speedRef.current + 18);
      if (Math.random() < 0.45) {
        fishDirRef.current = -fishDirRef.current;
      }
      zoneCenterRef.current = 18 + Math.random() * 64;
      zoneHalfRef.current = Math.max(5.2, zoneHalfRef.current - 0.65);
      setZoneCenter(zoneCenterRef.current);
      setZoneHalf(zoneHalfRef.current);
    } else {
      livesRef.current -= 1;
      setLives(livesRef.current);
      playArcadeSfx('hit');
      setFeedback(language === 'pt-BR' ? 'ESCAPOU!' : 'MISSED!');
      if (livesRef.current <= 0) {
        // Skill-based ticket payout: 0 on 0 pts, ~10-16 on strong run, hard-capped at 25 tickets max!
        const earned =
          scoreRef.current <= 0
            ? 0
            : Math.min(25, Math.max(2, Math.round(scoreRef.current / 22)));
        setTicketsWon(earned);
        setPhase('done');
        playArcadeSfx(scoreRef.current >= 140 ? 'win' : 'over');
        onRecordArcadeScore('arcade_fishing', scoreRef.current);
        onGrantArcadeReward({
          ticketsEarned: earned,
          summaryToast:
            language === 'pt-BR'
              ? `Pesca Relâmpago: ${scoreRef.current} pts · +${earned} Tickets!`
              : `Lightning Fishing: ${scoreRef.current} pts · +${earned} Tickets!`,
        });
      }
    }
  }, [language, onGrantArcadeReward, onRecordArcadeScore]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let prevA = true;
    let prevB = true;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        if (bNow && !prevB) onClose();
        else if (aNow && !prevA) {
          if (phaseRef.current === 'playing') strikeFish();
          else startGame();
        }
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }

      if (phaseRef.current === 'playing') {
        fishPosRef.current += fishDirRef.current * speedRef.current * dt;
        if (fishPosRef.current >= 95) {
          fishPosRef.current = 95;
          fishDirRef.current = -1;
        } else if (fishPosRef.current <= 5) {
          fishPosRef.current = 5;
          fishDirRef.current = 1;
        }
        setFishPos(fishPosRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onClose, startGame, strikeFish]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (phaseRef.current === 'playing') strikeFish();
        else startGame();
      }
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, [onClose, startGame, strikeFish]);

  return (
    <div className="flex flex-col gap-3 items-center">
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs font-num tabular-nums">
        <span className="text-[#56CFE1]">SCORE: {score}</span>
        <span className="text-[#EFE4CE]/80">HI: {Math.max(highScore, score)}</span>
        <span className="text-[#E06868]">{'♥'.repeat(Math.max(0, lives))}</span>
      </div>

      <div
        onClick={() => (phase === 'playing' ? strikeFish() : startGame())}
        className="w-full max-w-[400px] h-[196px] bg-[#0D1E2E] border-2 border-[#56CFE1] p-4 flex flex-col justify-between cursor-pointer select-none"
      >
        <div className="flex items-center justify-between font-pixel text-[11px] text-[#A6D2E8]">
          <span>{language === 'pt-BR' ? 'Acerte o peixe na zona verde!' : 'Hit the fish in the green zone!'}</span>
          <span className="text-[#F7C948]">{feedback}</span>
        </div>

        {/* Horizontal Gauge */}
        <div className="relative w-full h-14 bg-[#172B40] border-2 border-[#3C6A82] overflow-hidden">
          <div
            className="absolute top-0 bottom-0 bg-[#3FE0A0]/45 border-x-2 border-[#3FE0A0]"
            style={{
              left: `${Math.max(0, zoneCenter - zoneHalf)}%`,
              width: `${zoneHalf * 2}%`,
            }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 flex items-center justify-center bg-[#D9B45B] border-2 border-[#FFF7DC] font-pixel text-xs text-[#181412] font-bold"
            style={{ left: `${fishPos}%` }}
          >
            🐟
          </div>
        </div>

        <div className="text-center font-pixel text-xs text-[#EFE4CE]/85">
          {phase === 'playing'
            ? language === 'pt-BR'
              ? '[Espaço] / [A] / Clique para FISGAR!'
              : '[Space] / [A] / Click to CATCH!'
            : language === 'pt-BR'
            ? 'Pressione [Espaço] ou Clique para iniciar (100g)'
            : 'Press [Space] or Click to start (100g)'}
        </div>
      </div>

      {phase === 'done' && (
        <div className="w-full bg-[#162C25] border border-[#2E7D60] p-2 text-center font-pixel text-xs text-[#9FE6C5]">
          {language === 'pt-BR'
            ? `Pescaria encerrada! ${score} pts · +${ticketsWon} Tickets!`
            : `Fishing finished! ${score} pts · +${ticketsWon} Tickets!`}
        </div>
      )}

      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'Cada captura acelera o peixe e estreita a zona!'
            : 'Each catch speeds up the fish and narrows the zone!'}
        </span>
        {phase !== 'playing' && (
          <button
            type="button"
            disabled={gold < ARCADE_COIN_COST}
            onClick={startGame}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= ARCADE_COIN_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'pt-BR' ? 'Inserir Ficha (100g)' : 'Insert Coin (100g)'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5) CORRIDA DE CARROÇAS (Back 3 Amber Cabinet) — 3-Lane Obstacle Dodger (100g)
 * ============================================================================ */

const RACE_W = 360;
const RACE_H = 224;
const LANE_X = [90, 180, 270];

interface RoadObstacle {
  lane: number;
  y: number;
  kind: 'log' | 'rock' | 'coin';
}

function ArcadeRacingView({
  gold,
  highScore,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
  onRecordArcadeScore,
}: {
  gold: number;
  highScore: number;
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantArcadeReward: (reward: ArcadeRewardEvent) => void;
  onRecordArcadeScore: (gameId: string, score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [score, setScore] = useState(0);
  const [ticketsWon, setTicketsWon] = useState(0);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const laneRef = useRef(1);
  const obsRef = useRef<RoadObstacle[]>([]);
  const scoreRef = useRef(0);
  const spawnRef = useRef(0.6);
  const speedRef = useRef(135);
  const scrollRef = useRef(0);

  const startGame = useCallback(() => {
    if (!onSpendGold(ARCADE_COIN_COST)) return;
    laneRef.current = 1;
    obsRef.current = [];
    scoreRef.current = 0;
    spawnRef.current = 0.55;
    speedRef.current = 140;
    setScore(0);
    setTicketsWon(0);
    setPhase('playing');
  }, [onSpendGold]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let prevA = true;
    let prevB = true;
    let prevL = false;
    let prevR = false;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const lNow = Boolean(pad.buttons[14]?.pressed) || (pad.axes[0] ?? 0) < -0.5;
        const rNow = Boolean(pad.buttons[15]?.pressed) || (pad.axes[0] ?? 0) > 0.5;
        if (bNow && !prevB) onClose();
        else if (phaseRef.current === 'playing') {
          if (lNow && !prevL) laneRef.current = Math.max(0, laneRef.current - 1);
          if (rNow && !prevR) laneRef.current = Math.min(2, laneRef.current + 1);
        } else if (aNow && !prevA) {
          startGame();
        }
        prevA = aNow;
        prevB = bNow;
        prevL = lNow;
        prevR = rNow;
      } else {
        prevA = false;
        prevB = false;
      }

      if (phaseRef.current === 'playing') {
        speedRef.current = Math.min(290, speedRef.current + dt * 6);
        scrollRef.current = (scrollRef.current + speedRef.current * dt) % 32;
        scoreRef.current += dt * 14;
        setScore(Math.floor(scoreRef.current));

        spawnRef.current -= dt;
        if (spawnRef.current <= 0) {
          const lane = Math.floor(Math.random() * 3);
          const r = Math.random();
          obsRef.current.push({
            lane,
            y: -22,
            kind: r < 0.25 ? 'coin' : r < 0.62 ? 'log' : 'rock',
          });
          spawnRef.current = Math.max(0.32, 0.78 - (speedRef.current - 140) * 0.0022);
        }

        const nextObs: RoadObstacle[] = [];
        let crashed = false;
        for (const o of obsRef.current) {
          o.y += speedRef.current * dt;
          if (o.y > RACE_H + 24) continue;
          if (o.lane === laneRef.current && Math.abs(o.y - 182) < 22) {
            if (o.kind === 'coin') {
              scoreRef.current += 35;
              playArcadeSfx('eat');
              continue;
            } else {
              crashed = true;
            }
          }
          nextObs.push(o);
        }
        obsRef.current = nextObs;

        if (crashed) {
          const finalScore = Math.floor(scoreRef.current);
          const earned = Math.max(4, Math.floor(finalScore / 22));
          setScore(finalScore);
          setTicketsWon(earned);
          setPhase('done');
          playArcadeSfx(finalScore >= 180 ? 'win' : 'over');
          onRecordArcadeScore('arcade_racing', finalScore);
          onGrantArcadeReward({
            ticketsEarned: earned,
            summaryToast:
              language === 'pt-BR'
                ? `Corrida de Carroças: ${finalScore} pts · +${earned} Tickets!`
                : `Wagon Rush: ${finalScore} pts · +${earned} Tickets!`,
          });
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          // Forest edges & dirt highway
          ctx.fillStyle = '#1E3326';
          ctx.fillRect(0, 0, RACE_W, RACE_H);
          ctx.fillStyle = '#4B3A2C';
          ctx.fillRect(45, 0, 270, RACE_H);
          ctx.fillStyle = '#66503C';
          ctx.fillRect(49, 0, 262, RACE_H);

          // Lane dividers
          ctx.fillStyle = '#D9B45B';
          for (let y = Math.floor(scrollRef.current) - 32; y < RACE_H; y += 32) {
            ctx.fillRect(134, y, 4, 16);
            ctx.fillRect(222, y, 4, 16);
          }

          // Obstacles & golden coins
          for (const o of obsRef.current) {
            const ox = LANE_X[o.lane];
            const oy = Math.round(o.y);
            if (o.kind === 'log') {
              ctx.fillStyle = '#3B2314';
              ctx.fillRect(ox - 24, oy - 7, 48, 14);
              ctx.fillStyle = '#75492B';
              ctx.fillRect(ox - 22, oy - 5, 44, 6);
            } else if (o.kind === 'rock') {
              ctx.fillStyle = '#6D7685';
              ctx.fillRect(ox - 16, oy - 11, 32, 22);
              ctx.fillStyle = '#9EA8B5';
              ctx.fillRect(ox - 12, oy - 9, 18, 8);
            } else {
              ctx.fillStyle = '#F7C948';
              ctx.fillRect(ox - 8, oy - 8, 16, 16);
              ctx.fillStyle = '#FFF7DC';
              ctx.fillRect(ox - 4, oy - 4, 6, 6);
            }
          }

          // Player Wooden Wagon
          const wx = LANE_X[laneRef.current];
          const wy = 182;
          ctx.fillStyle = '#241E1C';
          ctx.fillRect(wx - 20, wy - 12, 6, 12);
          ctx.fillRect(wx + 14, wy - 12, 6, 12);
          ctx.fillRect(wx - 20, wy + 4, 6, 12);
          ctx.fillRect(wx + 14, wy + 4, 6, 12);
          ctx.fillStyle = '#A65238';
          ctx.fillRect(wx - 15, wy - 16, 30, 32);
          ctx.fillStyle = '#EFE4CE';
          ctx.fillRect(wx - 11, wy - 10, 22, 20);
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(wx - 6, wy - 18, 12, 5);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [language, onClose, onGrantArcadeReward, onRecordArcadeScore, startGame]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (phaseRef.current === 'playing') laneRef.current = Math.max(0, laneRef.current - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (phaseRef.current === 'playing') laneRef.current = Math.min(2, laneRef.current + 1);
      } else if ((e.key === ' ' || e.key === 'Enter') && phaseRef.current !== 'playing') {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, [onClose, startGame]);

  return (
    <div className="flex flex-col gap-2.5 items-center">
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs font-num tabular-nums">
        <span className="text-[#E8A849]">SCORE: {score}</span>
        <span className="text-[#D9B45B]">HI: {Math.max(highScore, score)}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={RACE_W}
        height={RACE_H}
        onClick={(e) => {
          if (phase !== 'playing') {
            startGame();
            return;
          }
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width;
          laneRef.current = relX < 0.36 ? 0 : relX > 0.64 ? 2 : 1;
        }}
        className="w-full max-w-[400px] h-auto border-2 border-[#D9B45B] block pixel-canvas cursor-pointer"
      />
      {phase === 'done' && (
        <div className="w-full bg-[#162C25] border border-[#2E7D60] p-2 text-center font-pixel text-xs text-[#9FE6C5]">
          {language === 'pt-BR'
            ? `Corrida encerrada! ${score} pts · +${ticketsWon} Tickets!`
            : `Race finished! ${score} pts · +${ticketsWon} Tickets!`}
        </div>
      )}
      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'Setas / A-D / Clique na faixa: Desvie de troncos e pedras! (100g)'
            : 'Arrows / A-D / Click lane: Dodge logs & rocks! (100g)'}
        </span>
        {phase !== 'playing' && (
          <button
            type="button"
            disabled={gold < ARCADE_COIN_COST}
            onClick={startGame}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= ARCADE_COIN_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'pt-BR' ? 'Inserir Ficha (100g)' : 'Insert Coin (100g)'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6) MEMÓRIA DAS RUNAS (Back 4 Purple Cabinet) — Simon Sequence (100g)
 * ============================================================================ */

const RUNES = [
  { id: 0, symbol: '✦', labelPt: 'Esmeralda', labelEn: 'Emerald', bg: '#1F5C45', lit: '#3FE0A0', key: '1' },
  { id: 1, symbol: '◈', labelPt: 'Safira', labelEn: 'Sapphire', bg: '#1E3F6E', lit: '#56CFE1', key: '2' },
  { id: 2, symbol: '☀', labelPt: 'Âmbar', labelEn: 'Amber', bg: '#7A4C18', lit: '#F7C948', key: '3' },
  { id: 3, symbol: '☾', labelPt: 'Ametista', labelEn: 'Amethyst', bg: '#55286B', lit: '#E39CF7', key: '4' },
] as const;

function ArcadeMemoryView({
  gold,
  highScore,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
  onRecordArcadeScore,
}: {
  gold: number;
  highScore: number;
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantArcadeReward: (reward: ArcadeRewardEvent) => void;
  onRecordArcadeScore: (gameId: string, score: number) => void;
}) {
  const [phase, setPhase] = useState<'ready' | 'showing' | 'input' | 'done'>('ready');
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIdx, setInputIdx] = useState(0);
  const [litRune, setLitRune] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [ticketsWon, setTicketsWon] = useState(0);

  const timersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const playSequence = useCallback(
    (seq: number[]) => {
      clearTimers();
      setPhase('showing');
      setInputIdx(0);
      seq.forEach((runeId, i) => {
        const t1 = window.setTimeout(() => {
          setLitRune(runeId);
          playArcadeSfx(`tone${runeId}` as 'tone0' | 'tone1' | 'tone2' | 'tone3');
        }, 420 + i * 560);
        const t2 = window.setTimeout(() => {
          setLitRune(null);
        }, 420 + i * 560 + 320);
        timersRef.current.push(t1, t2);
      });
      const tEnd = window.setTimeout(() => {
        setPhase('input');
      }, 420 + seq.length * 560 + 80);
      timersRef.current.push(tEnd);
    },
    [clearTimers]
  );

  const startGame = useCallback(() => {
    if (!onSpendGold(ARCADE_COIN_COST)) return;
    const first = [Math.floor(Math.random() * 4)];
    setSequence(first);
    setScore(0);
    setTicketsWon(0);
    playSequence(first);
  }, [onSpendGold, playSequence]);

  const handlePressRune = useCallback(
    (runeId: number) => {
      if (phase !== 'input') return;
      setLitRune(runeId);
      playArcadeSfx(`tone${runeId}` as 'tone0' | 'tone1' | 'tone2' | 'tone3');
      const tOff = window.setTimeout(() => setLitRune(null), 200);
      timersRef.current.push(tOff);

      if (sequence[inputIdx] === runeId) {
        const nextIdx = inputIdx + 1;
        if (nextIdx >= sequence.length) {
          const nextScore = sequence.length * 25;
          setScore(nextScore);
          const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
          setSequence(nextSeq);
          const tNext = window.setTimeout(() => playSequence(nextSeq), 420);
          timersRef.current.push(tNext);
        } else {
          setInputIdx(nextIdx);
        }
      } else {
        const earned = Math.max(4, Math.floor(score / 10));
        setTicketsWon(earned);
        setPhase('done');
        playArcadeSfx(score >= 75 ? 'win' : 'over');
        onRecordArcadeScore('arcade_memory', score);
        onGrantArcadeReward({
          ticketsEarned: earned,
          summaryToast:
            language === 'pt-BR'
              ? `Memória das Runas: ${score} pts · +${earned} Tickets!`
              : `Rune Memory: ${score} pts · +${earned} Tickets!`,
        });
      }
    },
    [inputIdx, language, onGrantArcadeReward, onRecordArcadeScore, phase, playSequence, score, sequence]
  );

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === '1') handlePressRune(0);
      else if (e.key === '2') handlePressRune(1);
      else if (e.key === '3') handlePressRune(2);
      else if (e.key === '4') handlePressRune(3);
      else if ((e.key === ' ' || e.key === 'Enter') && (phase === 'ready' || phase === 'done')) {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, [handlePressRune, onClose, phase, startGame]);

  return (
    <div className="flex flex-col gap-3 items-center">
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs font-num tabular-nums">
        <span className="text-[#E39CF7]">SCORE: {score}</span>
        <span className="text-[#EFE4CE]/80">
          {language === 'pt-BR' ? `RODADA: ${sequence.length}` : `ROUND: ${sequence.length}`}
        </span>
        <span className="text-[#D9B45B]">HI: {Math.max(highScore, score)}</span>
      </div>

      <div className="w-full max-w-[360px] grid grid-cols-2 gap-3 p-3 bg-[#151120] border-2 border-[#A66CE0]">
        {RUNES.map((r) => {
          const isLit = litRune === r.id;
          return (
            <button
              key={r.id}
              type="button"
              disabled={phase !== 'input'}
              onClick={() => handlePressRune(r.id)}
              style={{ backgroundColor: isLit ? r.lit : r.bg }}
              className={`h-20 border-2 flex flex-col items-center justify-center gap-1 transition-transform cursor-pointer ${
                isLit
                  ? 'border-[#FFF7DC] scale-105 text-[#181412]'
                  : 'border-[#4A3528] text-[#EFE4CE] hover:brightness-110'
              }`}
            >
              <span className="text-2xl leading-none">{r.symbol}</span>
              <span className="font-pixel text-[10px]">
                [{r.key}] {language === 'pt-BR' ? r.labelPt : r.labelEn}
              </span>
            </button>
          );
        })}
      </div>

      <div className="font-pixel text-xs text-[#EFE4CE]/90">
        {phase === 'showing'
          ? language === 'pt-BR'
            ? 'Observe a sequência das runas...'
            : 'Watch the rune sequence...'
          : phase === 'input'
          ? language === 'pt-BR'
            ? `Sua vez! (${inputIdx}/${sequence.length})`
            : `Your turn! (${inputIdx}/${sequence.length})`
          : phase === 'done'
          ? language === 'pt-BR'
            ? `Sequência quebrada! ${score} pts · +${ticketsWon} Tickets!`
            : `Sequence broken! ${score} pts · +${ticketsWon} Tickets!`
          : language === 'pt-BR'
          ? 'Repita a sequência de cores e sons das runas (100g)!'
          : 'Repeat the rune color & sound sequence (100g)!'}
      </div>

      {(phase === 'ready' || phase === 'done') && (
        <button
          type="button"
          disabled={gold < ARCADE_COIN_COST}
          onClick={startGame}
          className={`px-4 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
            gold >= ARCADE_COIN_COST
              ? 'parchment-cta cursor-pointer'
              : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{language === 'pt-BR' ? 'Inserir Ficha (100g)' : 'Insert Coin (100g)'}</span>
        </button>
      )}
    </div>
  );
}

/* ============================================================================
 * 7) MÁQUINA DE GARRA DE ESFERAS (Right Wall) — Stardew Bar + Capsule Open (100g)
 *    20 Collectible Plushies (Exact 1..100 integer roll, 5 numbers each = 5%)
 * ============================================================================ */

function ArcadeClawView({
  gold,
  unlockedPlushieIds,
  language,
  onClose,
  onSpendGold,
  onGrantPlushie,
}: {
  gold: number;
  unlockedPlushieIds: PlushieItemId[];
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantPlushie: (plushieId: PlushieItemId, rollNumber: number) => void;
}) {
  const [phase, setPhase] = useState<'ready' | 'catching' | 'shaking' | 'revealed' | 'missed'>('ready');
  const [barY, setBarY] = useState(55); // 0 = top, 100 = bottom (center of green capture zone)
  const [capsuleY, setCapsuleY] = useState(50);
  const [progress, setProgress] = useState(28);
  const [revealedPlushie, setRevealedPlushie] = useState<{
    plushie: PlushieDef;
    roll: number;
    isNew: boolean;
  } | null>(null);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const holdRef = useRef(false);
  const barYRef = useRef(55);
  const barVelRef = useRef(0);
  const capYRef = useRef(50);
  const capTargetRef = useRef(35);
  const capTimerRef = useRef(0.8);
  const progressRef = useRef(28);
  const unlockedRef = useRef(unlockedPlushieIds);
  unlockedRef.current = unlockedPlushieIds;

  const BAR_HALF_H = 14.5; // Generous yet exciting Stardew-style green zone (29% height)
  const closedSphereUrl = getLoadedAssetUrl('uiEsferaFechada') ?? '/assets/ui/esfera_fechada.png';
  const openSphereUrl = getLoadedAssetUrl('uiEsferaAberta') ?? '/assets/ui/esfera_aberta.png';

  const startCatch = useCallback(() => {
    if (!onSpendGold(ARCADE_COIN_COST)) return;
    barYRef.current = 58;
    barVelRef.current = 0;
    capYRef.current = 52;
    capTargetRef.current = 30;
    capTimerRef.current = 0.7;
    progressRef.current = 30;
    holdRef.current = false;
    setBarY(58);
    setCapsuleY(52);
    setProgress(30);
    setRevealedPlushie(null);
    setPhase('catching');
    playArcadeSfx('claw');
  }, [onSpendGold]);

  const triggerCapsuleOpening = useCallback(() => {
    setPhase('shaking');
    playArcadeSfx('claw');
    const { roll, plushie } = rollRandomPlushie();
    const isNew = !unlockedRef.current.includes(plushie.id);
    window.setTimeout(() => {
      playArcadeSfx('win');
      setRevealedPlushie({ plushie, roll, isNew });
      setPhase('revealed');
      onGrantPlushie(plushie.id, roll);
    }, 950);
  }, [onGrantPlushie]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let prevA = true;
    let prevB = true;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      let padHold = false;
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        padHold = aNow;
        if (bNow && !prevB) onClose();
        else if (
          (phaseRef.current === 'ready' ||
            phaseRef.current === 'revealed' ||
            phaseRef.current === 'missed') &&
          aNow &&
          !prevA
        ) {
          startCatch();
        }
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }

      if (phaseRef.current === 'catching') {
        const holding = holdRef.current || padHold;
        // Stardew Valley vertical fishing physics: holding pushes green claw bar UP (-y), gravity pulls DOWN (+y)
        const accel = holding ? -265 : 225;
        barVelRef.current += accel * dt;
        barVelRef.current *= Math.pow(0.86, dt * 60);
        barYRef.current += barVelRef.current * dt;

        const minY = BAR_HALF_H;
        const maxY = 100 - BAR_HALF_H;
        if (barYRef.current < minY) {
          barYRef.current = minY;
          barVelRef.current = Math.max(0, barVelRef.current * -0.2);
        } else if (barYRef.current > maxY) {
          barYRef.current = maxY;
          barVelRef.current = Math.min(0, barVelRef.current * -0.35);
        }

        // Capsule bobs smoothly up & down inside the glass chute
        capTimerRef.current -= dt;
        if (capTimerRef.current <= 0) {
          capTargetRef.current = 14 + Math.random() * 72;
          capTimerRef.current = 0.65 + Math.random() * 0.9;
        }
        const diff = capTargetRef.current - capYRef.current;
        capYRef.current += Math.sign(diff) * Math.min(Math.abs(diff), 52 * dt);

        // Check overlap between green claw zone and capsule center
        const inside = Math.abs(capYRef.current - barYRef.current) <= BAR_HALF_H + 3.5;
        if (inside) {
          progressRef.current = Math.min(100, progressRef.current + 33 * dt);
        } else {
          progressRef.current = Math.max(0, progressRef.current - 17 * dt);
        }

        setBarY(barYRef.current);
        setCapsuleY(capYRef.current);
        setProgress(progressRef.current);

        if (progressRef.current >= 100) {
          triggerCapsuleOpening();
        } else if (progressRef.current <= 0) {
          playArcadeSfx('over');
          setPhase('missed');
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onClose, startCatch, triggerCapsuleOpening]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (phaseRef.current === 'catching') {
          holdRef.current = true;
        } else if (
          phaseRef.current === 'ready' ||
          phaseRef.current === 'revealed' ||
          phaseRef.current === 'missed'
        ) {
          startCatch();
        }
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') holdRef.current = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [onClose, startCatch]);

  const plushImgUrl = revealedPlushie
    ? getLoadedAssetUrl(revealedPlushie.plushie.assetKey) ??
      `/assets/items/plushies/${revealedPlushie.plushie.id}.png`
    : null;

  return (
    <div className="flex flex-col gap-2.5 items-center">
      {/* Album Counter Header */}
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs font-num tabular-nums">
        <span className="text-[#E39CF7] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#F7C948]" />
          <span>
            {language === 'pt-BR'
              ? `Álbum de Pelúcias: ${unlockedPlushieIds.length}/20`
              : `Plushie Album: ${unlockedPlushieIds.length}/20`}
          </span>
        </span>
        <span className="text-[#D9B45B]">100g / {language === 'pt-BR' ? 'Jogada' : 'Play'}</span>
      </div>

      {/* Main Claw Machine Stage */}
      <div
        onPointerDown={() => {
          if (phase === 'catching') holdRef.current = true;
        }}
        onPointerUp={() => {
          holdRef.current = false;
        }}
        onPointerLeave={() => {
          holdRef.current = false;
        }}
        className="w-full max-w-[420px] min-h-[246px] bg-[#151A2B] border-2 border-[#E39CF7] p-3 flex items-center justify-center gap-5 select-none touch-none"
      >
        {phase === 'shaking' ? (
          <div className="flex flex-col items-center justify-center gap-3 py-4">
            <img
              src={closedSphereUrl}
              alt="Capsule"
              className="w-24 h-24 object-contain pixel-canvas animate-bounce"
            />
            <p className="font-gothic font-bold text-sm text-[#F7C948] animate-pulse">
              {language === 'pt-BR' ? 'Abrindo Esfera Misteriosa...' : 'Opening Mystery Capsule...'}
            </p>
          </div>
        ) : phase === 'revealed' && revealedPlushie ? (
          <div className="flex flex-col items-center justify-center gap-2 text-center py-1">
            <div className="relative flex items-center justify-center">
              <img
                src={openSphereUrl}
                alt="Opened Capsule"
                className="w-20 h-20 object-contain pixel-canvas opacity-70"
              />
              {plushImgUrl && (
                <img
                  src={plushImgUrl}
                  alt={revealedPlushie.plushie.names[language]}
                  className="w-24 h-24 object-contain pixel-canvas -ml-8 drop-shadow-[0_0_12px_rgba(247,201,72,0.85)]"
                />
              )}
            </div>
            <div className="flex items-center gap-2">
              {revealedPlushie.isNew && (
                <span className="px-2 py-0.5 bg-[#3FE0A0] text-[#141824] font-pixel text-[10px] font-bold">
                  {language === 'pt-BR' ? 'NOVA!' : 'NEW!'}
                </span>
              )}
              <span className="font-gothic font-bold text-base text-[#FFF7DC]">
                {revealedPlushie.plushie.names[language]}
              </span>
            </div>
            <p className="font-pixel text-[10px] text-[#9FE6C5]">
              {language === 'pt-BR'
                ? `Sorteio #${String(revealedPlushie.roll).padStart(2, '0')}/100 · Guardada na Mochila! Decore sua Casa ou dê de presente!`
                : `Roll #${String(revealedPlushie.roll).padStart(2, '0')}/100 · Added to Backpack! Place at Home or gift!`}
            </p>
          </div>
        ) : (
          <>
            {/* Stardew-style Vertical Claw Bar */}
            <div className="flex items-stretch gap-3">
              <div className="relative w-16 h-[204px] bg-[#0D1322] border-2 border-[#D9B45B] overflow-hidden">
                {/* Green Claw Capture Zone */}
                <div
                  className="absolute left-1 right-1 bg-[#3FE0A0]/40 border-2 border-[#3FE0A0]"
                  style={{
                    top: `${barY - BAR_HALF_H}%`,
                    height: `${BAR_HALF_H * 2}%`,
                  }}
                />
                {/* Moving Capsule (`esfera_fechada.png`) */}
                <img
                  src={closedSphereUrl}
                  alt="Capsule"
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 object-contain pixel-canvas pointer-events-none"
                  style={{ top: `${capsuleY}%` }}
                />
              </div>

              {/* Vertical Capture Progress Fill */}
              <div className="relative w-5 h-[204px] bg-[#1E1916] border-2 border-[#4A3528] overflow-hidden">
                <div
                  className="absolute bottom-0 left-0 right-0 transition-colors"
                  style={{
                    height: `${progress}%`,
                    backgroundColor:
                      progress > 70 ? '#3FE0A0' : progress > 35 ? '#E8A849' : '#D9534F',
                  }}
                />
              </div>
            </div>

            {/* Instructions & Preview */}
            <div className="flex-1 flex flex-col gap-2 text-left">
              <div className="flex items-center gap-2">
                <img
                  src={closedSphereUrl}
                  alt=""
                  className="w-9 h-9 object-contain pixel-canvas shrink-0"
                />
                <div className="font-gothic font-bold text-sm text-[#EFE4CE] leading-tight">
                  {language === 'pt-BR' ? 'Garra de Esferas · 20 Pelúcias' : 'Capsule Claw · 20 Plushies'}
                </div>
              </div>
              <p className="font-pixel text-[10px] text-[#EFE4CE]/80 leading-relaxed">
                {phase === 'catching'
                  ? language === 'pt-BR'
                    ? 'SEGURE [Espaço] / [A] / Mouse para subir a garra verde e manter a esfera dentro até completar 100%!'
                    : 'HOLD [Space] / [A] / Mouse to lift the green claw zone over the capsule until 100%!'
                  : phase === 'missed'
                  ? language === 'pt-BR'
                    ? 'A esfera escapou da garra! Tente novamente por 100g.'
                    : 'The capsule slipped away! Try again for 100g.'
                  : language === 'pt-BR'
                  ? 'Cada esfera sorteia 1 entre 20 pelúcias exclusivas (5% cada). Complete 20/20 para a conquista Mestre da Garra!'
                  : 'Every capsule rolls 1 of 20 exclusive plushies (5% each). Collect 20/20 for the Claw Master achievement!'}
              </p>
              {phase === 'catching' && (
                <div className="font-pixel text-[11px] text-[#3FE0A0] tabular-nums">
                  {language === 'pt-BR' ? 'CAPTURA:' : 'CAPTURE:'} {Math.round(progress)}%
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {phase === 'catching'
            ? language === 'pt-BR'
              ? 'Segure/Solte [Espaço] / [A] / Clique na área acima'
              : 'Hold/Release [Space] / [A] / Click box above'
            : language === 'pt-BR'
            ? 'Pelúcias podem decorar sua Casa ou ser dadas de presente!'
            : 'Plushies can decorate your Home or be gifted to villagers!'}
        </span>
        {phase !== 'catching' && phase !== 'shaking' && (
          <button
            type="button"
            disabled={gold < ARCADE_COIN_COST}
            onClick={startCatch}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= ARCADE_COIN_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {language === 'pt-BR'
                ? phase === 'revealed'
                  ? 'Pegar Outra (100g)'
                  : 'Jogar Garra (100g)'
                : phase === 'revealed'
                ? 'Play Again (100g)'
                : 'Play Claw (100g)'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 8) BALCÃO DE PRÊMIOS — Redeem Arcade Tickets
 * ============================================================================ */

function ArcadePrizeCounterView({
  tickets,
  ownedFurniture,
  language,
  onClose,
  onRedeemPrize,
}: Pick<
  ArcadeMinigamesModalProps,
  'tickets' | 'ownedFurniture' | 'language' | 'onClose' | 'onRedeemPrize'
>) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const idxRef = useRef(selectedIdx);
  idxRef.current = selectedIdx;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setSelectedIdx((i) => (i - 1 + ARCADE_PRIZE_CATALOG.length) % ARCADE_PRIZE_CATALOG.length);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setSelectedIdx((i) => (i + 1) % ARCADE_PRIZE_CATALOG.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const prize = ARCADE_PRIZE_CATALOG[idxRef.current];
        if (prize) onRedeemPrize(prize.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onRedeemPrize]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1.5">
        {ARCADE_PRIZE_CATALOG.map((prize, idx) => {
          const alreadyOwned =
            prize.kind === 'furniture' &&
            prize.furnitureId !== undefined &&
            ownedFurniture.includes(prize.furnitureId);
          const canAfford = tickets >= prize.ticketCost && !alreadyOwned;
          const isFocused = idx === selectedIdx;

          return (
            <div
              key={prize.id}
              onMouseEnter={() => setSelectedIdx(idx)}
              className={`flex items-center justify-between gap-2.5 p-2.5 border transition-colors ${
                isFocused
                  ? 'bg-[#28211E] border-[#D9B45B]'
                  : 'bg-[#1D1816] border-[#4A3528]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-gothic font-bold text-xs sm:text-sm text-[#EFE4CE]">
                  {prize.kind === 'furniture' ? (
                    <Trophy className="w-3.5 h-3.5 text-[#D9B45B] shrink-0" />
                  ) : (
                    <Gift className="w-3.5 h-3.5 text-[#7CE8A5] shrink-0" />
                  )}
                  <span className="truncate">{prize.names[language]}</span>
                </div>
                <p className="font-pixel text-[10px] text-[#EFE4CE]/75 leading-snug">
                  {prize.descriptions[language]}
                </p>
              </div>
              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onRedeemPrize(prize.id)}
                className={`shrink-0 px-3 py-1.5 font-pixel text-[10px] border flex items-center gap-1 ${
                  alreadyOwned
                    ? 'bg-[#162C25] text-[#9FE6C5] border-[#2E7D60] cursor-default'
                    : canAfford
                    ? 'parchment-cta cursor-pointer font-bold'
                    : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
                }`}
              >
                <Ticket className="w-3 h-3" />
                <span className="font-num tabular-nums">
                  {alreadyOwned
                    ? language === 'pt-BR'
                      ? 'Na Casa ✓'
                      : 'In House ✓'
                    : `${prize.ticketCost} T`}
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <p className="font-pixel text-[9px] text-[#EFE4CE]/65 text-center">
        {language === 'pt-BR'
          ? 'Setas: Escolher Prêmio · Enter / Clique: Resgatar · Esc: Sair'
          : 'Arrows: Select Prize · Enter / Click: Redeem · Esc: Close'}
      </p>
    </div>
  );
}

/* ============================================================================
 * ARCADE 2.0 MODAL SHELL
 * ============================================================================ */

export function ArcadeMinigamesModal({
  station,
  gold,
  tickets,
  ownedFurniture,
  unlockedPlushieIds,
  arcadeHighScores,
  unlockedCardIds,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
  onRecordArcadeScore,
  onGrantPlushie,
  onRedeemPrize,
}: ArcadeMinigamesModalProps) {
  const titles: Record<ArcadeStationKind, Record<Language, string>> = {
    arcade_snake: { 'pt-BR': 'Fliperama · Cobra da Bruma', en: 'Arcade · Mist Serpent' },
    arcade_shooter: { 'pt-BR': 'Fliperama · Chuva de Meteoros', en: 'Arcade · Meteor Shower' },
    arcade_breakout: { 'pt-BR': 'Fliperama · Quebra-Blocos Arcano', en: 'Arcade · Arcane Breakout' },
    arcade_fishing: { 'pt-BR': 'Fliperama · Pesca Relâmpago', en: 'Arcade · Lightning Fishing' },
    arcade_racing: { 'pt-BR': 'Fliperama · Corrida de Carroças', en: 'Arcade · Wagon Rush' },
    arcade_memory: { 'pt-BR': 'Fliperama · Memória das Runas', en: 'Arcade · Rune Memory' },
    arcade_claw: { 'pt-BR': 'Fliperama · Garra de Esferas', en: 'Arcade · Capsule Claw Machine' },
    arcade_prizes: { 'pt-BR': 'Fliperama · Balcão de Prêmios', en: 'Arcade · Prize Counter' },
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titles[station][language]}
      className="pointer-events-auto relative flex-1 flex items-center justify-center px-3"
    >
      <div className="pointer-events-none fixed inset-0 bg-[#0D131D]/78" />
      <div className="parchment-frame relative z-10 w-full max-w-[540px] p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="w-5 h-5 text-[#D9B45B] shrink-0" />
            <h2 className="font-gothic font-bold text-base sm:text-lg text-[#EFE4CE] truncate">
              {titles[station][language]}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 bg-[#1D1816] border border-[#4A3528] px-2 py-0.5 font-pixel text-[11px] text-[#D9B45B] font-num tabular-nums">
              <Coins className="w-3.5 h-3.5" />
              <span>{gold}g</span>
            </div>
            <div className="flex items-center gap-1 bg-[#1D1816] border border-[#4A3528] px-2 py-0.5 font-pixel text-[11px] text-[#7CE8A5] font-num tabular-nums">
              <Ticket className="w-3.5 h-3.5" />
              <span>{tickets}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={language === 'pt-BR' ? 'Sair' : 'Exit'}
              className="parchment-button p-1.5 text-[#EFE4CE] hover:text-[#D9B45B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Exclusive Card Goal Banner */}
        {(() => {
          const cardTarget = ARCADE_CARD_TARGET_BY_GAME[station];
          if (!cardTarget) return null;
          const cardDef = LEGEND_CARDS_CATALOG.find((c) => c.id === cardTarget.cardId);
          const isUnlocked = unlockedCardIds.includes(cardTarget.cardId);
          const progressText =
            cardTarget.metric === 'plushies'
              ? language === 'pt-BR'
                ? `Meta: ${unlockedPlushieIds.length}/${cardTarget.targetScore} pelúcias únicas`
                : `Goal: ${unlockedPlushieIds.length}/${cardTarget.targetScore} unique plushies`
              : language === 'pt-BR'
                ? `Meta: ${cardTarget.targetScore} pts (Recorde: ${arcadeHighScores[station] ?? 0})`
                : `Goal: ${cardTarget.targetScore} pts (Best: ${arcadeHighScores[station] ?? 0})`;
          return (
            <div
              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 border font-pixel text-[10px] ${
                isUnlocked
                  ? 'bg-[#1D2D1E]/90 border-[#58A65C] text-[#9BE89F]'
                  : 'bg-[#221A14]/90 border-[#7A5B30] text-[#E8CF8E]'
              }`}
            >
              <span className="flex items-center gap-1.5 min-w-0 truncate">
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#D9B45B]" />
                <span className="truncate">
                  {language === 'pt-BR'
                    ? `Carta #${cardTarget.cardId}: ${cardDef?.names['pt-BR'] ?? cardTarget.machineNames['pt-BR']}`
                    : `Card #${cardTarget.cardId}: ${cardDef?.names.en ?? cardTarget.machineNames.en}`}
                </span>
              </span>
              <span className="shrink-0 font-num tabular-nums">
                {isUnlocked
                  ? language === 'pt-BR'
                    ? 'Desbloqueada ✓'
                    : 'Unlocked ✓'
                  : progressText}
              </span>
            </div>
          );
        })()}

        {/* Active Station View */}
        {station === 'arcade_shooter' && (
          <ArcadeShooterView
            gold={gold}
            highScore={arcadeHighScores.arcade_shooter ?? 0}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
            onRecordArcadeScore={onRecordArcadeScore}
          />
        )}
        {station === 'arcade_snake' && (
          <ArcadeSnakeView
            gold={gold}
            highScore={arcadeHighScores.arcade_snake ?? 0}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
            onRecordArcadeScore={onRecordArcadeScore}
          />
        )}
        {station === 'arcade_breakout' && (
          <ArcadeBreakoutView
            gold={gold}
            highScore={arcadeHighScores.arcade_breakout ?? 0}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
            onRecordArcadeScore={onRecordArcadeScore}
          />
        )}
        {station === 'arcade_fishing' && (
          <ArcadeFishingView
            gold={gold}
            highScore={arcadeHighScores.arcade_fishing ?? 0}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
            onRecordArcadeScore={onRecordArcadeScore}
          />
        )}
        {station === 'arcade_racing' && (
          <ArcadeRacingView
            gold={gold}
            highScore={arcadeHighScores.arcade_racing ?? 0}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
            onRecordArcadeScore={onRecordArcadeScore}
          />
        )}
        {station === 'arcade_memory' && (
          <ArcadeMemoryView
            gold={gold}
            highScore={arcadeHighScores.arcade_memory ?? 0}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
            onRecordArcadeScore={onRecordArcadeScore}
          />
        )}
        {station === 'arcade_claw' && (
          <ArcadeClawView
            gold={gold}
            unlockedPlushieIds={unlockedPlushieIds}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantPlushie={onGrantPlushie}
          />
        )}
        {station === 'arcade_prizes' && (
          <ArcadePrizeCounterView
            tickets={tickets}
            ownedFurniture={ownedFurniture}
            language={language}
            onClose={onClose}
            onRedeemPrize={onRedeemPrize}
          />
        )}
      </div>
    </div>
  );
}
