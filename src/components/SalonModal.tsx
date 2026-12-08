import { useEffect, useRef, useState } from 'react';
import { Coins, Scissors, Sparkles, X } from 'lucide-react';
import {
  HAIR_COLOR_PALETTES,
  HAIR_STYLE_LABELS,
  HAIR_STYLE_OPTIONS,
  HairColorId,
  HairStyleId,
  PlayerAppearance,
} from '../characterCreator';
import { Direction, Language } from '../game/config';
import { getBodyScaleX, getBodyScaleY, getCustomizedPlayerSheet } from '../playerCustomizer';

export const SALON_HAIRCUT_COST = 50;

interface SalonModalProps {
  appearance: PlayerAppearance;
  equippedArmorId: string | null;
  gold: number;
  language: Language;
  onClose: () => void;
  onConfirm: (hairStyle: HairStyleId, hairColor: HairColorId) => void;
}

const PAPER_DOLL_BASE_URL = '/assets/sprites/player_base_sheet.png';
const HAIR_STRIP_URLS: Record<Exclude<HairStyleId, 'bald'>, string> = {
  short: '/assets/hair/hair_short.png',
  long: '/assets/hair/hair_long.png',
  curly: '/assets/hair/hair_curly.png',
  bun: '/assets/hair/hair_bun.png',
};

const DIR_ROW: Record<Direction, number> = {
  south: 0,
  west: 1,
  east: 2,
  north: 3,
};

/**
 * Cozy-Gothic Golden Mirror Hair Salon Modal inside Valentin's "Pincel & Seda" Ateliê.
 * Lets the player preview and change their modular hair style & color anytime for 50 Gold.
 */
export function SalonModal({
  appearance,
  equippedArmorId,
  gold,
  language,
  onClose,
  onConfirm,
}: SalonModalProps) {
  const [selectedStyle, setSelectedStyle] = useState<HairStyleId>(appearance.hairStyle);
  const [selectedColor, setSelectedColor] = useState<HairColorId>(appearance.hairColor);
  const [facing, setFacing] = useState<Direction>('south');
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const baseSheetRef = useRef<HTMLImageElement | null>(null);
  const hairCacheRef = useRef<Partial<Record<Exclude<HairStyleId, 'bald'>, HTMLImageElement>>>({});
  const [readyTick, setReadyTick] = useState(0);

  useEffect(() => {
    let mounted = true;
    const baseImg = new Image();
    baseImg.onload = () => {
      if (!mounted) return;
      baseSheetRef.current = baseImg;
      setReadyTick((n) => n + 1);
    };
    baseImg.src = PAPER_DOLL_BASE_URL;

    (Object.keys(HAIR_STRIP_URLS) as Array<Exclude<HairStyleId, 'bald'>>).forEach((style) => {
      const img = new Image();
      img.onload = () => {
        if (!mounted) return;
        hairCacheRef.current[style] = img;
        setReadyTick((n) => n + 1);
      };
      img.src = HAIR_STRIP_URLS[style];
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const previewAppearance: PlayerAppearance = {
      ...appearance,
      hairStyle: selectedStyle,
      hairColor: selectedColor,
    };
    const baseSheet = baseSheetRef.current;
    const hairStrip = selectedStyle === 'bald' ? null : hairCacheRef.current[selectedStyle] ?? null;
    const customSheet =
      baseSheet && baseSheet.complete && baseSheet.naturalWidth >= 256
        ? getCustomizedPlayerSheet(baseSheet, previewAppearance, hairStrip, equippedArmorId)
        : null;
    const scaleX = getBodyScaleX(appearance.bodyType);
    const scaleY = getBodyScaleY(appearance.bodyType);

    let rafId = 0;
    const startTs = performance.now();
    const render = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      const frame = Math.floor(elapsed * 5) % 4;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;

      // Golden mirror oval aura
      ctx.fillStyle = '#1E2936';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#D9B45B';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

      if (customSheet) {
        const fw = Math.floor(customSheet.width / 4);
        const fh = Math.floor(customSheet.height / 4);
        const drawW = Math.round(136 * scaleX);
        const drawH = Math.round(136 * scaleY);
        const dx = Math.round(canvas.width / 2 - drawW / 2);
        const dy = Math.round(canvas.height - 14 - drawH);
        ctx.drawImage(customSheet, frame * fw, DIR_ROW[facing] * fh, fw, fh, dx, dy, drawW, drawH);
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [appearance, selectedStyle, selectedColor, facing, equippedArmorId, readyTick]);

  const canAfford = gold >= SALON_HAIRCUT_COST;
  const hasChanged =
    selectedStyle !== appearance.hairStyle || selectedColor !== appearance.hairColor;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={language === 'pt-BR' ? 'Espelho Dourado do Ateliê' : 'Atelier Golden Mirror'}
      className="pointer-events-auto relative flex-1 flex items-center justify-center px-3"
    >
      <div
        className="pointer-events-none fixed inset-0 bg-[#1B2A38]/72"
        aria-hidden="true"
      />
      <section className="relative z-10 parchment-frame w-full max-w-[540px] p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-[#D9B45B]" aria-hidden="true" />
            <div>
              <h2 className="font-gothic font-bold text-sm sm:text-base text-[#EFE4CE] leading-tight">
                {language === 'pt-BR'
                  ? 'Espelho Dourado · Corte & Cor'
                  : 'Golden Mirror · Hair & Color'}
              </h2>
              <p className="font-pixel text-[10px] text-[#EFE4CE]/70">
                {language === 'pt-BR'
                  ? 'Ateliê Pincel & Seda · Transformação instantânea (50 Moedas)'
                  : 'Brush & Silk Atelier · Instant styling (50 Gold)'}
              </p>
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

        <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-3 items-center">
          {/* Live Mirror Preview */}
          <div className="flex flex-col items-center gap-1.5 bg-[#1D1816] border border-[#4A3528] p-2">
            <canvas
              ref={previewRef}
              width={144}
              height={144}
              className="pixel-canvas w-32 h-32 block"
            />
            <div className="grid grid-cols-4 gap-1 w-full">
              {(
                [
                  { id: 'south', pt: 'Fr', en: 'F' },
                  { id: 'west', pt: 'Esq', en: 'L' },
                  { id: 'east', pt: 'Dir', en: 'R' },
                  { id: 'north', pt: 'Cos', en: 'B' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setFacing(d.id)}
                  className={`cursor-pointer py-0.5 font-pixel text-[9px] border ${
                    facing === d.id
                      ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                      : 'bg-[#241E1C] text-[#EFE4CE]/75 border-[#4A3528]'
                  }`}
                >
                  {language === 'pt-BR' ? d.pt : d.en}
                </button>
              ))}
            </div>
          </div>

          {/* Style + Color Selectors */}
          <div className="flex flex-col gap-2.5">
            <div className="bg-[#1D1816] border border-[#4A3528] p-2 flex flex-col gap-1.5">
              <span className="font-pixel text-[11px] text-[#D9B45B]">
                {language === 'pt-BR' ? 'Estilo de Cabelo' : 'Hair Style'}
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
                {HAIR_STYLE_OPTIONS.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setSelectedStyle(style)}
                    className={`cursor-pointer py-1 px-1 font-pixel text-[10px] border transition-colors ${
                      selectedStyle === style
                        ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                        : 'bg-[#241E1C] text-[#EFE4CE]/80 border-[#4A3528] hover:border-[#D9B45B]/70'
                    }`}
                  >
                    {HAIR_STYLE_LABELS[style][language]}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#1D1816] border border-[#4A3528] p-2 flex flex-col gap-1.5">
              <span className="font-pixel text-[11px] text-[#D9B45B]">
                {language === 'pt-BR' ? 'Cor do Cabelo' : 'Hair Color'}
              </span>
              <div className="grid grid-cols-5 gap-1">
                {HAIR_COLOR_PALETTES.map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => setSelectedColor(pal.id)}
                    className={`cursor-pointer py-1 px-1 flex items-center justify-center gap-1 font-pixel text-[9px] border transition-colors ${
                      selectedColor === pal.id
                        ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                        : 'bg-[#241E1C] text-[#EFE4CE]/80 border-[#4A3528] hover:border-[#D9B45B]/70'
                    }`}
                  >
                    <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 shrink-0" aria-hidden="true">
                      <rect width="10" height="10" fill={pal.base} stroke="#EFE4CE" strokeWidth="1" />
                    </svg>
                    <span className="truncate">{pal.labels[language]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 font-pixel text-xs text-[#D9B45B]">
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {language === 'pt-BR' ? `Seu Ouro: ${gold}g` : `Your Gold: ${gold}g`}
                </span>
              </div>
              <button
                type="button"
                disabled={!canAfford || !hasChanged}
                onClick={() => onConfirm(selectedStyle, selectedColor)}
                className={`px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border transition-colors ${
                  canAfford && hasChanged
                    ? 'parchment-cta cursor-pointer'
                    : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {!hasChanged
                    ? language === 'pt-BR'
                      ? 'Estilo Atual'
                      : 'Current Look'
                    : !canAfford
                    ? language === 'pt-BR'
                      ? 'Ouro Insuficiente (50g)'
                      : 'Need 50 Gold'
                    : language === 'pt-BR'
                    ? `Confirmar (${SALON_HAIRCUT_COST}g)`
                    : `Confirm (${SALON_HAIRCUT_COST}g)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
