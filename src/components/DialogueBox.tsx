import { ChoiceArchetype, DialogueSnapshot } from '../dialogue';
import { Language } from '../game/config';
import { TranslationDictionary } from '../game/i18n';
import { NPC_CATALOG } from '../relationships';
import { ControlPromptBadge } from './ControlPrompts';
import { PortraitView } from './PortraitView';

interface DialogueBoxProps {
  dialogue: DialogueSnapshot;
  portraitUrl: string | null;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onAdvance: (choiceIndex?: number) => void;
  onHoverChoice: (index: number) => void;
}

function getArchetypeMeta(
  archetype: ChoiceArchetype,
  t: TranslationDictionary
): { label: string; badgeClass: string } {
  switch (archetype) {
    case 'empathetic':
      return {
        label: `[${t.archetypeEmpathetic}]`,
        badgeClass: 'text-[#3FE0A0] border-[#3FE0A0]/45 bg-[#1B2A38]/85',
      };
    case 'pragmatic':
      return {
        label: `[${t.archetypePragmatic}]`,
        badgeClass: 'text-[#E8A849] border-[#E8A849]/50 bg-[#2E2219]/90',
      };
    case 'sarcastic':
      return {
        label: `[${t.archetypeSarcastic}]`,
        badgeClass: 'text-[#C2BCE8] border-[#8880B8]/55 bg-[#252236]/90',
      };
  }
}

/**
 * Cozy-Gothic Branching Dialogue Box strictly inside the 90% Title-Safe Area.
 * Features:
 * - Highlighted speaker name plate perched at the top
 * - 128x128 proportional facial portrait slot on the left (external PNG or procedural 6-expression Gideon)
 * - Cream Paper (#EFE4CE) typewriter text
 * - 3 Xbox/Keyboard/Mouse navigable branching choices with colored archetype tags
 */
export function DialogueBox({
  dialogue,
  portraitUrl,
  language,
  isXbox,
  t,
  onAdvance,
  onHoverChoice,
}: DialogueBoxProps) {
  const speakerDef = NPC_CATALOG[dialogue.speakerId];
  const speakerName = dialogue.speakerNameOverride ?? speakerDef.names[language];
  const showChoices = dialogue.isLineComplete && dialogue.choices.length > 0;

  return (
    <div className="pointer-events-auto w-full flex flex-col items-center gap-2 mt-auto">
      {/* Branching Choices Panel (appears cleanly above the dialogue box once line completes) */}
      {showChoices && (
        <div
          role="listbox"
          aria-label={t.dialogueChoose}
          className="w-full max-w-[min(100%,680px)] flex flex-col gap-1.5"
        >
          {dialogue.choices.map((choice) => {
            const focused = dialogue.selectedChoiceIndex === choice.index;
            const meta = getArchetypeMeta(choice.archetype, t);

            return (
              <button
                key={choice.index}
                type="button"
                role="option"
                aria-selected={focused}
                onMouseEnter={() => onHoverChoice(choice.index)}
                onClick={() => onAdvance(choice.index)}
                className={`cursor-pointer w-full text-left px-3 py-2 flex items-center gap-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#D9B45B] ${
                  focused
                    ? 'bg-[#362C26] border-2 border-[#D9B45B] shadow-[0_3px_12px_rgba(27,42,56,0.9)]'
                    : 'bg-[#241E1C]/94 border border-[#4A3528] hover:border-[#D9B45B]/70'
                }`}
              >
                <span
                  className={`font-pixel text-xs shrink-0 ${
                    focused ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/25'
                  }`}
                  aria-hidden="true"
                >
                  ▸
                </span>

                <span
                  className={`font-pixel font-bold text-[10px] sm:text-xs px-1.5 py-0.5 border shrink-0 whitespace-nowrap ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>

                <span className="font-ui text-xs sm:text-sm text-[#EFE4CE] leading-snug">
                  {choice.text}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Dark Parchment Dialogue Box (#241E1C, #D9B45B Civic Gold border) */}
      <div className="relative w-full max-w-[min(100%,680px)] pt-3">
        {/* Highlighted Speaker Name Plate perched on top edge */}
        <div className="absolute top-0 left-3 z-10 px-3 py-0.5 bg-[#241E1C] border-2 border-[#D9B45B] shadow-[0_2px_6px_rgba(0,0,0,0.6)]">
          <span className="font-gothic font-bold text-[#D9B45B] tracking-wide text-xs sm:text-sm whitespace-nowrap">
            {speakerName}
          </span>
        </div>

        <div
          onClick={() => {
            if (!showChoices) onAdvance();
          }}
          className={`parchment-frame p-3 sm:p-4 pt-4 sm:pt-5 flex items-start gap-3 sm:gap-4 ${
            !showChoices ? 'cursor-pointer' : ''
          }`}
        >
          {/* Left Portrait Slot (128x128 proportional) */}
          <PortraitView
            speakerId={dialogue.speakerId}
            expression={dialogue.expression}
            imageUrl={portraitUrl}
            alt={speakerName}
          />

          {/* Right Typewriter Dialogue Copy + Prompt */}
          <div className="flex-1 min-w-0 min-h-[80px] sm:min-h-[112px] flex flex-col justify-between gap-2">
            <p className="font-ui text-[#EFE4CE] text-[clamp(0.76rem,1.35vw,0.98rem)] leading-relaxed">
              {dialogue.visibleText}
              {!dialogue.isLineComplete && (
                <span className="inline-block ml-0.5 text-[#D9B45B]" aria-hidden="true">
                  ▍
                </span>
              )}
            </p>

            <div className="flex items-center justify-end gap-2 font-pixel text-[10px] sm:text-xs text-[#D9B45B]">
              {!dialogue.isLineComplete ? (
                <span className="inline-flex items-center gap-1.5">
                  <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                  <span>{t.dialogueSkip}</span>
                </span>
              ) : showChoices ? (
                <span className="inline-flex items-center gap-1.5">
                  <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                  <span>{t.dialogueChoose}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                  <span>{t.dialogueContinue}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
