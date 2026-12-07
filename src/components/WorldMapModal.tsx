import { Compass, Lock, MapPin, Unlock, X } from 'lucide-react';
import { resolveWorldMapRegion, WORLD_MAP_MARKERS } from '../equipment';
import { GameSnapshot } from '../game/config';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';

interface WorldMapViewProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
}

/**
 * Interactive Stardew-style Regional World Map displaying `world_map.jpg` (16:9),
 * live pulsing protagonist location marker (#D9B45B), bilingual region labels,
 * and the 3 Future Expansion Regions with Lock icons.
 * Reused seamlessly inside both the standalone `[M]`/`[View]` overlay modal and the Ledger Book's Map tab.
 */
export function WorldMapView({ snapshot, t }: WorldMapViewProps) {
  const lang = snapshot.language;
  const activeRegionId = resolveWorldMapRegion(snapshot.currentMap);
  const mapImgUrl = snapshot.worldMapUrl ?? '/assets/ui/world_map.jpg';
  const activeMarker =
    WORLD_MAP_MARKERS.find((m) => m.id === activeRegionId) ?? WORLD_MAP_MARKERS[0];

  return (
    <div className="flex flex-col gap-2 min-h-0 flex-1">
      {/* 16:9 Framed Regional Map Canvas */}
      <div className="relative w-full aspect-video max-h-[62vh] mx-auto bg-[#1B2A38] border-2 border-[#D9B45B]/85 overflow-hidden shadow-[inset_0_0_24px_rgba(27,42,56,0.85)]">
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
              'radial-gradient(circle at 50% 50%, rgba(27,42,56,0) 56%, rgba(27,42,56,0.48) 100%)',
          }}
        />

        {/* Region Markers + 3 Locked Expansion Markers */}
        {WORLD_MAP_MARKERS.map((marker) => {
          const isLockedExpansion =
            marker.lockedExpansionKey !== undefined &&
            !snapshot.unlockedExpansions[marker.lockedExpansionKey];
          const isUnlockedExpansion =
            marker.lockedExpansionKey !== undefined &&
            snapshot.unlockedExpansions[marker.lockedExpansionKey];
          const isCurrent = marker.id === activeRegionId;

          return (
            <div
              key={marker.id}
              style={{ left: `${marker.xPct}%`, top: `${marker.yPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-10"
            >
              {/* Pin / Pulse Marker */}
              {isCurrent ? (
                <div className="relative flex items-center justify-center">
                  <span className="absolute w-7 h-7 rounded-full bg-[#D9B45B]/35 animate-ping" />
                  <span className="relative w-5 h-5 rounded-full bg-[#D9B45B] border-2 border-[#241E1C] flex items-center justify-center shadow-[0_0_12px_#D9B45B]">
                    <MapPin className="w-3 h-3 text-[#241E1C] fill-[#241E1C]" aria-hidden="true" />
                  </span>
                </div>
              ) : isLockedExpansion ? (
                <div className="w-5 h-5 rounded-full bg-[#241E1C]/95 border border-[#E8A849] flex items-center justify-center shadow-md">
                  <Lock className="w-2.5 h-2.5 text-[#E8A849]" aria-hidden="true" />
                </div>
              ) : isUnlockedExpansion ? (
                <div className="w-5 h-5 rounded-full bg-[#1C3328]/95 border border-[#3FE0A0] flex items-center justify-center shadow-md">
                  <Unlock className="w-2.5 h-2.5 text-[#3FE0A0]" aria-hidden="true" />
                </div>
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-[#EFE4CE] border-2 border-[#241E1C] shadow-sm" />
              )}

              {/* Clean Parchment Tag */}
              <div
                className={`mt-0.5 px-1.5 py-0.5 border font-pixel text-[8px] sm:text-[9px] leading-tight whitespace-nowrap shadow-md ${
                  isCurrent
                    ? 'bg-[#241E1C]/95 border-[#D9B45B] text-[#D9B45B] font-bold'
                    : isLockedExpansion
                    ? 'bg-[#1B2A38]/92 border-[#E8A849]/75 text-[#EFE4CE]/85'
                    : 'bg-[#241E1C]/88 border-[#4A3528] text-[#EFE4CE]'
                }`}
              >
                {marker.names[lang]}
              </div>
            </div>
          );
        })}

        {/* Bottom-left current location banner inside map */}
        <div className="absolute bottom-2 left-2 bg-[#241E1C]/92 border border-[#D9B45B]/80 px-2.5 py-1 flex items-center gap-1.5 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]">
          <MapPin className="w-3.5 h-3.5 text-[#D9B45B] shrink-0" aria-hidden="true" />
          <span className="text-[#D9B45B]">{t.worldMapYouAreHere}:</span>
          <span className="font-bold">{activeMarker.names[lang]}</span>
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
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/82 p-1.5 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,820px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Compass className="w-5 h-5 text-[#D9B45B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.95rem,1.6vw,1.25rem)] leading-tight truncate">
                {t.worldMapTitle}
              </h2>
              <p className="font-ui text-[#EFE4CE]/70 text-[clamp(0.56rem,0.88vw,0.72rem)] truncate">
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

        <WorldMapView snapshot={snapshot} t={t} />

        {/* Footer */}
        <div className="pt-1.5 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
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
