import { Award, Sparkles } from 'lucide-react';
import { ProfessionId, SKILL_CATALOG, SkillId } from '../game/characterStats';
import { Language } from '../game/config';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';

interface ProfessionModalProps {
  skillId: SkillId;
  selectedIndex: number;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onHoverIndex: (index: number) => void;
  onChoose: (skillId: SkillId, professionId: ProfessionId) => void;
}

/**
 * Stage 08B — Gamepad-First Level 5 Profession Choice Modal (strictly inside 90% Safe Area).
 * Navigates with D-Pad / LS Left-Right (or Arrows / Mouse) and confirms with [A] / [Enter].
 */
export function ProfessionModal({
  skillId,
  selectedIndex,
  language,
  isXbox,
  t,
  onHoverIndex,
  onChoose,
}: ProfessionModalProps) {
  const skillDef = SKILL_CATALOG[skillId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.professionModalTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/82 p-2 sm:p-4 z-30"
    >
      <div className="parchment-frame border-2 border-[#D9B45B] w-full max-w-[min(96%,560px)] p-4 sm:p-5 flex flex-col gap-3.5 shadow-[0_10px_34px_rgba(0,0,0,0.75)]">
        {/* Header */}
        <div className="text-center border-b border-[#4A3528] pb-3 flex flex-col items-center gap-1">
          <div className="inline-flex items-center gap-1.5 font-pixel text-[11px] sm:text-xs text-[#3FE0A0] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {skillDef.names[language]} · {t.characterLevelShort} 5
            </span>
          </div>
          <h2 className="font-gothic font-bold text-[#D9B45B] text-[clamp(1.05rem,1.9vw,1.45rem)] leading-tight">
            {t.professionModalTitle}
          </h2>
          <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/85 max-w-md">
            {t.professionModalSubtitle}
          </p>
        </div>

        {/* 2 Profession Choice Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {skillDef.professions.map((prof, idx) => {
            const focused = selectedIndex === idx;
            return (
              <button
                key={prof.id}
                type="button"
                data-focused={focused}
                onMouseEnter={() => onHoverIndex(idx)}
                onClick={() => onChoose(skillId, prof.id)}
                className={`cursor-pointer p-3.5 text-left flex flex-col justify-between gap-3 transition-colors min-h-[128px] ${
                  focused
                    ? 'bg-[#382E26] border-2 border-[#D9B45B] shadow-[inset_0_0_16px_rgba(217,180,91,0.3)]'
                    : 'bg-[#1D1816] border border-[#4A3528] hover:border-[#D9B45B]/70'
                }`}
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-gothic font-bold text-[#EFE4CE] text-base leading-snug">
                      <Award
                        className={`w-4 h-4 shrink-0 ${
                          focused ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/45'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{prof.names[language]}</span>
                    </span>
                    <span className="font-pixel text-[10px] text-[#3FE0A0] tabular-nums">
                      #{idx + 1}
                    </span>
                  </div>

                  <p className="font-ui text-xs text-[#EFE4CE]/88 leading-relaxed">
                    {prof.descriptions[language]}
                  </p>
                </div>

                <div
                  className={`pt-2 border-t border-[#4A3528]/80 flex items-center justify-between font-pixel text-xs ${
                    focused ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/55'
                  }`}
                >
                  <span>{t.professionChooseAction}</span>
                  {focused && (
                    <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Hints */}
        <div className="pt-2 border-t border-[#4A3528] flex items-center justify-center gap-4 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="DPAD" keyboardKey="← / →" />
            <span>{t.promptNav}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            <span>{t.professionChooseAction}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
