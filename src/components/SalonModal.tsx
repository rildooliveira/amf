import { useEffect, useRef, useState } from 'react';
import { Coins, Scissors, Sparkles, Star, X } from 'lucide-react';
import { ASSET_MANIFEST, getLoadedAssetImage, type AssetKey } from '../assetManager';
import {
  BODY_TYPE_LABELS,
  BODY_TYPE_OPTIONS,
  BodyTypeId,
  HAIR_COLOR_PALETTES,
  HAIR_STYLE_LABELS,
  HAIR_STYLE_OPTIONS,
  HairColorId,
  HairStyleId,
  normalizeBodyType,
  normalizeHairStyle,
  PlayerAppearance,
} from '../characterCreator';
import { Direction, Language } from '../game/config';
import {
  composePaperDollSheet,
  getPaperDollBodyKey,
  getPaperDollHairKey,
  resolvePaperDollOutfitSpec,
} from '../playerCustomizer';

export const SALON_HAIRCUT_COST = 50;
export const SALON_REFRESH_BUFF_COST = 40;

interface SalonModalProps {
  appearance: PlayerAppearance;
  equippedArmorId: string | null;
  gold: number;
  language: Language;
  context?: 'atelier' | 'samira';
  salonCharismaBuffActive?: boolean;
  onClose: () => void;
  onConfirm: (hairStyle: HairStyleId, hairColor: HairColorId, bodyType?: BodyTypeId) => void;
  onRefreshLook?: () => void;
}

const DIR_ROW: Record<Direction, number> = {
  south: 0,
  west: 1,
  east: 2,
  north: 3,
};

const FACING_ORDER: readonly Direction[] = ['south', 'west', 'east', 'north'];

/**
 * Cozy-Gothic Hair & Visual Styling Modal.
 * Shared by Valentin's Golden Mirror ("atelier") and Samira's Emerald Velvet Chairs ("samira").
 * Supports full Gamepad (D-Pad/LS + [A]/[X]/[B]) + Keyboard + Mouse controls.
 * At Samira's Salon, also offers "Visual Renovado (40g)" granting +5 Charisma until end of day!
 */
export function SalonModal({
  appearance,
  equippedArmorId,
  gold,
  language,
  context = 'atelier',
  salonCharismaBuffActive = false,
  onClose,
  onConfirm,
  onRefreshLook,
}: SalonModalProps) {
  const isSamira = context === 'samira';
  const [selectedBody, setSelectedBody] = useState<BodyTypeId>(normalizeBodyType(appearance.bodyType));
  const [selectedStyle, setSelectedStyle] = useState<HairStyleId>(normalizeHairStyle(appearance.hairStyle));
  const [selectedColor, setSelectedColor] = useState<HairColorId>(appearance.hairColor);
  const [facing, setFacing] = useState<Direction>('south');
  // Focus row for Gamepad / Keyboard navigation: 0 = Style, 1 = Color, 2 = Body Type
  const [focusRow, setFocusRow] = useState<0 | 1 | 2>(0);
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const layerCacheRef = useRef<Partial<Record<AssetKey, HTMLImageElement>>>({});
  const [readyTick, setReadyTick] = useState(0);

  const canAffordHair = gold >= SALON_HAIRCUT_COST;
  const hasChanged =
    selectedStyle !== normalizeHairStyle(appearance.hairStyle) ||
    selectedColor !== appearance.hairColor ||
    selectedBody !== normalizeBodyType(appearance.bodyType);
  const canAffordRefresh = gold >= SALON_REFRESH_BUFF_COST && !salonCharismaBuffActive;

  const activeBodyKey = getPaperDollBodyKey(appearance.gender);
  const activeHairKey = getPaperDollHairKey(selectedStyle);
  const activeOutfitSpec = resolvePaperDollOutfitSpec(appearance, equippedArmorId, null);

  useEffect(() => {
    let mounted = true;
    const ensureKey = (key: AssetKey) => {
      if (layerCacheRef.current[key]) return;
      const loaded = getLoadedAssetImage(key);
      if (loaded && loaded.naturalWidth > 0) {
        layerCacheRef.current[key] = loaded;
        setReadyTick((n) => n + 1);
        return;
      }
      const entry = ASSET_MANIFEST[key];
      if (!entry) return;
      const img = new Image();
      img.onload = () => {
        if (!mounted || img.naturalWidth <= 0) return;
        layerCacheRef.current[key] = img;
        setReadyTick((n) => n + 1);
      };
      img.src = entry.path;
    };

    const keys: AssetKey[] = [
      'pdBodyMaleBase',
      'pdBodyFemaleBase',
      'pdBodyStandard',
      'pdHairShort',
      'pdHairLong',
      'pdHairPonytail',
      'pdHairBob',
      activeBodyKey,
      activeHairKey,
      activeOutfitSpec.primaryKey,
      activeOutfitSpec.fallbackKey,
    ];
    for (const k of keys) ensureKey(k);

    return () => {
      mounted = false;
    };
  }, [activeBodyKey, activeHairKey, activeOutfitSpec.primaryKey, activeOutfitSpec.fallbackKey]);

  // Live animated mirror preview using the unified modular Paper-Doll compositor
  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const previewAppearance: PlayerAppearance = {
      ...appearance,
      bodyType: selectedBody,
      hairStyle: selectedStyle,
      hairColor: selectedColor,
    };
    const getLayer = (key: AssetKey): HTMLImageElement | null =>
      layerCacheRef.current[key] ?? getLoadedAssetImage(key) ?? null;

    const bodyImg = getLayer(activeBodyKey) ?? getLayer('pdBodyStandard');
    const primaryOutfitImg = getLayer(activeOutfitSpec.primaryKey);
    const usedFallbackOutfit = !primaryOutfitImg;
    const outfitImg = primaryOutfitImg ?? getLayer(activeOutfitSpec.fallbackKey);
    const hairImg = getLayer(activeHairKey);

    const customSheet =
      bodyImg && bodyImg.complete && bodyImg.naturalWidth >= 256
        ? composePaperDollSheet({
            appearance: previewAppearance,
            bodyImg,
            outfitImg,
            outfitSpec: activeOutfitSpec,
            usedFallbackOutfit,
            hairImg,
            headgearImg: null,
            headgearSpec: null,
          })
        : null;

    let rafId = 0;
    const startTs = performance.now();
    const render = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      const frame = Math.floor(elapsed * 5) % 4;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;

      ctx.fillStyle = isSamira ? '#152B25' : '#1E2936';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#D9B45B';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

      if (customSheet) {
        const fw = Math.floor(customSheet.width / 4);
        const fh = Math.floor(customSheet.height / 4);
        const drawW = 128;
        const drawH = 128;
        const dx = Math.round(canvas.width / 2 - drawW / 2);
        const dy = Math.round(canvas.height - 12 - drawH);
        ctx.drawImage(
          customSheet,
          frame * fw,
          DIR_ROW[facing] * fh,
          fw,
          fh,
          dx,
          dy,
          drawW,
          drawH
        );
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [
    appearance,
    activeBodyKey,
    activeHairKey,
    activeOutfitSpec,
    selectedBody,
    selectedStyle,
    selectedColor,
    facing,
    readyTick,
    isSamira,
  ]);

  // Keyboard & Gamepad navigation
  const stateRef = useRef({
    focusRow,
    selectedBody,
    selectedStyle,
    selectedColor,
    canAffordHair,
    hasChanged,
    canAffordRefresh,
    isSamira,
  });
  stateRef.current = {
    focusRow,
    selectedBody,
    selectedStyle,
    selectedColor,
    canAffordHair,
    hasChanged,
    canAffordRefresh,
    isSamira,
  };

  useEffect(() => {
    const stepHorizontal = (delta: -1 | 1) => {
      const s = stateRef.current;
      if (s.focusRow === 0) {
        const idx = HAIR_STYLE_OPTIONS.indexOf(s.selectedStyle);
        const next =
          (idx + delta + HAIR_STYLE_OPTIONS.length) % HAIR_STYLE_OPTIONS.length;
        setSelectedStyle(HAIR_STYLE_OPTIONS[next]);
      } else if (s.focusRow === 1) {
        const idx = HAIR_COLOR_PALETTES.findIndex((p) => p.id === s.selectedColor);
        const next =
          (idx + delta + HAIR_COLOR_PALETTES.length) % HAIR_COLOR_PALETTES.length;
        setSelectedColor(HAIR_COLOR_PALETTES[next].id);
      } else {
        const idx = BODY_TYPE_OPTIONS.indexOf(s.selectedBody);
        const next = (idx + delta + BODY_TYPE_OPTIONS.length) % BODY_TYPE_OPTIONS.length;
        setSelectedBody(BODY_TYPE_OPTIONS[next]);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setFocusRow((r) => (r === 0 ? 2 : ((r - 1) as 0 | 1 | 2)));
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setFocusRow((r) => (r === 2 ? 0 : ((r + 1) as 0 | 1 | 2)));
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        stepHorizontal(-1);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        stepHorizontal(1);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const s = stateRef.current;
        if (s.canAffordHair && s.hasChanged) {
          onConfirm(s.selectedStyle, s.selectedColor, s.selectedBody);
        } else if (s.isSamira && s.canAffordRefresh && onRefreshLook) {
          onRefreshLook();
        }
        return;
      }
      if ((e.key === 'x' || e.key === 'X') && stateRef.current.isSamira) {
        e.preventDefault();
        if (stateRef.current.canAffordRefresh && onRefreshLook) {
          onRefreshLook();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    // Lightweight Gamepad polling loop
    let rafId = 0;
    let prevA = true;
    let prevB = true;
    let prevX = true;
    let lastNavAt = 0;

    const pollPad = (now: number) => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (pad) {
        const aNow = Boolean(pad.buttons[0]?.pressed);
        const bNow = Boolean(pad.buttons[1]?.pressed);
        const xNow = Boolean(pad.buttons[2]?.pressed);
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        const up = Boolean(pad.buttons[12]?.pressed) || axY < -0.55;
        const down = Boolean(pad.buttons[13]?.pressed) || axY > 0.55;
        const left = Boolean(pad.buttons[14]?.pressed) || axX < -0.55;
        const right = Boolean(pad.buttons[15]?.pressed) || axX > 0.55;

        if (now - lastNavAt > 190) {
          if (up) {
            setFocusRow((r) => (r === 0 ? 2 : ((r - 1) as 0 | 1 | 2)));
            lastNavAt = now;
          } else if (down) {
            setFocusRow((r) => (r === 2 ? 0 : ((r + 1) as 0 | 1 | 2)));
            lastNavAt = now;
          } else if (left) {
            stepHorizontal(-1);
            lastNavAt = now;
          } else if (right) {
            stepHorizontal(1);
            lastNavAt = now;
          }
        }

        if (bNow && !prevB) {
          onClose();
        } else if (aNow && !prevA) {
          const s = stateRef.current;
          if (s.canAffordHair && s.hasChanged) {
            onConfirm(s.selectedStyle, s.selectedColor, s.selectedBody);
          } else if (s.isSamira && s.canAffordRefresh && onRefreshLook) {
            onRefreshLook();
          }
        } else if (xNow && !prevX && stateRef.current.isSamira) {
          if (stateRef.current.canAffordRefresh && onRefreshLook) {
            onRefreshLook();
          }
        }

        prevA = aNow;
        prevB = bNow;
        prevX = xNow;
      } else {
        prevA = false;
        prevB = false;
        prevX = false;
      }
      rafId = requestAnimationFrame(pollPad);
    };

    rafId = requestAnimationFrame(pollPad);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(rafId);
    };
  }, [onClose, onConfirm, onRefreshLook]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        isSamira
          ? language === 'pt-BR'
            ? 'Salão Brilho da Bruma · Tratamento Visual & Cabelo'
            : 'Mist-Glow Salon · Hair & Visual Styling'
          : language === 'pt-BR'
          ? 'Espelho Dourado do Ateliê'
          : 'Atelier Golden Mirror'
      }
      className="pointer-events-auto relative flex-1 flex items-center justify-center px-3"
    >
      <div
        className="pointer-events-none fixed inset-0 bg-[#1B2A38]/76"
        aria-hidden="true"
      />
      <section className="relative z-10 parchment-frame w-full max-w-[580px] p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-[#D9B45B]" aria-hidden="true" />
            <div>
              <h2 className="font-gothic font-bold text-sm sm:text-base text-[#EFE4CE] leading-tight">
                {isSamira
                  ? language === 'pt-BR'
                    ? 'Salão "Brilho da Bruma" · Tratamento & Cabelo'
                    : '"Mist-Glow" Salon · Hair & Styling'
                  : language === 'pt-BR'
                  ? 'Espelho Dourado · Corte & Cor'
                  : 'Golden Mirror · Hair & Color'}
              </h2>
              <p className="font-pixel text-[10px] text-[#EFE4CE]/70">
                {isSamira
                  ? language === 'pt-BR'
                    ? 'Com Samira · Novo corte (50g) ou Visual Renovado +5 Carisma (40g)'
                    : 'With Samira · Haircut & color (50g) or Refreshed Look +5 Charisma (40g)'
                  : language === 'pt-BR'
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

        <div className="grid grid-cols-1 sm:grid-cols-[156px_1fr] gap-3 items-center">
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

          {/* Style + Color Selectors + Samira Glow Service */}
          <div className="flex flex-col gap-2">
            <div
              className={`bg-[#1D1816] border p-2 flex flex-col gap-1.5 ${
                focusRow === 0 ? 'border-[#D9B45B]' : 'border-[#4A3528]'
              }`}
            >
              <span className="font-pixel text-[11px] text-[#D9B45B]">
                {language === 'pt-BR' ? 'Estilo de Cabelo' : 'Hair Style'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                {HAIR_STYLE_OPTIONS.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => {
                      setFocusRow(0);
                      setSelectedStyle(style);
                    }}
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

            <div
              className={`bg-[#1D1816] border p-2 flex flex-col gap-1.5 ${
                focusRow === 1 ? 'border-[#D9B45B]' : 'border-[#4A3528]'
              }`}
            >
              <span className="font-pixel text-[11px] text-[#D9B45B]">
                {language === 'pt-BR' ? 'Cor do Cabelo' : 'Hair Color'}
              </span>
              <div className="grid grid-cols-5 gap-1">
                {HAIR_COLOR_PALETTES.map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => {
                      setFocusRow(1);
                      setSelectedColor(pal.id);
                    }}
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

            <div
              className={`bg-[#1D1816] border p-2 flex flex-col gap-1.5 ${
                focusRow === 2 ? 'border-[#D9B45B]' : 'border-[#4A3528]'
              }`}
            >
              <span className="font-pixel text-[11px] text-[#D9B45B]">
                {language === 'pt-BR' ? 'Biotipo Corporal' : 'Body Type'}
              </span>
              <div className="grid grid-cols-3 gap-1">
                {BODY_TYPE_OPTIONS.map((bodyId) => (
                  <button
                    key={bodyId}
                    type="button"
                    onClick={() => {
                      setFocusRow(2);
                      setSelectedBody(bodyId);
                    }}
                    className={`cursor-pointer py-1 px-1 font-pixel text-[10px] border transition-colors ${
                      selectedBody === bodyId
                        ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                        : 'bg-[#241E1C] text-[#EFE4CE]/80 border-[#4A3528] hover:border-[#D9B45B]/70'
                    }`}
                  >
                    {BODY_TYPE_LABELS[bodyId][language]}
                  </button>
                ))}
              </div>
            </div>

            {/* Samira's Daily Charisma Buff Treatment */}
            {isSamira && onRefreshLook && (
              <div className="bg-[#162C25] border border-[#2E7D60] p-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-gothic font-bold text-xs text-[#9FE6C5]">
                    <Star className="w-3.5 h-3.5 text-[#D9B45B] shrink-0" aria-hidden="true" />
                    <span>
                      {language === 'pt-BR'
                        ? 'Visual Renovado (+5 Carisma hoje)'
                        : 'Refreshed Look (+5 Charisma today)'}
                    </span>
                  </div>
                  <p className="font-pixel text-[9px] text-[#EFE4CE]/75 leading-snug">
                    {salonCharismaBuffActive
                      ? language === 'pt-BR'
                        ? 'Brilho ativo! Desconto extra em lojas e charme até dormir.'
                        : 'Glow active! Extra shop discounts & charm until bedtime.'
                      : language === 'pt-BR'
                      ? 'Hidratação, finalização e autoestima nas alturas até o fim do dia.'
                      : 'Deep conditioning, glow-up styling & charm boost all day.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!canAffordRefresh}
                  onClick={onRefreshLook}
                  className={`shrink-0 px-2.5 py-1.5 font-pixel text-[10px] border transition-colors ${
                    salonCharismaBuffActive
                      ? 'bg-[#224A3C] text-[#9FE6C5] border-[#42B883] cursor-default'
                      : canAffordRefresh
                      ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B] hover:brightness-110 cursor-pointer'
                      : 'bg-[#2A2320] text-[#EFE4CE]/45 border-[#4A3528] cursor-not-allowed'
                  }`}
                >
                  {salonCharismaBuffActive
                    ? language === 'pt-BR'
                      ? 'Ativo ✓'
                      : 'Active ✓'
                    : language === 'pt-BR'
                    ? `[X] ${SALON_REFRESH_BUFF_COST}g`
                    : `[X] ${SALON_REFRESH_BUFF_COST}g`}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 font-pixel text-xs text-[#D9B45B]">
                <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {language === 'pt-BR' ? `Seu Ouro: ${gold}g` : `Your Gold: ${gold}g`}
                </span>
              </div>
              <button
                type="button"
                disabled={!canAffordHair || !hasChanged}
                onClick={() => onConfirm(selectedStyle, selectedColor, selectedBody)}
                className={`px-3 py-1.5 font-gothic font-bold text-xs flex items-center gap-1.5 border transition-colors ${
                  canAffordHair && hasChanged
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
                    : !canAffordHair
                    ? language === 'pt-BR'
                      ? `Precisa de ${SALON_HAIRCUT_COST}g`
                      : `Need ${SALON_HAIRCUT_COST}g`
                    : language === 'pt-BR'
                    ? `[A] Confirmar (${SALON_HAIRCUT_COST}g)`
                    : `[A] Confirm (${SALON_HAIRCUT_COST}g)`}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-[#4A3528]/80 pt-1.5 font-pixel text-[9px] text-[#EFE4CE]/65 text-center">
          {isSamira
            ? language === 'pt-BR'
              ? 'D-Pad / Setas: Trocar Estilo & Cor · [A]/Enter: Aplicar Corte (50g) · [X]: Visual Renovado (40g) · [B]/Esc: Sair'
              : 'D-Pad / Arrows: Pick Style & Color · [A]/Enter: Confirm Hair (50g) · [X]: Refreshed Look (40g) · [B]/Esc: Close'
            : language === 'pt-BR'
            ? 'D-Pad / Setas: Trocar Estilo & Cor · [A]/Enter: Aplicar (50g) · [B]/Esc: Sair'
            : 'D-Pad / Arrows: Pick Style & Color · [A]/Enter: Confirm (50g) · [B]/Esc: Close'}
        </div>
      </section>
    </div>
  );
}
