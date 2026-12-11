import { useState } from 'react';
import { Compass, Lock, MapPin, Unlock, X } from 'lucide-react';
import { resolveWorldMapRegion, WORLD_MAP_MARKERS, WorldMapMarkerDef } from '../equipment';
import { GameSnapshot } from '../game/config';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';

interface WorldMapViewProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  /** True when rendered inside the standalone enlarged ~90% Widescreen World Map modal */
  enlarged?: boolean;
}

/**
 * Interactive Enlarged World Map 4.0 displaying `world_map.jpg` (16:9 Full HD)
 * across ~90% of the widescreen viewport, with live pulsing protagonist pin (#D9B45B),
 * hoverable landmark details, and all 15+ Valley locations & expansions.
 */
export function WorldMapView({ snapshot, t, enlarged = false }: WorldMapViewProps) {
  const lang = snapshot.language;
  const activeRegionId = resolveWorldMapRegion(snapshot.currentMap);
  const mapImgUrl = snapshot.worldMapUrl ?? '/assets/ui/world_map.jpg';
  const activeMarker =
    WORLD_MAP_MARKERS.find((m) => m.id === activeRegionId) ?? WORLD_MAP_MARKERS[0];
  const [hoveredMarker, setHoveredMarker] = useState<WorldMapMarkerDef | null>(null);
  const inspectedMarker = hoveredMarker ?? activeMarker;

  return (
    <div className="flex flex-col gap-2 min-h-0 flex-1">
      {/* Enlarged 16:9 Framed Regional Map Canvas */}
      <div
        className={`relative w-full aspect-video mx-auto bg-[#1B2A38] border-2 border-[#D9B45B]/85 overflow-hidden shadow-[inset_0_0_28px_rgba(27,42,56,0.85)] ${
          enlarged ? 'max-h-[75vh] flex-1' : 'max-h-[64vh]'
        }`}
      >
        <img
          src={mapImgUrl}
          alt={t.worldMapTitle}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Subtle Cozy-Gothic parchment edge vignette for crisp marker legibility */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(27,42,56,0) 58%, rgba(27,42,56,0.46) 100%)',
          }}
        />

        {/* All Valley Landmarks & Expansion Gates */}
        {WORLD_MAP_MARKERS.map((marker) => {
          const isLockedExpansion =
            marker.lockedExpansionKey !== undefined &&
            !snapshot.unlockedExpansions[marker.lockedExpansionKey];
          const isUnlockedExpansion =
            marker.lockedExpansionKey !== undefined &&
            snapshot.unlockedExpansions[marker.lockedExpansionKey];
          const isCurrent = marker.id === activeRegionId;
          const isHovered = hoveredMarker?.id === marker.id;

          return (
            <div
              key={marker.id}
              style={{ left: `${marker.xPct}%`, top: `${marker.yPct}%` }}
              onMouseEnter={() => setHoveredMarker(marker)}
              onMouseLeave={() => setHoveredMarker((prev) => (prev?.id === marker.id ? null : prev))}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-transform ${
                isCurrent || isHovered ? 'z-30 scale-105' : 'z-10'
              }`}
            >
              {/* Pin / Pulse Marker */}
              {isCurrent ? (
                <div className="relative flex items-center justify-center">
                  <span className="absolute w-8 h-8 rounded-full bg-[#D9B45B]/35 animate-ping" />
                  <span className="relative w-5 h-5 rounded-full bg-[#D9B45B] border-2 border-[#241E1C] flex items-center justify-center shadow-[0_0_14px_#D9B45B]">
                    <MapPin className="w-3 h-3 text-[#241E1C] fill-[#241E1C]" aria-hidden="true" />
                  </span>
                </div>
              ) : isLockedExpansion ? (
                <div className="w-4 h-4 rounded-full bg-[#241E1C]/95 border border-[#E8A849] flex items-center justify-center shadow-md">
                  <Lock className="w-2.5 h-2.5 text-[#E8A849]" aria-hidden="true" />
                </div>
              ) : isUnlockedExpansion ? (
                <div className="w-4 h-4 rounded-full bg-[#1C3328]/95 border border-[#3FE0A0] flex items-center justify-center shadow-md">
                  <Unlock className="w-2.5 h-2.5 text-[#3FE0A0]" aria-hidden="true" />
                </div>
              ) : (
                <span
                  className={`w-2.5 h-2.5 rounded-full border-2 border-[#241E1C] shadow-sm ${
                    isHovered ? 'bg-[#3FE0A0]' : 'bg-[#EFE4CE]'
                  }`}
                />
              )}

              {/* Crisp Compact Parchment Tag */}
              <div
                className={`mt-0.5 px-1.5 py-0.5 border font-pixel leading-tight whitespace-nowrap shadow-md ${
                  enlarged ? 'text-[9px] sm:text-[10px]' : 'text-[8px] sm:text-[9px]'
                } ${
                  isCurrent
                    ? 'bg-[#241E1C]/95 border-[#D9B45B] text-[#D9B45B] font-bold'
                    : isHovered
                    ? 'bg-[#1A2D26]/95 border-[#3FE0A0] text-[#3FE0A0]'
                    : isLockedExpansion
                    ? 'bg-[#1B2A38]/92 border-[#E8A849]/75 text-[#EFE4CE]/80'
                    : 'bg-[#241E1C]/88 border-[#4A3528] text-[#EFE4CE]'
                }`}
              >
                {marker.names[lang]}
              </div>
            </div>
          );
        })}

        {/* Bottom-left live location / hovered landmark inspector inside map */}
        <div className="absolute bottom-2.5 left-2.5 max-w-[72%] bg-[#241E1C]/94 border border-[#D9B45B]/85 px-3 py-1.5 flex items-center gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE] shadow-lg">
          <MapPin className="w-4 h-4 text-[#D9B45B] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[#D9B45B]">
                {hoveredMarker
                  ? lang === 'pt-BR'
                    ? 'Ponto do Vale:'
                    : 'Valley Landmark:'
                  : `${t.worldMapYouAreHere}:`}
              </span>
              <span className="font-bold text-[#EFE4CE]">{inspectedMarker.names[lang]}</span>
            </div>
            <p className="font-ui text-[10px] text-[#EFE4CE]/75 truncate">
              {inspectedMarker.subtitles[lang]}
            </p>
          </div>
        </div>
      </div>

      {/* Compact Legend Footer */}
      <div className="bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] text-[#EFE4CE]/80">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1 text-[#D9B45B]">
            <MapPin className="w-3 h-3" aria-hidden="true" />
            <span>{t.worldMapYouAreHere}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#E8A849]">
            <Lock className="w-3 h-3" aria-hidden="true" />
            <span>{t.worldMapLockedBadge}</span>
          </span>
          <span className="text-[#3FE0A0]">
            {lang === 'pt-BR'
              ? `${WORLD_MAP_MARKERS.length} Regiões & Marcos do Vale`
              : `${WORLD_MAP_MARKERS.length} Valley Regions & Landmarks`}
          </span>
        </div>
        <span className="text-[#EFE4CE]/65">{t.worldMapSubtitle}</span>
      </div>
    </div>
  );
}

interface WorldMapModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onClose: () => void;
}

export function WorldMapModal({ snapshot, t, onClose }: WorldMapModalProps) {
  const isXbox = snapshot.activeInput === 'gamepad';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.worldMapTitle}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0F1720]/86 p-2 sm:p-4"
    >
      <div className="parchment-frame w-[92vw] max-w-[1440px] h-[90vh] max-h-[92vh] p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Compass className="w-5 h-5 text-[#D9B45B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(1rem,1.6vw,1.35rem)] leading-tight truncate">
                {t.worldMapTitle}
              </h2>
              <p className="font-ui text-[#EFE4CE]/70 text-[clamp(0.62rem,0.9vw,0.78rem)] truncate">
                {t.worldMapSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.cardsAlbumClose}
            className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <WorldMapView snapshot={snapshot} t={t} enlarged />

        {/* Footer */}
        <div className="pt-1.5 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="View" keyboardKey="M" />
            <span>{t.worldMapTitle}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
