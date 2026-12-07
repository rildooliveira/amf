import { TranslationDictionary } from '../game/i18n';

export type XboxButtonKind = 'A' | 'B' | 'X' | 'Y' | 'LB' | 'RB' | 'LBRB' | 'LT' | 'DPAD' | 'View';

interface ControlPromptBadgeProps {
  isXbox: boolean;
  xboxButton: XboxButtonKind;
  keyboardKey: string;
}

/**
 * Dynamic button glyph switching cleanly between colored Xbox buttons
 * (A green, B red, X blue, Y yellow, LB/RB/LT dark slate) and dark-parchment Keyboard key caps.
 */
export function ControlPromptBadge({
  isXbox,
  xboxButton,
  keyboardKey,
}: ControlPromptBadgeProps) {
  if (!isXbox) {
    return (
      <kbd className="inline-flex items-center justify-center px-1.5 py-0.5 min-w-[18px] h-[18px] bg-[#241E1C] border border-[#D9B45B]/80 text-[#EFE4CE] font-pixel font-bold text-[10px] leading-none shadow-[0_1px_0_#1B2A38] whitespace-nowrap">
        {keyboardKey}
      </kbd>
    );
  }

  if (xboxButton === 'A') {
    return (
      <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#3E8E41] border border-[#EFE4CE]/45 text-[#EFE4CE] font-pixel font-bold text-[10px] leading-none shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
        A
      </span>
    );
  }
  if (xboxButton === 'B') {
    return (
      <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#B83227] border border-[#EFE4CE]/45 text-[#EFE4CE] font-pixel font-bold text-[10px] leading-none shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
        B
      </span>
    );
  }
  if (xboxButton === 'X') {
    return (
      <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#256FB5] border border-[#EFE4CE]/45 text-[#EFE4CE] font-pixel font-bold text-[10px] leading-none shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
        X
      </span>
    );
  }
  if (xboxButton === 'Y') {
    return (
      <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#D9B45B] border border-[#241E1C]/50 text-[#241E1C] font-pixel font-bold text-[10px] leading-none shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
        Y
      </span>
    );
  }

  const label =
    xboxButton === 'LBRB' ? 'LB / RB' : xboxButton === 'DPAD' ? 'D-Pad' : xboxButton;
  return (
    <span className="inline-flex items-center justify-center px-1.5 h-[18px] rounded-xs bg-[#363D4A] border border-[#D9B45B]/80 text-[#EFE4CE] font-pixel font-bold text-[9px] leading-none shadow-[0_1px_2px_rgba(0,0,0,0.5)] whitespace-nowrap">
      {label}
    </span>
  );
}

interface DynamicControlLegendProps {
  isXbox: boolean;
  t: TranslationDictionary;
  language: 'pt-BR' | 'en';
}

/**
 * Discreet bottom gameplay legend bar inside the 90% Title-Safe Area.
 * Automatically updates glyphs when player uses Xbox Controller vs. Keyboard.
 */
export function DynamicControlLegend({ isXbox, t, language }: DynamicControlLegendProps) {
  const spaceLabel = language === 'pt-BR' ? 'Espaço' : 'Space';

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-2.5 py-1 bg-[#241E1C]/82 border border-[#4A3528] text-[#EFE4CE]/92 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] leading-none">
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <ControlPromptBadge isXbox={isXbox} xboxButton="X" keyboardKey={spaceLabel} />
        <span>{t.promptUse}</span>
      </span>

      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="E" />
        <span>{t.promptInteract}</span>
      </span>

      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <ControlPromptBadge isXbox={isXbox} xboxButton="Y" keyboardKey="I" />
        <span>{t.promptLedger}</span>
      </span>

      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <ControlPromptBadge isXbox={isXbox} xboxButton="LT" keyboardKey="Q" />
        <span>{t.promptRadial}</span>
      </span>

      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        <ControlPromptBadge isXbox={isXbox} xboxButton="LBRB" keyboardKey="1–6" />
        <span>{t.promptSlots}</span>
      </span>
    </div>
  );
}
