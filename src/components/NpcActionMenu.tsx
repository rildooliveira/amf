import {
  Baby,
  BookOpen,
  Briefcase,
  Coins,
  Dumbbell,
  Flag,
  Flower2,
  Gift,
  Globe2,
  Heart,
  HelpCircle,
  MessageSquare,
  Music,
  Scissors,
  ShoppingBag,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { GenderId } from '../characterCreator';
import { Language, NpcActionMenuState, NpcMenuOptionId } from '../game/config';
import { ITEM_CATALOG } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { NPC_CATALOG, NpcId } from '../relationships';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';

interface NpcActionMenuProps {
  menu: NpcActionMenuState;
  portraitUrls: Record<NpcId, string | null>;
  playerGender: GenderId;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onSelectOption: (option: NpcMenuOptionId) => void;
  onConfirm: (explicitOption?: NpcMenuOptionId) => void;
  onClose: () => void;
}

/**
 * Contextual Cozy-Gothic NPC interaction menu supporting Talk, Open Shop,
 * Chapel Activities (Charity, Study, Lily Task, Card Hint), Gift, Dating, Marriage & 14-Day Family.
 */
export function NpcActionMenu({
  menu,
  portraitUrls,
  playerGender,
  language,
  isXbox,
  t,
  onSelectOption,
  onConfirm,
  onClose,
}: NpcActionMenuProps) {
  const npcDef = NPC_CATALOG[menu.npcId];
  const itemDef = menu.giftItemId ? ITEM_CATALOG[menu.giftItemId] : null;
  const familyActionLabel =
    playerGender === 'other' ? t.romanceAdoptionAction : t.romanceChildAction;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={npcDef.names[language]}
      className="pointer-events-auto absolute inset-0 flex items-end justify-center pb-4 sm:pb-6 bg-[#1B2A38]/40 p-2"
    >
      <div className="parchment-frame w-full max-w-[min(92%,440px)] p-3 sm:p-4 flex flex-col gap-3">
        {/* NPC Header */}
        <div className="flex items-center gap-2.5 border-b border-[#4A3528] pb-2">
          <PortraitView
            speakerId={menu.npcId}
            expression="neutral"
            imageUrl={portraitUrls[menu.npcId]}
            alt={npcDef.names[language]}
            sizeClass="w-12 h-12"
          />
          <div className="min-w-0">
            <h2 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-tight truncate">
              {npcDef.names[language]}
            </h2>
            <p className="font-pixel text-[10px] sm:text-xs text-[#D9B45B] truncate">
              {npcDef.roles[language]}
            </p>
          </div>
        </div>

        {/* Friendly pending-job reminder when player accepted a job for this NPC but still lacks items */}
        {menu.activeJob && !menu.activeJob.ready && (() => {
          const jobItemDef = ITEM_CATALOG[menu.activeJob.itemId];
          const missing = Math.max(0, menu.activeJob.quantity - menu.activeJob.ownedCount);
          return (
            <div className="bg-[#182734] border border-[#6EC6E6]/70 px-2.5 py-1.5 flex items-center gap-2 font-pixel text-[10px] sm:text-[11px] text-[#E6F8FF]">
              <HotbarItemIcon
                itemId={menu.activeJob.itemId}
                className="w-5 h-5 pixel-canvas shrink-0"
              />
              <span className="leading-snug">
                {language === 'pt-BR'
                  ? `Trabalho pendente: faltam ${missing}× ${jobItemDef?.names['pt-BR'] ?? menu.activeJob.itemId} (${menu.activeJob.ownedCount}/${menu.activeJob.quantity}) · +${menu.activeJob.rewardGold} Ouro`
                  : `Active job: need ${missing}× more ${jobItemDef?.names.en ?? menu.activeJob.itemId} (${menu.activeJob.ownedCount}/${menu.activeJob.quantity}) · +${menu.activeJob.rewardGold} Gold`}
              </span>
            </div>
          );
        })()}

        {/* Action Buttons */}
        <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto">
          {menu.availableOptions.includes('deliver_job') && menu.activeJob && (() => {
            const jobItemDef = ITEM_CATALOG[menu.activeJob.itemId];
            return (
              <button
                type="button"
                data-focused={menu.selectedOption === 'deliver_job'}
                onMouseEnter={() => onSelectOption('deliver_job')}
                onClick={() => onConfirm('deliver_job')}
                className={`cursor-pointer w-full px-3 py-2.5 min-h-[40px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                  menu.selectedOption === 'deliver_job'
                    ? 'bg-[#173B2B] border-2 border-[#3FE0A0] text-[#E6FFF5] shadow-[inset_0_0_10px_rgba(63,224,160,0.28)]'
                    : 'bg-[#122B20] border-2 border-[#3FE0A0]/75 text-[#B7F7DC] hover:border-[#3FE0A0]'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Briefcase className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" aria-hidden="true" />
                  <HotbarItemIcon
                    itemId={menu.activeJob.itemId}
                    className="w-5 h-5 pixel-canvas shrink-0"
                  />
                  <span className="truncate font-bold">
                    {language === 'pt-BR'
                      ? `Entregar Trabalho: ${jobItemDef?.names['pt-BR'] ?? menu.activeJob.itemId} (×${menu.activeJob.quantity})`
                      : `Deliver Job: ${jobItemDef?.names.en ?? menu.activeJob.itemId} (×${menu.activeJob.quantity})`}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-0.5 text-[10px] sm:text-xs text-[#FDE68A] font-bold tabular-nums">
                    <Coins className="w-3 h-3 text-[#FBBF24]" aria-hidden="true" />+
                    {menu.activeJob.rewardGold}
                  </span>
                  <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                </span>
              </button>
            );
          })()}

          <button
            type="button"
            data-focused={menu.selectedOption === 'talk'}
            onMouseEnter={() => onSelectOption('talk')}
            onClick={() => onConfirm('talk')}
            className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
              menu.selectedOption === 'talk'
                ? 'bg-[#382E28] border-2 border-[#D9B45B] text-[#EFE4CE]'
                : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#D9B45B]/60'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
              <span>{t.npcActionTalk}</span>
            </span>
            <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="E" />
          </button>

          {menu.availableOptions.includes('shop') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'shop'}
              onMouseEnter={() => onSelectOption('shop')}
              onClick={() => onConfirm('shop')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'shop'
                  ? 'bg-[#3A2E20] border-2 border-[#D9B45B] text-[#D9B45B]'
                  : 'bg-[#1D1816] border border-[#4A3528] text-[#D9B45B]/90 hover:border-[#D9B45B]/60'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
                <span>{t.shopOpenAction}</span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('blueprints') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'blueprints'}
              onMouseEnter={() => onSelectOption('blueprints')}
              onClick={() => onConfirm('blueprints')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'blueprints'
                  ? 'bg-[#1D3045] border-2 border-[#9BD4FF] text-[#9BD4FF]'
                  : 'bg-[#16202C] border border-[#6EA8DC]/60 text-[#9BD4FF]/90 hover:border-[#9BD4FF]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Wrench className="w-3.5 h-3.5 text-[#9BD4FF]" aria-hidden="true" />
                <span>
                  {language === 'pt-BR' ? 'Plantas de Construção' : 'Construction Blueprints'}
                </span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('awaken_golem') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'awaken_golem'}
              onMouseEnter={() => onSelectOption('awaken_golem')}
              onClick={() => onConfirm('awaken_golem')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'awaken_golem'
                  ? 'bg-[#1E3A2E] border-2 border-[#3FE0A0] text-[#3FE0A0]'
                  : 'bg-[#17241E] border border-[#3FE0A0]/45 text-[#3FE0A0]/90 hover:border-[#3FE0A0]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#3FE0A0]" aria-hidden="true" />
                <span>
                  {language === 'pt-BR' ? 'Despertar Golem de Musgo' : 'Awaken Moss Golem'}
                </span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('church_charity') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'church_charity'}
              onMouseEnter={() => onSelectOption('church_charity')}
              onClick={() => onConfirm('church_charity')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'church_charity'
                  ? 'bg-[#23362C] border-2 border-[#3FE0A0] text-[#EFE4CE]'
                  : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/85 hover:border-[#3FE0A0]/70'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#3FE0A0]" aria-hidden="true" />
                <span>{t.churchCharityAction}</span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('church_study') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'church_study'}
              onMouseEnter={() => onSelectOption('church_study')}
              onClick={() => onConfirm('church_study')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'church_study'
                  ? 'bg-[#282B3A] border-2 border-[#D9B45B] text-[#EFE4CE]'
                  : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/85 hover:border-[#D9B45B]/70'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
                <span>{t.churchStudyAction}</span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('maria_task') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'maria_task'}
              onMouseEnter={() => onSelectOption('maria_task')}
              onClick={() => onConfirm('maria_task')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'maria_task'
                  ? 'bg-[#23362C] border-2 border-[#3FE0A0] text-[#EFE4CE]'
                  : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/85 hover:border-[#3FE0A0]/70'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Flower2 className="w-3.5 h-3.5 text-[#3FE0A0]" aria-hidden="true" />
                <span>{t.mariaTaskAction}</span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('maria_hint') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'maria_hint'}
              onMouseEnter={() => onSelectOption('maria_hint')}
              onClick={() => onConfirm('maria_hint')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'maria_hint'
                  ? 'bg-[#382E28] border-2 border-[#D9B45B] text-[#D9B45B]'
                  : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/85 hover:border-[#D9B45B]/70'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <HelpCircle className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
                <span>{t.mariaHintAction}</span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('dance_class') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'dance_class'}
              onMouseEnter={() => onSelectOption('dance_class')}
              onClick={() => onConfirm('dance_class')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'dance_class'
                  ? 'bg-[#362038] border-2 border-[#F472B6] text-[#FCE7F3]'
                  : 'bg-[#211524] border border-[#F472B6]/55 text-[#F9A8D4] hover:border-[#F472B6]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-[#F472B6]" aria-hidden="true" />
                <span>
                  {language === 'pt-BR' ? 'Fazer aula de dança' : 'Take dance class'}
                </span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('arm_wrestle') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'arm_wrestle'}
              onMouseEnter={() => onSelectOption('arm_wrestle')}
              onClick={() => onConfirm('arm_wrestle')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'arm_wrestle'
                  ? 'bg-[#3D2518] border-2 border-[#F59E0B] text-[#FEF3C7]'
                  : 'bg-[#261912] border border-[#F59E0B]/55 text-[#FCD34D] hover:border-[#F59E0B]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Dumbbell className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>
                  {language === 'pt-BR'
                    ? 'Desafiar para queda de braço'
                    : 'Arm-wrestling challenge'}
                </span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('flag_quiz') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'flag_quiz'}
              onMouseEnter={() => onSelectOption('flag_quiz')}
              onClick={() => onConfirm('flag_quiz')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'flag_quiz'
                  ? 'bg-[#1D352B] border-2 border-[#3FE0A0] text-[#E6FFF5]'
                  : 'bg-[#14241E] border border-[#3FE0A0]/55 text-[#7CF0C2] hover:border-[#3FE0A0]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Flag className="w-3.5 h-3.5 text-[#3FE0A0]" aria-hidden="true" />
                <span>
                  {language === 'pt-BR' ? 'Quiz de Bandeiras' : 'Flag Colors Quiz'}
                </span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('country_quiz') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'country_quiz'}
              onMouseEnter={() => onSelectOption('country_quiz')}
              onClick={() => onConfirm('country_quiz')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'country_quiz'
                  ? 'bg-[#173042] border-2 border-[#6EC6E6] text-[#E6F8FF]'
                  : 'bg-[#12222E] border border-[#6EC6E6]/55 text-[#9BDDF5] hover:border-[#6EC6E6]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Globe2 className="w-3.5 h-3.5 text-[#6EC6E6]" aria-hidden="true" />
                <span>
                  {language === 'pt-BR'
                    ? 'Quiz de Geografia (100+ Questões)'
                    : 'Geography Quiz (100+ Qs)'}
                </span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.availableOptions.includes('rps_game') && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'rps_game'}
              onMouseEnter={() => onSelectOption('rps_game')}
              onClick={() => onConfirm('rps_game')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'rps_game'
                  ? 'bg-[#382B16] border-2 border-[#FBBF24] text-[#FEF3C7]'
                  : 'bg-[#241C11] border border-[#FBBF24]/55 text-[#FDE68A] hover:border-[#FBBF24]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Scissors className="w-3.5 h-3.5 text-[#FBBF24]" aria-hidden="true" />
                <span>
                  {language === 'pt-BR'
                    ? 'Pedra, Papel e Tesoura'
                    : 'Rock, Paper, Scissors'}
                </span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.giftItemId && itemDef && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'gift'}
              onMouseEnter={() => onSelectOption('gift')}
              onClick={() => onConfirm('gift')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'gift'
                  ? 'bg-[#382E28] border-2 border-[#D9B45B] text-[#EFE4CE]'
                  : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#D9B45B]/60'
              } ${menu.alreadyGiftedToday ? 'opacity-65' : ''}`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Gift className="w-3.5 h-3.5 text-[#3FE0A0] shrink-0" aria-hidden="true" />
                <HotbarItemIcon
                  itemId={menu.giftItemId}
                  className="w-5 h-5 pixel-canvas shrink-0"
                />
                <span className="truncate">
                  {t.npcActionGiveGift}: {itemDef.names[language]}
                </span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="X" keyboardKey="X" />
            </button>
          )}

          {menu.canDate && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'date'}
              onMouseEnter={() => onSelectOption('date')}
              onClick={() => onConfirm('date')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'date'
                  ? 'bg-[#3D2628] border-2 border-[#D9B45B] text-[#EFE4CE]'
                  : 'bg-[#26191B] border border-[#A65238] text-[#EFE4CE]/90 hover:border-[#D9B45B]'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Heart
                  className="w-3.5 h-3.5 text-[#E87A7A] fill-[#E87A7A] shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">{t.romanceAskDateAction}</span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.canPropose && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'propose'}
              onMouseEnter={() => onSelectOption('propose')}
              onClick={() => onConfirm('propose')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'propose'
                  ? 'bg-[#3E3120] border-2 border-[#D9B45B] text-[#EFE4CE]'
                  : 'bg-[#272017] border border-[#D9B45B]/80 text-[#D9B45B] hover:border-[#D9B45B]'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Sparkles className="w-3.5 h-3.5 text-[#D9B45B] shrink-0" aria-hidden="true" />
                <span className="truncate">{t.romanceProposeAction}</span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.canFamilyQuest && (
            <button
              type="button"
              data-focused={menu.selectedOption === 'family'}
              onMouseEnter={() => onSelectOption('family')}
              onClick={() => onConfirm('family')}
              className={`cursor-pointer w-full px-3 py-2 min-h-[36px] flex items-center justify-between gap-2 font-pixel text-xs sm:text-sm transition-colors ${
                menu.selectedOption === 'family'
                  ? 'bg-[#23362C] border-2 border-[#3FE0A0] text-[#EFE4CE]'
                  : 'bg-[#192620] border border-[#3E6B48] text-[#3FE0A0] hover:border-[#3FE0A0]'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Baby className="w-3.5 h-3.5 text-[#3FE0A0] shrink-0" aria-hidden="true" />
                <span className="truncate">{familyActionLabel}</span>
              </span>
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            </button>
          )}

          {menu.giftItemId && menu.alreadyGiftedToday && (
            <p className="font-pixel text-[10px] text-[#E8A849] text-center">
              {npcDef.names[language]} {t.npcGiftAlreadyGiven}
            </p>
          )}
        </div>

        {/* Cancel Row */}
        <div className="pt-1.5 border-t border-[#4A3528] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer inline-flex items-center gap-1.5 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/75 hover:text-[#D9B45B]"
          >
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
