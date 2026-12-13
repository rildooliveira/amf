import { InventorySlotSnapshot, Language } from '../game/config';
import { ITEM_CATALOG } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { HotbarItemIcon } from './HotbarIcons';

interface RadialWheelProps {
  slots: InventorySlotSnapshot[];
  hoveredIndex: number;
  selectedSlot: number;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onHoverSlice: (index: number) => void;
}

const SLICE_COUNT = 6;
const OUTER_R = 116;
const INNER_R = 46;
const ICON_R = 81;

function polarToCartesian(radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((Math.cos(rad) * radius).toFixed(2)),
    y: Number((Math.sin(rad) * radius).toFixed(2)),
  };
}

function buildSectorPath(index: number): string {
  // Slice 0 centered at top (-90°), each slice spans 60° with a subtle 2° visual gap
  const centerDeg = -90 + index * 60;
  const startDeg = centerDeg - 28.5;
  const endDeg = centerDeg + 28.5;

  const p1 = polarToCartesian(OUTER_R, startDeg);
  const p2 = polarToCartesian(OUTER_R, endDeg);
  const p3 = polarToCartesian(INNER_R, endDeg);
  const p4 = polarToCartesian(INNER_R, startDeg);

  return `M ${p1.x} ${p1.y} A ${OUTER_R} ${OUTER_R} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${INNER_R} ${INNER_R} 0 0 0 ${p4.x} ${p4.y} Z`;
}

/**
 * Centered Cozy-Gothic 6-slice Xbox / Keyboard Radial Tool Wheel.
 * Opened while holding [LT] (Xbox) or [Q] (Keyboard); uses pure SVG geometry (zero inline styles).
 */
export function RadialWheel({
  slots,
  hoveredIndex,
  selectedSlot,
  language,
  isXbox,
  t,
  onHoverSlice,
}: RadialWheelProps) {
  const hoveredSlot = slots[hoveredIndex];
  const hoveredName = hoveredSlot?.id
    ? ITEM_CATALOG[hoveredSlot.id].names[language]
    : t.inventoryEmptySlot;

  return (
    <div
      role="dialog"
      aria-label={t.radialTitle}
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#1B2A38]/40"
    >
      <div className="flex flex-col items-center gap-2">
        <span className="font-gothic font-bold text-[#D9B45B] tracking-wider text-xs sm:text-sm drop-shadow-[0_2px_4px_#1B2A38]">
          {t.radialTitle}
        </span>

        <svg
          viewBox="-132 -132 264 264"
          className="pointer-events-auto w-[min(46vh,268px)] h-[min(46vh,268px)] drop-shadow-[0_6px_20px_rgba(27,42,56,0.92)]"
        >
          {/* Outer subtle decorative ring */}
          <circle
            cx="0"
            cy="0"
            r="122"
            fill="rgba(27, 42, 56, 0.55)"
            stroke="#4A3528"
            strokeWidth="1.5"
          />

          {/* 6 Radial Sectors */}
          {Array.from({ length: SLICE_COUNT }).map((_, idx) => {
            const slot = slots[idx];
            const isHovered = hoveredIndex === idx;
            const isEquipped = selectedSlot === idx;
            const centerDeg = -90 + idx * 60;
            const iconPos = polarToCartesian(ICON_R, centerDeg);

            return (
              <g
                key={idx}
                onMouseEnter={() => onHoverSlice(idx)}
                className="cursor-pointer"
              >
                <path
                  d={buildSectorPath(idx)}
                  fill={isHovered ? '#3A2E27' : '#241E1C'}
                  stroke={isHovered ? '#D9B45B' : isEquipped ? '#8F7740' : '#4A3528'}
                  strokeWidth={isHovered ? 3 : 1.5}
                />

                {/* Slot index tag */}
                <text
                  x={polarToCartesian(OUTER_R - 11, centerDeg).x}
                  y={polarToCartesian(OUTER_R - 11, centerDeg).y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isHovered ? '#D9B45B' : '#EFE4CE'}
                  opacity={isHovered ? 1 : 0.45}
                  fontSize="8"
                  fontWeight="700"
                  fontFamily="'Inter', 'Segoe UI', system-ui, sans-serif"
                >
                  {idx + 1}
                </text>

                {/* Crisp Pixel Item Icon inside sector */}
                {slot?.id && (
                  <foreignObject
                    x={iconPos.x - 15}
                    y={iconPos.y - 16}
                    width="30"
                    height="30"
                    className="pointer-events-none"
                  >
                    <div className="w-full h-full flex items-center justify-center">
                      <HotbarItemIcon itemId={slot.id} className="w-7 h-7 pixel-canvas" />
                    </div>
                  </foreignObject>
                )}

                {/* Quantity badge if stackable */}
                {slot?.quantity !== null && slot?.quantity !== undefined && (
                  <text
                    x={iconPos.x + 12}
                    y={iconPos.y + 13}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={slot.quantity > 0 ? '#EFE4CE' : '#9E2A2B'}
                    fontSize="9"
                    fontWeight="700"
                    fontFamily="'Inter', 'Segoe UI', system-ui, sans-serif"
                  >
                    {slot.quantity}
                  </text>
                )}
              </g>
            );
          })}

          {/* Central Dark Parchment Medallion */}
          <circle
            cx="0"
            cy="0"
            r="41"
            fill="#241E1C"
            stroke="#D9B45B"
            strokeWidth="2"
          />
          <circle
            cx="0"
            cy="0"
            r="37"
            fill="none"
            stroke="#4A3528"
            strokeWidth="1"
          />

          {/* Center active preview */}
          <foreignObject x="-34" y="-26" width="68" height="52" className="pointer-events-none">
            <div className="w-full h-full flex flex-col items-center justify-center text-center px-1">
              <span className="font-pixel text-[9px] leading-tight text-[#EFE4CE] line-clamp-2">
                {hoveredName}
              </span>
              {hoveredSlot?.quantity !== null && hoveredSlot?.quantity !== undefined && (
                <span className="mt-0.5 font-pixel text-[9px] text-[#D9B45B] tabular-nums">
                  x{hoveredSlot.quantity}
                </span>
              )}
            </div>
          </foreignObject>
        </svg>

        <span className="px-2.5 py-1 bg-[#241E1C]/90 border border-[#4A3528] font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/90">
          {isXbox ? t.radialHintXbox : t.radialHintKeyboard}
        </span>
      </div>
    </div>
  );
}
