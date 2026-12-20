import { useEffect, useState } from 'react';
import { ASSET_MANIFEST, getLoadedAssetUrl } from '../assetManager';
import { NPC_PORTRAIT_ASSET_KEYS, PortraitExpression } from '../dialogue';
import { NpcId } from '../relationships';

interface PortraitViewProps {
  speakerId: NpcId;
  expression: PortraitExpression;
  imageUrl: string | null;
  alt: string;
  sizeClass?: string;
}

/**
 * Dialogue & UI Portrait Slot (pixel-art presentation for all 45 NPCs).
 * Renders each NPC's dedicated PNG portrait from public/assets/portraits/ directly
 * with crisp pixelated scaling (image-rendering: pixelated), keeping procedural
 * SVG art only as an emergency load-error safety net.
 */
export function PortraitView({
  speakerId,
  expression,
  imageUrl,
  alt,
  sizeClass = 'w-20 h-20 sm:w-28 sm:h-28',
}: PortraitViewProps) {
  const dedicatedKey = NPC_PORTRAIT_ASSET_KEYS[speakerId];
  const resolvedUrl =
    imageUrl ?? getLoadedAssetUrl(dedicatedKey) ?? ASSET_MANIFEST[dedicatedKey].path;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedUrl]);

  if (resolvedUrl && !imgFailed) {
    return (
      <div
        className={`${sizeClass} shrink-0 bg-[#1B2A38] border-2 border-[#D9B45B] overflow-hidden flex items-center justify-center`}
      >
        <img
          src={resolvedUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="pixel-canvas [image-rendering:pixelated] w-full h-full object-cover"
        />
      </div>
    );
  }

  const isDark = expression === 'dark';
  const isAngry = expression === 'angry';
  const isHappy = expression === 'happy';
  const isWorried = expression === 'worried';
  const isSarcastic = expression === 'sarcastic';

  if (speakerId === 'bartolomeu') {
    return (
      <div
        className={`${sizeClass} shrink-0 bg-[#1B2A38] border-2 border-[#D9B45B] overflow-hidden flex items-center justify-center shadow-[inset_0_0_12px_rgba(0,0,0,0.65)]`}
        aria-label={`${alt} (${speakerId}: ${expression})`}
      >
        <svg viewBox="0 0 64 64" className="pixel-canvas w-full h-full block" aria-hidden="true">
          <rect x="0" y="0" width="64" height="64" fill={isAngry ? '#2C1B22' : '#1B2A38'} />
          <rect x="0" y="42" width="64" height="22" fill="#263547" />
          {/* Pompous Mayor Navy Coat, White Cravat & Civic Gold Sash */}
          <rect x="8" y="48" width="48" height="16" fill="#1F2D3D" />
          <rect x="12" y="46" width="40" height="18" fill="#2B3A4E" />
          <rect x="26" y="46" width="12" height="18" fill="#EFE4CE" />
          <rect x="30" y="48" width="4" height="10" fill="#9E2A2B" />
          {/* Diagonal Civic Gold Sash */}
          <rect x="14" y="46" width="7" height="6" fill="#D9B45B" />
          <rect x="19" y="51" width="8" height="6" fill="#D9B45B" />
          <rect x="25" y="56" width="9" height="8" fill="#D9B45B" />
          {/* Face & dignified jowls */}
          <rect x="18" y="21" width="28" height="26" fill="#C49A74" />
          <rect x="19" y="22" width="26" height="24" fill="#E6C29F" />
          {/* Angry flush on cheeks */}
          {isAngry && (
            <>
              <rect x="20" y="33" width="6" height="4" fill="#C96B5E" opacity="0.7" />
              <rect x="38" y="33" width="6" height="4" fill="#C96B5E" opacity="0.7" />
            </>
          )}
          {/* Silver muttonchops & sideburns */}
          <rect x="16" y="23" width="4" height="16" fill="#C8CFD8" />
          <rect x="44" y="23" width="4" height="16" fill="#C8CFD8" />
          <rect x="18" y="36" width="5" height="5" fill="#B0B8C4" />
          <rect x="41" y="36" width="5" height="5" fill="#B0B8C4" />
          {/* Eyes & Gold Monocle on right eye */}
          <rect x="23" y="29" width="5" height={isWorried ? 6 : 5} fill="#EFE4CE" />
          <rect x="25" y="30" width="3" height="3" fill="#1B2A38" />
          <rect x="36" y="29" width="5" height={isWorried ? 6 : 5} fill="#EFE4CE" />
          <rect x="37" y="30" width="3" height="3" fill="#1B2A38" />
          {/* Monocle rim & chain */}
          <rect x="34" y="27" width="9" height="1" fill="#D9B45B" />
          <rect x="34" y="35" width="9" height="1" fill="#D9B45B" />
          <rect x="34" y="28" width="1" height="7" fill="#D9B45B" />
          <rect x="42" y="28" width="1" height="7" fill="#D9B45B" />
          <rect x="43" y="35" width="1" height="11" fill="#D9B45B" />
          {/* Expression-specific silver brows */}
          {isAngry ? (
            <>
              <rect x="21" y="25" width="5" height="2" fill="#B0B8C4" />
              <rect x="25" y="27" width="4" height="2" fill="#B0B8C4" />
              <rect x="35" y="27" width="4" height="2" fill="#B0B8C4" />
              <rect x="38" y="25" width="5" height="2" fill="#B0B8C4" />
            </>
          ) : isWorried ? (
            <>
              <rect x="21" y="27" width="4" height="2" fill="#B0B8C4" />
              <rect x="25" y="25" width="4" height="2" fill="#B0B8C4" />
              <rect x="35" y="25" width="4" height="2" fill="#B0B8C4" />
              <rect x="39" y="27" width="4" height="2" fill="#B0B8C4" />
            </>
          ) : (
            <>
              <rect x="21" y={isHappy ? 25 : 26} width="8" height="2" fill="#C8CFD8" />
              <rect x="35" y={isHappy ? 25 : 26} width="8" height="2" fill="#C8CFD8" />
            </>
          )}
          {/* Grandiose Silver Handlebar Mustache & Mouth */}
          <rect x="23" y="37" width="18" height="4" fill="#D8DFE8" />
          <rect x="21" y={isAngry ? 40 : 38} width="4" height="3" fill="#C8CFD8" />
          <rect x="39" y={isAngry ? 40 : 38} width="4" height="3" fill="#C8CFD8" />
          {isHappy && <rect x="27" y="41" width="10" height="3" fill="#EFE4CE" />}
          {isAngry && <rect x="27" y="41" width="10" height="3" fill="#4A2020" />}
          {isWorried && <rect x="29" y="41" width="6" height="2" fill="#6F5438" />}
          {/* Mayor's Formal Dark Slate Hat with Civic Gold Band */}
          <rect x="11" y="18" width="42" height="5" fill="#1B2A38" />
          <rect x="13" y="19" width="38" height="3" fill="#363D4A" />
          <rect x="18" y="6" width="28" height="13" fill="#1B2A38" />
          <rect x="20" y="7" width="24" height="11" fill="#2B3A4E" />
          <rect x="19" y="15" width="26" height="3" fill="#D9B45B" />
        </svg>
      </div>
    );
  }

  if (speakerId === 'clara') {
    return (
      <div
        className={`${sizeClass} shrink-0 bg-[#1B2A38] border-2 border-[#D9B45B] overflow-hidden flex items-center justify-center shadow-[inset_0_0_12px_rgba(0,0,0,0.65)]`}
        aria-label={`${alt} (${speakerId}: ${expression})`}
      >
        <svg viewBox="0 0 64 64" className="pixel-canvas w-full h-full block" aria-hidden="true">
          <rect x="0" y="0" width="64" height="64" fill={isHappy ? '#2B231E' : '#1B2A38'} />
          <rect x="0" y="42" width="64" height="22" fill="#3A281E" />
          {isHappy && <rect x="8" y="12" width="48" height="40" fill="#E8A849" opacity="0.12" />}
          {/* Cozy Terracotta Baker's Dress, Golden Shawl & Flour-Dusted Cream Apron */}
          <rect x="8" y="48" width="48" height="16" fill="#7C3A27" />
          <rect x="12" y="46" width="40" height="18" fill="#A65238" />
          <rect x="16" y="45" width="32" height="6" fill="#E8A849" />
          <rect x="21" y="50" width="22" height="14" fill="#EFE4CE" />
          <rect x="21" y="50" width="22" height="2" fill="#D9B45B" />
          {/* Warm Chestnut Hair Framing Face */}
          <rect x="14" y="18" width="36" height="28" fill="#4A2B1F" />
          <rect x="16" y="20" width="32" height="24" fill="#6B3E2B" />
          {/* Kind Face */}
          <rect x="19" y="22" width="26" height="24" fill="#D6A984" />
          <rect x="20" y="23" width="24" height="22" fill="#F0CAA8" />
          {/* Hair Bangs */}
          <rect x="19" y="19" width="26" height="6" fill="#5E3829" />
          <rect x="22" y="20" width="10" height="4" fill="#754935" />
          {/* Rosy Baker's Cheeks */}
          <rect x="21" y="34" width="5" height="3" fill="#D98673" opacity="0.7" />
          <rect x="38" y="34" width="5" height="3" fill="#D98673" opacity="0.7" />
          {/* Warm Expressive Eyes */}
          {isHappy ? (
            <>
              <rect x="23" y="30" width="6" height="2" fill="#3A281E" />
              <rect x="22" y="31" width="2" height="2" fill="#3A281E" />
              <rect x="28" y="31" width="2" height="2" fill="#3A281E" />
              <rect x="35" y="30" width="6" height="2" fill="#3A281E" />
              <rect x="34" y="31" width="2" height="2" fill="#3A281E" />
              <rect x="40" y="31" width="2" height="2" fill="#3A281E" />
            </>
          ) : (
            <>
              <rect x="23" y="29" width="5" height="5" fill="#EFE4CE" />
              <rect x="25" y="30" width="3" height="3" fill="#3A281E" />
              <rect x="25" y="30" width="1" height="1" fill="#FFF0B8" />
              <rect x="36" y="29" width="5" height="5" fill="#EFE4CE" />
              <rect x="37" y="30" width="3" height="3" fill="#3A281E" />
              <rect x="37" y="30" width="1" height="1" fill="#FFF0B8" />
            </>
          )}
          {/* Eyebrows per expression */}
          {isAngry ? (
            <>
              <rect x="22" y="26" width="5" height="2" fill="#4A2B1F" />
              <rect x="26" y="28" width="3" height="2" fill="#4A2B1F" />
              <rect x="35" y="28" width="3" height="2" fill="#4A2B1F" />
              <rect x="37" y="26" width="5" height="2" fill="#4A2B1F" />
            </>
          ) : isWorried ? (
            <>
              <rect x="22" y="28" width="4" height="2" fill="#4A2B1F" />
              <rect x="25" y="26" width="4" height="2" fill="#4A2B1F" />
              <rect x="35" y="26" width="4" height="2" fill="#4A2B1F" />
              <rect x="38" y="28" width="4" height="2" fill="#4A2B1F" />
            </>
          ) : (
            <>
              <rect x="22" y="26" width="7" height="2" fill="#4A2B1F" />
              <rect x="35" y="26" width="7" height="2" fill="#4A2B1F" />
            </>
          )}
          {/* Mouth */}
          {isHappy ? (
            <>
              <rect x="26" y="38" width="12" height="2" fill="#7C3A27" />
              <rect x="28" y="40" width="8" height="2" fill="#EFE4CE" />
              <rect x="25" y="37" width="2" height="2" fill="#7C3A27" />
              <rect x="37" y="37" width="2" height="2" fill="#7C3A27" />
            </>
          ) : isAngry ? (
            <>
              <rect x="27" y="39" width="10" height="3" fill="#7C3A27" />
              <rect x="29" y="40" width="6" height="1" fill="#EFE4CE" />
            </>
          ) : isWorried ? (
            <rect x="28" y="40" width="8" height="2" fill="#7C3A27" />
          ) : (
            <>
              <rect x="27" y="39" width="10" height="2" fill="#7C3A27" />
              <rect x="26" y="38" width="2" height="1" fill="#7C3A27" />
              <rect x="36" y="38" width="2" height="1" fill="#7C3A27" />
            </>
          )}
          {/* Cream Flour-Dusted Baker's Cap / Kerchief */}
          <rect x="18" y="9" width="28" height="10" fill="#EFE4CE" />
          <rect x="22" y="6" width="20" height="5" fill="#FFF7E6" />
          <rect x="17" y="17" width="30" height="3" fill="#A65238" />
          <rect x="29" y="17" width="6" height="3" fill="#D9B45B" />
        </svg>
      </div>
    );
  }

  if (
    speakerId === 'helena' ||
    speakerId === 'silas' ||
    speakerId === 'livia' ||
    speakerId === 'camila' ||
    speakerId === 'mateus' ||
    speakerId === 'tenorio' ||
    speakerId === 'maria_helena' ||
    speakerId === 'bruto' ||
    speakerId === 'lucas' ||
    speakerId === 'rafael' ||
    speakerId === 'beatriz' ||
    speakerId === 'sofia' ||
    speakerId === 'arthur' ||
    speakerId === 'marcos' ||
    speakerId === 'henrique' ||
    speakerId === 'shadow_merchant' ||
    speakerId === 'valdir' ||
    speakerId === 'otavio_alencar' ||
    speakerId === 'cecilia_alencar' ||
    speakerId === 'marina_alencar' ||
    speakerId === 'pastor_jonas' ||
    speakerId === 'ester_nogueira' ||
    speakerId === 'gabriel_nogueira' ||
    speakerId === 'vitor_vasconcelos' ||
    speakerId === 'monica_vasconcelos' ||
    speakerId === 'isabela_vasconcelos' ||
    speakerId === 'pedrinho_vasconcelos' ||
    speakerId === 'tereza_ferraz' ||
    speakerId === 'caua_ferraz' ||
    speakerId === 'bia_ferraz' ||
    speakerId === 'raimundo_moreira' ||
    speakerId === 'lucia_moreira' ||
    speakerId === 'taina_moreira' ||
    speakerId === 'rildo_fernandes' ||
    speakerId === 'samuel_fernandes' ||
    speakerId === 'matheus_henrique'
  ) {
    type TownsfolkPortraitCfg = {
      bg: string;
      bgLow: string;
      coat: string;
      trim: string;
      accent: string;
      skin: string;
      skinShade: string;
      hair: string;
      hairHi: string;
      headband: string | null;
      glasses: boolean;
      veil: boolean;
      beanie: boolean;
      mustache?: string | null;
      stripedVest?: boolean;
      clerical?: boolean;
      hat?: string | null;
      balding?: boolean;
      tieColor?: string | null;
    };

    const configs: TownsfolkPortraitCfg = {
      helena: {
        bg: '#2A1E1E',
        bgLow: '#3D2622',
        coat: '#363D4A',
        trim: '#4A3528',
        accent: '#D9B45B',
        skin: '#E5B994',
        skinShade: '#C49570',
        hair: '#8C3825',
        hairHi: '#B04E36',
        headband: '#9E2A2B',
        glasses: false,
        veil: false,
        beanie: false,
      },
      silas: {
        bg: '#16252B',
        bgLow: '#1F353A',
        coat: '#263B3D',
        trim: '#EFE4CE',
        accent: '#3FE0A0',
        skin: '#F2D2B6',
        skinShade: '#D3AE8E',
        hair: '#2B2B36',
        hairHi: '#C8CFD8',
        headband: null,
        glasses: true,
        veil: false,
        beanie: false,
      },
      livia: {
        bg: '#1B2436',
        bgLow: '#253147',
        coat: '#2A3347',
        trim: '#EFE4CE',
        accent: '#D9B45B',
        skin: '#F2D2B6',
        skinShade: '#D3AE8E',
        hair: '#4A3528',
        hairHi: '#6B4C3B',
        headband: null,
        glasses: false,
        veil: true,
        beanie: false,
      },
      camila: {
        bg: '#281C23',
        bgLow: '#3B232A',
        coat: '#9E2A2B',
        trim: '#EFE4CE',
        accent: '#D9B45B',
        skin: '#C9966E',
        skinShade: '#A67550',
        hair: '#1D1A21',
        hairHi: '#3B3642',
        headband: '#D9B45B',
        glasses: false,
        veil: false,
        beanie: false,
      },
      mateus: {
        bg: '#182838',
        bgLow: '#223A4F',
        coat: '#294054',
        trim: '#EFE4CE',
        accent: '#E8A849',
        skin: '#8C5B3E',
        skinShade: '#6E442C',
        hair: '#1D1A21',
        hairHi: '#3B3642',
        headband: null,
        glasses: false,
        veil: false,
        beanie: true,
      },
      tenorio: {
        bg: '#1E2233',
        bgLow: '#2C2F45',
        coat: '#24232E',
        trim: '#EFE4CE',
        accent: '#D9B45B',
        skin: '#DFB692',
        skinShade: '#BC936F',
        hair: '#C8CFD8',
        hairHi: '#EFE4CE',
        headband: null,
        glasses: true,
        veil: false,
        beanie: false,
        clerical: true,
      },
      maria_helena: {
        bg: '#232734',
        bgLow: '#313747',
        coat: '#5B587A',
        trim: '#EFE4CE',
        accent: '#D9B45B',
        skin: '#E6BEA0',
        skinShade: '#C49A7A',
        hair: '#BFC6D1',
        hairHi: '#EFE4CE',
        headband: null,
        glasses: false,
        veil: true,
        beanie: false,
      },
      bruto: {
        bg: '#2A1D1B',
        bgLow: '#3F2723',
        coat: '#9E2A2B',
        trim: '#EFE4CE',
        accent: '#D9B45B',
        skin: '#D6A17A',
        skinShade: '#B27E59',
        hair: '#241E1C',
        hairHi: '#4A3528',
        headband: '#D9B45B',
        glasses: false,
        veil: false,
        beanie: false,
        mustache: '#241E1C',
        stripedVest: true,
      },
      lucas: {
        bg: '#1F2B28',
        bgLow: '#2C3D35',
        coat: '#3E6B48',
        trim: '#EFE4CE',
        accent: '#E8A849',
        skin: '#E4BA95',
        skinShade: '#C29671',
        hair: '#6B4229',
        hairHi: '#946140',
        headband: null,
        glasses: false,
        veil: false,
        beanie: false,
        hat: '#5C4232',
      },
      rafael: {
        bg: '#2B211A',
        bgLow: '#3E2D22',
        coat: '#5C4232',
        trim: '#A65238',
        accent: '#D9B45B',
        skin: '#BA855E',
        skinShade: '#966644',
        hair: '#2D211B',
        hairHi: '#523C30',
        headband: null,
        glasses: false,
        veil: false,
        beanie: false,
        mustache: '#2D211B',
      },
      beatriz: {
        bg: '#2A1E2B',
        bgLow: '#3E293C',
        coat: '#6B2A3C',
        trim: '#EFE4CE',
        accent: '#D9B45B',
        skin: '#F0CAA8',
        skinShade: '#D0A582',
        hair: '#D9A74A',
        hairHi: '#FFF0B8',
        headband: '#D9B45B',
        glasses: false,
        veil: false,
        beanie: false,
      },
      sofia: {
        bg: '#152A38',
        bgLow: '#1E3C4F',
        coat: '#295066',
        trim: '#EFE4CE',
        accent: '#3FE0A0',
        skin: '#C8916A',
        skinShade: '#A2704D',
        hair: '#26212B',
        hairHi: '#4C4359',
        headband: '#3FE0A0',
        glasses: false,
        veil: false,
        beanie: false,
      },
      arthur: {
        bg: '#191D2A',
        bgLow: '#252B3D',
        coat: '#262C3D',
        trim: '#4A3528',
        accent: '#D9B45B',
        skin: '#ECD0B6',
        skinShade: '#C9AA8E',
        hair: '#1D1E26',
        hairHi: '#464C5E',
        headband: null,
        glasses: true,
        veil: false,
        beanie: false,
      },
      marcos: {
        bg: '#1E2733',
        bgLow: '#2E3947',
        coat: '#3B5670',
        trim: '#6E4C34',
        accent: '#D9B45B',
        skin: '#D6A47E',
        skinShade: '#B2825E',
        hair: '#3A281E',
        hairHi: '#5C4232',
        headband: null,
        glasses: false,
        veil: false,
        beanie: false,
        hat: '#C48A3B',
      },
      henrique: {
        bg: '#162834',
        bgLow: '#213B4B',
        coat: '#E6ECEF',
        trim: '#2D5870',
        accent: '#3FE0A0',
        skin: '#E6BEA0',
        skinShade: '#C49A7A',
        hair: '#24222C',
        hairHi: '#484556',
        headband: null,
        glasses: true,
        veil: false,
        beanie: false,
      },
      shadow_merchant: {
        bg: '#12131F',
        bgLow: '#1E1A2E',
        coat: '#221C30',
        trim: '#3D2E54',
        accent: '#A97BFF',
        skin: '#2A2338',
        skinShade: '#1B1626',
        hair: '#181424',
        hairHi: '#3D2E54',
        headband: null,
        glasses: false,
        veil: true,
        beanie: false,
      },
      valdir: {
        bg: '#2A2520',
        bgLow: '#3D352B',
        coat: '#C4AE88',
        trim: '#EFE5D2',
        accent: '#7C2A2E',
        skin: '#E6B792',
        skinShade: '#C4926C',
        hair: '#3B281E',
        hairHi: '#5E4234',
        headband: null,
        glasses: false,
        veil: false,
        beanie: false,
        balding: false,
        tieColor: '#7C2A2E',
      },
      otavio_alencar: {
        bg: '#26201B', bgLow: '#3B3028', coat: '#6E543E', trim: '#EFE4CE', accent: '#D9B45B',
        skin: '#D9A782', skinShade: '#B3825D', hair: '#4A433D', hairHi: '#8A817A',
        headband: null, glasses: true, veil: false, beanie: false, mustache: '#5A524B',
      },
      cecilia_alencar: {
        bg: '#2A1D24', bgLow: '#3D2934', coat: '#A65E72', trim: '#EFE4CE', accent: '#E8C97A',
        skin: '#E4B898', skinShade: '#BE9272', hair: '#5A4138', hairHi: '#7C5D52',
        headband: '#D9B45B', glasses: false, veil: false, beanie: false,
      },
      marina_alencar: {
        bg: '#1E2A36', bgLow: '#2B3E50', coat: '#3E6B89', trim: '#EFE4CE', accent: '#E8A849',
        skin: '#E8BE9E', skinShade: '#C49A7A', hair: '#3B2822', hairHi: '#62453B',
        headband: '#E8A849', glasses: false, veil: false, beanie: false,
      },
      pastor_jonas: {
        bg: '#1B2634', bgLow: '#28384D', coat: '#3D5A73', trim: '#EFE4CE', accent: '#D9B45B',
        skin: '#C8926B', skinShade: '#A26E49', hair: '#2D2B33', hairHi: '#6B6A75',
        headband: null, glasses: true, veil: false, beanie: false,
      },
      ester_nogueira: {
        bg: '#1C2C24', bgLow: '#274034', coat: '#4E7A5E', trim: '#EFE4CE', accent: '#E8C97A',
        skin: '#D6A17C', skinShade: '#B07D5A', hair: '#2E2320', hairHi: '#52403A',
        headband: null, glasses: false, veil: false, beanie: false,
      },
      gabriel_nogueira: {
        bg: '#1F2A22', bgLow: '#2D3E32', coat: '#4B6E52', trim: '#EFE4CE', accent: '#D9B45B',
        skin: '#CE9974', skinShade: '#A87552', hair: '#231D1A', hairHi: '#453A35',
        headband: null, glasses: false, veil: false, beanie: false,
      },
      vitor_vasconcelos: {
        bg: '#1A1A26', bgLow: '#28273A', coat: '#3B3A4D', trim: '#D9D3C4', accent: '#B84A4A',
        skin: '#E4BC9D', skinShade: '#BF9678', hair: '#2C282B', hairHi: '#5A5458',
        headband: null, glasses: true, veil: false, beanie: false,
      },
      monica_vasconcelos: {
        bg: '#261C2C', bgLow: '#392942', coat: '#7D5482', trim: '#EFE4CE', accent: '#E8C97A',
        skin: '#EBC4A6', skinShade: '#C79F82', hair: '#4A3128', hairHi: '#744F40',
        headband: '#D9B45B', glasses: false, veil: false, beanie: false,
      },
      isabela_vasconcelos: {
        bg: '#241B2E', bgLow: '#362845', coat: '#63477A', trim: '#EFE4CE', accent: '#3FE0A0',
        skin: '#EBC2A4', skinShade: '#C59D80', hair: '#261D24', hairHi: '#4D3C4A',
        headband: null, glasses: false, veil: false, beanie: false,
      },
      pedrinho_vasconcelos: {
        bg: '#1D293A', bgLow: '#2B3E57', coat: '#4A7DB0', trim: '#EFE4CE', accent: '#E8C547',
        skin: '#ECC5A8', skinShade: '#C8A184', hair: '#4E3629', hairHi: '#745442',
        headband: null, glasses: false, veil: false, beanie: true,
      },
      tereza_ferraz: {
        bg: '#29211B', bgLow: '#3D3127', coat: '#8C6747', trim: '#EFE4CE', accent: '#E8A849',
        skin: '#BA8560', skinShade: '#966442', hair: '#2B221E', hairHi: '#594A43',
        headband: '#A65238', glasses: false, veil: false, beanie: false,
      },
      caua_ferraz: {
        bg: '#281F1A', bgLow: '#3C2E26', coat: '#7A4B35', trim: '#EFE4CE', accent: '#E8A849',
        skin: '#B47E58', skinShade: '#8F5E3D', hair: '#1E1816', hairHi: '#3E332F',
        headband: null, glasses: false, veil: false, beanie: false,
      },
      bia_ferraz: {
        bg: '#2C1E26', bgLow: '#422D39', coat: '#D9829C', trim: '#EFE4CE', accent: '#E8C547',
        skin: '#BD8862', skinShade: '#986644', hair: '#221B19', hairHi: '#453834',
        headband: '#E8C547', glasses: false, veil: false, beanie: false,
      },
      raimundo_moreira: {
        bg: '#182834', bgLow: '#233B4D', coat: '#3A667A', trim: '#EFE4CE', accent: '#E8A849',
        skin: '#9C6846', skinShade: '#7A4D30', hair: '#3B393D', hairHi: '#7A7880',
        headband: null, glasses: false, veil: false, beanie: true, mustache: '#4A484D',
      },
      lucia_moreira: {
        bg: '#182B2A', bgLow: '#23403E', coat: '#3E8078', trim: '#EFE4CE', accent: '#E8C97A',
        skin: '#A6714E', skinShade: '#845436', hair: '#261E1C', hairHi: '#4A3C38',
        headband: '#E8C97A', glasses: false, veil: false, beanie: false,
      },
      taina_moreira: {
        bg: '#162A30', bgLow: '#213F47', coat: '#2E7D82', trim: '#EFE4CE', accent: '#3FE0A0',
        skin: '#A26D4A', skinShade: '#7F5032', hair: '#1E1918', hairHi: '#3F3634',
        headband: '#3FE0A0', glasses: false, veil: false, beanie: false,
      },
      rildo_fernandes: {
        bg: '#1D2532', bgLow: '#2C384A', coat: '#3E5570', trim: '#EFE4CE', accent: '#D9B45B',
        skin: '#C48E68', skinShade: '#9E6C49', hair: '#262224', hairHi: '#4E484B',
        headband: null, glasses: true, veil: false, beanie: false,
      },
      samuel_fernandes: {
        bg: '#1A2036', bgLow: '#273052', coat: '#3C4E8A', trim: '#EFE4CE', accent: '#3FE0A0',
        skin: '#C9946E', skinShade: '#A37250', hair: '#221D1D', hairHi: '#443B3B',
        headband: null, glasses: false, veil: false, beanie: true,
      },
      matheus_henrique: {
        bg: '#1D2B24', bgLow: '#2B4035', coat: '#4D8A62', trim: '#EFE4CE', accent: '#E8C547',
        skin: '#CF9B75', skinShade: '#A97856', hair: '#28211E', hairHi: '#4E413C',
        headband: null, glasses: false, veil: false, beanie: false,
      },
      heitor: {
        bg: '#24201A', bgLow: '#3A3126', coat: '#7D5C38', trim: '#EFE4CE', accent: '#D9B45B',
        skin: '#DFAF89', skinShade: '#B88964', hair: '#5A4332', hairHi: '#8A6F5A',
        headband: null, glasses: true, veil: false, beanie: false,
        hat: '#C8A878', mustache: '#6B523E', tieColor: '#2E6A52',
      },
    }[speakerId];

    return (
      <div
        className={`${sizeClass} shrink-0 bg-[#1B2A38] border-2 border-[#D9B45B] overflow-hidden flex items-center justify-center shadow-[inset_0_0_12px_rgba(0,0,0,0.65)]`}
        aria-label={`${alt} (${speakerId}: ${expression})`}
      >
        <svg viewBox="0 0 64 64" className="pixel-canvas w-full h-full block" aria-hidden="true">
          <rect x="0" y="0" width="64" height="64" fill={configs.bg} />
          <rect x="0" y="42" width="64" height="22" fill={configs.bgLow} />
          {isHappy && <rect x="8" y="12" width="48" height="40" fill="#E8A849" opacity="0.11" />}

          {/* Shoulders & outfit */}
          <rect x="10" y="47" width="44" height="17" fill={configs.coat} />
          {configs.stripedVest ? (
            <>
              <rect x="16" y="47" width="6" height="17" fill="#EFE4CE" />
              <rect x="28" y="47" width="8" height="17" fill="#EFE4CE" />
              <rect x="42" y="47" width="6" height="17" fill="#EFE4CE" />
              <rect x="24" y="54" width="16" height="3" fill="#D9B45B" />
            </>
          ) : (
            <>
              <rect x="23" y="47" width="18" height="17" fill={configs.trim} />
              {configs.clerical ? (
                <>
                  <rect x="24" y="47" width="16" height="4" fill="#24232E" />
                  <rect x="29" y="48" width="6" height="3" fill="#EFE4CE" />
                  <rect x="31" y="52" width="2" height="9" fill="#D9B45B" />
                  <rect x="28" y="54" width="8" height="2" fill="#D9B45B" />
                </>
              ) : configs.tieColor ? (
                <>
                  <rect x="29" y="47" width="6" height="4" fill={configs.tieColor} />
                  <rect x="30" y="51" width="4" height="11" fill={configs.tieColor} />
                  <rect x="31" y="52" width="2" height="8" fill="#A03D46" opacity="0.45" />
                </>
              ) : (
                <rect x="28" y="50" width="8" height="4" fill={configs.accent} />
              )}
            </>
          )}

          {/* Hair / Veil / Balding silhouette */}
          {configs.balding ? (
            <>
              {/* Canonical balding crown with brown side hair tufts matching valdir_sheet.png */}
              <rect x="15" y="23" width="6" height="15" fill={configs.hair} />
              <rect x="43" y="23" width="6" height="15" fill={configs.hair} />
              <rect x="16" y="24" width="3" height="5" fill={configs.hairHi} />
              <rect x="45" y="24" width="3" height="5" fill={configs.hairHi} />
            </>
          ) : (
            <>
              <rect x="14" y="14" width="36" height="32" fill={configs.veil ? '#2A3347' : configs.hair} />
              {configs.veil && <rect x="17" y="16" width="30" height="5" fill="#EFE4CE" />}
            </>
          )}

          {/* Face (rounded forehead crown when balding) */}
          {configs.balding && (
            <>
              <rect x="20" y="16" width="24" height="7" fill={configs.skin} />
              <rect x="22" y="15" width="20" height="3" fill={configs.skin} />
              <rect x="25" y="17" width="9" height="2" fill="#F6D8BE" opacity="0.7" />
            </>
          )}
          <rect x="19" y="21" width="26" height="25" fill={configs.skinShade} />
          <rect x="20" y="22" width="24" height="23" fill={configs.skin} />

          {/* Hair bangs / beanie / hat / headband / balding crown */}
          {configs.balding ? (
            <>
              <rect x="17" y="22" width="3" height="10" fill={configs.hair} />
              <rect x="44" y="22" width="3" height="10" fill={configs.hair} />
            </>
          ) : configs.beanie ? (
            <>
              <rect x="16" y="10" width="32" height="10" fill="#A65238" />
              <rect x="15" y="17" width="34" height="4" fill="#C46B4D" />
            </>
          ) : configs.hat ? (
            <>
              <rect x="12" y="15" width="40" height="4" fill={configs.hat} />
              <rect x="18" y="9" width="28" height="7" fill={configs.hat} />
              <rect x="18" y="14" width="28" height="2" fill="#D9B45B" />
            </>
          ) : (
            <>
              <rect x="18" y="15" width="28" height="8" fill={configs.hair} />
              <rect x="20" y="16" width="10" height="3" fill={configs.hairHi} />
              {configs.headband && <rect x="17" y="18" width="30" height="3" fill={configs.headband} />}
            </>
          )}

          {/* Eyes */}
          <rect x="23" y="29" width="5" height="5" fill="#EFE4CE" />
          <rect x="25" y="30" width="3" height="3" fill="#1B2A38" />
          <rect x="36" y="29" width="5" height="5" fill="#EFE4CE" />
          <rect x="37" y="30" width="3" height="3" fill="#1B2A38" />

          {/* Spectacles */}
          {configs.glasses && (
            <>
              <rect x="21" y="28" width="9" height="1" fill="#D9B45B" />
              <rect x="21" y="34" width="9" height="1" fill="#D9B45B" />
              <rect x="34" y="28" width="9" height="1" fill="#D9B45B" />
              <rect x="34" y="34" width="9" height="1" fill="#D9B45B" />
              <rect x="30" y="30" width="4" height="1" fill="#D9B45B" />
            </>
          )}

          {/* Rosy happy blush */}
          {isHappy && (
            <>
              <rect x="21" y="35" width="4" height="2" fill="#D98673" opacity="0.7" />
              <rect x="39" y="35" width="4" height="2" fill="#D98673" opacity="0.7" />
            </>
          )}

          {/* Brows */}
          <rect x="22" y="26" width="7" height="2" fill={configs.hair} />
          <rect x="35" y="26" width="7" height="2" fill={configs.hair} />

          {/* Mustache (Bruto / Rafael) */}
          {configs.mustache && (
            <>
              <rect x="22" y="36" width="20" height="4" fill={configs.mustache} />
              <rect x="19" y="37" width="4" height="3" fill={configs.mustache} />
              <rect x="41" y="37" width="4" height="3" fill={configs.mustache} />
            </>
          )}

          {/* Mouth */}
          {isHappy ? (
            <>
              <rect x="26" y="39" width="12" height="2" fill="#5A2E22" />
              <rect x="28" y="41" width="8" height="2" fill="#EFE4CE" />
            </>
          ) : (
            <rect x="27" y="40" width="10" height="2" fill="#5A2E22" />
          )}

          {/* Flower pin for Livia / Maria Helena */}
          {configs.veil && (
            <rect
              x="40"
              y="18"
              width="4"
              height="4"
              fill={speakerId === 'maria_helena' ? '#EFE4CE' : '#4C7E56'}
            />
          )}
        </svg>
      </div>
    );
  }


  return (
    <div
      className={`${sizeClass} shrink-0 bg-[#1B2A38] border-2 border-[#D9B45B] overflow-hidden flex items-center justify-center shadow-[inset_0_0_12px_rgba(0,0,0,0.65)]`}
      aria-label={`${alt} (${speakerId}: ${expression})`}
    >
      <svg viewBox="0 0 64 64" className="pixel-canvas w-full h-full block" aria-hidden="true">
        {/* Atmospheric Cozy-Gothic Backdrop */}
        <rect x="0" y="0" width="64" height="64" fill={isDark ? '#121C26' : '#1B2A38'} />
        <rect x="0" y="42" width="64" height="22" fill={isDark ? '#192633' : '#263547'} />
        {isDark && (
          <>
            {/* Subtle nocturnal emerald mist wisps */}
            <rect x="4" y="44" width="16" height="4" fill="#3FE0A0" opacity="0.22" />
            <rect x="44" y="38" width="18" height="4" fill="#3FE0A0" opacity="0.18" />
            <rect x="8" y="20" width="3" height="3" fill="#3FE0A0" opacity="0.55" />
            <rect x="52" y="16" width="2" height="2" fill="#A6FFE0" opacity="0.6" />
          </>
        )}
        {isHappy && (
          <>
            {/* Warm amber lantern rim backdrop */}
            <rect x="8" y="16" width="48" height="36" fill="#E8A849" opacity="0.09" />
          </>
        )}

        {/* Coat shoulders & weathered scarecrow collar */}
        <rect x="10" y="50" width="44" height="14" fill="#2D3846" />
        <rect x="14" y="48" width="36" height="16" fill="#363D4A" />
        <rect x="26" y="48" width="12" height="16" fill="#4A3528" />
        {/* Terracotta scarf / ragged cravat */}
        <rect x="18" y="46" width="28" height="6" fill="#7C3A27" />
        <rect x="20" y="47" width="24" height="4" fill="#A65238" />
        <rect x="29" y="51" width="6" height="9" fill="#A65238" />
        {/* Straw tufts bursting from collar */}
        <rect x="15" y="46" width="4" height="3" fill="#D9B45B" />
        <rect x="45" y="46" width="4" height="3" fill="#D9B45B" />
        <rect x="19" y="44" width="3" height="4" fill="#E8A849" />
        <rect x="42" y="44" width="3" height="4" fill="#E8A849" />

        {/* Burlap Scarecrow Head */}
        <rect x="18" y="20" width="28" height="26" fill="#6F5438" />
        <rect x="19" y="21" width="26" height="24" fill="#9A7952" />
        <rect x="21" y="22" width="22" height="21" fill="#B8956A" />
        {/* Burlap weave texture & vertical patch seam */}
        <rect x="31" y="22" width="2" height="22" fill="#856643" opacity="0.55" />
        <rect x="22" y="34" width="3" height="2" fill="#856643" opacity="0.5" />
        <rect x="39" y="35" width="3" height="2" fill="#856643" opacity="0.5" />

        {/* Straw hair tufts beneath the gray top hat */}
        <rect x="15" y="21" width="5" height="4" fill="#D9B45B" />
        <rect x="13" y="23" width="4" height="3" fill="#E8A849" />
        <rect x="44" y="21" width="5" height="4" fill="#D9B45B" />
        <rect x="47" y="23" width="4" height="3" fill="#E8A849" />

        {/* Deep brim shadow on upper face (extra heavy in 'dark' expression) */}
        <rect
          x="18"
          y="21"
          width="28"
          height={isDark ? 12 : 4}
          fill="#1B2A38"
          opacity={isDark ? 0.72 : 0.3}
        />

        {/* Amber Button Eyes (#E8A849 / #FFF0B8) */}
        {/* Left Eye Socket & Button */}
        <rect x="22" y="27" width="7" height="7" fill="#3A281E" />
        <rect
          x="23"
          y={isWorried ? 27 : 28}
          width="5"
          height={isWorried ? 6 : 5}
          fill={isAngry ? '#D9534F' : '#E8A849'}
        />
        <rect x="24" y="29" width="2" height="2" fill="#FFF0B8" />
        {/* Button cross-thread */}
        <rect x="25" y="30" width="1" height="1" fill="#4A3528" />

        {/* Right Eye Socket & Button */}
        <rect x="35" y="27" width="7" height="7" fill="#3A281E" />
        <rect
          x="36"
          y={isWorried ? 27 : 28}
          width="5"
          height={isWorried ? 6 : 5}
          fill={isAngry ? '#D9534F' : '#E8A849'}
        />
        <rect x="37" y="29" width="2" height="2" fill="#FFF0B8" />
        <rect x="38" y="30" width="1" height="1" fill="#4A3528" />

        {/* Expression-Specific Eyebrows & Eyelids */}
        {expression === 'neutral' && (
          <>
            <rect x="21" y="25" width="8" height="2" fill="#3A281E" />
            <rect x="35" y="25" width="8" height="2" fill="#3A281E" />
          </>
        )}

        {isSarcastic && (
          <>
            {/* Left brow cocked high, right lid half-closed */}
            <rect x="21" y="23" width="7" height="2" fill="#3A281E" />
            <rect x="27" y="24" width="2" height="2" fill="#3A281E" />
            <rect x="35" y="26" width="8" height="2" fill="#3A281E" />
            <rect x="35" y="27" width="7" height="2" fill="#9A7952" />
          </>
        )}

        {isHappy && (
          <>
            {/* Uplifted joyful brows & smiling lower eyelids */}
            <rect x="22" y="24" width="6" height="2" fill="#3A281E" />
            <rect x="36" y="24" width="6" height="2" fill="#3A281E" />
            <rect x="22" y="32" width="7" height="2" fill="#B8956A" />
            <rect x="35" y="32" width="7" height="2" fill="#B8956A" />
          </>
        )}

        {isWorried && (
          <>
            {/* Inner-raised worried / surprised brows */}
            <rect x="21" y="25" width="4" height="2" fill="#3A281E" />
            <rect x="25" y="23" width="4" height="2" fill="#3A281E" />
            <rect x="35" y="23" width="4" height="2" fill="#3A281E" />
            <rect x="39" y="25" width="4" height="2" fill="#3A281E" />
          </>
        )}

        {isAngry && (
          <>
            {/* Sharp V-furrowed brows */}
            <rect x="21" y="24" width="4" height="2" fill="#241E1C" />
            <rect x="25" y="26" width="4" height="2" fill="#241E1C" />
            <rect x="35" y="26" width="4" height="2" fill="#241E1C" />
            <rect x="39" y="24" width="4" height="2" fill="#241E1C" />
          </>
        )}

        {isDark && (
          <>
            {/* Heavy brooding brows + eerie extra amber eye shine */}
            <rect x="21" y="26" width="8" height="2" fill="#1B2A38" />
            <rect x="35" y="26" width="8" height="2" fill="#1B2A38" />
            <rect x="24" y="29" width="3" height="2" fill="#FFF0B8" />
            <rect x="37" y="29" width="3" height="2" fill="#FFF0B8" />
          </>
        )}

        {/* Triangular patch nose */}
        <rect x="31" y="33" width="2" height="3" fill="#6F5438" />
        <rect x="30" y="35" width="4" height="1" fill="#6F5438" />

        {/* Stitched Scarecrow Mouth — clearly distinct per expression */}
        {expression === 'neutral' && (
          <>
            <rect x="25" y="39" width="14" height="2" fill="#3A281E" />
            <rect x="27" y="38" width="1" height="4" fill="#3A281E" />
            <rect x="31" y="38" width="1" height="4" fill="#3A281E" />
            <rect x="36" y="38" width="1" height="4" fill="#3A281E" />
          </>
        )}

        {isSarcastic && (
          <>
            {/* Crooked dry smirk raised on the right */}
            <rect x="25" y="40" width="9" height="2" fill="#3A281E" />
            <rect x="34" y="39" width="4" height="2" fill="#3A281E" />
            <rect x="38" y="37" width="3" height="2" fill="#3A281E" />
            <rect x="28" y="39" width="1" height="4" fill="#3A281E" />
            <rect x="35" y="38" width="1" height="4" fill="#3A281E" />
          </>
        )}

        {isHappy && (
          <>
            {/* Wide cheerful stitched grin */}
            <rect x="23" y="37" width="3" height="2" fill="#3A281E" />
            <rect x="26" y="39" width="12" height="2" fill="#3A281E" />
            <rect x="38" y="37" width="3" height="2" fill="#3A281E" />
            <rect x="28" y="38" width="1" height="4" fill="#3A281E" />
            <rect x="32" y="38" width="1" height="4" fill="#3A281E" />
            <rect x="36" y="38" width="1" height="4" fill="#3A281E" />
          </>
        )}

        {isWorried && (
          <>
            {/* Small uncertain wavy stitched mouth */}
            <rect x="26" y="40" width="4" height="2" fill="#3A281E" />
            <rect x="30" y="39" width="4" height="2" fill="#3A281E" />
            <rect x="34" y="40" width="4" height="2" fill="#3A281E" />
            <rect x="29" y="38" width="1" height="4" fill="#3A281E" />
            <rect x="34" y="39" width="1" height="4" fill="#3A281E" />
          </>
        )}

        {isAngry && (
          <>
            {/* Grim downturned jagged snarl */}
            <rect x="24" y="40" width="3" height="2" fill="#241E1C" />
            <rect x="27" y="38" width="10" height="2" fill="#241E1C" />
            <rect x="37" y="40" width="3" height="2" fill="#241E1C" />
            <rect x="29" y="37" width="1" height="4" fill="#241E1C" />
            <rect x="34" y="37" width="1" height="4" fill="#241E1C" />
          </>
        )}

        {isDark && (
          <>
            {/* Grim solemn straight stitched line */}
            <rect x="26" y="40" width="12" height="2" fill="#1B2A38" />
            <rect x="28" y="39" width="1" height="4" fill="#1B2A38" />
            <rect x="35" y="39" width="1" height="4" fill="#1B2A38" />
          </>
        )}

        {/* Iconic Gray Top Hat (#646D7A / #808A99 / #3C434F) */}
        {/* Hat Brim */}
        <rect x="10" y="17" width="44" height="5" fill="#3C434F" />
        <rect x="12" y="18" width="40" height="3" fill="#646D7A" />
        <rect x="14" y="18" width="32" height="1" fill="#808A99" />
        {/* Hat Crown */}
        <rect x="18" y="3" width="28" height="15" fill="#3C434F" />
        <rect x="20" y="4" width="24" height="13" fill="#646D7A" />
        <rect x="22" y="5" width="8" height="10" fill="#808A99" />
        {/* Terracotta Ribbon & Civic Gold Buckle */}
        <rect x="19" y="13" width="26" height="4" fill="#A65238" />
        <rect x="29" y="12" width="6" height="5" fill="#D9B45B" />
        <rect x="30" y="13" width="4" height="3" fill="#4A3528" />
      </svg>
    </div>
  );
}
