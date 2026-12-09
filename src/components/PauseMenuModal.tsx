import { ChangeEvent, useRef } from 'react';
import {
  Calendar,
  Download,
  Globe,
  Minus,
  Music,
  Play,
  Plus,
  Save,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AudioSettings } from '../audio';
import type { Language, PauseOptionId } from '../game/config';
import type { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';

interface PauseMenuModalProps {
  selectedIndex: number;
  lastSavedAt: string | null;
  language: Language;
  audioSettings: AudioSettings;
  isXbox: boolean;
  t: TranslationDictionary;
  onSelectIndex: (index: number) => void;
  onExecute: (opt: PauseOptionId) => void;
  onChangeAudioSetting: (channel: keyof AudioSettings, value: number) => void;
  onImportJson: (rawText: string) => void;
  onClose: () => void;
}

export const PAUSE_MENU_ITEMS: readonly PauseOptionId[] = [
  'resume',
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

/**
 * Pause, Cozy-Gothic Audio Sliders & Save/Load JSON Menu Modal (strictly inside 90% Title-Safe Area).
 * Supports Xbox D-Pad/LS navigation, Left/Right volume adjustments, Save/Export/Import JSON,
 * and live PT-BR / EN language switching.
 */
export function PauseMenuModal({
  selectedIndex,
  lastSavedAt,
  language,
  audioSettings,
  isXbox,
  t,
  onSelectIndex,
  onExecute,
  onChangeAudioSetting,
  onImportJson,
  onClose,
}: PauseMenuModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
    onExecute(opt);
  };

  const getOptionMeta = (opt: Exclude<PauseOptionId, 'volume_master' | 'volume_music' | 'volume_sfx'>) => {
    switch (opt) {
      case 'resume':
        return { label: t.pauseResume, Icon: Play, accent: true };
      case 'calendar':
        return {
          label: language === 'pt-BR' ? 'Calendário & Festivais [C]' : 'Calendar & Festivals [C]',
          Icon: Calendar,
          accent: false,
        };
      case 'save':
        return { label: t.pauseSaveNow, Icon: Save, accent: false };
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

      <div className="parchment-frame w-full max-w-[min(94%,430px)] max-h-full overflow-y-auto p-3.5 sm:p-4 flex flex-col gap-2.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="min-w-0">
            <h2 className="font-gothic font-bold text-[#D9B45B] text-sm sm:text-base leading-tight">
              {t.pauseTitle}
            </h2>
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

        {/* Last Saved Timestamp */}
        <div className="bg-[#1D1816] border border-[#4A3528] px-2.5 py-1 flex items-center justify-between font-pixel text-[10px] sm:text-[11px]">
          <span className="text-[#EFE4CE]/70">{t.pauseLastSaved}</span>
          <span className="text-[#3FE0A0] tabular-nums">{formattedSavedTime}</span>
        </div>

        {/* Resume + Audio Sliders + Save/Language Actions */}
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
                        onChangeAudioSetting(channel, Math.max(0, Number((rawVal - 0.1).toFixed(2))));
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
                        onChangeAudioSetting(channel, Math.min(1, Number((rawVal + 0.1).toFixed(2))));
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

        {/* Footer Hints */}
        <div className="pt-1.5 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          {focusedIsAudio ? (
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
