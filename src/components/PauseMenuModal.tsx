import { ChangeEvent, useRef } from 'react';
import { Download, Globe, Play, Save, Upload, X } from 'lucide-react';
import type { Language, PauseOptionId } from '../game/config';
import type { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';

interface PauseMenuModalProps {
  selectedIndex: number;
  lastSavedAt: string | null;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onSelectIndex: (index: number) => void;
  onExecute: (opt: PauseOptionId) => void;
  onImportJson: (rawText: string) => void;
  onClose: () => void;
}

const PAUSE_ITEMS: readonly PauseOptionId[] = [
  'resume',
  'save',
  'export',
  'import',
  'language',
];

/**
 * Pause & Save/Load JSON Menu Modal (strictly inside 90% Title-Safe Area).
 * Supports instant localStorage Save, Export JSON (.json download), Import JSON (file picker),
 * and live PT-BR / EN language switching.
 */
export function PauseMenuModal({
  selectedIndex,
  lastSavedAt,
  language,
  isXbox,
  t,
  onSelectIndex,
  onExecute,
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

  const getOptionMeta = (opt: PauseOptionId) => {
    switch (opt) {
      case 'resume':
        return { label: t.pauseResume, Icon: Play, accent: true };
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.pauseTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/78 p-3"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      <div className="parchment-frame w-full max-w-[min(92%,400px)] p-4 sm:p-5 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="min-w-0">
            <h2 className="font-gothic font-bold text-[#D9B45B] text-base sm:text-lg leading-tight">
              {t.pauseTitle}
            </h2>
            <p className="font-ui text-xs text-[#EFE4CE]/75 mt-0.5">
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
        <div className="bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 flex items-center justify-between font-pixel text-[11px]">
          <span className="text-[#EFE4CE]/70">{t.pauseLastSaved}</span>
          <span className="text-[#3FE0A0] tabular-nums">{formattedSavedTime}</span>
        </div>

        {/* 5 Pause Actions */}
        <div className="flex flex-col gap-2">
          {PAUSE_ITEMS.map((opt, idx) => {
            const { label, Icon, accent } = getOptionMeta(opt);
            const isFocused = selectedIndex === idx;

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
                className={`cursor-pointer w-full py-2 px-3 min-h-[40px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                  accent && isFocused
                    ? 'parchment-cta'
                    : isFocused
                    ? 'bg-[#382E28] border-2 border-[#D9B45B] text-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.3)]'
                    : 'parchment-button text-[#EFE4CE]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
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
        <div className="pt-2 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            <span>{t.dialogueChoose}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.pauseResume}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
