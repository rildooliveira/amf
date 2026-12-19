import { ChangeEvent, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  Globe,
  Lock,
  Minus,
  Music,
  Play,
  Plus,
  Save,
  Sparkles,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AudioSettings } from '../audio';
import { FIREPLACE_RECIPES } from '../data/fireplaceRecipes';
import { PLUSHIE_CATALOG } from '../data/plushies';
import { VALLEY_RESTORATION_PROJECTS } from '../data/restorationProjects';
import {
  ACHIEVEMENTS_CATALOG,
  AchievementId,
  computeTotalGamerscore,
  MAX_GAMERSCORE,
} from '../game/achievements';
import type { GameSnapshot, Language, PauseOptionId } from '../game/config';
import { FISH_SPECIES } from '../game/fishing';
import type { TranslationDictionary } from '../game/i18n';
import { useActiveVersion } from '../hooks/useActiveVersion';
import { ControlPromptBadge } from './ControlPrompts';

interface PauseMenuModalProps {
  selectedIndex: number;
  lastSavedAt: string | null;
  language: Language;
  audioSettings: AudioSettings;
  isXbox: boolean;
  t: TranslationDictionary;
  snapshot: GameSnapshot;
  onSelectIndex: (index: number) => void;
  onExecute: (opt: PauseOptionId) => void;
  onChangeAudioSetting: (channel: keyof AudioSettings, value: number) => void;
  onImportJson: (rawText: string) => void;
  onClose: () => void;
}

export const PAUSE_MENU_ITEMS: readonly PauseOptionId[] = [
  'resume',
  'achievements',
  'calendar',
  'volume_master',
  'volume_music',
  'volume_sfx',
  'save',
  'export',
  'import',
  'language',
];

function isAudioOption(opt: PauseOptionId): opt is 'volume_master' | 'volume_music' | 'volume_sfx' {
  return opt === 'volume_master' || opt === 'volume_music' || opt === 'volume_sfx';
}

function getAudioChannel(opt: 'volume_master' | 'volume_music' | 'volume_sfx'): keyof AudioSettings {
  if (opt === 'volume_master') return 'master';
  if (opt === 'volume_music') return 'music';
  return 'sfx';
}

function getAchievementProgressInfo(
  id: AchievementId,
  snapshot: GameSnapshot | null,
  language: Language
): { current: number; target: number; label: string } | null {
  if (!snapshot) return null;
  switch (id) {
    case 'cinzaverde_restart': {
      const days = Math.min(7, snapshot.day);
      return {
        current: days,
        target: 7,
        label: language === 'pt-BR' ? `Dia ${days}/7` : `Day ${days}/7`,
      };
    }
    case 'claw_master': {
      const c = snapshot.unlockedPlushieIds.length;
      const max = PLUSHIE_CATALOG.length;
      return { current: c, target: max, label: `${c}/${max}` };
    }
    case 'master_angler': {
      const c = FISH_SPECIES.filter(
        (f) => (snapshot.fishingAlbum[f.id]?.caughtCount ?? 0) > 0
      ).length;
      const max = FISH_SPECIES.length;
      return { current: c, target: max, label: `${c}/${max}` };
    }
    case 'museum_guardian': {
      const c = Math.min(9, snapshot.museumDonatedIds.length);
      return { current: c, target: 9, label: `${c}/9` };
    }
    case 'mine_depth_five': {
      const c = snapshot.mineFloor5Discovered ? 1 : 0;
      return {
        current: c,
        target: 1,
        label: c ? (language === 'pt-BR' ? 'Andar 5 alcançado' : 'Floor 5 reached') : '0/1',
      };
    }
    case 'farm_architect': {
      let built = 0;
      if ((snapshot.buildingLevels.coop ?? 0) >= 2 || snapshot.builtBlueprints.includes('coop')) built++;
      if ((snapshot.buildingLevels.barn ?? 0) >= 2 || snapshot.builtBlueprints.includes('barn')) built++;
      if ((snapshot.buildingLevels.well_silo ?? 0) >= 2 || snapshot.builtBlueprints.includes('well_silo')) built++;
      if (snapshot.houseUpgraded) built++;
      return { current: built, target: 4, label: `${built}/4` };
    }
    case 'kitchen_master': {
      const c = Math.min(FIREPLACE_RECIPES.length, snapshot.cookedRecipeIds.length);
      return { current: c, target: FIREPLACE_RECIPES.length, label: `${c}/${FIREPLACE_RECIPES.length}` };
    }
    case 'river_captain': {
      const c = (snapshot.boat.visitedWaterfall ? 1 : 0) + (snapshot.boat.visitedSea ? 1 : 0);
      return {
        current: c,
        target: 2,
        label:
          language === 'pt-BR'
            ? `${c}/2 (${snapshot.boat.visitedWaterfall ? '✓' : '·'} Cachoeira · ${snapshot.boat.visitedSea ? '✓' : '·'} Mar)`
            : `${c}/2 (${snapshot.boat.visitedWaterfall ? '✓' : '·'} Waterfall · ${snapshot.boat.visitedSea ? '✓' : '·'} Sea)`,
      };
    }
    case 'heart_of_cinzaverde': {
      const c = snapshot.completedValleyProjects.length;
      return {
        current: c,
        target: VALLEY_RESTORATION_PROJECTS.length,
        label: `${c}/${VALLEY_RESTORATION_PROJECTS.length}`,
      };
    }
    case 'true_home': {
      const c = snapshot.storyAct === 3 && (snapshot.relationships.hasChild || snapshot.relationships.spouseId !== null)
        ? 3
        : Math.min(2, snapshot.storyAct - 1);
      return {
        current: c,
        target: 3,
        label: language === 'pt-BR' ? `Ato ${snapshot.storyAct}/3` : `Act ${snapshot.storyAct}/3`,
      };
    }
    case 'rhythm_star': {
      const done = snapshot.unlockedAchievementIds.includes('rhythm_star') ? 1 : 0;
      return {
        current: done,
        target: 1,
        label: `${done}/1`,
      };
    }
    case 'iron_arm_champion': {
      const str = Math.min(20, snapshot.characterStats.attributes.strength);
      return {
        current: str,
        target: 20,
        label: language === 'pt-BR' ? `Força ${str}/20` : `Strength ${str}/20`,
      };
    }
  }
}

export function Achievements1000GPanel({
  unlockedIds,
  language,
  snapshot = null,
}: {
  unlockedIds: AchievementId[];
  language: Language;
  snapshot?: GameSnapshot | null;
}) {
  const totalG = computeTotalGamerscore(unlockedIds);
  const pct = Math.min(100, Math.round((totalG / MAX_GAMERSCORE) * 100));

  return (
    <div className="flex flex-col gap-2 min-h-0 flex-1 overflow-y-auto pr-0.5">
      {/* Gamerscore Master Bar (X / 1000G) */}
      <div className="bg-[#1D1816] border border-[#D9B45B]/75 px-3 py-2 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 font-pixel text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#D9B45B]">
            <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-num tabular-nums">
              {language === 'pt-BR' ? 'Conquistas Xbox' : 'Xbox Achievements'} (
              {unlockedIds.length}/{ACHIEVEMENTS_CATALOG.length})
            </span>
          </span>
          <span className="text-[#EFE4CE] font-bold font-num tabular-nums">
            <span className="text-[#D9B45B]">{totalG}</span> / {MAX_GAMERSCORE}G
          </span>
        </div>
        <div className="w-full h-2 bg-[#14100E] border border-[#4A3528] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#D9B45B] to-[#3FE0A0] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* 10 Official 1000G Achievement Cards */}
      <div className="grid grid-cols-1 gap-1.5">
        {ACHIEVEMENTS_CATALOG.map((ach) => {
          const unlocked = unlockedIds.includes(ach.id);
          const progress = getAchievementProgressInfo(ach.id, snapshot, language);
          const barPct = unlocked
            ? 100
            : progress
            ? Math.min(100, Math.round((progress.current / Math.max(1, progress.target)) * 100))
            : 0;

          return (
            <div
              key={ach.id}
              className={`px-2.5 py-2 border flex items-start justify-between gap-2.5 ${
                unlocked
                  ? 'bg-[#2E2620] border-[#D9B45B]/85'
                  : 'bg-[#1A1614] border-[#4A3528]/80 opacity-85'
              }`}
            >
              <div className="flex items-start gap-2 min-w-0 flex-1">
                <div
                  className={`w-7 h-7 shrink-0 border flex items-center justify-center mt-0.5 ${
                    unlocked
                      ? 'bg-[#3A2E1E] border-[#D9B45B] text-[#D9B45B]'
                      : 'bg-[#141110] border-[#4A3528] text-[#EFE4CE]/40'
                  }`}
                >
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-gothic font-bold text-xs leading-tight truncate ${
                        unlocked ? 'text-[#EFE4CE]' : 'text-[#EFE4CE]/75'
                      }`}
                    >
                      {ach.titles[language]}
                    </span>
                    <span
                      className={`font-pixel text-[11px] font-bold tabular-nums shrink-0 ${
                        unlocked ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/50'
                      }`}
                    >
                      {ach.gamerscore}G
                    </span>
                  </div>
                  <p className="font-ui text-[10px] text-[#EFE4CE]/72 leading-snug mt-0.5">
                    {ach.descriptions[language]}
                  </p>
                  {progress && (
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-[#120F0D] border border-[#4A3528]/70 overflow-hidden">
                        <div
                          className={`h-full ${unlocked ? 'bg-[#3FE0A0]' : 'bg-[#D9B45B]/75'}`}
                          style={{ width: `${barPct}%` }}
                        />
                      </div>
                      <span className="font-pixel text-[9px] text-[#EFE4CE]/70 tabular-nums shrink-0">
                        {progress.label}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Pause, 1000G Xbox Achievements, Cozy-Gothic Audio Sliders & Save/Load JSON Menu Modal
 * (strictly inside 90% Title-Safe Area).
 */
export function PauseMenuModal({
  selectedIndex,
  lastSavedAt,
  language,
  audioSettings,
  isXbox,
  t,
  snapshot,
  onSelectIndex,
  onExecute,
  onChangeAudioSetting,
  onImportJson,
  onClose,
}: PauseMenuModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [viewMode, setViewMode] = useState<'menu' | 'achievements'>('menu');
  const activeVersion = useActiveVersion();

  const formattedSavedTime = (() => {
    if (!lastSavedAt) return t.pauseNeverSaved;
    try {
      const date = new Date(lastSavedAt);
      if (Number.isNaN(date.getTime())) return lastSavedAt;
      return date.toLocaleTimeString(language === 'pt-BR' ? 'pt-BR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return lastSavedAt;
    }
  })();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file
      .text()
      .then((text) => {
        onImportJson(text);
      })
      .catch(() => {
        onImportJson('');
      })
      .finally(() => {
        e.target.value = '';
      });
  };

  const handleOptionActivate = (opt: PauseOptionId) => {
    if (opt === 'import') {
      fileInputRef.current?.click();
      return;
    }
    if (opt === 'achievements') {
      setViewMode('achievements');
      return;
    }
    onExecute(opt);
  };

  const getOptionMeta = (
    opt: Exclude<PauseOptionId, 'volume_master' | 'volume_music' | 'volume_sfx'>
  ) => {
    switch (opt) {
      case 'resume':
        return { label: t.pauseResume, Icon: Play, accent: true };
      case 'achievements':
        return {
          label:
            language === 'pt-BR'
              ? `Conquistas Xbox (${snapshot.totalGamerscore}/${MAX_GAMERSCORE}G)`
              : `Xbox Achievements (${snapshot.totalGamerscore}/${MAX_GAMERSCORE}G)`,
          Icon: Trophy,
          accent: false,
        };
      case 'calendar':
        return {
          label: language === 'pt-BR' ? 'Calendário & Festivais [C]' : 'Calendar & Festivals [C]',
          Icon: Calendar,
          accent: false,
        };
      case 'save':
        return {
          label:
            language === 'pt-BR'
              ? `Slot ${snapshot.activeSaveSlot} · Salva ao Dormir`
              : `Slot ${snapshot.activeSaveSlot} · Saves on Sleep`,
          Icon: Save,
          accent: false,
        };
      case 'export':
        return { label: t.pauseExportJson, Icon: Download, accent: false };
      case 'import':
        return { label: t.pauseImportJson, Icon: Upload, accent: false };
      case 'language':
        return { label: t.pauseToggleLang, Icon: Globe, accent: false };
    }
  };

  const focusedOpt = PAUSE_MENU_ITEMS[selectedIndex] ?? 'resume';
  const focusedIsAudio = isAudioOption(focusedOpt);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.pauseTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/80 p-2 sm:p-3"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      <div className="parchment-frame w-full max-w-[min(96%,500px)] max-h-full overflow-hidden p-3.5 sm:p-4 flex flex-col gap-2.5">
        {/* Header + View Switcher (Menu | Conquistas 1000G) */}
        <div className="flex items-start justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h2 className="font-gothic font-bold text-[#D9B45B] text-sm sm:text-base leading-tight">
                {t.pauseTitle}
              </h2>
              <span className="font-pixel text-[10px] text-[#EFE4CE]/55 tabular-nums">
                v{activeVersion}
              </span>
            </div>
            <p className="font-ui text-[11px] sm:text-xs text-[#EFE4CE]/75 mt-0.5">
              {t.pauseSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.pauseResume}
            className="parchment-button cursor-pointer p-1 text-[#EFE4CE] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Inline 2-Tab Switcher: Pause Controls vs. Xbox 1000G Achievements */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode('menu')}
            className={`cursor-pointer py-1.5 px-2 font-pixel text-[11px] flex items-center justify-center gap-1.5 border transition-colors ${
              viewMode === 'menu'
                ? 'bg-[#352B25] border-[#D9B45B] text-[#D9B45B]'
                : 'bg-[#1D1816] border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/60'
            }`}
          >
            <Play className="w-3 h-3" aria-hidden="true" />
            <span>{language === 'pt-BR' ? 'Opções' : 'Options'}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('achievements')}
            className={`cursor-pointer py-1.5 px-2 font-pixel text-[11px] flex items-center justify-center gap-1.5 border transition-colors ${
              viewMode === 'achievements'
                ? 'bg-[#352B25] border-[#D9B45B] text-[#D9B45B]'
                : 'bg-[#1D1816] border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/60'
            }`}
          >
            <Trophy className="w-3 h-3" aria-hidden="true" />
            <span className="font-num tabular-nums">
              {language === 'pt-BR' ? 'Conquistas' : 'Achievements'} ({snapshot.totalGamerscore}G)
            </span>
          </button>
        </div>

        {viewMode === 'achievements' ? (
          <Achievements1000GPanel
            unlockedIds={snapshot.unlockedAchievementIds}
            language={language}
            snapshot={snapshot}
          />
        ) : (
          <div className="flex flex-col gap-2 overflow-y-auto min-h-0 flex-1 pr-0.5">
            {/* Active Save Slot & Last Saved Timestamp (Auto-Saves on Sleep) */}
            <div className="bg-[#1D1816] border border-[#4A3528] px-2.5 py-1.5 flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-[11px]">
              <span className="text-[#D9B45B] font-bold">
                SLOT {snapshot.activeSaveSlot} · {t.pauseLastSaved}
              </span>
              <span className="text-[#3FE0A0] tabular-nums">{formattedSavedTime}</span>
            </div>

            {/* Resume + Achievements + Audio Sliders + Save/Language Actions */}
            <div className="flex flex-col gap-1.5">
              {PAUSE_MENU_ITEMS.map((opt, idx) => {
                const isFocused = selectedIndex === idx;

                if (isAudioOption(opt)) {
                  const channel = getAudioChannel(opt);
                  const rawVal = audioSettings[channel];
                  const pct = Math.round(rawVal * 100);
                  const label =
                    opt === 'volume_master'
                      ? t.pauseVolumeMaster
                      : opt === 'volume_music'
                      ? t.pauseVolumeMusic
                      : t.pauseVolumeSfx;
                  const Icon =
                    pct === 0
                      ? VolumeX
                      : opt === 'volume_master'
                      ? Volume2
                      : opt === 'volume_music'
                      ? Music
                      : Sparkles;
                  const fillColor =
                    pct === 0 ? '#5B587A' : opt === 'volume_music' ? '#3FE0A0' : '#D9B45B';

                  return (
                    <div
                      key={opt}
                      data-focused={isFocused}
                      onMouseEnter={() => onSelectIndex(idx)}
                      className={`w-full px-2.5 py-1.5 flex flex-col gap-1 border transition-colors ${
                        isFocused
                          ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.28)]'
                          : 'bg-[#1D1816]/90 border-[#4A3528]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-pixel text-[11px] sm:text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            isFocused ? 'text-[#D9B45B]' : 'text-[#EFE4CE]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                        </span>
                        <span className="text-[#3FE0A0] tabular-nums">{pct}%</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`${label} -`}
                          onClick={() => {
                            onSelectIndex(idx);
                            onChangeAudioSetting(
                              channel,
                              Math.max(0, Number((rawVal - 0.1).toFixed(2)))
                            );
                          }}
                          className="cursor-pointer w-6 h-5 flex items-center justify-center bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE] hover:border-[#D9B45B] hover:text-[#D9B45B]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>

                        <div className="relative flex-1 h-4 flex items-center">
                          <svg
                            viewBox="0 0 100 8"
                            preserveAspectRatio="none"
                            className="w-full h-2.5 border border-[#4A3528] bg-[#161210]"
                            aria-hidden="true"
                          >
                            <rect x="0" y="0" width={pct} height="8" fill={fillColor} />
                          </svg>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={pct}
                            aria-label={label}
                            onFocus={() => onSelectIndex(idx)}
                            onChange={(e) => {
                              onSelectIndex(idx);
                              onChangeAudioSetting(channel, Number(e.target.value) / 100);
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </div>

                        <button
                          type="button"
                          aria-label={`${label} +`}
                          onClick={() => {
                            onSelectIndex(idx);
                            onChangeAudioSetting(
                              channel,
                              Math.min(1, Number((rawVal + 0.1).toFixed(2)))
                            );
                          }}
                          className="cursor-pointer w-6 h-5 flex items-center justify-center bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE] hover:border-[#D9B45B] hover:text-[#D9B45B]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                }

                const { label, Icon, accent } = getOptionMeta(opt);

                return (
                  <button
                    key={opt}
                    type="button"
                    data-focused={isFocused}
                    onMouseEnter={() => onSelectIndex(idx)}
                    onClick={() => {
                      onSelectIndex(idx);
                      handleOptionActivate(opt);
                    }}
                    className={`cursor-pointer w-full py-1.5 px-2.5 min-h-[34px] flex items-center justify-between gap-2 font-pixel text-xs transition-colors ${
                      accent && isFocused
                        ? 'parchment-cta'
                        : isFocused
                        ? 'bg-[#382E28] border-2 border-[#D9B45B] text-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.3)]'
                        : 'parchment-button text-[#EFE4CE]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                    {isFocused && (
                      <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Hints */}
        <div className="pt-1.5 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          {viewMode === 'menu' && focusedIsAudio ? (
            <span className="text-[#D9B45B]">
              {isXbox ? t.pauseSliderHintXbox : t.pauseSliderHintKeyboard}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
              <span>{t.dialogueChoose}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.pauseResume}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
