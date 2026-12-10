import { useCallback, useEffect, useRef, useState } from 'react';

interface StudioSplashOverlayProps {
  onComplete: () => void;
}

const FADE_IN_SEC = 1.2;
const HOLD_SEC = 2.0;
const FADE_OUT_SEC = 0.8;
const TOTAL_SEC = FADE_IN_SEC + HOLD_SEC + FADE_OUT_SEC; // 4.0s
const SKIP_UNLOCK_SEC = 1.0;
const FAST_SKIP_FADE_SEC = 0.35;

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

/**
 * Full-screen studio splash screen ("Forklabs") on #0D0B0A:
 * - 1.2s smooth fade-in
 * - ~2.0s hold with subtle warm cream/gold typographic glow
 * - 0.8s smooth fade-out into Title Screen
 * - Click / Enter / Space / Xbox A skips quickly after the first 1.0s
 */
export function StudioSplashOverlay({ onComplete }: StudioSplashOverlayProps) {
  const [wordmarkOpacity, setWordmarkOpacity] = useState(0);
  const [wordmarkScale, setWordmarkScale] = useState(0.985);
  const [glowStrength, setGlowStrength] = useState(0);

  const elapsedRef = useRef(0);
  const skippingRef = useRef(false);
  const skipStartOpacityRef = useRef(1);
  const skipElapsedRef = useRef(0);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const triggerSkip = useCallback(() => {
    if (completedRef.current || skippingRef.current) return;
    if (elapsedRef.current < SKIP_UNLOCK_SEC) return;
    skippingRef.current = true;
    skipElapsedRef.current = 0;
    // Capture current visible opacity so skip fades smoothly without popping
    const t = elapsedRef.current;
    if (t < FADE_IN_SEC) {
      skipStartOpacityRef.current = easeOutCubic(t / FADE_IN_SEC);
    } else if (t < FADE_IN_SEC + HOLD_SEC) {
      skipStartOpacityRef.current = 1;
    } else {
      const outT = (t - FADE_IN_SEC - HOLD_SEC) / FADE_OUT_SEC;
      skipStartOpacityRef.current = 1 - easeInOutQuad(outT);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Enter' || e.code === 'Space' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerSkip]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let prevPadA = false;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      // Poll Xbox Gamepad button A (index 0) for Gamepad-First skip after 1.0s
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let padA = false;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed) {
          padA = true;
          break;
        }
      }
      if (padA && !prevPadA) {
        triggerSkip();
      }
      prevPadA = padA;

      elapsedRef.current += dt;

      if (skippingRef.current) {
        skipElapsedRef.current += dt;
        const progress = Math.min(1, skipElapsedRef.current / FAST_SKIP_FADE_SEC);
        const easedOut = 1 - easeInOutQuad(progress);
        const nextOpacity = skipStartOpacityRef.current * easedOut;
        setWordmarkOpacity(nextOpacity);
        setGlowStrength(nextOpacity * 0.85);
        if (progress >= 1 && !completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
          return;
        }
      } else {
        const t = elapsedRef.current;
        if (t < FADE_IN_SEC) {
          const p = easeOutCubic(t / FADE_IN_SEC);
          setWordmarkOpacity(p);
          setWordmarkScale(0.985 + 0.015 * p);
          setGlowStrength(p);
        } else if (t < FADE_IN_SEC + HOLD_SEC) {
          const holdT = (t - FADE_IN_SEC) / HOLD_SEC;
          const gentleBreath = 0.88 + 0.12 * Math.sin(holdT * Math.PI);
          setWordmarkOpacity(1);
          setWordmarkScale(1 + 0.006 * holdT);
          setGlowStrength(gentleBreath);
        } else if (t < TOTAL_SEC) {
          const outT = (t - FADE_IN_SEC - HOLD_SEC) / FADE_OUT_SEC;
          const fade = 1 - easeInOutQuad(outT);
          setWordmarkOpacity(fade);
          setWordmarkScale(1.006 + 0.004 * outT);
          setGlowStrength(fade * 0.9);
        } else if (!completedRef.current) {
          completedRef.current = true;
          setWordmarkOpacity(0);
          setGlowStrength(0);
          onCompleteRef.current();
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [triggerSkip]);

  return (
    <div
      role="presentation"
      onClick={triggerSkip}
      className="pointer-events-auto absolute inset-0 z-[85] flex items-center justify-center bg-[#0D0B0A] select-none cursor-pointer overflow-hidden"
    >
      {/* Subtle warm golden ambient bloom behind the wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: glowStrength * 0.38,
          background:
            'radial-gradient(circle at 50% 50%, rgba(226, 193, 122, 0.22) 0%, rgba(217, 180, 91, 0.07) 26%, rgba(13, 11, 10, 0) 58%)',
        }}
      />

      {/* 90% Title-Safe Area */}
      <div className="relative z-10 w-full h-full p-[5%] flex items-center justify-center">
        <div
          className="flex flex-col items-center justify-center text-center will-change-transform"
          style={{
            opacity: wordmarkOpacity,
            transform: `scale(${wordmarkScale.toFixed(4)})`,
          }}
        >
          <h1
            className="font-ui font-light text-[#F4EAD2] tracking-[0.34em] pl-[0.34em] uppercase text-[clamp(1.65rem,4.1vw,3.35rem)] leading-none"
            style={{
              textShadow: `0 0 ${Math.round(18 + glowStrength * 14)}px rgba(226, 193, 122, ${(
                0.28 +
                glowStrength * 0.24
              ).toFixed(2)}), 0 2px 10px rgba(0, 0, 0, 0.85)`,
            }}
          >
            Forklabs
          </h1>
          <div
            aria-hidden="true"
            className="mt-4 h-[1px] w-24 sm:w-32 bg-gradient-to-r from-transparent via-[#DFC07A]/65 to-transparent"
            style={{ opacity: glowStrength * 0.8 }}
          />
        </div>
      </div>
    </div>
  );
}
