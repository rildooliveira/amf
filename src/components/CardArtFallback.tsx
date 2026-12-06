import { useState } from 'react';
import { getLoadedAssetUrl } from '../assetManager';

interface CardArtworkProps {
  cardId: number;
  imageUrl: string | null;
  alt: string;
}

const CARD_ROMAN: readonly string[] = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
];

/**
 * Displays the real Cozy-Gothic sealed card PNG (public/assets/ui/card_sealed.png)
 * in both Card Found popups and the 12-Card Album, or falls back seamlessly to
 * handcrafted tarot SVG illustrations if the PNG fails to load.
 */
export function CardArtwork({ cardId, imageUrl, alt }: CardArtworkProps) {
  const [failed, setFailed] = useState(false);
  const resolvedUrl = imageUrl ?? getLoadedAssetUrl('uiCardSealed');
  const roman = CARD_ROMAN[Math.max(0, Math.min(11, cardId - 1))] ?? String(cardId);

  if (resolvedUrl && !failed) {
    return (
      <div className="relative w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1 flex items-center justify-center shadow-[inset_0_0_14px_rgba(63,224,160,0.2)] overflow-hidden">
        <img
          src={resolvedUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="pixel-canvas w-full h-full object-contain"
        />
        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-[#241E1C]/90 border border-[#D9B45B]/80 font-gothic font-bold text-[10px] leading-none text-[#D9B45B] tabular-nums">
          {roman}
        </span>
      </div>
    );
  }

  if (cardId === 2) {
    // Procedural Cozy-Gothic Tarot Card #02: "A Carta do Espantalho Vivo" / "The Living Scarecrow"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(63,224,160,0.22)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          {/* Night sky & runic emerald mist backdrop */}
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#3FE0A0" strokeWidth="1" opacity="0.45" />
          <circle cx="16" cy="20" r="11" fill="#3FE0A0" opacity="0.16" />
          {/* Crescent moon */}
          <rect x="23" y="5" width="4" height="4" fill="#EFE4CE" />
          <rect x="24" y="5" width="3" height="3" fill="#1B2A38" />
          {/* Gideon's Tall Gray Top Hat */}
          <rect x="10" y="6" width="12" height="8" fill="#646D7A" />
          <rect x="11" y="7" width="3" height="6" fill="#808A99" />
          <rect x="10" y="12" width="12" height="2" fill="#A65238" />
          <rect x="7" y="14" width="18" height="2" fill="#808A99" />
          {/* Burlap Head & Glowing Amber Eyes (#E8A849) */}
          <rect x="11" y="16" width="10" height="8" fill="#9C8365" />
          <rect x="12" y="18" width="3" height="3" fill="#E8A849" />
          <rect x="17" y="18" width="3" height="3" fill="#E8A849" />
          <rect x="13" y="19" width="1" height="1" fill="#FFF0B8" />
          <rect x="18" y="19" width="1" height="1" fill="#FFF0B8" />
          {/* Gothic Coat & Crossbar Straw Arms */}
          <rect x="6" y="25" width="20" height="4" fill="#2D3846" />
          <rect x="4" y="25" width="2" height="4" fill="#D9B45B" />
          <rect x="26" y="25" width="2" height="4" fill="#D9B45B" />
          <rect x="10" y="24" width="12" height="12" fill="#2D3846" />
          <rect x="12" y="24" width="8" height="3" fill="#A65238" />
          <rect x="15" y="36" width="2" height="5" fill="#4A3528" />
          {/* Emerald Mist Sprites */}
          <rect x="5" y="34" width="2" height="2" fill="#3FE0A0" />
          <rect x="25" y="32" width="2" height="2" fill="#3FE0A0" />
        </svg>
      </div>
    );
  }

  if (cardId === 3) {
    // Procedural Tarot Card #03: "A Carta do Carimbo Perdido" / "The Lost Stamp"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(217,180,91,0.22)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#D9B45B" strokeWidth="1" opacity="0.6" />
          <circle cx="16" cy="22" r="10" fill="#D9B45B" opacity="0.16" />
          {/* Colonial parchment scroll */}
          <rect x="7" y="24" width="18" height="12" fill="#EFE4CE" />
          <rect x="9" y="26" width="14" height="1" fill="#4A3528" />
          <rect x="9" y="29" width="10" height="1" fill="#4A3528" />
          {/* Crimson civic wax seal */}
          <rect x="19" y="29" width="5" height="5" fill="#9E2A2B" />
          <rect x="20" y="30" width="3" height="3" fill="#D9B45B" />
          {/* Turned wood & brass municipal stamp */}
          <rect x="13" y="7" width="6" height="5" fill="#755640" />
          <rect x="14" y="12" width="4" height="6" fill="#5C4232" />
          <rect x="9" y="18" width="14" height="4" fill="#D9B45B" />
          <rect x="10" y="22" width="12" height="2" fill="#9E2A2B" />
          {/* Subtle gold corner sparkles */}
          <rect x="5" y="7" width="2" height="2" fill="#D9B45B" />
          <rect x="25" y="11" width="2" height="2" fill="#FFF0B8" />
        </svg>
      </div>
    );
  }

  if (cardId === 4) {
    // Procedural Tarot Card #04: "A Carta do Fermento de Ouro" / "The Golden Yeast"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(232,168,73,0.28)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#E8A849" strokeWidth="1" opacity="0.6" />
          <circle cx="16" cy="23" r="11" fill="#E8A849" opacity="0.22" />
          {/* Cork stopper & jar neck */}
          <rect x="12" y="7" width="8" height="4" fill="#755640" />
          <rect x="11" y="11" width="10" height="3" fill="#D9B45B" />
          {/* Glowing apothecary/baker glass jar */}
          <rect x="8" y="14" width="16" height="20" fill="#4E5869" />
          <rect x="9" y="15" width="14" height="18" fill="#241E1C" />
          {/* Luminous Golden Yeast starter bubbling inside */}
          <rect x="10" y="20" width="12" height="12" fill="#E8A849" />
          <rect x="11" y="22" width="10" height="8" fill="#FFF0B8" />
          <rect x="12" y="17" width="3" height="3" fill="#FFF0B8" />
          <rect x="17" y="18" width="2" height="2" fill="#D9B45B" />
          {/* Ash-fennel herb sprig tied to jar */}
          <rect x="6" y="15" width="3" height="6" fill="#3E6B48" />
          <rect x="23" y="15" width="3" height="6" fill="#3E6B48" />
          <rect x="6" y="14" width="2" height="2" fill="#D9B45B" />
          <rect x="24" y="14" width="2" height="2" fill="#D9B45B" />
        </svg>
      </div>
    );
  }

  if (cardId === 5) {
    // Procedural Tarot Card #05: "A Carta da Engrenagem Silenciosa" / "The Silent Gear"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(63,224,160,0.24)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#D9B45B" strokeWidth="1" opacity="0.55" />
          <circle cx="16" cy="22" r="11" fill="#3FE0A0" opacity="0.16" />
          {/* Brass clockwork gear teeth */}
          <rect x="14" y="8" width="4" height="4" fill="#D9B45B" />
          <rect x="14" y="32" width="4" height="4" fill="#D9B45B" />
          <rect x="4" y="20" width="4" height="4" fill="#D9B45B" />
          <rect x="24" y="20" width="4" height="4" fill="#D9B45B" />
          <rect x="7" y="11" width="3" height="3" fill="#E8A849" />
          <rect x="22" y="11" width="3" height="3" fill="#E8A849" />
          <rect x="7" y="30" width="3" height="3" fill="#E8A849" />
          <rect x="22" y="30" width="3" height="3" fill="#E8A849" />
          {/* Outer brass ring */}
          <rect x="8" y="12" width="16" height="20" fill="#9E7832" />
          <rect x="7" y="14" width="18" height="16" fill="#D9B45B" />
          {/* Inner forged iron hub & emerald mist core */}
          <rect x="10" y="16" width="12" height="12" fill="#363D4A" />
          <rect x="12" y="18" width="8" height="8" fill="#1B2A38" />
          <rect x="14" y="20" width="4" height="4" fill="#3FE0A0" />
          <rect x="15" y="21" width="2" height="2" fill="#A6FFE0" />
          {/* Forge embers */}
          <rect x="6" y="36" width="2" height="2" fill="#E8A849" />
          <rect x="24" y="7" width="2" height="2" fill="#3FE0A0" />
        </svg>
      </div>
    );
  }

  if (cardId === 8) {
    // Procedural Tarot Card #08: "A Carta da Página Arrancada" / "The Torn Page"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(232,168,73,0.28)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#D9B45B" strokeWidth="1" opacity="0.6" />
          <circle cx="16" cy="21" r="11" fill="#E8A849" opacity="0.18" />
          {/* Gothic Chapel stained glass arch behind page */}
          <rect x="10" y="5" width="12" height="4" fill="#E8A849" opacity="0.45" />
          <rect x="13" y="4" width="6" height="2" fill="#FFF0B8" opacity="0.55" />
          {/* Torn medieval manuscript page */}
          <rect x="7" y="10" width="18" height="24" fill="#EFE4CE" />
          <rect x="22" y="10" width="3" height="6" fill="#1B2A38" />
          <rect x="21" y="12" width="2" height="3" fill="#1B2A38" />
          <rect x="7" y="31" width="4" height="3" fill="#1B2A38" />
          <rect x="14" y="32" width="4" height="2" fill="#1B2A38" />
          {/* Illuminated Crimson Initial & Ink Lines */}
          <rect x="9" y="13" width="4" height="5" fill="#9E2A2B" />
          <rect x="10" y="14" width="2" height="3" fill="#D9B45B" />
          <rect x="15" y="14" width="5" height="1" fill="#4A3528" />
          <rect x="15" y="17" width="7" height="1" fill="#4A3528" />
          <rect x="9" y="20" width="13" height="1" fill="#4A3528" />
          <rect x="9" y="23" width="11" height="1" fill="#4A3528" />
          <rect x="9" y="26" width="13" height="1" fill="#4A3528" />
          {/* Glowing emerald marginalia rune */}
          <rect x="18" y="28" width="4" height="4" fill="#3FE0A0" />
          <rect x="19" y="29" width="2" height="2" fill="#A6FFE0" />
        </svg>
      </div>
    );
  }

  if (cardId === 6) {
    // Card #06: "A Carta da Raiz Profunda" / "The Deep Root"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(63,224,160,0.24)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#3E6B48" strokeWidth="1" opacity="0.7" />
          <circle cx="16" cy="24" r="11" fill="#3FE0A0" opacity="0.16" />
          <rect x="11" y="6" width="10" height="12" fill="#4A3528" />
          <rect x="13" y="8" width="6" height="8" fill="#1B2A38" />
          <rect x="14" y="10" width="4" height="4" fill="#3FE0A0" />
          <rect x="9" y="18" width="14" height="5" fill="#5C4232" />
          <rect x="6" y="23" width="5" height="12" fill="#4A3528" />
          <rect x="14" y="23" width="4" height="15" fill="#755640" />
          <rect x="21" y="23" width="5" height="12" fill="#4A3528" />
          <rect x="15" y="25" width="2" height="11" fill="#3FE0A0" />
          <rect x="8" y="29" width="2" height="5" fill="#A6FFE0" />
          <rect x="22" y="28" width="2" height="5" fill="#A6FFE0" />
        </svg>
      </div>
    );
  }

  if (cardId === 7) {
    // Card #07: "A Carta do Sussurro Verde" / "The Green Whisper"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(63,224,160,0.28)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#3FE0A0" strokeWidth="1" opacity="0.65" />
          <circle cx="16" cy="22" r="12" fill="#3FE0A0" opacity="0.2" />
          {/* Ancient Standing Menhir */}
          <rect x="11" y="8" width="10" height="27" fill="#4E5869" />
          <rect x="12" y="6" width="8" height="4" fill="#808A99" />
          <rect x="10" y="34" width="12" height="4" fill="#363D4A" />
          {/* Glowing Emerald Spiral Rune */}
          <rect x="15" y="13" width="2" height="14" fill="#3FE0A0" />
          <rect x="13" y="16" width="6" height="2" fill="#A6FFE0" />
          <rect x="13" y="22" width="6" height="2" fill="#3FE0A0" />
          {/* Floating forest wisps */}
          <rect x="6" y="14" width="2" height="2" fill="#A6FFE0" />
          <rect x="24" y="19" width="2" height="2" fill="#3FE0A0" />
          <rect x="7" y="28" width="2" height="2" fill="#D9B45B" />
        </svg>
      </div>
    );
  }

  if (cardId === 9) {
    // Card #09: "A Carta do Farol Apagado" / "The Darkened Lighthouse"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(232,168,73,0.24)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#D9B45B" strokeWidth="1" opacity="0.55" />
          {/* Twilight sky & sea */}
          <rect x="3" y="30" width="26" height="11" fill="#1B3447" />
          <rect x="5" y="33" width="8" height="1" fill="#7FB2C4" />
          <rect x="18" y="36" width="9" height="1" fill="#7FB2C4" />
          {/* Lighthouse tower */}
          <rect x="12" y="13" width="8" height="18" fill="#EFE4CE" />
          <rect x="12" y="18" width="8" height="4" fill="#9E2A2B" />
          <rect x="12" y="25" width="8" height="3" fill="#9E2A2B" />
          {/* Darkened lantern dome with faint amber spark */}
          <rect x="11" y="9" width="10" height="4" fill="#363D4A" />
          <rect x="13" y="6" width="6" height="3" fill="#4E5869" />
          <rect x="15" y="10" width="2" height="2" fill="#E8A849" />
          <rect x="22" y="8" width="3" height="3" fill="#FFF0B8" opacity="0.6" />
        </svg>
      </div>
    );
  }

  if (cardId === 10) {
    // Card #10: "A Carta do Navio Fantasma" / "The Ghost Ship"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(63,224,160,0.28)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#3FE0A0" strokeWidth="1" opacity="0.6" />
          <circle cx="16" cy="20" r="11" fill="#3FE0A0" opacity="0.18" />
          {/* Ghostly tattered sails */}
          <rect x="15" y="7" width="2" height="20" fill="#808A99" />
          <rect x="9" y="10" width="14" height="6" fill="#A6FFE0" opacity="0.85" />
          <rect x="7" y="17" width="18" height="7" fill="#3FE0A0" opacity="0.75" />
          {/* Spectral wooden hull */}
          <rect x="6" y="26" width="20" height="6" fill="#363D4A" />
          <rect x="8" y="32" width="16" height="2" fill="#241E1C" />
          <rect x="10" y="28" width="2" height="2" fill="#E8A849" />
          <rect x="15" y="28" width="2" height="2" fill="#E8A849" />
          <rect x="20" y="28" width="2" height="2" fill="#E8A849" />
          {/* Misty waves */}
          <rect x="3" y="34" width="26" height="6" fill="#1B3447" />
          <rect x="6" y="36" width="10" height="1" fill="#3FE0A0" />
          <rect x="18" y="38" width="8" height="1" fill="#7FB2C4" />
        </svg>
      </div>
    );
  }

  if (cardId === 11) {
    // Card #11: "A Carta do Coração de Pedra" / "The Stone Heart"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(63,224,160,0.28)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#808A99" strokeWidth="1" opacity="0.7" />
          <circle cx="16" cy="22" r="11" fill="#3FE0A0" opacity="0.2" />
          {/* Faceted Stone Heart */}
          <rect x="8" y="13" width="7" height="7" fill="#4E5869" />
          <rect x="17" y="13" width="7" height="7" fill="#4E5869" />
          <rect x="7" y="16" width="18" height="8" fill="#646D7A" />
          <rect x="9" y="24" width="14" height="5" fill="#4E5869" />
          <rect x="12" y="29" width="8" height="4" fill="#363D4A" />
          <rect x="14" y="33" width="4" height="3" fill="#363D4A" />
          {/* Luminous Emerald Vein */}
          <rect x="15" y="16" width="2" height="13" fill="#3FE0A0" />
          <rect x="12" y="20" width="8" height="2" fill="#A6FFE0" />
          <rect x="14" y="19" width="4" height="4" fill="#FFF0B8" />
        </svg>
      </div>
    );
  }

  if (cardId === 12) {
    // Card #12: "A Carta do Pacto Eterno" / "The Eternal Pact"
    return (
      <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_16px_rgba(217,180,91,0.38)]">
        <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
          <rect width="32" height="44" fill="#1B2A38" />
          <rect x="2" y="2" width="28" height="40" fill="none" stroke="#D9B45B" strokeWidth="1.5" />
          <circle cx="16" cy="22" r="12" fill="#D9B45B" opacity="0.22" />
          {/* Golden Crown & Pact Crest */}
          <rect x="9" y="7" width="14" height="4" fill="#D9B45B" />
          <rect x="9" y="5" width="3" height="2" fill="#FFF0B8" />
          <rect x="14" y="4" width="4" height="3" fill="#FFF0B8" />
          <rect x="20" y="5" width="3" height="2" fill="#FFF0B8" />
          {/* Radiant 12-star Eternal Pact Blossom */}
          <rect x="10" y="15" width="12" height="12" fill="#E8A849" />
          <rect x="12" y="13" width="8" height="16" fill="#D9B45B" />
          <rect x="12" y="17" width="8" height="8" fill="#3FE0A0" />
          <rect x="14" y="19" width="4" height="4" fill="#FFF0B8" />
          {/* Crimson royal wax ribbons */}
          <rect x="11" y="30" width="4" height="8" fill="#9E2A2B" />
          <rect x="17" y="30" width="4" height="8" fill="#9E2A2B" />
          <rect x="13" y="28" width="6" height="4" fill="#D9B45B" />
        </svg>
      </div>
    );
  }

  // Procedural Tarot Card #01: "A Semente da Bruma" / "The Mist Seed"
  return (
    <div className="w-24 h-32 sm:w-28 sm:h-36 border-2 border-[#D9B45B] bg-[#1B2A38] p-1.5 flex items-center justify-center shadow-[inset_0_0_14px_rgba(63,224,160,0.22)]">
      <svg viewBox="0 0 32 44" className="w-full h-full pixel-canvas" aria-hidden="true">
        <rect width="32" height="44" fill="#1B2A38" />
        <rect x="2" y="2" width="28" height="40" fill="none" stroke="#D9B45B" strokeWidth="1" opacity="0.5" />
        <circle cx="16" cy="22" r="10" fill="#3FE0A0" opacity="0.2" />
        <rect x="15" y="10" width="2" height="12" fill="#3E6B48" />
        <rect x="11" y="13" width="4" height="3" fill="#4C7E56" />
        <rect x="17" y="13" width="4" height="3" fill="#4C7E56" />
        <rect x="11" y="20" width="10" height="10" fill="#EFE4CE" />
        <rect x="13" y="22" width="6" height="6" fill="#3FE0A0" />
        <rect x="14" y="23" width="3" height="3" fill="#A6FFE0" />
        <rect x="14" y="30" width="4" height="4" fill="#5B587A" />
      </svg>
    </div>
  );
}

