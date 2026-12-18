import { Check, Clock, Droplets, Flame, Milk, Sparkles, Sprout, X } from 'lucide-react';
import {
  getMachineKindTitle,
  getRecipesForMachineKind,
  MAX_MOSS_GOLEMS,
  MOSS_GOLEM_AWAKEN_COST,
  MossGolemTask,
  PlacedFarmMachine,
} from '../game/automation';
import type { GameSnapshot } from '../game/config';
import { ITEM_CATALOG } from '../game/farming';
import type { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';

interface GolemConfigModalProps {
  mode: 'awaken' | 'configure';
  golemId?: string | null;
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onAwaken: () => void;
  onSetTask: (golemId: string, task: MossGolemTask) => void;
  onClose: () => void;
}

/**
 * Bilingual Moss Golem Awakening (Witch Vespera's Hut) & Daily Task Configuration Modal.
 * Strictly inside 90% Title-Safe Area; Gamepad/Keyboard/Mouse ready.
 */
export function GolemModal({
  mode,
  golemId,
  snapshot,
  t,
  onAwaken,
  onSetTask,
  onClose,
}: GolemConfigModalProps) {
  const isXbox = snapshot.activeInput === 'gamepad';
  const lang = snapshot.language;
  const activeGolem =
    mode === 'configure'
      ? snapshot.mossGolems.find((g) => g.id === golemId) ?? snapshot.mossGolems[0] ?? null
      : null;

  const countOwned = (itemId: string): number => {
    let total = 0;
    for (const slot of snapshot.inventorySlots) {
      if (slot.id === itemId && slot.quantity !== null) total += slot.quantity;
    }
    return total;
  };

  const atLimit = snapshot.mossGolems.length >= MAX_MOSS_GOLEMS;
  const hasAwakenMaterials = MOSS_GOLEM_AWAKEN_COST.every(
    (req) => countOwned(req.itemId) >= req.quantity
  );
  const canAwaken = !atLimit && hasAwakenMaterials;

  const tasks: Array<{
    id: MossGolemTask;
    title: string;
    desc: string;
    icon: typeof Droplets;
  }> = [
    {
      id: 'water',
      title: lang === 'pt-BR' ? 'Regar Plantações' : 'Water Crops',
      desc:
        lang === 'pt-BR'
          ? 'Caminha até os blocos arados secos na Fazenda e rega automaticamente durante o dia.'
          : 'Walks to dry tilled soil tiles on your Farm and waters them automatically during the day.',
      icon: Droplets,
    },
    {
      id: 'harvest',
      title: lang === 'pt-BR' ? 'Colher Maduros' : 'Harvest Mature Crops',
      desc:
        lang === 'pt-BR'
          ? 'Colhe lavouras maduras e deposita direto no baú da Casa ou na sua Mochila.'
          : 'Harvests ripe crops and deposits them straight into your Farmhouse Chest or Backpack.',
      icon: Sprout,
    },
    {
      id: 'collect_animals',
      title: lang === 'pt-BR' ? 'Coletar Produtos Animais' : 'Collect Animal Products',
      desc:
        lang === 'pt-BR'
          ? 'Recolhe ovos, leite, lã, penas e trufas dos animais alimentados na Fazenda.'
          : 'Collects eggs, milk, wool, feathers, and truffles from fed livestock on your Farm.',
      icon: Milk,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Golem de Musgo' : 'Moss Golem'}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/78 p-2 sm:p-4"
    >
      <div className="parchment-frame w-full max-w-[min(96%,520px)] max-h-full p-3.5 sm:p-5 flex flex-col gap-3 overflow-y-auto">
        <div className="flex items-start justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 shrink-0 bg-[#1D1816] border border-[#3FE0A0]/80 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#3FE0A0]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-base sm:text-lg leading-tight truncate">
                {mode === 'awaken'
                  ? lang === 'pt-BR'
                    ? 'Ritual: Despertar Golem de Musgo'
                    : 'Ritual: Awaken Moss Golem'
                  : lang === 'pt-BR'
                  ? `Configurar ${activeGolem?.name ?? 'Golem de Musgo'}`
                  : `Configure ${activeGolem?.name ?? 'Moss Golem'}`}
              </h2>
              <p className="font-ui text-xs text-[#EFE4CE]/75 mt-0.5">
                {mode === 'awaken'
                  ? lang === 'pt-BR'
                    ? `Ajudantes ativos na Fazenda: ${snapshot.mossGolems.length}/${MAX_MOSS_GOLEMS}`
                    : `Active Farm Helpers: ${snapshot.mossGolems.length}/${MAX_MOSS_GOLEMS}`
                  : lang === 'pt-BR'
                  ? 'Escolha a tarefa automática que este Golem executará durante o dia:'
                  : 'Choose the daily automated task this Golem will carry out:'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.promptBack}
            className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'awaken' ? (
          <div className="flex flex-col gap-3">
            <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/88 leading-relaxed bg-[#1D1816] border border-[#4A3528] p-3">
              {lang === 'pt-BR'
                ? '“Com pedra do vale, madeira viva e Cristais da Bruma, posso despertar um Golem de Musgo fiel para regar, colher ou cuidar dos produtos da sua Fazenda todos os dias!” — Bruxa Vespera'
                : '“With valley stone, living wood, and Mist Crystals, I can awaken a loyal Moss Golem to water, harvest, or gather animal goods across your Farm every day!” — Witch Vespera'}
            </p>

            <div className="flex flex-col gap-1.5">
              <div className="font-pixel text-[10px] text-[#D9B45B] uppercase tracking-wide">
                {lang === 'pt-BR' ? 'Ingredientes do Ritual' : 'Ritual Ingredients'}
              </div>
              {MOSS_GOLEM_AWAKEN_COST.map((req) => {
                const def = ITEM_CATALOG[req.itemId];
                const owned = countOwned(req.itemId);
                const enough = owned >= req.quantity;
                return (
                  <div
                    key={req.itemId}
                    className="flex items-center justify-between gap-2 bg-[#1D1816] border border-[#4A3528] px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <HotbarItemIcon itemId={req.itemId} className="w-6 h-6 shrink-0 pixel-canvas" />
                      <span className="font-pixel text-xs text-[#EFE4CE] truncate">
                        {def.names[lang]}
                      </span>
                    </div>
                    <span
                      className={`font-pixel text-xs font-bold tabular-nums ${
                        enough ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                      }`}
                    >
                      {owned} / {req.quantity}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!canAwaken}
              onClick={onAwaken}
              className={`w-full py-2.5 px-3 min-h-[42px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm ${
                canAwaken
                  ? 'parchment-cta cursor-pointer'
                  : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
              }`}
            >
              {canAwaken && (
                <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
              )}
              <span>
                {atLimit
                  ? lang === 'pt-BR'
                    ? 'Limite de 2 Golens Atingido'
                    : 'Maximum of 2 Golems Reached'
                  : hasAwakenMaterials
                  ? lang === 'pt-BR'
                    ? 'Despertar Golem de Musgo'
                    : 'Awaken Moss Golem'
                  : lang === 'pt-BR'
                  ? 'Materiais Insuficientes'
                  : 'Missing Ritual Materials'}
              </span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {tasks.map((task) => {
              const Icon = task.icon;
              const selected = activeGolem?.task === task.id;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    if (activeGolem) onSetTask(activeGolem.id, task.id);
                  }}
                  className={`cursor-pointer w-full p-3 flex items-start justify-between gap-3 text-left transition-colors ${
                    selected
                      ? 'bg-[#26382E] border-2 border-[#3FE0A0] shadow-[inset_0_0_10px_rgba(63,224,160,0.22)]'
                      : 'bg-[#241E1C] border border-[#4A3528] hover:border-[#D9B45B]/75'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-9 h-9 shrink-0 bg-[#1A1614] border border-[#4A3528] flex items-center justify-center mt-0.5">
                      <Icon
                        className={`w-4 h-4 ${selected ? 'text-[#3FE0A0]' : 'text-[#D9B45B]'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-gothic font-bold text-[#EFE4CE] text-sm leading-tight">
                        {task.title}
                      </div>
                      <p className="font-ui text-xs text-[#EFE4CE]/78 mt-1 leading-snug">
                        {task.desc}
                      </p>
                    </div>
                  </div>
                  {selected && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#1B3025] border border-[#3FE0A0] font-pixel text-[10px] text-[#3FE0A0] whitespace-nowrap shrink-0">
                      <Check className="w-3 h-3" aria-hidden="true" />
                      <span>{lang === 'pt-BR' ? 'Ativo' : 'Active'}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="pt-2 border-t border-[#4A3528] flex items-center justify-between font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

interface PlacedMachineModalProps {
  machine: PlacedFarmMachine;
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onStartRecipe: (machineId: string, recipeId: string) => void;
  onPickupMachine?: (machineId: string) => void;
  onClose: () => void;
}

/**
 * Interactive Modal for loading Ores, Milk/Fruits, or Honey into a placed Farm Automation Machine.
 */
export function PlacedMachineModal({
  machine,
  snapshot,
  t,
  onStartRecipe,
  onPickupMachine,
  onClose,
}: PlacedMachineModalProps) {
  const isXbox = snapshot.activeInput === 'gamepad';
  const lang = snapshot.language;
  const recipes = getRecipesForMachineKind(machine.kind);
  const title = getMachineKindTitle(machine.kind, lang);
  const isBusy = machine.status === 'processing';
  const progressPct =
    machine.totalMinutes > 0
      ? Math.min(100, Math.round((machine.elapsedMinutes / machine.totalMinutes) * 100))
      : 0;

  const countOwned = (itemId: string): number => {
    let total = 0;
    for (const slot of snapshot.inventorySlots) {
      if (slot.id === itemId && slot.quantity !== null) total += slot.quantity;
    }
    return total;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/78 p-2 sm:p-4"
    >
      <div className="parchment-frame w-full max-w-[min(96%,560px)] max-h-full p-3.5 sm:p-5 flex flex-col gap-3 overflow-y-auto">
        <div className="flex items-start justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 shrink-0 bg-[#1D1816] border border-[#D9B45B]/80 flex items-center justify-center">
              <Flame className="w-5 h-5 text-[#E8A849]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-base sm:text-lg leading-tight truncate">
                {title}
              </h2>
              <p className="font-ui text-xs text-[#EFE4CE]/75 mt-0.5">
                {isBusy
                  ? lang === 'pt-BR'
                    ? `Processando... ${progressPct}% concluído`
                    : `Processing... ${progressPct}% complete`
                  : lang === 'pt-BR'
                  ? 'Escolha os ingredientes para iniciar o processamento automático:'
                  : 'Choose ingredients to start automated processing:'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.promptBack}
            className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isBusy && machine.outputItemId && (
          <div className="bg-[#1D1816] border border-[#D9B45B]/75 px-3 py-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between font-pixel text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#E8A849]">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{ITEM_CATALOG[machine.outputItemId].names[lang]}</span>
              </span>
              <span className="text-[#EFE4CE] tabular-nums">{progressPct}%</span>
            </div>
            <div className="w-full h-2 bg-[#120F0E] border border-[#4A3528]">
              <div className="h-full bg-[#D9B45B]" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          {recipes.map((rec) => {
            const outDef = ITEM_CATALOG[rec.outputItemId];
            const canStart =
              !isBusy && rec.ingredients.every((ing) => countOwned(ing.itemId) >= ing.quantity);
            return (
              <button
                key={rec.id}
                type="button"
                disabled={!canStart}
                onClick={() => onStartRecipe(machine.id, rec.id)}
                className={`w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                  canStart
                    ? 'cursor-pointer bg-[#2B2320] border border-[#D9B45B]/70 hover:bg-[#382E28] hover:border-[#3FE0A0]'
                    : 'cursor-not-allowed bg-[#1D1816] border border-[#4A3528]/60 opacity-65'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 shrink-0 bg-[#181412] border border-[#4A3528] flex items-center justify-center">
                    <HotbarItemIcon itemId={rec.outputItemId} className="w-7 h-7 pixel-canvas" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm truncate">
                      {rec.names[lang]}
                      {rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : ''}
                    </div>
                    <div className="font-pixel text-[10px] text-[#EFE4CE]/75 flex flex-wrap items-center gap-2 mt-0.5">
                      {rec.ingredients.map((ing) => {
                        const owned = countOwned(ing.itemId);
                        const ok = owned >= ing.quantity;
                        return (
                          <span
                            key={ing.itemId}
                            className={ok ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'}
                          >
                            {ITEM_CATALOG[ing.itemId].names[lang]}: {owned}/{ing.quantity}
                          </span>
                        );
                      })}
                      {outDef.sellPrice !== null && (
                        <span className="text-[#D9B45B]">
                          · {outDef.sellPrice} {t.goldLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span
                  className={`font-pixel text-[10px] sm:text-xs whitespace-nowrap shrink-0 ${
                    canStart ? 'text-[#3FE0A0]' : 'text-[#EFE4CE]/45'
                  }`}
                >
                  {isBusy
                    ? t.craftingBusyTitle
                    : canStart
                    ? t.craftingStartAction
                    : t.craftingMissingIngredients}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[#4A3528] flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </span>
          {onPickupMachine && !isBusy && (
            <button
              type="button"
              onClick={() => onPickupMachine(machine.id)}
              className="parchment-button cursor-pointer px-2.5 py-1 text-[10px] sm:text-xs text-[#D9B45B] hover:text-[#EFE4CE]"
            >
              {lang === 'pt-BR' ? 'Recolher / Mover' : 'Pick Up / Move'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
