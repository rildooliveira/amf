import { Fish, Sparkles, X } from 'lucide-react';
import type { Language } from '../game/config';
import { FISH_SPECIES, type FishingMinigameSnapshot } from '../game/fishing';
import type { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';

interface FishingModalProps {
  fishing: FishingMinigameSnapshot;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onHoldChange: (held: boolean) => void;
  onCancel: () => void;
}

/**
 * Stardew-inspired vertical Fishing Minigame Modal (strictly inside 90% Title-Safe Area).
 * Uses pure SVG coordinates (zero inline styles) for the water column, movable catch bar,
 * bobbing fish icon, and capture progress gauge.
 */
export function FishingModal({
  fishing,
  language,
  isXbox,
  t,
  onHoldChange,
  onCancel,
}: FishingModalProps) {
  const species =
    FISH_SPECIES.find((f) => f.id === fishing.fishId) ?? FISH_SPECIES[0];

  const trackTop = 10;
  const trackHeight = 190;

  const barPixelHeight = Math.max(24, Math.round(fishing.barHeight * trackHeight));
  const barTopY = Math.round(
    trackTop + (1 - fishing.barBottom - fishing.barHeight) * trackHeight
  );
  const clampedBarTopY = Math.max(
    trackTop,
    Math.min(trackTop + trackHeight - barPixelHeight, barTopY)
  );

  const fishCenterY = Math.round(trackTop + (1 - fishing.fishPos) * trackHeight);
  const clampedFishY = Math.max(
    trackTop + 9,
    Math.min(trackTop + trackHeight - 9, fishCenterY)
  );

  const progressPct = Math.max(0, Math.min(1, fishing.progress));
  const progressHeight = Math.round(progressPct * trackHeight);
  const progressY = trackTop + trackHeight - progressHeight;
  const progressFill =
    progressPct >= 0.7 ? '#3FE0A0' : progressPct >= 0.35 ? '#D9B45B' : '#9E2A2B';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.fishingTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/50 p-2 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(94%,330px)] p-3 sm:p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Fish className="w-4 h-4 text-[#3FE0A0] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-tight truncate">
                {t.fishingTitle}
              </h2>
              <p className="font-pixel text-[10px] text-[#D9B45B] truncate">
                {fishing.isCard10Catch ? (
                  <span className="inline-flex items-center gap-1 text-[#3FE0A0]">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {language === 'pt-BR' ? 'Brilho Espectral!' : 'Spectral Shimmer!'}
                    </span>
                  </span>
                ) : (
                  species.names[language]
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label={t.fishingCancelHint}
            className="parchment-button cursor-pointer p-1 text-[#EFE4CE] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Body: Vertical SVG Fishing Column + Controls */}
        <div className="flex items-center justify-center gap-4">
          {/* Stardew-style Vertical Track + Capture Gauge (Pure SVG, zero inline styles) */}
          <svg
            viewBox="0 0 116 210"
            className="w-[104px] sm:w-[116px] h-[188px] sm:h-[210px] shrink-0 select-none"
            aria-label={t.fishingTitle}
          >
            {/* Outer Wooden/Bronze Frame */}
            <rect
              x="4"
              y="4"
              width="66"
              height="202"
              rx="3"
              fill="#241E1C"
              stroke="#D9B45B"
              strokeWidth="2"
            />
            {/* Deep Mist Water Track */}
            <rect x="10" y={trackTop} width="54" height={trackHeight} fill="#142938" />
            {/* Subtle horizontal water depth bands */}
            <rect x="10" y="10" width="54" height="44" fill="#1F3E54" opacity="0.55" />
            <rect x="10" y="54" width="54" height="50" fill="#1A3548" opacity="0.45" />
            <rect x="10" y="152" width="54" height="48" fill="#0F1F2B" opacity="0.65" />

            {/* Subtle wave ticks */}
            <line x1="14" y1="42" x2="28" y2="42" stroke="#3FE0A0" strokeWidth="1" opacity="0.22" />
            <line x1="42" y1="88" x2="58" y2="88" stroke="#3FE0A0" strokeWidth="1" opacity="0.2" />
            <line x1="16" y1="138" x2="34" y2="138" stroke="#3FE0A0" strokeWidth="1" opacity="0.18" />

            {/* Movable Green Catch Zone Bar */}
            <rect
              x="13"
              y={clampedBarTopY}
              width="48"
              height={barPixelHeight}
              rx="2"
              fill={fishing.inZone ? '#3FE0A0' : '#3E6B48'}
              fillOpacity={fishing.inZone ? '0.48' : '0.32'}
              stroke={fishing.inZone ? '#3FE0A0' : '#D9B45B'}
              strokeWidth="2"
            />
            {/* Inner highlight strip on catch bar */}
            <rect
              x="16"
              y={clampedBarTopY + 3}
              width="4"
              height={Math.max(4, barPixelHeight - 6)}
              fill="#EFE4CE"
              opacity="0.3"
            />

            {/* Bobbing Fish Sprite (with golden aura for Card #10 spectral catch) */}
            {fishing.isCard10Catch && (
              <circle
                cx="37"
                cy={clampedFishY}
                r="13"
                fill="#D9B45B"
                opacity="0.26"
              />
            )}
            <g transform={`translate(37, ${clampedFishY})`}>
              {/* Tail fin */}
              <polygon
                points="-13,0 -19,-6 -19,6"
                fill={fishing.isCard10Catch ? '#D9B45B' : species.color}
              />
              {/* Fish body */}
              <ellipse
                cx="0"
                cy="0"
                rx="13"
                ry="7"
                fill={fishing.isCard10Catch ? '#3FE0A0' : species.color}
                stroke="#1B2A38"
                strokeWidth="1.5"
              />
              {/* Belly sheen */}
              <ellipse cx="1" cy="2" rx="8" ry="2.5" fill="#EFE4CE" opacity="0.4" />
              {/* Dorsal fin */}
              <polygon
                points="-3,-7 3,-11 6,-6"
                fill={fishing.isCard10Catch ? '#D9B45B' : '#2C3F4D'}
              />
              {/* Eye */}
              <circle cx="7" cy="-1.5" r="2" fill="#1B2A38" />
              <circle cx="7.6" cy="-2" r="0.7" fill="#EFE4CE" />
            </g>

            {/* Right-Side Capture Progress Gauge */}
            <rect
              x="80"
              y="4"
              width="28"
              height="202"
              rx="3"
              fill="#241E1C"
              stroke="#4A3528"
              strokeWidth="2"
            />
            <rect x="85" y={trackTop} width="18" height={trackHeight} fill="#141110" />
            <rect
              x="85"
              y={progressY}
              width="18"
              height={progressHeight}
              fill={progressFill}
            />
            <rect
              x="87"
              y={progressY}
              width="4"
              height={progressHeight}
              fill="#EFE4CE"
              opacity="0.25"
            />
          </svg>

          {/* Right Column: Live Capture % + Interactive Hold Button */}
          <div className="flex-1 flex flex-col justify-between gap-3 self-stretch py-1">
            <div className="bg-[#1D1816] border border-[#4A3528] p-2.5 flex flex-col gap-1 text-center">
              <span className="font-pixel text-[10px] text-[#EFE4CE]/70 uppercase tracking-wider">
                {language === 'pt-BR' ? 'Captura' : 'Catch'}
              </span>
              <span
                className={`font-pixel font-bold text-xl tabular-nums leading-none ${
                  fishing.inZone ? 'text-[#3FE0A0]' : 'text-[#D9B45B]'
                }`}
              >
                {Math.round(progressPct * 100)}%
              </span>
              <span className="font-pixel text-[10px] text-[#EFE4CE]/65 mt-0.5">
                {fishing.inZone
                  ? language === 'pt-BR'
                    ? 'Na zona!'
                    : 'Hooked!'
                  : language === 'pt-BR'
                  ? 'Alinhe o peixe'
                  : 'Keep aligned'}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onPointerDown={() => onHoldChange(true)}
                onPointerUp={() => onHoldChange(false)}
                onPointerLeave={() => onHoldChange(false)}
                onPointerCancel={() => onHoldChange(false)}
                className="parchment-cta cursor-pointer select-none w-full py-3 px-2.5 flex flex-col items-center justify-center gap-1 font-pixel text-xs"
              >
                <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Space" />
                <span className="text-center leading-tight">
                  {isXbox ? t.fishingHoldXbox : t.fishingHoldKeyboard}
                </span>
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="parchment-button cursor-pointer w-full py-1.5 px-2 flex items-center justify-center gap-1.5 font-pixel text-[11px] text-[#EFE4CE]/85"
              >
                <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
                <span>{t.fishingCancelHint}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
