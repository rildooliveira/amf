import { useCallback, useEffect, useRef, useState } from 'react';
import { Coins, Gift, RotateCcw, Ticket, Trophy, X } from 'lucide-react';
import { ARCADE_PRIZE_CATALOG, FurnitureId } from '../data/shops';
import { Language } from '../game/config';
import { ItemId } from '../game/farming';

export type ArcadeStationKind =
  | 'arcade_shooter'
  | 'arcade_snake'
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
  language: Language;
  onClose: () => void;
  onSpendGold: (amount: number) => boolean;
  onGrantArcadeReward: (reward: ArcadeRewardEvent) => void;
  onRedeemPrize: (prizeId: string) => void;
}

// Retro Chiptune Web Audio SFX
function playArcadeSfx(type: 'pew' | 'hit' | 'eat' | 'claw' | 'win' | 'over'): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.095);
    } else if (type === 'eat') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(460, now);
      osc.frequency.setValueAtTime(660, now + 0.05);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'claw') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.linearRampToValueAtTime(190, now + 0.16);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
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
 * 1) CAÇA-NÉVOA — Retro 30s Space/Mist Shooter (10g token -> Tickets)
 * ============================================================================ */

const SHOOTER_COST = 10;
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
  kind: 'slime' | 'ghost' | 'bat';
  pts: number;
}

function ArcadeShooterView({
  gold,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
}: Pick<
  ArcadeMinigamesModalProps,
  'gold' | 'language' | 'onClose' | 'onSpendGold' | 'onGrantArcadeReward'
>) {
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
    if (!onSpendGold(SHOOTER_COST)) return;
    shipXRef.current = SHOOTER_W / 2;
    bulletsRef.current = [];
    enemiesRef.current = [];
    scoreRef.current = 0;
    timerRef.current = 30;
    spawnCdRef.current = 0.25;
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

      // Gamepad poll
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

        if (keysRef.current.left || padLeft) shipXRef.current -= 210 * dt;
        if (keysRef.current.right || padRight) shipXRef.current += 210 * dt;
        shipXRef.current = Math.max(18, Math.min(SHOOTER_W - 18, shipXRef.current));

        fireCdRef.current = Math.max(0, fireCdRef.current - dt);
        if ((keysRef.current.fire || padFire) && fireCdRef.current <= 0) {
          bulletsRef.current.push({ x: shipXRef.current, y: SHOOTER_H - 28 });
          fireCdRef.current = 0.18;
          playArcadeSfx('pew');
        }

        // Spawn enemies
        spawnCdRef.current -= dt;
        if (spawnCdRef.current <= 0) {
          const r = Math.random();
          const kind: ShooterEnemy['kind'] = r < 0.56 ? 'slime' : r < 0.86 ? 'ghost' : 'bat';
          enemiesRef.current.push({
            x: 24 + Math.random() * (SHOOTER_W - 48),
            y: -12,
            vy: kind === 'bat' ? 92 : kind === 'ghost' ? 68 : 54,
            kind,
            pts: kind === 'bat' ? 40 : kind === 'ghost' ? 20 : 10,
          });
          spawnCdRef.current = 0.42 + Math.random() * 0.32;
        }

        // Move bullets & enemies
        bulletsRef.current = bulletsRef.current
          .map((b) => ({ x: b.x, y: b.y - 290 * dt }))
          .filter((b) => b.y > -8);

        const aliveEnemies: ShooterEnemy[] = [];
        for (const en of enemiesRef.current) {
          en.y += en.vy * dt;
          if (en.kind === 'ghost') en.x += Math.sin(now / 260 + en.y * 0.05) * 40 * dt;
          if (en.y > SHOOTER_H + 14) continue;

          let hit = false;
          for (let bi = bulletsRef.current.length - 1; bi >= 0; bi--) {
            const b = bulletsRef.current[bi];
            if (Math.abs(b.x - en.x) < 14 && Math.abs(b.y - en.y) < 13) {
              bulletsRef.current.splice(bi, 1);
              hit = true;
              scoreRef.current += en.pts;
              setScore(scoreRef.current);
              playArcadeSfx('hit');
              break;
            }
          }
          if (!hit) aliveEnemies.push(en);
        }
        enemiesRef.current = aliveEnemies;

        if (timerRef.current <= 0) {
          const earned = Math.max(8, Math.floor(scoreRef.current / 10));
          setTicketsWon(earned);
          setPhase('done');
          playArcadeSfx('win');
          const msg =
            language === 'pt-BR'
              ? `Caça-Névoa: ${scoreRef.current} pts · +${earned} Tickets!`
              : `Mist-Hunter: ${scoreRef.current} pts · +${earned} Tickets!`;
          onGrantArcadeReward({ ticketsEarned: earned, summaryToast: msg });
        }
      }

      // Draw Retro CRT Screen
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#0F1526';
          ctx.fillRect(0, 0, SHOOTER_W, SHOOTER_H);
          // Retro starfield
          ctx.fillStyle = 'rgba(217, 180, 91, 0.35)';
          for (let i = 0; i < 24; i++) {
            const sx = (i * 53 + 17) % SHOOTER_W;
            const sy = (i * 37 + Math.floor(now * 0.03)) % SHOOTER_H;
            ctx.fillRect(sx, sy, 2, 2);
          }

          // Bullets
          ctx.fillStyle = '#7CE8A5';
          for (const b of bulletsRef.current) {
            ctx.fillRect(Math.round(b.x - 2), Math.round(b.y - 6), 4, 10);
          }

          // Enemies
          for (const en of enemiesRef.current) {
            const ex = Math.round(en.x);
            const ey = Math.round(en.y);
            if (en.kind === 'slime') {
              ctx.fillStyle = '#47C986';
              ctx.fillRect(ex - 9, ey - 5, 18, 12);
              ctx.fillRect(ex - 6, ey - 8, 12, 4);
              ctx.fillStyle = '#0F1526';
              ctx.fillRect(ex - 4, ey - 2, 2, 3);
              ctx.fillRect(ex + 2, ey - 2, 2, 3);
            } else if (en.kind === 'ghost') {
              ctx.fillStyle = '#B7C8F5';
              ctx.fillRect(ex - 8, ey - 9, 16, 15);
              ctx.fillStyle = '#0F1526';
              ctx.fillRect(ex - 4, ey - 4, 3, 3);
              ctx.fillRect(ex + 2, ey - 4, 3, 3);
            } else {
              ctx.fillStyle = '#F7C948';
              ctx.fillRect(ex - 11, ey - 4, 22, 6);
              ctx.fillRect(ex - 5, ey - 7, 10, 11);
              ctx.fillStyle = '#181412';
              ctx.fillRect(ex - 3, ey - 3, 2, 2);
              ctx.fillRect(ex + 1, ey - 3, 2, 2);
            }
          }

          // Player Pixel Ship
          const sx = Math.round(shipXRef.current);
          const sy = SHOOTER_H - 18;
          ctx.fillStyle = '#D9B45B';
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
  }, [language, onClose, onGrantArcadeReward, startGame]);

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
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs">
        <span className="text-[#7CE8A5]">SCORE: {score}</span>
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
            Math.min(SHOOTER_W - 18, ((e.clientX - rect.left) / rect.width) * SHOOTER_W),
          );
        }}
        onPointerDown={() => {
          if (phase === 'playing') keysRef.current.fire = true;
          else startGame();
        }}
        onPointerUp={() => {
          keysRef.current.fire = false;
        }}
        className="w-full max-w-[400px] h-auto border-2 border-[#56CFE1] block pixel-canvas cursor-crosshair touch-none"
      />

      {phase === 'done' && (
        <div className="w-full bg-[#162C25] border border-[#2E7D60] p-2 text-center font-pixel text-xs text-[#9FE6C5]">
          {language === 'pt-BR'
            ? `Fim da partida! ${score} pontos convertidos em +${ticketsWon} Tickets!`
            : `Time's up! ${score} points converted into +${ticketsWon} Tickets!`}
        </div>
      )}

      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'LS / Setas / Mouse: Mover Nave · [A] / [Espaço] / Clique: Atirar (30s)'
            : 'LS / Arrows / Mouse: Move Ship · [A] / [Space] / Click: Fire (30s)'}
        </span>
        {phase !== 'playing' && (
          <button
            type="button"
            disabled={gold < SHOOTER_COST}
            onClick={startGame}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= SHOOTER_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {gold < SHOOTER_COST
                ? language === 'pt-BR'
                  ? `Ficha (${SHOOTER_COST}g)`
                  : `Token (${SHOOTER_COST}g)`
                : language === 'pt-BR'
                ? `[A] Inserir Ficha (${SHOOTER_COST}g)`
                : `[A] Insert Token (${SHOOTER_COST}g)`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2) CORRIDA DO NABO — Retro Snake (10g token -> Tickets per Mist Turnip)
 * ============================================================================ */

const SNAKE_COST = 10;
const GRID_W = 20;
const GRID_H = 13;
const CELL = 18;

function ArcadeSnakeView({
  gold,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
}: Pick<
  ArcadeMinigamesModalProps,
  'gold' | 'language' | 'onClose' | 'onSpendGold' | 'onGrantArcadeReward'
>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [turnips, setTurnips] = useState(0);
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
  const turnipsRef = useRef(0);
  const bonusTicketsRef = useRef(0);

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
    if (!onSpendGold(SNAKE_COST)) return;
    const init = [
      { x: 9, y: 6 },
      { x: 8, y: 6 },
      { x: 7, y: 6 },
    ];
    snakeRef.current = init;
    dirRef.current = { x: 1, y: 0 };
    queuedDirRef.current = { x: 1, y: 0 };
    turnipsRef.current = 0;
    bonusTicketsRef.current = 0;
    spawnFood(init);
    setTurnips(0);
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
        const stepInterval = Math.max(0.085, 0.145 - turnipsRef.current * 0.003);
        stepAcc += dt;
        if (stepAcc >= stepInterval) {
          stepAcc -= stepInterval;
          dirRef.current = queuedDirRef.current;
          const body = snakeRef.current;
          const head = { x: body[0].x + dirRef.current.x, y: body[0].y + dirRef.current.y };

          const hitWall = head.x < 0 || head.x >= GRID_W || head.y < 0 || head.y >= GRID_H;
          const hitSelf = body.some((seg) => seg.x === head.x && seg.y === head.y);

          if (hitWall || hitSelf) {
            const earned = Math.max(4, turnipsRef.current * 3 + bonusTicketsRef.current);
            setTicketsWon(earned);
            setPhase('done');
            playArcadeSfx(turnipsRef.current >= 3 ? 'win' : 'over');
            const msg =
              language === 'pt-BR'
                ? `Corrida do Nabo: ${turnipsRef.current} nabos · +${earned} Tickets!`
                : `Turnip Dash: ${turnipsRef.current} turnips · +${earned} Tickets!`;
            onGrantArcadeReward({ ticketsEarned: earned, summaryToast: msg });
          } else {
            const nextBody = [head, ...body];
            if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
              turnipsRef.current += 1;
              if (foodRef.current.golden) bonusTicketsRef.current += 5;
              setTurnips(turnipsRef.current);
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
          ctx.fillStyle = '#101F18';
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

          // Mist Turnip Food
          const f = foodRef.current;
          ctx.fillStyle = f.golden ? '#F7C948' : '#E39CF7';
          ctx.fillRect(f.x * CELL + 3, f.y * CELL + 5, CELL - 6, CELL - 8);
          ctx.fillStyle = '#52D17A';
          ctx.fillRect(f.x * CELL + 6, f.y * CELL + 2, 6, 4);

          // Snake segments
          snakeRef.current.forEach((seg, idx) => {
            ctx.fillStyle = idx === 0 ? '#9FE6C5' : idx % 2 === 0 ? '#42B883' : '#2E8F64';
            ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
            if (idx === 0) {
              ctx.fillStyle = '#101F18';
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
  }, [language, onClose, onGrantArcadeReward, setDir, spawnFood, startGame]);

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
      <div className="w-full flex items-center justify-between bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 font-pixel text-xs">
        <span className="text-[#E39CF7]">
          {language === 'pt-BR' ? `NABOS: ${turnips}` : `TURNIPS: ${turnips}`}
        </span>
        <span className="text-[#D9B45B]">
          {language === 'pt-BR' ? '+3 Tickets / nabo' : '+3 Tickets / turnip'}
        </span>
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
            ? `Você colheu ${turnips} Nabos da Névoa e ganhou +${ticketsWon} Tickets!`
            : `You collected ${turnips} Mist Turnips and won +${ticketsWon} Tickets!`}
        </div>
      )}

      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'LS / D-Pad / WASD / Setas: Guiar · Nabos Dourados dão +5 Tickets extras!'
            : 'LS / D-Pad / WASD / Arrows: Steer · Golden Turnips grant +5 bonus Tickets!'}
        </span>
        {phase !== 'playing' && (
          <button
            type="button"
            disabled={gold < SNAKE_COST}
            onClick={startGame}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= SNAKE_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {gold < SNAKE_COST
                ? language === 'pt-BR'
                  ? `Ficha (${SNAKE_COST}g)`
                  : `Token (${SNAKE_COST}g)`
                : language === 'pt-BR'
                ? `[A] Inserir Ficha (${SNAKE_COST}g)`
                : `[A] Insert Token (${SNAKE_COST}g)`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3) MÁQUINA DE GARRA — Claw Machine (15g/play · Plushies & Ticket Bundles)
 * ============================================================================ */

const CLAW_COST = 15;
const CLAW_W = 360;
const CLAW_H = 224;

interface ClawPrizeObj {
  x: number;
  kind: 'plush' | 'tickets_big' | 'tickets_med' | 'bomb';
  color: string;
  labelPt: string;
  labelEn: string;
}

function buildClawBin(): ClawPrizeObj[] {
  return [
    { x: 64, kind: 'tickets_med', color: '#D9B45B', labelPt: '+20 Tickets', labelEn: '+20 Tickets' },
    { x: 132, kind: 'plush', color: '#47C986', labelPt: 'Pelúcia de Slime!', labelEn: 'Slime Plushie!' },
    { x: 204, kind: 'bomb', color: '#8A8FA6', labelPt: 'Bomba das Minas', labelEn: 'Mine Bomb' },
    { x: 274, kind: 'tickets_big', color: '#E39CF7', labelPt: '+35 Tickets', labelEn: '+35 Tickets' },
    { x: 322, kind: 'tickets_med', color: '#D9B45B', labelPt: '+20 Tickets', labelEn: '+20 Tickets' },
  ];
}

function ArcadeClawView({
  gold,
  ownedFurniture,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
}: Pick<
  ArcadeMinigamesModalProps,
  'gold' | 'ownedFurniture' | 'language' | 'onClose' | 'onSpendGold' | 'onGrantArcadeReward'
>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'move' | 'drop' | 'rise' | 'done'>('ready');
  const [resultMsg, setResultMsg] = useState('');

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const clawXRef = useRef(180);
  const clawYRef = useRef(36);
  const prizesRef = useRef<ClawPrizeObj[]>(buildClawBin());
  const grabbedRef = useRef<ClawPrizeObj | null>(null);
  const keysRef = useRef({ left: false, right: false });
  const ownedRef = useRef(ownedFurniture);
  ownedRef.current = ownedFurniture;

  const startClaw = useCallback(() => {
    if (!onSpendGold(CLAW_COST)) return;
    clawXRef.current = 54 + Math.random() * 250;
    clawYRef.current = 36;
    grabbedRef.current = null;
    prizesRef.current = buildClawBin();
    setResultMsg('');
    setPhase('move');
  }, [onSpendGold]);

  const dropClaw = useCallback(() => {
    if (phaseRef.current !== 'move') return;
    playArcadeSfx('claw');
    setPhase('drop');
  }, []);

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
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const axX = pad.axes[0] ?? 0;
        padLeft = Boolean(pad.buttons[14]?.pressed) || axX < -0.25;
        padRight = Boolean(pad.buttons[15]?.pressed) || axX > 0.25;
        if (bNow && !prevB) onClose();
        else if (aNow && !prevA) {
          if (phaseRef.current === 'move') dropClaw();
          else if (phaseRef.current === 'ready' || phaseRef.current === 'done') startClaw();
        }
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }

      if (phaseRef.current === 'move') {
        if (keysRef.current.left || padLeft) clawXRef.current -= 155 * dt;
        if (keysRef.current.right || padRight) clawXRef.current += 155 * dt;
        clawXRef.current = Math.max(40, Math.min(CLAW_W - 40, clawXRef.current));
      } else if (phaseRef.current === 'drop') {
        clawYRef.current += 165 * dt;
        if (clawYRef.current >= 166) {
          clawYRef.current = 166;
          // Check closest prize within grab tolerance
          const hit = prizesRef.current.find((p) => Math.abs(p.x - clawXRef.current) <= 22) ?? null;
          // Fair 85% grip if lined up well
          grabbedRef.current = hit && Math.random() < 0.88 ? hit : null;
          setPhase('rise');
        }
      } else if (phaseRef.current === 'rise') {
        clawYRef.current -= 140 * dt;
        if (clawYRef.current <= 36) {
          clawYRef.current = 36;
          const got = grabbedRef.current;
          setPhase('done');
          if (!got) {
            playArcadeSfx('over');
            const msg =
              language === 'pt-BR'
                ? 'A garra escorregou! Tente alinhar bem no centro (+4 Tickets de consolação).'
                : 'The claw slipped! Align right over a prize (+4 consolation Tickets).';
            setResultMsg(msg);
            onGrantArcadeReward({ ticketsEarned: 4, summaryToast: msg });
          } else {
            playArcadeSfx('win');
            if (got.kind === 'plush') {
              const alreadyOwned = ownedRef.current.includes('plush_mist_slime');
              const msg = alreadyOwned
                ? language === 'pt-BR'
                  ? 'Garra pegou Pelúcia de Slime! Como você já tem em casa, ganhou +45 Tickets!'
                  : 'Grabbed a Slime Plushie! Already owned, converted to +45 Tickets!'
                : language === 'pt-BR'
                ? 'INCRÍVEL! Você pescou a Pelúcia de Slime da Névoa para sua Casa (+15 Tickets)!'
                : 'AWESOME! You won the Mist Slime Plushie for your Farmhouse (+15 Tickets)!';
              setResultMsg(msg);
              onGrantArcadeReward({
                ticketsEarned: alreadyOwned ? 45 : 15,
                bonusFurnitureId: alreadyOwned ? undefined : 'plush_mist_slime',
                summaryToast: msg,
              });
            } else if (got.kind === 'bomb') {
              const msg =
                language === 'pt-BR'
                  ? 'Garra pegou 1× Bomba das Minas + 10 Tickets!'
                  : 'Claw grabbed 1× Mine Bomb + 10 Tickets!';
              setResultMsg(msg);
              onGrantArcadeReward({
                ticketsEarned: 10,
                bonusItemId: 'mine_bomb',
                summaryToast: msg,
              });
            } else if (got.kind === 'tickets_big') {
              const msg =
                language === 'pt-BR'
                  ? 'Garra pegou Pacote Raro de +35 Tickets!'
                  : 'Claw grabbed a Rare +35 Ticket Bundle!';
              setResultMsg(msg);
              onGrantArcadeReward({ ticketsEarned: 35, summaryToast: msg });
            } else {
              const msg =
                language === 'pt-BR'
                  ? 'Garra pegou Pacote de +20 Tickets!'
                  : 'Claw grabbed a +20 Ticket Bundle!';
              setResultMsg(msg);
              onGrantArcadeReward({ ticketsEarned: 20, summaryToast: msg });
            }
          }
        }
      }

      // Draw Claw Machine Cabinet
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.fillStyle = '#181E30';
          ctx.fillRect(0, 0, CLAW_W, CLAW_H);
          // Glass highlight stripes
          ctx.fillStyle = 'rgba(255,255,255,0.04)';
          ctx.fillRect(24, 14, 24, CLAW_H - 48);
          ctx.fillRect(290, 14, 18, CLAW_H - 48);

          // Top gantry bar
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(0, 16, CLAW_W, 8);
          // Prize bin floor
          ctx.fillStyle = '#2B2336';
          ctx.fillRect(0, 184, CLAW_W, 40);

          // Prizes resting in bin
          for (const p of prizesRef.current) {
            if (grabbedRef.current === p && phaseRef.current === 'rise') continue;
            const px = p.x;
            const py = 176;
            ctx.fillStyle = p.color;
            if (p.kind === 'plush') {
              ctx.fillRect(px - 14, py - 10, 28, 18);
              ctx.fillRect(px - 10, py - 15, 20, 6);
              ctx.fillStyle = '#141824';
              ctx.fillRect(px - 5, py - 4, 3, 4);
              ctx.fillRect(px + 2, py - 4, 3, 4);
            } else if (p.kind === 'bomb') {
              ctx.beginPath();
              ctx.arc(px, py - 2, 11, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#F7C948';
              ctx.fillRect(px - 2, py - 16, 4, 5);
            } else {
              ctx.fillRect(px - 14, py - 9, 28, 16);
              ctx.strokeStyle = '#181412';
              ctx.lineWidth = 2;
              ctx.strokeRect(px - 14, py - 9, 28, 16);
            }
          }

          // Claw cable & prongs
          const cx = Math.round(clawXRef.current);
          const cy = Math.round(clawYRef.current);
          ctx.fillStyle = '#C9CFD9';
          ctx.fillRect(cx - 2, 22, 4, cy - 22);
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(cx - 9, cy - 4, 18, 8);
          // Prongs
          const closed = phaseRef.current === 'rise';
          const spread = closed ? 10 : 16;
          ctx.strokeStyle = '#EFE4CE';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx - 6, cy + 4);
          ctx.lineTo(cx - spread, cy + 16);
          ctx.lineTo(cx - (closed ? 4 : 11), cy + 25);
          ctx.moveTo(cx + 6, cy + 4);
          ctx.lineTo(cx + spread, cy + 16);
          ctx.lineTo(cx + (closed ? 4 : 11), cy + 25);
          ctx.stroke();

          // Grabbed prize riding up
          if (grabbedRef.current && phaseRef.current === 'rise') {
            ctx.fillStyle = grabbedRef.current.color;
            ctx.fillRect(cx - 11, cy + 12, 22, 14);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [dropClaw, language, onClose, onGrantArcadeReward, startClaw]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (phaseRef.current === 'move') dropClaw();
        else if (phaseRef.current === 'ready' || phaseRef.current === 'done') startClaw();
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
  }, [dropClaw, onClose, startClaw]);

  return (
    <div className="flex flex-col gap-2.5 items-center">
      <canvas
        ref={canvasRef}
        width={CLAW_W}
        height={CLAW_H}
        onPointerMove={(e) => {
          if (phase !== 'move') return;
          const rect = e.currentTarget.getBoundingClientRect();
          clawXRef.current = Math.max(
            40,
            Math.min(CLAW_W - 40, ((e.clientX - rect.left) / rect.width) * CLAW_W),
          );
        }}
        onClick={() => {
          if (phase === 'move') dropClaw();
          else if (phase === 'ready' || phase === 'done') startClaw();
        }}
        className="w-full max-w-[400px] h-auto border-2 border-[#E39CF7] block pixel-canvas cursor-pointer"
      />

      {resultMsg && (
        <div className="w-full bg-[#162C25] border border-[#2E7D60] p-2 text-center font-pixel text-[11px] text-[#9FE6C5]">
          {resultMsg}
        </div>
      )}

      <div className="w-full flex items-center justify-between gap-2">
        <span className="font-pixel text-[10px] text-[#EFE4CE]/75">
          {language === 'pt-BR'
            ? 'LS / Setas / Mouse: Alinhar Garra · [A] / [Espaço] / Clique: Soltar Garra!'
            : 'LS / Arrows / Mouse: Align Claw · [A] / [Space] / Click: Drop Claw!'}
        </span>
        {phase === 'move' ? (
          <button
            type="button"
            onClick={dropClaw}
            className="parchment-cta px-3 py-1.5 font-gothic font-bold text-xs cursor-pointer"
          >
            {language === 'pt-BR' ? '[A] Descer Garra!' : '[A] Drop Claw!'}
          </button>
        ) : phase === 'ready' || phase === 'done' ? (
          <button
            type="button"
            disabled={gold < CLAW_COST}
            onClick={startClaw}
            className={`shrink-0 px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border ${
              gold >= CLAW_COST
                ? 'parchment-cta cursor-pointer'
                : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {gold < CLAW_COST
                ? language === 'pt-BR'
                  ? `Precisa de ${CLAW_COST}g`
                  : `Need ${CLAW_COST}g`
                : language === 'pt-BR'
                ? `[A] Jogar (${CLAW_COST}g)`
                : `[A] Play (${CLAW_COST}g)`}
            </span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4) BALCÃO DE PRÊMIOS — Redeem Arcade Tickets for Plushie, Trophy, Ring, Bomb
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

    let rafId = 0;
    let prevA = true;
    let prevB = true;
    let lastNav = 0;
    const poll = (now: number) => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const axY = pad.axes[1] ?? 0;
        const up = Boolean(pad.buttons[12]?.pressed) || axY < -0.55;
        const down = Boolean(pad.buttons[13]?.pressed) || axY > 0.55;
        if (now - lastNav > 180) {
          if (up) {
            setSelectedIdx(
              (i) => (i - 1 + ARCADE_PRIZE_CATALOG.length) % ARCADE_PRIZE_CATALOG.length,
            );
            lastNav = now;
          } else if (down) {
            setSelectedIdx((i) => (i + 1) % ARCADE_PRIZE_CATALOG.length);
            lastNav = now;
          }
        }
        if (bNow && !prevB) onClose();
        else if (aNow && !prevA) {
          const prize = ARCADE_PRIZE_CATALOG[idxRef.current];
          if (prize) onRedeemPrize(prize.id);
        }
        prevA = aNow;
        prevB = bNow;
      } else {
        prevA = false;
        prevB = false;
      }
      rafId = requestAnimationFrame(poll);
    };
    rafId = requestAnimationFrame(poll);
    return () => {
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(rafId);
    };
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
                <span>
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
          ? 'D-Pad / Setas: Escolher Prêmio · [A] / Enter / Clique: Resgatar · [B] / Esc: Sair'
          : 'D-Pad / Arrows: Select Prize · [A] / Enter / Click: Redeem · [B] / Esc: Close'}
      </p>
    </div>
  );
}

/* ============================================================================
 * ARCADE MODAL SHELL
 * ============================================================================ */

export function ArcadeMinigamesModal({
  station,
  gold,
  tickets,
  ownedFurniture,
  language,
  onClose,
  onSpendGold,
  onGrantArcadeReward,
  onRedeemPrize,
}: ArcadeMinigamesModalProps) {
  const titles: Record<ArcadeStationKind, Record<Language, string>> = {
    arcade_shooter: { 'pt-BR': 'Fliperama · Caça-Névoa (Nave Retrô)', en: 'Arcade · Mist-Hunter (Retro Shooter)' },
    arcade_snake: { 'pt-BR': 'Fliperama · Corrida do Nabo (Snake)', en: 'Arcade · Turnip Dash (Snake)' },
    arcade_claw: { 'pt-BR': 'Fliperama · Máquina de Garra', en: 'Arcade · Claw Machine' },
    arcade_prizes: { 'pt-BR': 'Fliperama · Balcão de Prêmios', en: 'Arcade · Prize Counter' },
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titles[station][language]}
      className="pointer-events-auto relative flex-1 flex items-center justify-center px-3"
    >
      <div className="pointer-events-none fixed inset-0 bg-[#101422]/80" aria-hidden="true" />
      <section className="relative z-10 parchment-frame w-full max-w-[580px] p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#4A3528] pb-2">
          <div>
            <h2 className="font-gothic font-bold text-sm sm:text-base text-[#EFE4CE]">
              {titles[station][language]}
            </h2>
            <div className="flex items-center gap-3 font-pixel text-[10px]">
              <span className="text-[#D9B45B] flex items-center gap-1">
                <Coins className="w-3 h-3" aria-hidden="true" />
                {gold}g
              </span>
              <span className="text-[#E39CF7] flex items-center gap-1">
                <Ticket className="w-3 h-3" aria-hidden="true" />
                {tickets} {language === 'pt-BR' ? 'Tickets' : 'Tickets'}
              </span>
            </div>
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

        {station === 'arcade_shooter' && (
          <ArcadeShooterView
            gold={gold}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
          />
        )}
        {station === 'arcade_snake' && (
          <ArcadeSnakeView
            gold={gold}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
          />
        )}
        {station === 'arcade_claw' && (
          <ArcadeClawView
            gold={gold}
            ownedFurniture={ownedFurniture}
            language={language}
            onClose={onClose}
            onSpendGold={onSpendGold}
            onGrantArcadeReward={onGrantArcadeReward}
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
      </section>
    </div>
  );
}
