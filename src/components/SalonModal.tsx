import { useEffect, useRef, useState } from 'react';
import { Coins, Scissors, Sparkles, Star, X } from 'lucide-react';
import {
  BODY_TYPE_LABELS,
  BODY_TYPE_OPTIONS,
  BodyTypeId,
  HAIR_COLOR_PALETTES,
  HairColorId,
  HairStyleId,
  normalizeBodyType,
  normalizeHairStyle,
  PlayerAppearance,
} from '../characterCreator';
import {
  MODULAR_LAYER_ASSETS,
  type ModularHairStyleId,
} from '../data/playerLayers';
import { Language } from '../game/config';
import { ModularPlayerPreview } from './ModularPlayerPreview';

export const SALON_HAIRCUT_COST = 50;
export const SALON_REFRESH_BUFF_COST = 40;

export const SALON_MODULAR_HAIRSTYLES: readonly ModularHairStyleId[] = [
  'short',
  'long',
  'bun',
  'braid',
  'gothic_wavy',
  'spiky',
];

interface SalonModalProps {
  appearance: PlayerAppearance;
  equippedArmorId: string | null;
  equippedCosmeticOutfitId?: string | null;
  equippedCosmeticAccessoryId?: string | null;
  gold: number;
  language: Language;
  context?: 'atelier' | 'samira';
  salonCharismaBuffActive?: boolean;
  onClose: () => void;
  onConfirm: (
    hairStyle: HairStyleId,
    hairColor: HairColorId,
    bodyType?: BodyTypeId,
    modularHairStyle?: ModularHairStyleId
  ) => void;
  onRefreshLook?: () => void;
}

/**
 * Cozy-Gothic Hair & Visual Styling Modal.
 * Connects all 6 modular hairstyles (`short`, `long`, `bun`, `braid`, `gothic_wavy`, `spiky`),
 * 5 hair colors, and 3 body silhouettes with a live `ModularPlayerPreview`.
 * Shared by Valentin's Golden Mirror ("atelier") and Samira's Emerald Velvet Chairs ("samira").
 */
export function SalonModal({
  appearance,
  equippedCosmeticOutfitId = null,
  equippedCosmeticAccessoryId = null,
  gold,
  language,
  context = 'atelier',
  salonCharismaBuffActive = false,
  onClose,
  onConfirm,
  onRefreshLook,
}: SalonModalProps) {
  const isSamira = context === 'samira';
  const initialModularStyle: ModularHairStyleId =
    appearance.modularHairStyle ?? normalizeHairStyle(appearance.hairStyle);
  const [selectedBody, setSelectedBody] = useState<BodyTypeId>(normalizeBodyType(appearance.bodyType));
  const [selectedStyle, setSelectedStyle] = useState<ModularHairStyleId>(initialModularStyle);
  const [selectedColor, setSelectedColor] = useState<HairColorId>(appearance.hairColor);
  // Focus row for Gamepad / Keyboard navigation: 0 = Style, 1 = Color, 2 = Body Type
  const [focusRow, setFocusRow] = useState<0 | 1 | 2>(0);

  const canAffordHair = gold >= SALON_HAIRCUT_COST;
  const hasChanged =
    selectedStyle !== initialModularStyle ||
    selectedColor !== appearance.hairColor ||
    selectedBody !== normalizeBodyType(appearance.bodyType);
  const canAffordRefresh = gold >= SALON_REFRESH_BUFF_COST && !salonCharismaBuffActive;

  const previewOutfitId =
    equippedCosmeticOutfitId && equippedCosmeticOutfitId !== 'traje_classico_vale'
      ? equippedCosmeticOutfitId
      : appearance.outfitId && appearance.outfitId !== 'farm_default'
      ? appearance.outfitId
      : appearance.starterOutfitColor ?? 'traje_classico_vale';

  const previewAccessoryId =
    equippedCosmeticAccessoryId && equippedCosmeticAccessoryId !== 'acessorio_nenhum'
      ? equippedCosmeticAccessoryId
      : null;

  const styleLabel = (id: ModularHairStyleId): string =>
    MODULAR_LAYER_ASSETS.hair[id]?.label?.[language] ?? id;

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
        const idx = SALON_MODULAR_HAIRSTYLES.indexOf(s.selectedStyle);
        const next =
          (idx + delta + SALON_MODULAR_HAIRSTYLES.length) % SALON_MODULAR_HAIRSTYLES.length;
        setSelectedStyle(SALON_MODULAR_HAIRSTYLES[next]);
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
          onConfirm(
            normalizeHairStyle(s.selectedStyle),
            s.selectedColor,
            s.selectedBody,
            s.selectedStyle
          );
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
            onConfirm(
              normalizeHairStyle(s.selectedStyle),
              s.selectedColor,
              s.selectedBody,
              s.selectedStyle
            );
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
      <section className="relative z-10 parchment-frame w-full max-w-[620px] p-3.5 flex flex-col gap-3">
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
                    ? 'Com Samira · 6 penteados modulares (50g) ou Visual Renovado +5 Carisma (40g)'
                    : 'With Samira · 6 modular hairstyles (50g) or Refreshed Look +5 Charisma (40g)'
                  : language === 'pt-BR'
                  ? 'Ateliê Pincel & Seda · 6 penteados & cores instantâneos (50 Moedas)'
                  : 'Brush & Silk Atelier · 6 hairstyles & colors instant styling (50 Gold)'}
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

        <div className="grid grid-cols-1 sm:grid-cols-[172px_1fr] gap-3 items-center">
          {/* Live Modular Mirror Preview */}
          <div className="flex flex-col items-center gap-1.5 bg-[#1D1816] border border-[#4A3528] p-2">
            <ModularPlayerPreview
              gender={appearance.gender}
              bodyType={selectedBody}
              skinTone={appearance.skinTone}
              hairStyle={selectedStyle}
              hairColor={selectedColor}
              outfitId={previewOutfitId}
              accessoryId={previewAccessoryId}
              theme={isSamira ? 'salon' : 'default'}
              sizeClass="w-36 h-36"
              ariaLabel={styleLabel(selectedStyle)}
            />
            <div className="w-full text-center font-pixel text-[9px] text-[#D9B45B] truncate">
              {styleLabel(selectedStyle)}
            </div>
            <div className="w-full text-center font-pixel text-[9px] text-[#EFE4CE]/65 truncate">
              {BODY_TYPE_LABELS[selectedBody][language]}
            </div>
          </div>

          {/* Style + Color + Body Selectors + Samira Glow Service */}
          <div className="flex flex-col gap-2">
            <div
              className={`bg-[#1D1816] border p-2 flex flex-col gap-1.5 ${
                focusRow === 0 ? 'border-[#D9B45B]' : 'border-[#4A3528]'
              }`}
            >
              <span className="font-pixel text-[11px] text-[#D9B45B]">
                {language === 'pt-BR' ? 'Penteado (6 Estilos)' : 'Hairstyle (6 Styles)'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                {SALON_MODULAR_HAIRSTYLES.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => {
                      setFocusRow(0);
                      setSelectedStyle(style);
                    }}
                    className={`cursor-pointer py-1 px-1.5 font-pixel text-[9px] sm:text-[10px] border transition-colors truncate ${
                      selectedStyle === style
                        ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                        : 'bg-[#241E1C] text-[#EFE4CE]/80 border-[#4A3528] hover:border-[#D9B45B]/70'
                    }`}
                  >
                    {styleLabel(style)}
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
                onClick={() =>
                  onConfirm(
                    normalizeHairStyle(selectedStyle),
                    selectedColor,
                    selectedBody,
                    selectedStyle
                  )
                }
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
