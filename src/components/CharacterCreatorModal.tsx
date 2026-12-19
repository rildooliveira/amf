import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Delete,
  Keyboard,
  RotateCcw,
  Sparkles,
  User,
} from 'lucide-react';
import { ASSET_MANIFEST, getLoadedAssetImage, type AssetKey } from '../assetManager';
import {
  BODY_TYPE_LABELS,
  BODY_TYPE_OPTIONS,
  BodyTypeId,
  CREATOR_STARTER_OUTFIT_OPTIONS,
  CreatorRowId,
  GENDER_OPTIONS,
  GenderId,
  HAIR_COLOR_PALETTES,
  HAIR_STYLE_LABELS,
  HAIR_STYLE_OPTIONS,
  HairColorId,
  HairStyleId,
  normalizeBodyType,
  normalizeHairStyle,
  PlayerAppearance,
  SKIN_TONE_PALETTES,
  SkinToneId,
  STARTING_OUTFIT_COLORS,
  StartingOutfitColorId,
} from '../characterCreator';
import { Direction, Language } from '../game/config';
import { TranslationDictionary } from '../game/i18n';
import {
  MAX_PLAYER_NAME_LENGTH,
  resolveDisplayName,
  VIRTUAL_KEYBOARD_ROWS,
} from '../pronouns';
import {
  composePaperDollSheet,
  getPaperDollBodyKey,
  getPaperDollHairKey,
  resolvePaperDollOutfitSpec,
} from '../playerCustomizer';
import { ControlPromptBadge } from './ControlPrompts';

interface CharacterCreatorModalProps {
  playerName: string;
  appearance: PlayerAppearance;
  focusRow: CreatorRowId;
  virtualKeyboardOpen: boolean;
  virtualKeyboardRow: number;
  virtualKeyboardCol: number;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onFocusRow: (row: CreatorRowId) => void;
  onChangeName: (name: string) => void;
  onToggleVirtualKeyboard: (open?: boolean) => void;
  onHoverVirtualKey: (row: number, col: number) => void;
  onPressVirtualKey: (key: string) => void;
  onBackspaceName: () => void;
  onCycleOption: (row: CreatorRowId, delta: number) => void;
  onSetField: (patch: Partial<PlayerAppearance>) => void;
  onConfirm: () => void;
}

const PREVIEW_DIRECTIONS: readonly Direction[] = ['south', 'west', 'east', 'north'];

const PREVIEW_DIR_ROW: Record<Direction, number> = {
  south: 0,
  west: 1,
  east: 2,
  north: 3,
};

/**
 * Cozy-Gothic Character Creator displayed between Title Screen and Scene 01.
 * Includes customizable Character Name (direct PC keyboard typing + 100% Xbox-navigable
 * Virtual Keyboard), Gender/Body/Skin/Hair customization, and live 3x customized 4x4 spritesheet preview.
 * Strictly respects the 90% Title-Safe Area with zero inline styles.
 */
export function CharacterCreatorModal({
  playerName,
  appearance,
  focusRow,
  virtualKeyboardOpen,
  virtualKeyboardRow,
  virtualKeyboardCol,
  language,
  isXbox,
  t,
  onFocusRow,
  onChangeName,
  onToggleVirtualKeyboard,
  onHoverVirtualKey,
  onPressVirtualKey,
  onBackspaceName,
  onCycleOption,
  onSetField,
  onConfirm,
}: CharacterCreatorModalProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const layerCacheRef = useRef<Partial<Record<AssetKey, HTMLImageElement>>>({});
  const [sheetReadyTick, setSheetReadyTick] = useState(0);
  const [selectedDirIdx, setSelectedDirIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  const activeBodyKey = getPaperDollBodyKey(appearance.gender);
  const activeHairKey = getPaperDollHairKey(appearance.hairStyle);
  const activeOutfitSpec = resolvePaperDollOutfitSpec(appearance, null, null);

  // Preload modular Paper-Doll layers (distinct Male / Female / Other base bodies, 4 hairstyles, starter & unisex outfits)
  useEffect(() => {
    let mounted = true;
    const ensureKey = (key: AssetKey) => {
      if (layerCacheRef.current[key]) return;
      const alreadyLoaded = getLoadedAssetImage(key);
      if (alreadyLoaded && alreadyLoaded.naturalWidth > 0) {
        layerCacheRef.current[key] = alreadyLoaded;
        setSheetReadyTick((n) => n + 1);
        return;
      }
      const entry = ASSET_MANIFEST[key];
      if (!entry) return;
      const img = new Image();
      img.onload = () => {
        if (!mounted || img.naturalWidth <= 0) return;
        layerCacheRef.current[key] = img;
        setSheetReadyTick((n) => n + 1);
      };
      img.src = entry.path;
    };

    const keysToWarm: AssetKey[] = [
      'pdBodyMaleBase',
      'pdBodyFemaleBase',
      'pdBodyStandard',
      'pdHairShort',
      'pdHairLong',
      'pdHairPonytail',
      'pdHairBob',
      'pdOutfitTunicBase',
      'pdOutfitNeutralTunicVest',
      'pdOutfitNeutralOveralls',
      'pdOutfitNeutralTravelerCloak',
      activeBodyKey,
      activeHairKey,
      activeOutfitSpec.primaryKey,
      activeOutfitSpec.fallbackKey,
    ];
    for (const k of keysToWarm) ensureKey(k);

    return () => {
      mounted = false;
    };
  }, [activeBodyKey, activeHairKey, activeOutfitSpec.primaryKey, activeOutfitSpec.fallbackKey]);

  // Live 3x animated Paper-Doll preview matching Gameplay, Salon, and Ledger 1:1
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
            appearance,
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

    const renderFrame = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      const dirIdx = autoRotate
        ? ((Math.floor(elapsed / 2.2) + selectedDirIdx) % 4 + 4) % 4
        : ((selectedDirIdx % 4) + 4) % 4;
      const facing = PREVIEW_DIRECTIONS[dirIdx];
      const animFrame = Math.floor(elapsed * 6.5) % 4;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;

      // Subtle Cozy-Gothic stone pedestal & crisp elliptical ground shadow
      ctx.fillStyle = '#2A2320';
      ctx.fillRect(36, 166, 120, 18);
      ctx.fillStyle = '#363D4A';
      ctx.fillRect(42, 162, 108, 12);
      ctx.fillStyle = '#D9B45B';
      ctx.fillRect(42, 162, 108, 2);

      ctx.fillStyle = 'rgba(20, 30, 42, 0.52)';
      ctx.beginPath();
      ctx.ellipse(96, 166, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      if (customSheet) {
        const row = PREVIEW_DIR_ROW[facing];
        const frameW = Math.floor(customSheet.width / 4);
        const frameH = Math.floor(customSheet.height / 4);
        const drawW = 176;
        const drawH = 176;
        const drawX = Math.round(96 - drawW * 0.5);
        const drawY = Math.round(176 - drawH);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          customSheet,
          animFrame * frameW,
          row * frameH,
          frameW,
          frameH,
          drawX,
          drawY,
          drawW,
          drawH
        );
      } else {
        const shimmer = 0.25 + 0.2 * Math.sin(elapsed * 4.5);
        const aura = ctx.createRadialGradient(96, 152, 6, 96, 152, 46);
        aura.addColorStop(0, `rgba(217, 180, 91, ${shimmer.toFixed(2)})`);
        aura.addColorStop(0.55, `rgba(63, 224, 160, ${(shimmer * 0.45).toFixed(2)})`);
        aura.addColorStop(1, 'rgba(217, 180, 91, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.ellipse(96, 156, 46, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [
    appearance,
    appearance.gender,
    appearance.bodyType,
    appearance.skinTone,
    appearance.hairStyle,
    appearance.hairColor,
    appearance.outfitId,
    appearance.starterOutfitColor,
    activeBodyKey,
    activeHairKey,
    activeOutfitSpec,
    selectedDirIdx,
    autoRotate,
    sheetReadyTick,
  ]);

  const genderLabel = (id: GenderId): string => {
    if (id === 'male') return t.genderMale;
    if (id === 'female') return t.genderFemale;
    return t.genderOther;
  };

  const bodyLabel = (id: BodyTypeId): string => {
    const norm = normalizeBodyType(id);
    return BODY_TYPE_LABELS[norm]?.[language] ?? norm;
  };

  const outfitColorLabel = (id: StartingOutfitColorId): string => {
    const pal = STARTING_OUTFIT_COLORS.find((p) => p.id === id);
    return pal ? pal.labels[language] : id;
  };

  const skinLabel = (id: SkinToneId): string => {
    const pal = SKIN_TONE_PALETTES.find((p) => p.id === id);
    return pal ? pal.labels[language] : id;
  };

  const hairStyleLabel = (id: HairStyleId): string => {
    return HAIR_STYLE_LABELS[id]?.[language] ?? id;
  };

  const hairColorLabel = (id: HairColorId): string => {
    const pal = HAIR_COLOR_PALETTES.find((p) => p.id === id);
    return pal ? pal.labels[language] : id;
  };

  const renderVirtualKeyLabel = (key: string): string => {
    if (key === ' ') return t.creatorVkbSpace;
    if (key === 'DEL') return t.creatorVkbDel;
    if (key === 'CLR') return t.creatorVkbClear;
    if (key === 'OK') return t.creatorVkbDone;
    return key;
  };

  const rowBoxClass = (row: CreatorRowId) =>
    `px-2.5 py-1.5 flex flex-col gap-1 transition-colors ${
      focusRow === row
        ? 'bg-[#352B25] border-2 border-[#D9B45B] shadow-[inset_0_0_8px_rgba(217,180,91,0.28)]'
        : 'bg-[#1D1816] border border-[#4A3528] hover:border-[#D9B45B]/55'
    }`;

  const previewDisplayName = resolveDisplayName(playerName, language);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.creatorTitle}
      className="pointer-events-auto relative flex-1 flex flex-col items-center justify-center px-2"
    >
      <div
        className="pointer-events-none absolute -inset-[6%] bg-[radial-gradient(ellipse_at_center,rgba(27,42,56,0.78)_0%,rgba(27,42,56,0.45)_65%,rgba(27,42,56,0.22)_100%)]"
        aria-hidden="true"
      />

      <section className="relative z-10 parchment-frame w-full max-w-[min(98%,760px)] max-h-full p-2.5 sm:p-3.5 flex flex-col gap-2 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#D9B45B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h1 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.9rem,1.6vw,1.2rem)] leading-tight truncate">
                {t.creatorTitle}
              </h1>
              <p className="font-ui text-[#EFE4CE]/75 text-[clamp(0.54rem,0.85vw,0.7rem)] truncate">
                {t.creatorSubtitle}
              </p>
            </div>
          </div>
          <span className="font-pixel text-[10px] sm:text-xs text-[#D9B45B] shrink-0">
            {isXbox ? t.inputXbox : t.inputKeyboard}
          </span>
        </div>

        {/* Main 2-Column Body: Customization Rows / Virtual Keyboard (Left) + 3x Live Preview (Right) */}
        <div className="grid grid-cols-1 md:grid-cols-[1.58fr_1fr] gap-2.5 items-stretch min-h-0 flex-1 overflow-y-auto">
          {/* Left Column */}
          <div className="flex flex-col gap-1.5 min-w-0">
            {/* 0. Character Name Field (Direct PC Input + Xbox Virtual Keyboard Toggle) */}
            <div
              onMouseEnter={() => {
                if (!virtualKeyboardOpen) onFocusRow('name');
              }}
              className={rowBoxClass('name')}
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="protagonist-name-input"
                  className="font-pixel text-[10px] sm:text-xs text-[#D9B45B]"
                >
                  {t.creatorRowName}
                </label>
                <span className="font-pixel text-[10px] text-[#EFE4CE]/65 tabular-nums">
                  {playerName.length}/{MAX_PLAYER_NAME_LENGTH}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  id="protagonist-name-input"
                  ref={nameInputRef}
                  type="text"
                  maxLength={MAX_PLAYER_NAME_LENGTH}
                  value={playerName}
                  placeholder={t.creatorNamePlaceholder}
                  onFocus={() => onFocusRow('name')}
                  onChange={(e) => onChangeName(e.target.value)}
                  className="flex-1 min-w-0 bg-[#141110] border border-[#4A3528] focus:border-[#D9B45B] focus:outline-none px-2 py-1 font-gothic font-bold text-xs sm:text-sm text-[#EFE4CE] placeholder:text-[#EFE4CE]/35"
                />

                <button
                  type="button"
                  onClick={() => {
                    onFocusRow('name');
                    onToggleVirtualKeyboard();
                  }}
                  className={`cursor-pointer px-2 py-1 font-pixel text-[10px] sm:text-[11px] flex items-center gap-1 shrink-0 transition-colors ${
                    virtualKeyboardOpen
                      ? 'bg-[#D9B45B] text-[#241E1C] font-bold border border-[#D9B45B]'
                      : 'bg-[#241E1C] text-[#D9B45B] border border-[#D9B45B]/75 hover:bg-[#352B25]'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.creatorOpenVkbButton}</span>
                </button>
              </div>
            </div>

            {virtualKeyboardOpen ? (
              /* ================= XBOX-NAVIGABLE VIRTUAL KEYBOARD ================= */
              <div className="bg-[#1D1816] border-2 border-[#D9B45B] p-2.5 flex flex-col gap-2 flex-1 justify-between">
                <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-1.5">
                  <span className="font-gothic font-bold text-xs sm:text-sm text-[#D9B45B]">
                    {t.creatorVkbTitle}
                  </span>
                  <button
                    type="button"
                    onClick={onBackspaceName}
                    className="cursor-pointer px-2 py-0.5 bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B] font-pixel text-[10px] text-[#EFE4CE] inline-flex items-center gap-1"
                  >
                    <ControlPromptBadge isXbox={isXbox} xboxButton="X" keyboardKey="X" />
                    <Delete className="w-3 h-3" aria-hidden="true" />
                    <span>{t.creatorVkbDel}</span>
                  </button>
                </div>

                <div className="flex flex-col gap-1">
                  {VIRTUAL_KEYBOARD_ROWS.map((rowKeys, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-10 gap-1">
                      {rowKeys.map((keyChar, cIdx) => {
                        // Merge col 8 and col 9 visually into one wide OK button
                        if (rIdx === 3 && cIdx === 9) return null;
                        const isWideOk = rIdx === 3 && cIdx === 8;
                        const isFocused =
                          virtualKeyboardRow === rIdx &&
                          (isWideOk
                            ? virtualKeyboardCol === 8 || virtualKeyboardCol === 9
                            : virtualKeyboardCol === cIdx);
                        const isActionKey =
                          keyChar === 'DEL' ||
                          keyChar === 'CLR' ||
                          keyChar === 'OK' ||
                          keyChar === ' ';

                        return (
                          <button
                            key={`${rIdx}-${cIdx}`}
                            type="button"
                            onMouseEnter={() => onHoverVirtualKey(rIdx, cIdx)}
                            onClick={() => {
                              onHoverVirtualKey(rIdx, cIdx);
                              onPressVirtualKey(keyChar);
                            }}
                            className={`cursor-pointer py-1.5 px-0.5 font-pixel text-[10px] sm:text-xs leading-none transition-colors truncate ${
                              isWideOk ? 'col-span-2' : ''
                            } ${
                              isFocused
                                ? keyChar === 'OK'
                                  ? 'bg-[#3FE0A0] text-[#1B2A38] font-bold border-2 border-[#EFE4CE]'
                                  : 'bg-[#D9B45B] text-[#241E1C] font-bold border-2 border-[#EFE4CE]'
                                : keyChar === 'OK'
                                ? 'bg-[#1E3328] text-[#3FE0A0] border border-[#3FE0A0]/80 hover:border-[#3FE0A0]'
                                : isActionKey
                                ? 'bg-[#2C221E] text-[#D9B45B] border border-[#4A3528] hover:border-[#D9B45B]'
                                : 'bg-[#241E1C] text-[#EFE4CE] border border-[#4A3528] hover:border-[#D9B45B]/75'
                            }`}
                          >
                            {renderVirtualKeyLabel(keyChar)}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>

                <p className="font-pixel text-[9px] sm:text-[10px] text-[#EFE4CE]/75 text-center pt-1 border-t border-[#4A3528]">
                  {isXbox ? t.creatorVkbHintXbox : t.creatorVkbHintKeyboard}
                </p>
              </div>
            ) : (
              /* ================= 5 APPEARANCE CUSTOMIZATION ROWS ================= */
              <>
                {/* 1. Gender */}
                <div
                  onMouseEnter={() => onFocusRow('gender')}
                  className={rowBoxClass('gender')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] sm:text-xs text-[#D9B45B]">
                      {t.creatorRowGender}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous gender"
                        onClick={() => {
                          onFocusRow('gender');
                          onCycleOption('gender', -1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-pixel text-[10px] sm:text-xs text-[#EFE4CE] min-w-[64px] text-center">
                        {genderLabel(appearance.gender)}
                      </span>
                      <button
                        type="button"
                        aria-label="Next gender"
                        onClick={() => {
                          onFocusRow('gender');
                          onCycleOption('gender', 1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {GENDER_OPTIONS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={appearance.gender === g}
                        onClick={() => {
                          onFocusRow('gender');
                          if (g === 'other' && (!appearance.outfitId || appearance.outfitId === 'farm_default')) {
                            onSetField({ gender: g, outfitId: 'outfit_neutral_tunic_vest' });
                          } else {
                            onSetField({ gender: g });
                          }
                        }}
                        className={`cursor-pointer py-0.5 px-1.5 font-pixel text-[10px] sm:text-[11px] transition-colors ${
                          appearance.gender === g
                            ? 'bg-[#D9B45B] text-[#241E1C] font-bold'
                            : 'bg-[#241E1C] text-[#EFE4CE]/80 border border-[#4A3528] hover:border-[#D9B45B]/60'
                        }`}
                      >
                        {genderLabel(g)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Body Type */}
                <div
                  onMouseEnter={() => onFocusRow('bodyType')}
                  className={rowBoxClass('bodyType')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] sm:text-xs text-[#D9B45B]">
                      {t.creatorRowBodyType}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous body type"
                        onClick={() => {
                          onFocusRow('bodyType');
                          onCycleOption('bodyType', -1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-pixel text-[10px] sm:text-xs text-[#EFE4CE] min-w-[64px] text-center">
                        {bodyLabel(appearance.bodyType)}
                      </span>
                      <button
                        type="button"
                        aria-label="Next body type"
                        onClick={() => {
                          onFocusRow('bodyType');
                          onCycleOption('bodyType', 1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {BODY_TYPE_OPTIONS.map((b) => (
                      <button
                        key={b}
                        type="button"
                        aria-pressed={normalizeBodyType(appearance.bodyType) === b}
                        onClick={() => {
                          onFocusRow('bodyType');
                          onSetField({ bodyType: b });
                        }}
                        className={`cursor-pointer py-0.5 px-1 font-pixel text-[9px] sm:text-[10px] transition-colors truncate ${
                          normalizeBodyType(appearance.bodyType) === b
                            ? 'bg-[#D9B45B] text-[#241E1C] font-bold'
                            : 'bg-[#241E1C] text-[#EFE4CE]/80 border border-[#4A3528] hover:border-[#D9B45B]/60'
                        }`}
                      >
                        {bodyLabel(b)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Skin Tone */}
                <div
                  onMouseEnter={() => onFocusRow('skinTone')}
                  className={rowBoxClass('skinTone')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] sm:text-xs text-[#D9B45B]">
                      {t.creatorRowSkinTone}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous skin tone"
                        onClick={() => {
                          onFocusRow('skinTone');
                          onCycleOption('skinTone', -1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-pixel text-[10px] sm:text-xs text-[#EFE4CE] min-w-[64px] text-center">
                        {skinLabel(appearance.skinTone)}
                      </span>
                      <button
                        type="button"
                        aria-label="Next skin tone"
                        onClick={() => {
                          onFocusRow('skinTone');
                          onCycleOption('skinTone', 1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {SKIN_TONE_PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        aria-pressed={appearance.skinTone === pal.id}
                        onClick={() => {
                          onFocusRow('skinTone');
                          onSetField({ skinTone: pal.id });
                        }}
                        className={`cursor-pointer py-0.5 px-1 flex items-center justify-center gap-1 font-pixel text-[10px] transition-colors ${
                          appearance.skinTone === pal.id
                            ? 'bg-[#D9B45B] text-[#241E1C] font-bold'
                            : 'bg-[#241E1C] text-[#EFE4CE]/80 border border-[#4A3528] hover:border-[#D9B45B]/60'
                        }`}
                      >
                        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 shrink-0" aria-hidden="true">
                          <rect
                            width="12"
                            height="12"
                            fill={pal.base}
                            stroke="#1B2A38"
                            strokeWidth="1.5"
                          />
                        </svg>
                        <span className="truncate">{pal.labels[language]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Starting Outfit Color (Real palette swap on clothing) */}
                <div
                  onMouseEnter={() => onFocusRow('outfitColor')}
                  className={rowBoxClass('outfitColor')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] sm:text-xs text-[#D9B45B]">
                      {t.creatorRowOutfitColor}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous outfit color"
                        onClick={() => {
                          onFocusRow('outfitColor');
                          onCycleOption('outfitColor', -1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-pixel text-[10px] sm:text-xs text-[#EFE4CE] min-w-[64px] text-center">
                        {outfitColorLabel(appearance.starterOutfitColor ?? 'classic')}
                      </span>
                      <button
                        type="button"
                        aria-label="Next outfit color"
                        onClick={() => {
                          onFocusRow('outfitColor');
                          onCycleOption('outfitColor', 1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {STARTING_OUTFIT_COLORS.map((pal) => {
                      const activeColor = appearance.starterOutfitColor ?? 'classic';
                      const usingBaseTunic = !appearance.outfitId || appearance.outfitId === 'farm_default' || appearance.outfitId === 'outfit_tunic_base';
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          aria-pressed={usingBaseTunic && activeColor === pal.id}
                          onClick={() => {
                            onFocusRow('outfitColor');
                            onSetField({ starterOutfitColor: pal.id, outfitId: 'farm_default' });
                          }}
                          className={`cursor-pointer py-0.5 px-1 flex items-center justify-center gap-1 font-pixel text-[9px] sm:text-[10px] transition-colors ${
                            usingBaseTunic && activeColor === pal.id
                              ? 'bg-[#D9B45B] text-[#241E1C] font-bold'
                              : 'bg-[#241E1C] text-[#EFE4CE]/80 border border-[#4A3528] hover:border-[#D9B45B]/60'
                          }`}
                        >
                          <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 shrink-0" aria-hidden="true">
                            <rect
                              width="12"
                              height="12"
                              fill={pal.base}
                              stroke="#EFE4CE"
                              strokeWidth="1"
                            />
                            <rect x="7" y="7" width="4" height="4" fill={pal.accent} />
                          </svg>
                          <span className="truncate">{pal.labels[language]}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-4 gap-1 pt-0.5">
                    {CREATOR_STARTER_OUTFIT_OPTIONS.map((opt) => {
                      const isSelected =
                        opt.id === 'farm_default'
                          ? !appearance.outfitId || appearance.outfitId === 'farm_default' || appearance.outfitId === 'outfit_tunic_base'
                          : appearance.outfitId === opt.id;
                      const highlightUnisex = appearance.gender === 'other' && opt.unisex;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            onFocusRow('outfitColor');
                            onSetField({ outfitId: opt.id });
                          }}
                          className={`cursor-pointer py-0.5 px-1 font-pixel text-[8px] sm:text-[9px] transition-colors truncate ${
                            isSelected
                              ? 'bg-[#3FE0A0] text-[#1B2A38] font-bold border border-[#3FE0A0]'
                              : highlightUnisex
                              ? 'bg-[#1A2A28] text-[#9FE6C5] border border-[#3FE0A0]/55 hover:border-[#3FE0A0]'
                              : 'bg-[#241E1C] text-[#EFE4CE]/75 border border-[#4A3528] hover:border-[#D9B45B]/60'
                          }`}
                        >
                          {opt.labels[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Hair Style (Modular Paper-Doll Layer) */}
                <div
                  onMouseEnter={() => onFocusRow('hairStyle')}
                  className={rowBoxClass('hairStyle')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] sm:text-xs text-[#D9B45B]">
                      {t.creatorRowHairStyle}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous hair style"
                        onClick={() => {
                          onFocusRow('hairStyle');
                          onCycleOption('hairStyle', -1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-pixel text-[10px] sm:text-xs text-[#EFE4CE] min-w-[64px] text-center">
                        {hairStyleLabel(appearance.hairStyle)}
                      </span>
                      <button
                        type="button"
                        aria-label="Next hair style"
                        onClick={() => {
                          onFocusRow('hairStyle');
                          onCycleOption('hairStyle', 1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                    {HAIR_STYLE_OPTIONS.map((styleId) => (
                      <button
                        key={styleId}
                        type="button"
                        aria-pressed={normalizeHairStyle(appearance.hairStyle) === styleId}
                        onClick={() => {
                          onFocusRow('hairStyle');
                          onSetField({ hairStyle: styleId });
                        }}
                        className={`cursor-pointer py-0.5 px-1 font-pixel text-[9px] sm:text-[10px] transition-colors truncate ${
                          normalizeHairStyle(appearance.hairStyle) === styleId
                            ? 'bg-[#D9B45B] text-[#241E1C] font-bold'
                            : 'bg-[#241E1C] text-[#EFE4CE]/80 border border-[#4A3528] hover:border-[#D9B45B]/60'
                        }`}
                      >
                        {hairStyleLabel(styleId)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Hair Color */}
                <div
                  onMouseEnter={() => onFocusRow('hairColor')}
                  className={rowBoxClass('hairColor')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] sm:text-xs text-[#D9B45B]">
                      {t.creatorRowHairColor}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous hair color"
                        onClick={() => {
                          onFocusRow('hairColor');
                          onCycleOption('hairColor', -1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-pixel text-[10px] sm:text-xs text-[#EFE4CE] min-w-[64px] text-center">
                        {hairColorLabel(appearance.hairColor)}
                      </span>
                      <button
                        type="button"
                        aria-label="Next hair color"
                        onClick={() => {
                          onFocusRow('hairColor');
                          onCycleOption('hairColor', 1);
                        }}
                        className="cursor-pointer p-0.5 text-[#EFE4CE]/75 hover:text-[#D9B45B]"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {HAIR_COLOR_PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        aria-pressed={appearance.hairColor === pal.id}
                        onClick={() => {
                          onFocusRow('hairColor');
                          onSetField({ hairColor: pal.id });
                        }}
                        className={`cursor-pointer py-0.5 px-1 flex items-center justify-center gap-1 font-pixel text-[9px] sm:text-[10px] transition-colors ${
                          appearance.hairColor === pal.id
                            ? 'bg-[#D9B45B] text-[#241E1C] font-bold'
                            : 'bg-[#241E1C] text-[#EFE4CE]/80 border border-[#4A3528] hover:border-[#D9B45B]/60'
                        }`}
                      >
                        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 shrink-0" aria-hidden="true">
                          <rect
                            width="12"
                            height="12"
                            fill={pal.base}
                            stroke="#EFE4CE"
                            strokeWidth="1"
                          />
                        </svg>
                        <span className="truncate">{pal.labels[language]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Live 3x Rotating Sprite Preview + Nameplate + Confirm CTA */}
          <div className="bg-[#1D1816] border border-[#4A3528] p-2.5 flex flex-col items-center justify-between gap-2">
            <div className="w-full text-center">
              <div className="font-gothic font-bold text-[#D9B45B] text-xs sm:text-sm truncate">
                {previewDisplayName}
              </div>
              <p className="font-pixel text-[9px] sm:text-[10px] text-[#EFE4CE]/65">
                {genderLabel(appearance.gender)} · {t.creatorPreviewTitle}
              </p>
            </div>

            <div className="relative flex flex-col items-center justify-center bg-[#151E28] border border-[#D9B45B]/55 px-3 py-1.5 shadow-[inset_0_0_18px_rgba(27,42,56,0.95)] w-full">
              <canvas
                ref={previewCanvasRef}
                width={192}
                height={192}
                className="pixel-canvas block w-32 h-32 sm:w-36 sm:h-36"
              />
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAutoRotate(false);
                    setSelectedDirIdx((v) => (v + 3) % 4);
                  }}
                  className="cursor-pointer p-1 bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#D9B45B] hover:text-[#D9B45B]"
                  aria-label="Rotate left"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`cursor-pointer px-1.5 py-0.5 font-pixel text-[9px] inline-flex items-center gap-1 border transition-colors ${
                    autoRotate
                      ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                      : 'bg-[#241E1C] text-[#EFE4CE]/80 border-[#4A3528] hover:border-[#D9B45B]'
                  }`}
                >
                  <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>{language === 'pt-BR' ? 'Girar' : 'Spin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoRotate(false);
                    setSelectedDirIdx((v) => (v + 1) % 4);
                  }}
                  className="cursor-pointer p-1 bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#D9B45B] hover:text-[#D9B45B]"
                  aria-label="Rotate right"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="mt-1 grid grid-cols-4 gap-1 w-full">
                {(
                  [
                    { idx: 0, pt: 'Frente', en: 'Front' },
                    { idx: 1, pt: 'Esq.', en: 'Left' },
                    { idx: 2, pt: 'Dir.', en: 'Right' },
                    { idx: 3, pt: 'Costas', en: 'Back' },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.idx}
                    type="button"
                    onClick={() => {
                      setAutoRotate(false);
                      setSelectedDirIdx(d.idx);
                    }}
                    className={`cursor-pointer py-0.5 font-pixel text-[9px] border transition-colors ${
                      !autoRotate && selectedDirIdx === d.idx
                        ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                        : 'bg-[#241E1C] text-[#EFE4CE]/75 border-[#4A3528] hover:border-[#D9B45B]/65'
                    }`}
                  >
                    {language === 'pt-BR' ? d.pt : d.en}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-focused={focusRow === 'confirm' && !virtualKeyboardOpen}
              onMouseEnter={() => {
                if (!virtualKeyboardOpen) onFocusRow('confirm');
              }}
              onClick={onConfirm}
              className="parchment-cta cursor-pointer w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-1.5 font-gothic font-bold text-xs sm:text-sm tracking-wide whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.creatorConfirmButton}</span>
            </button>
          </div>
        </div>

        {/* Footer Hints */}
        <div className="pt-1 border-t border-[#4A3528] text-center font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          {virtualKeyboardOpen
            ? isXbox
              ? t.creatorVkbHintXbox
              : t.creatorVkbHintKeyboard
            : isXbox
            ? t.creatorHintXbox
            : t.creatorHintKeyboard}
        </div>
      </section>
    </div>
  );
}
