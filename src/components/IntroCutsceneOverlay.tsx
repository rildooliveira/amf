import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AssetKey, getLoadedAssetUrl } from '../assetManager';
import type { Language } from '../game/config';

export type CutsceneMode = 'opening_intro' | 'act3_porch';

interface CutsceneSlide {
  id: string;
  assetKey: AssetKey;
  fallbackPath: string;
  particleKind: 'rain' | 'candle_dust' | 'fireflies';
  kenBurnsStart: { scale: number; xPct: number; yPct: number };
  kenBurnsEnd: { scale: number; xPct: number; yPct: number };
  chapterLabel: Record<Language, string>;
  text: Record<Language, string>;
  autoAdvanceDelayMs: number;
}

const OPENING_INTRO_SLIDES: CutsceneSlide[] = [
  {
    id: 'intro_01_falencia',
    assetKey: 'introFalencia',
    fallbackPath: '/assets/intro/intro_01_falencia.jpg',
    particleKind: 'rain',
    kenBurnsStart: { scale: 1.02, xPct: -1.2, yPct: -0.6 },
    kenBurnsEnd: { scale: 1.11, xPct: 1.4, yPct: 0.9 },
    chapterLabel: {
      'pt-BR': 'Prólogo · A Noite da Chuva',
      en: 'Prologue · The Rainy Night',
    },
    text: {
      'pt-BR':
        'As dívidas venceram. A carteira ficou vazia. Na cidade cinzenta, já não restava mais nenhuma porta aberta... até que, numa noite de chuva, um envelope com selo esmeralda chegou por debaixo da porta.',
      en: 'The debts won. The wallet ran dry. In the grey city, not a single door remained open... until, on a rainy night, an envelope sealed in emerald wax slid beneath the door.',
    },
    autoAdvanceDelayMs: 4600,
  },
  {
    id: 'intro_02_carta_heranca',
    assetKey: 'introCartaHeranca',
    fallbackPath: '/assets/intro/intro_02_carta_heranca.jpg',
    particleKind: 'candle_dust',
    kenBurnsStart: { scale: 1.09, xPct: 1.2, yPct: -0.8 },
    kenBurnsEnd: { scale: 1.02, xPct: -1.1, yPct: 0.8 },
    chapterLabel: {
      'pt-BR': 'Prólogo · A Carta de Herança',
      en: 'Prologue · The Inheritance Letter',
    },
    text: {
      'pt-BR':
        'Uma carta de herança: o velho Sítio Raiz-Funda, em Cinzaverde, agora era seu — junto de uma chave enferrujada e uma fotografia desbotada. Você nunca quis voltar para o interior... mas aquela terra abandonada era sua única chance de recomeçar.',
      en: 'An inheritance letter: old Deep-Root Farm in Cinzaverde was now yours — along with a rusted key and a faded photograph. You never wanted to return to the countryside... yet that overgrown land was your only chance to start over.',
    },
    autoAdvanceDelayMs: 5200,
  },
  {
    id: 'intro_03_lembrancas_sitio',
    assetKey: 'introLembrancasSitio',
    fallbackPath: '/assets/intro/intro_03_lembrancas_sitio.jpg',
    particleKind: 'fireflies',
    kenBurnsStart: { scale: 1.02, xPct: -1.4, yPct: 0.6 },
    kenBurnsEnd: { scale: 1.11, xPct: 1.2, yPct: -0.9 },
    chapterLabel: {
      'pt-BR': 'Prólogo · Lembranças do Vale',
      en: 'Prologue · Memories of the Valley',
    },
    text: {
      'pt-BR':
        'Entre o cansaço e a desconfiança, lembranças antigas voltaram à tona: o cheiro de terra molhada, os vagalumes na varanda e o rio brilhando no fim da tarde. Sem outra saída, você arrumou as malas e partiu para Cinzaverde.',
      en: 'Between exhaustion and reluctance, old memories surfaced: the scent of wet earth, fireflies glowing on the porch, and the river shining at dusk. With nowhere else to turn, you packed your bags and set out for Cinzaverde.',
    },
    autoAdvanceDelayMs: 5200,
  },
];

const ACT3_PORCH_SLIDES: CutsceneSlide[] = [
  {
    id: 'act3_porch_01',
    assetKey: 'introCartaHeranca',
    fallbackPath: '/assets/intro/intro_02_carta_heranca.jpg',
    particleKind: 'candle_dust',
    kenBurnsStart: { scale: 1.02, xPct: -0.9, yPct: 0.5 },
    kenBurnsEnd: { scale: 1.09, xPct: 0.9, yPct: -0.6 },
    chapterLabel: {
      'pt-BR': 'Ato III · Varanda ao Anoitecer',
      en: 'Act III · Evening on the Porch',
    },
    text: {
      'pt-BR':
        'Ao entardecer na varanda da casa reformada, você encontra a velha carta com selo esmeralda guardada na gaveta. Parece outra vida aquela noite chuvosa em que a falência o empurrou para cá sem escolha.',
      en: 'At dusk on the porch of your renovated home, you come across the old emerald-sealed letter tucked in a drawer. That rainy night when bankruptcy pushed you here with no choice feels like another lifetime.',
    },
    autoAdvanceDelayMs: 5200,
  },
  {
    id: 'act3_porch_02',
    assetKey: 'introLembrancasSitio',
    fallbackPath: '/assets/intro/intro_03_lembrancas_sitio.jpg',
    particleKind: 'fireflies',
    kenBurnsStart: { scale: 1.09, xPct: 1.1, yPct: -0.5 },
    kenBurnsEnd: { scale: 1.02, xPct: -1.0, yPct: 0.6 },
    chapterLabel: {
      'pt-BR': 'Ato III · Lar Verdadeiro',
      en: 'Act III · A True Home',
    },
    text: {
      'pt-BR':
        'Os vagalumes dançam sobre a terra fértil, as luzes de Cinzaverde brilham lá embaixo e as vozes dos amigos ecoam no vale. Eu vim para cá sem escolha, fugindo da falência... mas hoje não trocaria Cinzaverde por nada no mundo.',
      en: 'Fireflies dance above fertile earth, the lanterns of Cinzaverde shimmer below, and the voices of dear friends echo through the valley. I came here with no choice, running from ruin... yet today I would not trade Cinzaverde for anything in the world.',
    },
    autoAdvanceDelayMs: 5600,
  },
];

interface IntroCutsceneOverlayProps {
  mode: CutsceneMode;
  language: Language;
  isXbox: boolean;
  onComplete: () => void;
  onSlideCue?: (slideIndex: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  hue: 'gold' | 'emerald' | 'rain';
}

const HOLD_SKIP_DURATION_MS = 850;
const CHAR_INTERVAL_MS = 24;
const FADE_TRANSITION_MS = 650;

export function IntroCutsceneOverlay({
  mode,
  language,
  isXbox,
  onComplete,
  onSlideCue,
}: IntroCutsceneOverlayProps) {
  const slides = useMemo(
    () => (mode === 'act3_porch' ? ACT3_PORCH_SLIDES : OPENING_INTRO_SLIDES),
    [mode]
  );

  const [slideIndex, setSlideIndex] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [fadeOpacity, setFadeOpacity] = useState(1); // 1 = black curtain, 0 = visible
  const [holdProgress, setHoldProgress] = useState(0);
  const [kbProgress, setKbProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);
  const fadingRef = useRef(false);
  const slideIndexRef = useRef(0);
  const typedCharsRef = useRef(0);
  const fullTextLenRef = useRef(0);
  const holdStartRef = useRef<number | null>(null);
  const holdSourceRef = useRef<'keyboard' | 'gamepad' | 'pointer' | null>(null);
  const prevGamepadARef = useRef(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  const currentSlide = slides[slideIndex] ?? slides[0];
  const fullText = currentSlide.text[language];
  const visibleText = fullText.slice(0, typedChars);
  const isTypingDone = typedChars >= fullText.length;

  slideIndexRef.current = slideIndex;
  typedCharsRef.current = typedChars;
  fullTextLenRef.current = fullText.length;

  const imgSrc =
    getLoadedAssetUrl(currentSlide.assetKey) ?? currentSlide.fallbackPath;

  const finishCutscene = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    fadingRef.current = true;
    setFadeOpacity(1);
    window.setTimeout(() => {
      onComplete();
    }, FADE_TRANSITION_MS);
  }, [onComplete]);

  const advanceSlide = useCallback(() => {
    if (completedRef.current || fadingRef.current) return;
    if (typedCharsRef.current < fullTextLenRef.current) {
      setTypedChars(fullTextLenRef.current);
      return;
    }
    const nextIdx = slideIndexRef.current + 1;
    if (nextIdx >= slides.length) {
      finishCutscene();
      return;
    }
    fadingRef.current = true;
    setFadeOpacity(1);
    window.setTimeout(() => {
      if (completedRef.current) return;
      setSlideIndex(nextIdx);
      setTypedChars(0);
      setKbProgress(0);
      onSlideCue?.(nextIdx);
      window.setTimeout(() => {
        if (completedRef.current) return;
        fadingRef.current = false;
        setFadeOpacity(0);
      }, 90);
    }, FADE_TRANSITION_MS);
  }, [slides.length, finishCutscene, onSlideCue]);

  // Initial fade-in on mount / mode switch
  useEffect(() => {
    completedRef.current = false;
    fadingRef.current = false;
    setSlideIndex(0);
    setTypedChars(0);
    setKbProgress(0);
    setFadeOpacity(1);
    onSlideCue?.(0);
    const id = window.setTimeout(() => {
      setFadeOpacity(0);
    }, 120);
    return () => window.clearTimeout(id);
  }, [mode, onSlideCue]);

  // Typewriter progression
  useEffect(() => {
    if (typedChars >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setTypedChars((prev) => Math.min(fullText.length, prev + 1));
    }, CHAR_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [typedChars, fullText]);

  // Gentle auto-advance after reading pause
  useEffect(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (!isTypingDone || completedRef.current) return;
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      advanceSlide();
    }, currentSlide.autoAdvanceDelayMs);
    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
    };
  }, [isTypingDone, currentSlide.autoAdvanceDelayMs, advanceSlide]);

  // 60 FPS Ken Burns interpolation + atmospheric particles (rain / candle dust / fireflies) + Xbox Gamepad hold/tap polling
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;
    let rafId = 0;
    const slideStartTime = performance.now();
    let lastTime = slideStartTime;

    const kind = currentSlide.particleKind;
    const count = kind === 'rain' ? 92 : kind === 'candle_dust' ? 42 : 34;
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * 960,
        y: Math.random() * 540,
        vx:
          kind === 'rain'
            ? -85 - Math.random() * 45
            : kind === 'candle_dust'
            ? (Math.random() - 0.5) * 14
            : (Math.random() - 0.5) * 20,
        vy:
          kind === 'rain'
            ? 430 + Math.random() * 190
            : kind === 'candle_dust'
            ? -8 - Math.random() * 12
            : -6 + (Math.random() - 0.5) * 16,
        size:
          kind === 'rain'
            ? 10 + Math.random() * 14
            : kind === 'candle_dust'
            ? 1.5 + Math.random() * 2.5
            : 2 + Math.random() * 3,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        hue:
          kind === 'rain'
            ? 'rain'
            : kind === 'candle_dust'
            ? 'gold'
            : i % 3 === 0
            ? 'emerald'
            : 'gold',
      });
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Smooth 11-second Ken Burns sweep
      const elapsedSec = (now - slideStartTime) / 1000;
      const kb = Math.min(1, elapsedSec / 11.5);
      setKbProgress(kb);

      // Poll Xbox Gamepad (Button A = 0 to tap-advance or hold-skip; Start = 9 to skip)
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let padAPressed = false;
      let padStartPressed = false;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed) padAPressed = true;
        if (pad.buttons[9]?.pressed) padStartPressed = true;
      }

      if (padStartPressed && !completedRef.current) {
        finishCutscene();
      }

      if (padAPressed) {
        if (!prevGamepadARef.current) {
          holdStartRef.current = now;
          holdSourceRef.current = 'gamepad';
        }
      } else if (prevGamepadARef.current && holdSourceRef.current === 'gamepad') {
        const heldMs = holdStartRef.current !== null ? now - holdStartRef.current : 0;
        holdStartRef.current = null;
        holdSourceRef.current = null;
        setHoldProgress(0);
        if (heldMs < 360) {
          advanceSlide();
        }
      }
      prevGamepadARef.current = padAPressed;

      // Update Hold-to-Skip progress bar
      if (holdStartRef.current !== null && !completedRef.current) {
        const held = now - holdStartRef.current;
        const pct = Math.min(1, held / HOLD_SKIP_DURATION_MS);
        setHoldProgress(pct);
        if (pct >= 1) {
          holdStartRef.current = null;
          holdSourceRef.current = null;
          setHoldProgress(0);
          finishCutscene();
        }
      }

      // Draw atmospheric particles at 60 FPS
      if (canvas && ctx) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        if (kind === 'candle_dust') {
          const glow = 0.08 + 0.04 * Math.sin(elapsedSec * 2.8);
          const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, w * 0.52);
          grad.addColorStop(0, `rgba(232, 168, 73, ${glow.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(232, 168, 73, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }

        for (const p of particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;

          if (kind === 'rain') {
            if (p.y > h + 20 || p.x < -30) {
              p.x = Math.random() * (w + 180);
              p.y = -20 - Math.random() * 40;
            }
            ctx.strokeStyle = `rgba(186, 212, 232, ${(p.alpha * 0.45).toFixed(2)})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.size * 0.22, p.y + p.size);
            ctx.stroke();
          } else if (kind === 'candle_dust') {
            p.x += Math.sin(elapsedSec * 0.9 + p.phase) * 7 * dt;
            if (p.y < -10) {
              p.y = h + 10;
              p.x = Math.random() * w;
            }
            const tw = 0.45 + 0.55 * Math.sin(elapsedSec * 1.9 + p.phase);
            ctx.fillStyle = `rgba(244, 210, 130, ${(p.alpha * tw * 0.72).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            p.x += Math.cos(elapsedSec * 0.75 + p.phase) * 14 * dt;
            p.y += Math.sin(elapsedSec * 1.15 + p.phase) * 11 * dt;
            if (p.x < -20) p.x = w + 20;
            if (p.x > w + 20) p.x = -20;
            if (p.y < -20) p.y = h + 20;
            if (p.y > h + 20) p.y = -20;
            const pulse = 0.35 + 0.65 * Math.sin(elapsedSec * 2.6 + p.phase);
            const r = p.size * (2.6 + pulse * 1.8);
            const grad = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, r);
            if (p.hue === 'emerald') {
              grad.addColorStop(0, `rgba(176, 255, 224, ${(0.95 * pulse).toFixed(2)})`);
              grad.addColorStop(0.45, `rgba(63, 224, 160, ${(0.55 * pulse).toFixed(2)})`);
              grad.addColorStop(1, 'rgba(63, 224, 160, 0)');
            } else {
              grad.addColorStop(0, `rgba(255, 245, 198, ${(0.95 * pulse).toFixed(2)})`);
              grad.addColorStop(0.45, `rgba(232, 184, 84, ${(0.52 * pulse).toFixed(2)})`);
              grad.addColorStop(1, 'rgba(232, 184, 84, 0)');
            }
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentSlide.particleKind, slideIndex, advanceSlide, finishCutscene]);

  // Keyboard Hold-to-Skip & Tap-to-Advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (completedRef.current) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        finishCutscene();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (!e.repeat && holdStartRef.current === null) {
          holdStartRef.current = performance.now();
          holdSourceRef.current = 'keyboard';
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key.toLowerCase() === 'e') {
        if (holdSourceRef.current === 'keyboard') {
          const heldMs = holdStartRef.current !== null ? performance.now() - holdStartRef.current : 0;
          holdStartRef.current = null;
          holdSourceRef.current = null;
          setHoldProgress(0);
          if (heldMs < 360) {
            advanceSlide();
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [advanceSlide, finishCutscene]);

  const kbScale =
    currentSlide.kenBurnsStart.scale +
    (currentSlide.kenBurnsEnd.scale - currentSlide.kenBurnsStart.scale) * kbProgress;
  const kbX =
    currentSlide.kenBurnsStart.xPct +
    (currentSlide.kenBurnsEnd.xPct - currentSlide.kenBurnsStart.xPct) * kbProgress;
  const kbY =
    currentSlide.kenBurnsStart.yPct +
    (currentSlide.kenBurnsEnd.yPct - currentSlide.kenBurnsStart.yPct) * kbProgress;

  const skipLabel =
    language === 'pt-BR'
      ? isXbox
        ? '[Segurar A] Pular'
        : '[Segurar Enter / A] Pular'
      : isXbox
      ? '[Hold A] Skip'
      : '[Hold Enter / A] Skip';

  const continueHint =
    language === 'pt-BR'
      ? isTypingDone
        ? isXbox
          ? 'Pressione A para continuar'
          : 'Clique ou pressione Enter para continuar'
        : isXbox
        ? 'A para acelerar'
        : 'Clique para completar'
      : isTypingDone
      ? isXbox
        ? 'Press A to continue'
        : 'Click or press Enter to continue'
      : isXbox
      ? 'Press A to reveal'
      : 'Click to reveal';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={currentSlide.chapterLabel[language]}
      onClick={() => advanceSlide()}
      className="pointer-events-auto fixed inset-0 z-50 bg-[#0D131C] select-none overflow-hidden cursor-pointer"
    >
      {/* Full-Bleed 16:9 Illustrated Scene with 60 FPS Ken Burns Motion (Zero Avatar / Face / Skin) */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          key={currentSlide.id}
          src={imgSrc}
          alt={currentSlide.chapterLabel[language]}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover will-change-transform"
          style={{
            transform: `translate3d(${kbX.toFixed(2)}%, ${kbY.toFixed(2)}%, 0) scale(${kbScale.toFixed(4)})`,
          }}
        />
        {/* Subtle atmospheric cinema vignette */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(13,19,28,0.08)_0%,rgba(13,19,28,0.48)_76%,rgba(10,14,22,0.82)_100%)]"
          aria-hidden="true"
        />
      </div>

      {/* 60 FPS Atmospheric Particle Canvas (Rain / Golden Dust / Fireflies) */}
      <canvas
        ref={canvasRef}
        width={960}
        height={540}
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      />

      {/* Measured Bottom Scrim for WCAG AA+ Subtitle Legibility */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#0A0F17]/95 via-[#0A0F17]/74 to-transparent"
        aria-hidden="true"
      />

      {/* 90% Title-Safe Area Layout (5% margins on all edges for TV/Xbox) */}
      <div className="pointer-events-none absolute inset-[5%] flex flex-col justify-between">
        {/* Top Row: Clean Editorial Chapter Label + Discreet Hold-to-Skip Control */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 text-[#EFE4CE]/85 font-pixel text-[11px] sm:text-xs tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            <span className="text-[#D9B45B]">{currentSlide.chapterLabel[language]}</span>
            <span aria-hidden="true" className="text-[#EFE4CE]/40">
              ·
            </span>
            <span className="tabular-nums text-[#EFE4CE]/75">
              {slideIndex + 1} / {slides.length}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              holdStartRef.current = performance.now();
              holdSourceRef.current = 'pointer';
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              if (holdSourceRef.current === 'pointer') {
                holdStartRef.current = null;
                holdSourceRef.current = null;
                setHoldProgress(0);
              }
            }}
            onPointerLeave={() => {
              if (holdSourceRef.current === 'pointer') {
                holdStartRef.current = null;
                holdSourceRef.current = null;
                setHoldProgress(0);
              }
            }}
            className="pointer-events-auto relative overflow-hidden px-3.5 py-2 min-h-[40px] bg-[#161B24]/75 hover:bg-[#1E2532]/85 border border-[#D9B45B]/45 text-[#EFE4CE]/90 font-pixel text-[11px] sm:text-xs tracking-wide whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#D9B45B]"
          >
            <span
              className="pointer-events-none absolute inset-y-0 left-0 bg-[#D9B45B]/35 transition-[width] duration-75"
              style={{ width: `${Math.round(holdProgress * 100)}%` }}
              aria-hidden="true"
            />
            <span className="relative z-10">{skipLabel}</span>
          </button>
        </div>

        {/* Bottom Subtitle Area */}
        <div className="mx-auto w-full max-w-[min(92%,880px)] pb-1 sm:pb-2 flex flex-col items-center text-center">
          <div
            className="h-[1px] w-28 mb-3 bg-gradient-to-r from-transparent via-[#D9B45B]/80 to-transparent"
            aria-hidden="true"
          />

          <p className="font-gothic text-[#EFE4CE] tracking-[0.015em] leading-[1.6] text-[clamp(0.95rem,1.85vw,1.38rem)] min-h-[4.6em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] text-balance">
            {visibleText}
            {!isTypingDone && (
              <span className="inline-block w-[0.45em] h-[1em] ml-1 align-middle bg-[#D9B45B]/85 animate-pulse" />
            )}
          </p>

          <div className="mt-3 flex items-center justify-center gap-4 text-[11px] sm:text-xs font-pixel tracking-wide text-[#EFE4CE]/70">
            <div className="flex items-center gap-2" aria-hidden="true">
              {slides.map((s, idx) => (
                <span
                  key={s.id}
                  className={`block h-[3px] transition-all duration-300 ${
                    idx === slideIndex
                      ? 'w-7 bg-[#D9B45B]'
                      : idx < slideIndex
                      ? 'w-3.5 bg-[#3FE0A0]/70'
                      : 'w-3.5 bg-[#EFE4CE]/25'
                  }`}
                />
              ))}
            </div>
            <span aria-hidden="true" className="text-[#EFE4CE]/35">
              ·
            </span>
            <span className={isTypingDone ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/65'}>
              {continueHint}
            </span>
          </div>
        </div>
      </div>

      {/* Deep Dark Cross-Fade Curtain */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#0A0E15] transition-opacity ease-out"
        style={{
          opacity: fadeOpacity,
          transitionDuration: `${FADE_TRANSITION_MS}ms`,
        }}
        aria-hidden="true"
      />
    </div>
  );
}
