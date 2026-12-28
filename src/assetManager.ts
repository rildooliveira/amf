export type AssetCategory =
  | 'sprites'
  | 'portraits'
  | 'enemies'
  | 'crops'
  | 'buildings'
  | 'furniture'
  | 'interiors'
  | 'gear'
  | 'nature'
  | 'flowers'
  | 'animals'
  | 'machines'
  | 'items'
  | 'tiles'
  | 'props'
  | 'ui';

export interface AssetManifestEntry {
  path: string;
  category: AssetCategory;
  frameWidth?: number;
  frameHeight?: number;
}

/**
 * Central asset manifest synchronized with public/assets/ASSET_MANIFEST.json.
 * Loads all 53 real Cozy-Gothic PNG/JPG assets automatically with crisp pixel rendering
 * (ctx.imageSmoothingEnabled = false) and seamless procedural fallbacks if any file fails.
 */
export const ASSET_MANIFEST = {
  // ===== 16 Portraits (128x128) =====
  gideonNeutral: {
    path: '/assets/portraits/gideon_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  claraNeutral: {
    path: '/assets/portraits/clara_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  helenaNeutral: {
    path: '/assets/portraits/helena_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  silasNeutral: {
    path: '/assets/portraits/silas_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  bartolomeuNeutral: {
    path: '/assets/portraits/bartolomeu_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  liviaNeutral: {
    path: '/assets/portraits/livia_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  mateusNeutral: {
    path: '/assets/portraits/mateus_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  brunoNeutral: {
    path: '/assets/portraits/bruno_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  tenorioNeutral: {
    path: '/assets/portraits/tenorio_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  mariaHelenaNeutral: {
    path: '/assets/portraits/maria_helena_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  brutoNeutral: {
    path: '/assets/portraits/bruto_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  camilaNeutral: {
    path: '/assets/portraits/camila_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  rafaelNeutral: {
    path: '/assets/portraits/rafael_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  beatrizNeutral: {
    path: '/assets/portraits/beatriz_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  lucasNeutral: {
    path: '/assets/portraits/lucas_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  sofiaNeutral: {
    path: '/assets/portraits/sofia_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  valentinNeutral: {
    path: '/assets/portraits/valentin_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  samiraNeutral: {
    path: '/assets/portraits/samira_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  henriqueNeutral: {
    path: '/assets/portraits/henrique_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  joseliaNeutral: {
    path: '/assets/portraits/joselia_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  bentoNeutral: {
    path: '/assets/portraits/bento_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  vesperaNeutral: {
    path: '/assets/portraits/bruxa_vespera_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  clariceNeutral: {
    path: '/assets/portraits/clarice_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  matheusHenriqueNeutral: {
    path: '/assets/portraits/matheus_henrique_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  samuelFernandesNeutral: {
    path: '/assets/portraits/samuel_fernandes_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  joaoPedroNeutral: {
    path: '/assets/portraits/joao_pedro_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  marcosNeutral: {
    path: '/assets/portraits/marcos_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  // Lote 4 (256x256 RGBA pixel-art)
  arthurNeutral: {
    path: '/assets/portraits/arthur_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  shadowMerchantNeutral: {
    path: '/assets/portraits/shadow_merchant_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  valdirNeutral: {
    path: '/assets/portraits/valdir_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  heitorNeutral: {
    path: '/assets/portraits/heitor_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  // Lote 5 (256x256 RGBA pixel-art)
  otavioAlencarNeutral: {
    path: '/assets/portraits/otavio_alencar_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  ceciliaAlencarNeutral: {
    path: '/assets/portraits/cecilia_alencar_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  marinaAlencarNeutral: {
    path: '/assets/portraits/marina_alencar_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  pastorJonasNeutral: {
    path: '/assets/portraits/pastor_jonas_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  // Lote 6 (256x256 RGBA pixel-art)
  esterNogueiraNeutral: {
    path: '/assets/portraits/ester_nogueira_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  gabrielNogueiraNeutral: {
    path: '/assets/portraits/gabriel_nogueira_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  vitorVasconcelosNeutral: {
    path: '/assets/portraits/vitor_vasconcelos_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  monicaVasconcelosNeutral: {
    path: '/assets/portraits/monica_vasconcelos_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  // Lote 7 (256x256 RGBA pixel-art)
  isabelaVasconcelosNeutral: {
    path: '/assets/portraits/isabela_vasconcelos_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  pedrinhoVasconcelosNeutral: {
    path: '/assets/portraits/pedrinho_vasconcelos_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  terezaFerrazNeutral: {
    path: '/assets/portraits/tereza_ferraz_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  cauaFerrazNeutral: {
    path: '/assets/portraits/caua_ferraz_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  // Lote 8 (256x256 RGBA pixel-art)
  biaFerrazNeutral: {
    path: '/assets/portraits/bia_ferraz_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  raimundoMoreiraNeutral: {
    path: '/assets/portraits/raimundo_moreira_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  luciaMoreiraNeutral: {
    path: '/assets/portraits/lucia_moreira_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  tainaMoreiraNeutral: {
    path: '/assets/portraits/taina_moreira_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },
  rildoFernandesNeutral: {
    path: '/assets/portraits/rildo_fernandes_neutral.png',
    category: 'portraits',
    frameWidth: 256,
    frameHeight: 256,
  },

  // ===== 16 NPC Sprites + 3 Protagonist Sprites (64x64) =====
  gideon: {
    path: '/assets/sprites/gideon.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  clara: {
    path: '/assets/sprites/clara.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  helena: {
    path: '/assets/sprites/helena.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  silas: {
    path: '/assets/sprites/silas.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  bartolomeu: {
    path: '/assets/sprites/bartolomeu.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  livia: {
    path: '/assets/sprites/livia.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  mateus: {
    path: '/assets/sprites/mateus.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  bruno: {
    path: '/assets/sprites/bruno.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  tenorio: {
    path: '/assets/sprites/tenorio.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  maria_helena: {
    path: '/assets/sprites/maria_helena.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  bruto: {
    path: '/assets/sprites/bruto.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  camila: {
    path: '/assets/sprites/camila.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  rafael: {
    path: '/assets/sprites/rafael.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  beatriz: {
    path: '/assets/sprites/beatriz.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  lucas: {
    path: '/assets/sprites/lucas.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  sofia: {
    path: '/assets/sprites/sofia.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  playerMale: {
    path: '/assets/sprites/player_male.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  playerFemale: {
    path: '/assets/sprites/player_female.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  playerOther: {
    path: '/assets/sprites/player_other.png',
    category: 'sprites',
    frameWidth: 64,
    frameHeight: 64,
  },
  playerMaleSheet: {
    path: '/assets/sprites/player_male_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  playerFemaleSheet: {
    path: '/assets/sprites/player_female_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  playerMaleActionSheet: {
    path: '/assets/sprites/player_male_action_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  playerFemaleActionSheet: {
    path: '/assets/sprites/player_female_action_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  playerMaleHoeSheet: {
    path: '/assets/sprites/player_male_hoe_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerMaleAxeSheet: {
    path: '/assets/sprites/player_male_axe_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerMaleSwordSheet: {
    path: '/assets/sprites/player_male_sword_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerMaleWateringSheet: {
    path: '/assets/sprites/player_male_watering_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerMaleScytheSheet: {
    path: '/assets/sprites/player_male_scythe_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerMaleFishingSheet: {
    path: '/assets/sprites/player_male_fishing_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerFemaleHoeSheet: {
    path: '/assets/sprites/player_female_hoe_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerFemaleAxeSheet: {
    path: '/assets/sprites/player_female_axe_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerFemaleSwordSheet: {
    path: '/assets/sprites/player_female_sword_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerFemaleWateringSheet: {
    path: '/assets/sprites/player_female_watering_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerFemaleScytheSheet: {
    path: '/assets/sprites/player_female_scythe_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerFemaleFishingSheet: {
    path: '/assets/sprites/player_female_fishing_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  playerOtherSheet: {
    path: '/assets/sprites/player_other_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },


  // ===== Stage 3A: 30 Complete Protagonist 4x4 Spritesheets (512x512 HD, 128x128/frame) =====
  playerComplete_m_curto_preto: { path: '/assets/sprites/player/complete/player_m_curto_preto.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_curto_castanho: { path: '/assets/sprites/player/complete/player_m_curto_castanho.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_curto_ruivo: { path: '/assets/sprites/player/complete/player_m_curto_ruivo.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_curto_loiro: { path: '/assets/sprites/player/complete/player_m_curto_loiro.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_curto_prata: { path: '/assets/sprites/player/complete/player_m_curto_prata.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_longo_preto: { path: '/assets/sprites/player/complete/player_m_longo_preto.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_longo_castanho: { path: '/assets/sprites/player/complete/player_m_longo_castanho.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_longo_ruivo: { path: '/assets/sprites/player/complete/player_m_longo_ruivo.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_longo_loiro: { path: '/assets/sprites/player/complete/player_m_longo_loiro.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_m_longo_prata: { path: '/assets/sprites/player/complete/player_m_longo_prata.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_curto_preto: { path: '/assets/sprites/player/complete/player_f_curto_preto.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_curto_castanho: { path: '/assets/sprites/player/complete/player_f_curto_castanho.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_curto_ruivo: { path: '/assets/sprites/player/complete/player_f_curto_ruivo.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_curto_loiro: { path: '/assets/sprites/player/complete/player_f_curto_loiro.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_curto_prata: { path: '/assets/sprites/player/complete/player_f_curto_prata.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_longo_preto: { path: '/assets/sprites/player/complete/player_f_longo_preto.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_longo_castanho: { path: '/assets/sprites/player/complete/player_f_longo_castanho.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_longo_ruivo: { path: '/assets/sprites/player/complete/player_f_longo_ruivo.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_longo_loiro: { path: '/assets/sprites/player/complete/player_f_longo_loiro.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_f_longo_prata: { path: '/assets/sprites/player/complete/player_f_longo_prata.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_curto_preto: { path: '/assets/sprites/player/complete/player_o_curto_preto.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_curto_castanho: { path: '/assets/sprites/player/complete/player_o_curto_castanho.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_curto_ruivo: { path: '/assets/sprites/player/complete/player_o_curto_ruivo.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_curto_loiro: { path: '/assets/sprites/player/complete/player_o_curto_loiro.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_curto_prata: { path: '/assets/sprites/player/complete/player_o_curto_prata.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_longo_preto: { path: '/assets/sprites/player/complete/player_o_longo_preto.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_longo_castanho: { path: '/assets/sprites/player/complete/player_o_longo_castanho.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_longo_ruivo: { path: '/assets/sprites/player/complete/player_o_longo_ruivo.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_longo_loiro: { path: '/assets/sprites/player/complete/player_o_longo_loiro.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  playerComplete_o_longo_prata: { path: '/assets/sprites/player/complete/player_o_longo_prata.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },

  // ===== Ragnarok Mode Package (Male, Female, Other: Body 4x4 512x512 + Head 4x1 512x128) =====
  ragnarokBody_classico_vale_m: {
    path: '/assets/sprites/player/ragnarok/body_classico_vale_m.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  ragnarokHead_curto_castanho_m: {
    path: '/assets/sprites/player/ragnarok/head_curto_castanho_m.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  ragnarokBody_classico_vale_f: {
    path: '/assets/sprites/player/ragnarok/body_classico_vale_f.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  ragnarokHead_longo_castanho_f: {
    path: '/assets/sprites/player/ragnarok/head_longo_castanho_f.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  ragnarokBody_classico_vale_o: {
    path: '/assets/sprites/player/ragnarok/body_classico_vale_o.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  ragnarokHead_curto_castanho_o: {
    path: '/assets/sprites/player/ragnarok/head_curto_castanho_o.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },

  // ===== Modular Player Paperdoll Assets (25 PNGs, 128x128 RGBA, pivot 64x118) =====
  // Bodies (9)
  modBody_female_slim: { path: '/assets/sprites/player/modular/bodies/body_female_slim_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modBody_female_standard: { path: '/assets/sprites/player/modular/bodies/body_female_standard_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modBody_female_sturdy: { path: '/assets/sprites/player/modular/bodies/body_female_sturdy_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modBody_male_slim: { path: '/assets/sprites/player/modular/bodies/body_male_slim_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modBody_male_standard: { path: '/assets/sprites/player/modular/bodies/body_male_standard_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modBody_male_sturdy: { path: '/assets/sprites/player/modular/bodies/body_male_sturdy_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modBody_other_slim: { path: '/assets/sprites/player/modular/bodies/body_other_slim_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modBody_other_standard: { path: '/assets/sprites/player/modular/bodies/body_other_standard_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modBody_other_sturdy: { path: '/assets/sprites/player/modular/bodies/body_other_sturdy_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  // Outfits (4)
  modOutfit_traje_classico_vale: { path: '/assets/sprites/player/modular/outfits/outfit_traje_classico_vale_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modOutfit_traje_couro_explorador: { path: '/assets/sprites/player/modular/outfits/outfit_traje_couro_explorador_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modOutfit_traje_guardiao_bruma: { path: '/assets/sprites/player/modular/outfits/outfit_traje_guardiao_bruma_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modOutfit_traje_alquimista_real: { path: '/assets/sprites/player/modular/outfits/outfit_traje_alquimista_real_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  // Hairstyles (6, neutral tones for hairColor tinting)
  modHair_short: { path: '/assets/sprites/player/modular/hair/hair_short_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modHair_long: { path: '/assets/sprites/player/modular/hair/hair_long_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modHair_bun: { path: '/assets/sprites/player/modular/hair/hair_bun_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modHair_braid: { path: '/assets/sprites/player/modular/hair/hair_braid_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modHair_gothic_wavy: { path: '/assets/sprites/player/modular/hair/hair_gothic_wavy_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modHair_spiky: { path: '/assets/sprites/player/modular/hair/hair_spiky_idle.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  // Accessories (6)
  modAcc_chapeu_palha: { path: '/assets/sprites/player/modular/accessories/acc_chapeu_palha.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modAcc_chapeu_bruxo: { path: '/assets/sprites/player/modular/accessories/acc_chapeu_bruxo.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modAcc_coroa_solar: { path: '/assets/sprites/player/modular/accessories/acc_coroa_solar.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modAcc_amuleto_sombras: { path: '/assets/sprites/player/modular/accessories/acc_amuleto_sombras.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modAcc_botas_aladas: { path: '/assets/sprites/player/modular/accessories/acc_botas_aladas.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },
  modAcc_capa_bruma: { path: '/assets/sprites/player/modular/accessories/acc_capa_bruma.png', category: 'sprites', frameWidth: 128, frameHeight: 128 },

  // ===== Stage 3A: 4 HD Continuous River Tiles =====
  tileRioAgua: { path: '/assets/tiles/rio_agua_correnteza.png', category: 'tiles', frameWidth: 128, frameHeight: 128 },
  tileRioMargemEsq: { path: '/assets/tiles/rio_margem_esquerda.png', category: 'tiles', frameWidth: 128, frameHeight: 128 },
  tileRioMargemDir: { path: '/assets/tiles/rio_margem_direita.png', category: 'tiles', frameWidth: 128, frameHeight: 128 },
  tileRioPonte: { path: '/assets/tiles/rio_ponte_madeira.png', category: 'tiles', frameWidth: 512, frameHeight: 197 },

  // ===== 16 NPC 4x4 Spritesheets (512x512 HD, 128x128 per frame) =====
  gideonSheet: {
    path: '/assets/sprites/gideon_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  claraSheet: {
    path: '/assets/sprites/clara_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  helenaSheet: {
    path: '/assets/sprites/helena_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  silasSheet: {
    path: '/assets/sprites/silas_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  bartolomeuSheet: {
    path: '/assets/sprites/bartolomeu_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  liviaSheet: {
    path: '/assets/sprites/livia_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  mateusSheet: {
    path: '/assets/sprites/mateus_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  brunoSheet: {
    path: '/assets/sprites/bruno_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  tenorioSheet: {
    path: '/assets/sprites/tenorio_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  mariaHelenaSheet: {
    path: '/assets/sprites/maria_helena_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  brutoSheet: {
    path: '/assets/sprites/bruto_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  camilaSheet: {
    path: '/assets/sprites/camila_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  rafaelSheet: {
    path: '/assets/sprites/rafael_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  beatrizSheet: {
    path: '/assets/sprites/beatriz_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  lucasSheet: {
    path: '/assets/sprites/lucas_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  sofiaSheet: {
    path: '/assets/sprites/sofia_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  valentinSheet: {
    path: '/assets/sprites/valentin_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  samiraSheet: {
    path: '/assets/sprites/npcs/samira_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  henriqueSheet: {
    path: '/assets/sprites/npcs/dr_matheus_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  mercadorSombrasSheet: {
    path: '/assets/sprites/shadow_merchant_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  joseliaSheet: {
    path: '/assets/sprites/npcs/joselia_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  bentoSheet: {
    path: '/assets/sprites/npcs/bento_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  vesperaSheet: {
    path: '/assets/sprites/npcs/bruxa_vespera_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  joaoPedroSheet: {
    path: '/assets/sprites/joao_pedro_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  clariceSheet: {
    path: '/assets/sprites/npcs/clarice_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },

  // ===== 4 Mine Enemies =====
  enemySlime: {
    path: '/assets/enemies/slime_nevoa.png',
    category: 'enemies',
    frameWidth: 64,
    frameHeight: 64,
  },
  enemyBat: {
    path: '/assets/enemies/morcego_catacumbas.png',
    category: 'enemies',
    frameWidth: 64,
    frameHeight: 64,
  },
  enemySkeleton: {
    path: '/assets/enemies/esqueleto_burocrata.png',
    category: 'enemies',
    frameWidth: 64,
    frameHeight: 64,
  },
  enemyGolem: {
    path: '/assets/enemies/golem_ardosia.png',
    category: 'enemies',
    frameWidth: 64,
    frameHeight: 64,
  },

  // ===== 4 Mature Crops =====
  cropMistTurnip: {
    path: '/assets/crops/nabo_da_bruma.png',
    category: 'crops',
    frameWidth: 64,
    frameHeight: 64,
  },
  cropGoldenWheat: {
    path: '/assets/crops/trigo_dourado.png',
    category: 'crops',
    frameWidth: 64,
    frameHeight: 64,
  },
  cropAshFennel: {
    path: '/assets/crops/erva_doce.png',
    category: 'crops',
    frameWidth: 64,
    frameHeight: 64,
  },
  cropWallStrawberry: {
    path: '/assets/crops/morango_muro.png',
    category: 'crops',
    frameWidth: 64,
    frameHeight: 64,
  },

  // ===== 9 UI Icons & Sealed Card =====
  uiCardSealed: {
    path: '/assets/ui/card_sealed.png',
    category: 'ui',
  },
  uiHoe: {
    path: '/assets/ui/enxada.png',
    category: 'ui',
  },
  uiWateringCan: {
    path: '/assets/ui/regador.png',
    category: 'ui',
  },
  uiPickaxe: {
    path: '/assets/ui/picareta.png',
    category: 'ui',
  },
  uiSword: {
    path: '/assets/ui/espada.png',
    category: 'ui',
  },
  uiFishingRod: {
    path: '/assets/ui/vara_pescar.png',
    category: 'ui',
  },
  uiClaraBread: {
    path: '/assets/ui/pao_clara.png',
    category: 'ui',
  },
  uiGoldOre: {
    path: '/assets/ui/minerio_ouro.png',
    category: 'ui',
  },
  uiEmeraldCrystal: {
    path: '/assets/ui/cristal_esmeralda.png',
    category: 'ui',
  },
  uiAxe: {
    path: '/assets/ui/machado.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiWood: {
    path: '/assets/ui/madeira.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiStone: {
    path: '/assets/ui/pedra.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiCopperOre: {
    path: '/assets/ui/minerio_cobre.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiIronOre: {
    path: '/assets/ui/minerio_ferro.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiFish: {
    path: '/assets/ui/peixe.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiElixirMist: {
    path: '/assets/ui/elixir_bruma.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiSeeds: {
    path: '/assets/ui/sementes.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },

  uiWorldMap: {
    path: '/assets/ui/world_map.jpg',
    category: 'ui',
  },
  // Stage 11B-2: 4 New Farm & Exploration Tools
  uiFoice: {
    path: '/assets/ui/foice.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiBaldeLeite: {
    path: '/assets/ui/balde_leite.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiTesouraTosa: {
    path: '/assets/ui/tesoura_tosa.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiPaEscavacao: {
    path: '/assets/ui/pa_escavacao.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  uiEsferaFechada: {
    path: '/assets/ui/esfera_fechada.png',
    category: 'ui',
  },
  uiEsferaAberta: {
    path: '/assets/ui/esfera_aberta.png',
    category: 'ui',
  },

  // ===== Stage 11B-2: 3 Farm Automation & Processing Machines =====
  machineAspersor: {
    path: '/assets/machines/aspersor.png',
    category: 'machines',
    frameWidth: 96,
    frameHeight: 96,
  },
  machineFornalha: {
    path: '/assets/machines/fornalha.png',
    category: 'machines',
    frameWidth: 128,
    frameHeight: 128,
  },
  machineColmeia: {
    path: '/assets/machines/colmeia.png',
    category: 'machines',
    frameWidth: 128,
    frameHeight: 128,
  },

  // ===== 14 Closed Exterior Buildings =====
  buildingFarmhouse: {
    path: '/assets/buildings/farmhouse.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingBarn: {
    path: '/assets/buildings/barn.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingGym: {
    path: '/assets/buildings/gym.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingChurch: {
    path: '/assets/buildings/church.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingBakery: {
    path: '/assets/buildings/bakery.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingBeachShack: {
    path: '/assets/buildings/beach_shack.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingTownHall: {
    path: '/assets/buildings/town_hall.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingClockTower: {
    path: '/assets/buildings/clock_tower.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingGeneralStore: {
    path: '/assets/buildings/general_store.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingCarpenterShop: {
    path: '/assets/buildings/carpenter_shop.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingTailorShop: {
    path: '/assets/buildings/tailor_shop.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingWeaponsForge: {
    path: '/assets/buildings/weapons_forge.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingApothecary: {
    path: '/assets/buildings/apothecary.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingGazebo: {
    path: '/assets/buildings/gazebo.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  // ===== Stage 11B-3 & Ateliê: 9 New Exterior Buildings & Valley Landmarks =====
  buildingTaberna: {
    path: '/assets/buildings/taberna.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingAtelie: {
    path: '/assets/buildings/atelie.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingEstufa: {
    path: '/assets/buildings/estufa.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingGalinheiro: {
    path: '/assets/buildings/galinheiro.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingEstabulo: {
    path: '/assets/buildings/estabulo.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingCriptaAlistair: {
    path: '/assets/buildings/cripta_alistair.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingCriptaAlistairHd: {
    path: '/assets/buildings/cripta_alistair_hd.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  buildingLapideQuebrada: {
    path: '/assets/buildings/lapide_quebrada.png',
    category: 'buildings',
    frameWidth: 96,
    frameHeight: 96,
  },
  buildingBueiroEsgoto: {
    path: '/assets/buildings/bueiro_esgoto.png',
    category: 'buildings',
    frameWidth: 96,
    frameHeight: 96,
  },
  buildingEstacaoDiligencia: {
    path: '/assets/buildings/estacao_diligencia.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingSalao: {
    path: '/assets/buildings/salao.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingFliperama: {
    path: '/assets/buildings/fliperama.png',
    category: 'buildings',
    frameWidth: 1024,
    frameHeight: 768,
  },
  buildingClinica: {
    path: '/assets/buildings/clinica.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingCabanaBruxa: {
    path: '/assets/buildings/cabana_bruxa.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },
  buildingEsgotoSaidaRio: {
    path: '/assets/props/esgoto_saida_rio.png',
    category: 'nature',
    frameWidth: 512,
    frameHeight: 260,
  },
  buildingLojaPets: {
    path: '/assets/buildings/loja_pets.png',
    category: 'buildings',
    frameWidth: 192,
    frameHeight: 192,
  },

  // ===== 12 Interior & Farm Furniture PNGs =====
  furnitureBed: {
    path: '/assets/furniture/bed.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureFireplace: {
    path: '/assets/furniture/fireplace.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureCrib: {
    path: '/assets/furniture/crib.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureShopCounter: {
    path: '/assets/furniture/shop_counter.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureMoinho: {
    path: '/assets/furniture/moinho.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureForno: {
    path: '/assets/furniture/forno.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureMesaAlquimica: {
    path: '/assets/furniture/mesa_alquimica.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureCaixaEmbarque: {
    path: '/assets/furniture/caixa_embarque.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureManequim: {
    path: '/assets/furniture/manequim.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureEstanteTecidos: {
    path: '/assets/furniture/estante_tecidos.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureEspelhoChao: {
    path: '/assets/furniture/espelho_chao.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureRackHalteres: {
    path: '/assets/furniture/rack_halteres.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureGuardaRoupa: {
    path: '/assets/furniture/guarda_roupa_casa.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  furnitureFogaoCasaHd: {
    path: '/assets/furniture/fogao_casa_hd.png',
    category: 'furniture',
    frameWidth: 128,
    frameHeight: 128,
  },
  itemMadeiraHd: {
    path: '/assets/items/madeira.png',
    category: 'ui',
    frameWidth: 128,
    frameHeight: 128,
  },
  itemSementeArvoreHd: {
    path: '/assets/items/semente_arvore.png',
    category: 'ui',
    frameWidth: 128,
    frameHeight: 128,
  },
  propFogueiraSheet: {
    path: '/assets/props/fogueira_sheet.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  propFogueiraApagada: {
    path: '/assets/props/fogueira_apagada.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  propPostePierHd: {
    path: '/assets/props/poste_pier_hd.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  propFarolCosteiroHd: {
    path: '/assets/props/farol_costeiro_hd.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  propLapidesGoticasSheet: {
    path: '/assets/props/lapides_goticas_sheet.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  propPortaoCemiterioHd: {
    path: '/assets/props/portao_cemiterio_hd.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  propCachoeiraSheet: {
    path: '/assets/props/cachoeira_sheet.png',
    category: 'nature',
    frameWidth: 256,
    frameHeight: 256,
  },
  propBauTesouroSheet: {
    path: '/assets/props/bau_tesouro_sheet.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalRaposaSheet: {
    path: '/assets/sprites/animals/raposa_sheet.png',
    category: 'animals',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemBolsaMedia: {
    path: '/assets/items/bolsa_media.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemBolsaGrande: {
    path: '/assets/items/bolsa_grande.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemBolsaExplorador: {
    path: '/assets/items/bolsa_explorador.png',
    category: 'ui',
    frameWidth: 64,
    frameHeight: 64,
  },

  // ===== 4 Equipment Gear PNGs =====
  gearHelmetIron: {
    path: '/assets/gear/helmet_iron.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  gearCapacete4Dir: {
    path: '/assets/gear/capacete_4dir.png',
    category: 'gear',
    frameWidth: 128,
    frameHeight: 128,
  },
  gearArmorPlate: {
    path: '/assets/gear/armor_plate.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  gearBootsIron: {
    path: '/assets/gear/boots_iron.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  gearSwordMist: {
    path: '/assets/gear/sword_mist.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  // Stage 11B-2: Expanded Mines Arsenal
  gearBomba: {
    path: '/assets/gear/bomba.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  gearAnelIma: {
    path: '/assets/gear/anel_ima.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  gearMarteloGuerra: {
    path: '/assets/gear/martelo_guerra.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  gearCajadoBruma: {
    path: '/assets/gear/cajado_bruma.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },

  // ===== 6 Detailed Nature & Street Props =====
  natureTreeOak: {
    path: '/assets/nature/tree_oak.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 160,
  },
  natureTreePine: {
    path: '/assets/nature/tree_pine.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 160,
  },
  natureRochedoMontanha: {
    path: '/assets/nature/rochedo_montanha.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  natureArbustoDenso: {
    path: '/assets/nature/arbusto_denso.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 96,
  },
  naturePosteLampiao: {
    path: '/assets/nature/poste_lampiao.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 144,
  },
  natureVasoFlores: {
    path: '/assets/nature/vaso_flores.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 96,
  },
  natureArbustoComFrutas: {
    path: '/assets/nature/arbusto_com_frutas.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 96,
  },
  natureArbustoSemFrutas: {
    path: '/assets/nature/arbusto_sem_frutas.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 96,
  },
  natureArbustoColhido: {
    path: '/assets/nature/arbusto_sem_frutas.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 96,
  },
  naturePinheiroPinhas: {
    path: '/assets/nature/pinheiro_pinhas.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 160,
  },
  natureMacieiraFrutos: {
    path: '/assets/nature/macieira_frutos.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 160,
  },
  natureSalgueiroPantano: {
    path: '/assets/nature/salgueiro_pantano.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 160,
  },
  natureCiprestePantano: {
    path: '/assets/nature/cipreste_pantano.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 160,
  },
  natureCogumeloPantano: {
    path: '/assets/nature/cogumelo_pantano.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 96,
  },
  // ===== Bloco 1: 4-Stage Tree Growth, Farm Weeds, Tree Seeds & Farmhouse TV =====
  natureTreeStage1: {
    path: '/assets/nature/arvore_estagio1_arbusto.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 96,
  },
  natureTreeStage2: {
    path: '/assets/nature/arvore_estagio2_pequena.png',
    category: 'nature',
    frameWidth: 112,
    frameHeight: 128,
  },
  natureTreeStage3: {
    path: '/assets/nature/arvore_estagio3_media.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 144,
  },
  natureTreeStage4Fruit: {
    path: '/assets/nature/arvore_estagio4_grande_frutifera.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 160,
  },
  natureWeedSmall: {
    path: '/assets/nature/erva_daninha_pequena.png',
    category: 'nature',
    frameWidth: 64,
    frameHeight: 64,
  },
  natureWeedLarge: {
    path: '/assets/nature/erva_daninha_grande.png',
    category: 'nature',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemSeedTreeCommon: {
    path: '/assets/items/seeds/semente_arvore_comum.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemSeedTreeFruit: {
    path: '/assets/items/seeds/semente_arvore_frutifera.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  furnitureHouseTv: {
    path: '/assets/furniture/tv_casa_fazenda.png',
    category: 'furniture',
    frameWidth: 96,
    frameHeight: 96,
  },
  // ===== Stage 2C: HD Urban Props =====
  propBancoPraca: {
    path: '/assets/props/banco_praca.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 96,
  },
  propAtrilManuscritos: {
    path: '/assets/props/atril_manuscritos.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 128,
  },
  propLuminariaPedra: {
    path: '/assets/props/luminaria_pedra.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 128,
  },
  propQuadroAvisos: {
    path: '/assets/props/quadro_avisos.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  propPlacaTerrenoReservado: {
    path: '/assets/props/placa_terreno_reservado.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  propBarricadaObraPrefeitura: {
    path: '/assets/props/barricada_obra_prefeitura.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  propTampaBueiroEsgoto: {
    path: '/assets/props/tampa_bueiro_esgoto.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 128,
  },
  enemyEspectroCatacumbaSheet: {
    path: '/assets/sprites/monsters/espectro_catacumba_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },
  itemFrutasSilvestres: {
    path: '/assets/items/frutas_silvestres.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemPinha: {
    path: '/assets/items/pinha.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  // ===== Stage 3A-FIX: HD World Collectibles, Farm Debris, Pier Props & Sea Water =====
  itemCartaMistica: {
    path: '/assets/items/carta_mistica.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  naturePedraFazenda: {
    path: '/assets/nature/pedra_fazenda.png',
    category: 'nature',
    frameWidth: 64,
    frameHeight: 64,
  },
  natureGalhosTocoFazenda: {
    path: '/assets/nature/galhos_toco_fazenda.png',
    category: 'nature',
    frameWidth: 64,
    frameHeight: 64,
  },
  propPlacaCais: {
    path: '/assets/props/placa_cais.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 96,
  },
  tileMarAgua: {
    path: '/assets/tiles/mar_agua_ondas.png',
    category: 'tiles',
    frameWidth: 128,
    frameHeight: 128,
  },
  buildingEstaleiroRio: {
    path: '/assets/buildings/estaleiro_rio.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 192,
  },
  vehicleBarcoNorte: {
    path: '/assets/vehicles/barco_norte.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 128,
  },
  vehicleBarcoSul: {
    path: '/assets/vehicles/barco_sul.png',
    category: 'nature',
    frameWidth: 96,
    frameHeight: 128,
  },
  vehicleBarcoLeste: {
    path: '/assets/vehicles/barco_leste.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 96,
  },
  vehicleBarcoOeste: {
    path: '/assets/vehicles/barco_oeste.png',
    category: 'nature',
    frameWidth: 128,
    frameHeight: 96,
  },
  // ===== 20 Arcade Claw Machine Plushies =====
  plush01: { path: '/assets/items/plushies/plush_01.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush02: { path: '/assets/items/plushies/plush_02.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush03: { path: '/assets/items/plushies/plush_03.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush04: { path: '/assets/items/plushies/plush_04.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush05: { path: '/assets/items/plushies/plush_05.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush06: { path: '/assets/items/plushies/plush_06.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush07: { path: '/assets/items/plushies/plush_07.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush08: { path: '/assets/items/plushies/plush_08.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush09: { path: '/assets/items/plushies/plush_09.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush10: { path: '/assets/items/plushies/plush_10.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush11: { path: '/assets/items/plushies/plush_11.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush12: { path: '/assets/items/plushies/plush_12.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush13: { path: '/assets/items/plushies/plush_13.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush14: { path: '/assets/items/plushies/plush_14.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush15: { path: '/assets/items/plushies/plush_15.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush16: { path: '/assets/items/plushies/plush_16.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush17: { path: '/assets/items/plushies/plush_17.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush18: { path: '/assets/items/plushies/plush_18.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush19: { path: '/assets/items/plushies/plush_19.png', category: 'items', frameWidth: 64, frameHeight: 64 },
  plush20: { path: '/assets/items/plushies/plush_20.png', category: 'items', frameWidth: 64, frameHeight: 64 },

  // ===== 4 Harvestable Wild Flowers (96x96) =====
  flowerLirioBruma: {
    path: '/assets/flowers/flor_lirio_bruma.png',
    category: 'flowers',
    frameWidth: 96,
    frameHeight: 96,
  },
  flowerDenteOuro: {
    path: '/assets/flowers/flor_dente_ouro.png',
    category: 'flowers',
    frameWidth: 96,
    frameHeight: 96,
  },
  flowerLavandaCinza: {
    path: '/assets/flowers/flor_lavanda_cinza.png',
    category: 'flowers',
    frameWidth: 96,
    frameHeight: 96,
  },
  flowerRosaNoturna: {
    path: '/assets/flowers/flor_rosa_noturna.png',
    category: 'flowers',
    frameWidth: 96,
    frameHeight: 96,
  },

  // ===== 13 Live Farm, Pet, Mount & Wildlife Animals (96x96) =====
  animalGatoFazenda: {
    path: '/assets/animals/gato_fazenda.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalCachorro: {
    path: '/assets/animals/cachorro.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalCavalo: {
    path: '/assets/animals/cavalo.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalGalinha: {
    path: '/assets/animals/galinha.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalPato: {
    path: '/assets/animals/pato.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalVaca: {
    path: '/assets/animals/vaca.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalCabra: {
    path: '/assets/animals/cabra.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalOvelha: {
    path: '/assets/animals/ovelha.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalPorco: {
    path: '/assets/animals/porco.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalCoelhoBosque: {
    path: '/assets/animals/coelho_bosque.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalCervoNevoa: {
    path: '/assets/animals/cervo_nevoa.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalGaivota: {
    path: '/assets/animals/gaivota.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },
  animalCorvo: {
    path: '/assets/animals/corvo.png',
    category: 'animals',
    frameWidth: 96,
    frameHeight: 96,
  },

  // ===== 7 Real 4x4 Animated Farm Animal Spritesheets (512x512 HD, 128x128/frame) =====
  animalGalinhaSheet: {
    path: '/assets/animals/galinha_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalVacaSheet: {
    path: '/assets/animals/vaca_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalOvelhaSheet: {
    path: '/assets/animals/ovelha_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalCavaloSheet: {
    path: '/assets/animals/cavalo_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalPorcoSheet: {
    path: '/assets/animals/porco_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalCachorroSheet: {
    path: '/assets/animals/cachorro_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalGatoSheet: {
    path: '/assets/animals/gato_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalPatoSheet: {
    path: '/assets/sprites/animals/pato_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalCabraSheet: {
    path: '/assets/sprites/animals/cabra_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalCoelhoSheet: {
    path: '/assets/sprites/animals/coelho_bosque_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalCervoSheet: {
    path: '/assets/sprites/animals/cervo_nevoa_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalGaivotaSheet: {
    path: '/assets/sprites/animals/gaivota_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalCorvoSheet: {
    path: '/assets/sprites/animals/corvo_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalSapoSheet: {
    path: '/assets/sprites/animals/sapo_pantano_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalJacareSheet: {
    path: '/assets/sprites/animals/jacare_pantano_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalGarcaSheet: {
    path: '/assets/sprites/animals/garca_pantano_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalPassaroAzulVoandoSheet: {
    path: '/assets/sprites/animals/passaro_azul_voando_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalPassaroAzulPixelSheet: {
    path: '/assets/animals/passaro_azul_pixel_sheet.png',
    category: 'animals',
    frameWidth: 256,
    frameHeight: 256,
  },
  animalGaivotaVoandoSheet: {
    path: '/assets/sprites/animals/gaivota_voando_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },
  animalCorvoVoandoSheet: {
    path: '/assets/sprites/animals/corvo_voando_sheet.png',
    category: 'animals',
    frameWidth: 128,
    frameHeight: 128,
  },

  // ===== Dedicated 16:9 Pixel-Art Interior Scenes (640x360) =====
  interiorCasa: {
    path: '/assets/interiors/interior_casa.jpg',
    category: 'interiors',
  },
  interiorAcademia: {
    path: '/assets/interiors/interior_academia.jpg',
    category: 'interiors',
  },
  interiorIgreja: {
    path: '/assets/interiors/interior_igreja.jpg',
    category: 'interiors',
  },
  interiorPadaria: {
    path: '/assets/interiors/interior_padaria.jpg',
    category: 'interiors',
  },
  interiorPrefeitura: {
    path: '/assets/interiors/interior_prefeitura.jpg',
    category: 'interiors',
  },
  interiorForja: {
    path: '/assets/interiors/interior_forja.jpg',
    category: 'interiors',
  },
  interiorAlquimia: {
    path: '/assets/interiors/interior_alquimia.jpg',
    category: 'interiors',
  },
  interiorLoja: {
    path: '/assets/interiors/interior_loja.jpg',
    category: 'interiors',
  },
  interiorTaberna: {
    path: '/assets/interiors/interior_taberna.jpg',
    category: 'interiors',
  },
  interiorEstufa: {
    path: '/assets/interiors/interior_estufa.jpg',
    category: 'interiors',
  },
  interiorAtelie: {
    path: '/assets/interiors/interior_atelie.jpg',
    category: 'interiors',
  },
  interiorSalao: {
    path: '/assets/interiors/interior_salao.jpg',
    category: 'interiors',
  },
  interiorFliperama: {
    path: '/assets/interiors/interior_fliperama.jpg',
    category: 'interiors',
  },
  interiorClinica: {
    path: '/assets/interiors/interior_clinica.jpg',
    category: 'interiors',
  },
  interiorBruxa: {
    path: '/assets/interiors/interior_bruxa.jpg',
    category: 'interiors',
  },
  // ===== Stage 3B: Mines Interior, Ores, Relics, Crystal Slime, 4 Master Tools, 4 Automation Machines, Artisan Foods & Moss Golem =====
  interiorMinaAndar: {
    path: '/assets/interiors/interior_mina_andar.jpg',
    category: 'interiors',
  },
  oreCobre: {
    path: '/assets/items/ores/minerio_cobre.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  oreFerro: {
    path: '/assets/items/ores/minerio_ferro.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  oreOuro: {
    path: '/assets/items/ores/minerio_ouro.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  oreCristalBruma: {
    path: '/assets/items/ores/cristal_bruma.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  relicFossilBruma: {
    path: '/assets/items/relics/fossil_bruma.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  relicSolAntigo: {
    path: '/assets/items/relics/reliquia_sol_antigo.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  enemySlimeCristalSheet: {
    path: '/assets/sprites/monsters/slime_cristal_sheet.png',
    category: 'enemies',
    frameWidth: 128,
    frameHeight: 128,
  },
  toolEnxadaDourada: {
    path: '/assets/items/tools/enxada_dourada.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolRegadorEsmeralda: {
    path: '/assets/items/tools/regador_esmeralda.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolPicaretaArcana: {
    path: '/assets/items/tools/picareta_arcana.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolMachadoObsidiana: {
    path: '/assets/items/tools/machado_obsidiana.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemObsidiana: {
    path: '/assets/items/obsidiana.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemPirulito: {
    path: '/assets/items/pirulito.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemTijolo: {
    path: '/assets/items/tijolo.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  itemPocaoTempo: {
    path: '/assets/items/pocao_tempo.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  machineFornalhaMinerios: {
    path: '/assets/machines/fornalha_minerios.png',
    category: 'machines',
    frameWidth: 128,
    frameHeight: 128,
  },
  machineAspersorAutomatico: {
    path: '/assets/machines/aspersor_automatico.png',
    category: 'machines',
    frameWidth: 96,
    frameHeight: 96,
  },
  machinePrensaQueijoGeleia: {
    path: '/assets/machines/prensa_queijo_geleia.png',
    category: 'machines',
    frameWidth: 128,
    frameHeight: 128,
  },
  machineBarrilHidromel: {
    path: '/assets/machines/barril_hidromel.png',
    category: 'machines',
    frameWidth: 128,
    frameHeight: 128,
  },
  foodQueijoArtesanal: {
    path: '/assets/items/food/queijo_artesanal.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  foodHidromelReal: {
    path: '/assets/items/food/hidromel_real.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  helperGolemMusgoSheet: {
    path: '/assets/sprites/helpers/golem_musgo_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },

  // ===== Strategic Update: Engineer Marcos, Workshop, Mine Elevators, Catacomb Tombs & New Monsters =====
  buildingOficinaEngenheiro: {
    path: '/assets/buildings/oficina_engenheiro.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  propElevadorMina: {
    path: '/assets/props/elevador_mina.png',
    category: 'props',
    frameWidth: 128,
    frameHeight: 128,
  },
  propElevadorMinaQuebrado: {
    path: '/assets/props/elevador_mina_quebrado.png',
    category: 'props',
    frameWidth: 128,
    frameHeight: 128,
  },
  propTumbaCatacumba: {
    path: '/assets/props/tumba_catacumba.png',
    category: 'props',
    frameWidth: 128,
    frameHeight: 128,
  },
  enemyMorcegoMinaSheet: {
    path: '/assets/sprites/monsters/morcego_mina_sheet.png',
    category: 'enemies',
    frameWidth: 128,
    frameHeight: 128,
  },
  enemyGolemPedraMinaSheet: {
    path: '/assets/sprites/monsters/golem_pedra_mina_sheet.png',
    category: 'enemies',
    frameWidth: 128,
    frameHeight: 128,
  },
  // ===== Mines Floors 6–30 Expansion: 7 Regular Enemies + 3 Bosses (1024×256, 4×1 horizontal grid, 256×256 cells) =====
  enemyBesouroFerroSheet: {
    path: '/assets/enemies/besouro_ferro_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  enemyEspectroBrasaSheet: {
    path: '/assets/enemies/espectro_brasa_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  enemySlimeMagmaSheet: {
    path: '/assets/enemies/slime_magma_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  enemyAranhaCavernaSheet: {
    path: '/assets/enemies/aranha_caverna_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  enemyGargulaArdosiaSheet: {
    path: '/assets/enemies/gargula_ardosia_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  enemyCavaleiroObsidianaSheet: {
    path: '/assets/enemies/cavaleiro_obsidiana_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  enemyArautoBrumaSheet: {
    path: '/assets/enemies/arauto_bruma_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  bossAndar10ForjaSheet: {
    path: '/assets/enemies/chefao_andar10_forja_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  bossAndar20ObsidianaSheet: {
    path: '/assets/enemies/chefao_andar20_obsidiana_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  bossAndar30CoracaoBrumaSheet: {
    path: '/assets/enemies/chefao_andar30_coracao_bruma_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },
  npcMarcosSheet: {
    path: '/assets/sprites/npcs/engenheiro_marcos_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  npcValdirSheet: {
    path: '/assets/sprites/npcs/valdir_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  npcValdirBirraSheet: {
    path: '/assets/sprites/npcs/valdir_birra_celular_sheet.png',
    category: 'sprites',
    frameWidth: 128,
    frameHeight: 128,
  },

  // ===== Phase 3C: House Upgrade, Cinzaverde Museum, 8-Recipe Cooking & 8-Species Fishing Album =====
  interiorCasaUpgrade: {
    path: '/assets/interiors/interior_casa_upgrade.jpg',
    category: 'interiors',
  },
  buildingMuseuCinzaverde: {
    path: '/assets/buildings/museu_cinzaverde.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  interiorMuseu: {
    path: '/assets/interiors/interior_museu.jpg',
    category: 'interiors',
  },
  foodSopaCogumelos: {
    path: '/assets/items/food/sopa_cogumelos_pantano.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  foodTortaFrutas: {
    path: '/assets/items/food/torta_frutas_silvestres.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  foodMacaMel: {
    path: '/assets/items/food/maca_assada_mel.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  foodBoloPinha: {
    path: '/assets/items/food/bolo_pinha_dourada.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  foodPeixeGrelhado: {
    path: '/assets/items/food/peixe_grelhado.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  foodChaBruma: {
    path: '/assets/items/food/cha_da_bruma.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  fishTrutaCachoeira: {
    path: '/assets/items/fish/truta_cachoeira.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  fishCarpaDourada: {
    path: '/assets/items/fish/carpa_dourada.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  fishSalmaoReal: {
    path: '/assets/items/fish/salmao_real.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  fishEsturjaoAntigo: {
    path: '/assets/items/fish/esturjao_antigo.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  fishBagrePantano: {
    path: '/assets/items/fish/bagre_pantano.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  fishEnguiaLuminosa: {
    path: '/assets/items/fish/enguia_luminosa.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  fishCavalaMar: {
    path: '/assets/items/fish/cavala_mar.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  fishPeixeLuaBruma: {
    path: '/assets/items/fish/peixe_lua_bruma.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },

  // ===== Gameplay/Narrative/Tools/HD Scenes Overhaul =====
  interiorEsgotoHd: {
    path: '/assets/interiors/interior_esgoto_hd.jpg',
    category: 'interiors',
  },
  interiorCatacumbasHd: {
    path: '/assets/interiors/interior_catacumbas_hd.jpg',
    category: 'interiors',
  },
  cenarioPedreiraHd: {
    path: '/assets/maps/cenario_pedreira_hd.jpg',
    category: 'interiors',
  },
  buildingFarmhouseNv2: {
    path: '/assets/buildings/farmhouse_nv2.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  buildingGalinheiroNv2: {
    path: '/assets/buildings/galinheiro_nv2.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  buildingBarnNv2: {
    path: '/assets/buildings/barn_nv2.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  toolEnxadaMadeira: {
    path: '/assets/items/tools/enxada_madeira.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolEnxadaFerro: {
    path: '/assets/items/tools/enxada_ferro.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolMachadoMadeira: {
    path: '/assets/items/tools/machado_madeira.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolMachadoFerro: {
    path: '/assets/items/tools/machado_ferro.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolPicaretaMadeira: {
    path: '/assets/items/tools/picareta_madeira.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolPicaretaFerro: {
    path: '/assets/items/tools/picareta_ferro.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolRegadorMadeira: {
    path: '/assets/items/tools/regador_madeira.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },
  toolRegadorCobre: {
    path: '/assets/items/tools/regador_cobre.png',
    category: 'items',
    frameWidth: 64,
    frameHeight: 64,
  },

  // ===== Catalog Integration: 4 Weapons, 4 Outfits, 4 Accessories, Well & Silo, 2 HD Interiors =====
  weaponEspadaMadeira: {
    path: '/assets/gear/weapons/espada_madeira.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  weaponAdagaSombras: {
    path: '/assets/gear/weapons/adaga_sombras.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  weaponArcoBosque: {
    path: '/assets/gear/weapons/arco_bosque.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  weaponEspadaSolarMitica: {
    path: '/assets/gear/weapons/espada_solar_mitica.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  outfitTunicaCouro: {
    path: '/assets/gear/outfits/tunica_couro_explorador.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  outfitCasacoNobre: {
    path: '/assets/gear/outfits/casaco_nobre_gotico.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  outfitArmaduraCristal: {
    path: '/assets/gear/outfits/armadura_cristal_bruma.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  outfitTrajeRealGala: {
    path: '/assets/gear/outfits/traje_real_gala.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  accChapeuPalha: {
    path: '/assets/gear/accessories/chapeu_palha_fazendeiro.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  accChapeuBruxo: {
    path: '/assets/gear/accessories/chapeu_bruxo_bruma.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  accBotasAladas: {
    path: '/assets/gear/accessories/botas_aladas_couro.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  accAmuletoEsmeralda: {
    path: '/assets/gear/accessories/amuleto_esmeralda_sombras.png',
    category: 'gear',
    frameWidth: 64,
    frameHeight: 64,
  },
  buildingPocoESilo: {
    path: '/assets/buildings/poco_e_silo.png',
    category: 'buildings',
    frameWidth: 256,
    frameHeight: 256,
  },
  interiorOficinaEngenheiro: {
    path: '/assets/interiors/interior_oficina_engenheiro.jpg',
    category: 'interiors',
  },
  interiorLojaPets: {
    path: '/assets/interiors/interior_loja_pets.jpg',
    category: 'interiors',
  },

  // ===== Title Screen Atmospheric Hero Art & Opening Cutscene Illustrations =====
  heroArt16x9: {
    path: '/assets/ui/hero_art_16x9.jpg',
    category: 'ui',
  },
  introFalencia: {
    path: '/assets/intro/intro_01_falencia.jpg',
    category: 'ui',
  },
  introCartaHeranca: {
    path: '/assets/intro/intro_02_carta_heranca.jpg',
    category: 'ui',
  },
  introLembrancasSitio: {
    path: '/assets/intro/intro_03_lembrancas_sitio.jpg',
    category: 'ui',
  },

  // ===== Morality Night Apparitions, Secret Demon Cult & Evangelical Church HD Assets =====
  fantasmaNoturno: {
    path: '/assets/sprites/ambient/fantasma_noturno.png',
    category: 'sprites',
  },
  demonioVoadorNoturno: {
    path: '/assets/sprites/ambient/demonio_voador_noturno.png',
    category: 'sprites',
  },
  portaoPentagrama: {
    path: '/assets/props/portao_pentagrama.png',
    category: 'props',
  },
  interiorSeitaDemonioHd: {
    path: '/assets/interiors/interior_seita_demonio_hd.jpg',
    category: 'interiors',
  },
  buildingIgrejaEvangelica: {
    path: '/assets/buildings/igreja_evangelica.png',
    category: 'buildings',
  },
  interiorIgrejaEvangelicaHd: {
    path: '/assets/interiors/interior_igreja_evangelica_hd.jpg',
    category: 'interiors',
  },

  // ===== Bloco 2: Reformed Landmark Buildings (1024x1024 HD) =====
  buildingClockTowerReformed: {
    path: '/assets/buildings/torre_relogio_reformada.png',
    category: 'buildings',
    frameWidth: 1024,
    frameHeight: 1024,
  },
  buildingBandstandReformed: {
    path: '/assets/buildings/palco_central_reformado.png',
    category: 'buildings',
    frameWidth: 1024,
    frameHeight: 1024,
  },

  // ===== Bloco 2: Expanded Wild & Urban Fauna Sprites (512x512 HD) =====
  faunaCervo: {
    path: '/assets/sprites/wildlife/fauna_cervo.png',
    category: 'animals',
    frameWidth: 512,
    frameHeight: 512,
  },
  faunaRaposa: {
    path: '/assets/sprites/wildlife/fauna_raposa.png',
    category: 'animals',
    frameWidth: 512,
    frameHeight: 512,
  },
  faunaEsquilo: {
    path: '/assets/sprites/wildlife/fauna_esquilo.png',
    category: 'animals',
    frameWidth: 512,
    frameHeight: 512,
  },
  faunaCoelho: {
    path: '/assets/sprites/wildlife/fauna_coelho.png',
    category: 'animals',
    frameWidth: 512,
    frameHeight: 512,
  },
  faunaPassaroAzul: {
    path: '/assets/sprites/wildlife/fauna_passaro_azul.png',
    category: 'animals',
    frameWidth: 512,
    frameHeight: 512,
  },
  faunaPatoRio: {
    path: '/assets/sprites/wildlife/fauna_pato_rio.png',
    category: 'animals',
    frameWidth: 512,
    frameHeight: 512,
  },
  faunaGatoVila: {
    path: '/assets/sprites/wildlife/fauna_gato_vila.png',
    category: 'animals',
    frameWidth: 512,
    frameHeight: 512,
  },
  faunaCaoCaramelo: {
    path: '/assets/sprites/wildlife/fauna_cao_caramelo.png',
    category: 'animals',
    frameWidth: 512,
    frameHeight: 512,
  },

  // ===== Bloco 2: 8 HD 1024x1024 Town Resident Spritesheets =====
  citizenRildoSheet: {
    path: '/assets/sprites/npcs/rildo_fernandes_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  citizenSamuelSheet: {
    path: '/assets/sprites/npcs/samuel_fernandes_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  citizenCauaSheet: {
    path: '/assets/sprites/npcs/caua_ferraz_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  citizenGabrielSheet: {
    path: '/assets/sprites/npcs/gabriel_nogueira_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  citizenIsabelaSheet: {
    path: '/assets/sprites/npcs/isabela_vasconcelos_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  citizenMarinaSheet: {
    path: '/assets/sprites/npcs/marina_alencar_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  citizenMatheusHenriqueSheet: {
    path: '/assets/sprites/npcs/matheus_henrique_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },
  citizenTainaSheet: {
    path: '/assets/sprites/npcs/taina_moreira_sheet.png',
    category: 'sprites',
    frameWidth: 256,
    frameHeight: 256,
  },

  // ===== Bloco 4: 6 Residential Family Houses & Shared Family House Interior HD =====
  buildingCasaAlencar: {
    path: '/assets/buildings/casa_familia_alencar.png',
    category: 'buildings',
  },
  buildingCasaNogueira: {
    path: '/assets/buildings/casa_familia_nogueira.png',
    category: 'buildings',
  },
  buildingCasaVasconcelos: {
    path: '/assets/buildings/casa_familia_vasconcelos.png',
    category: 'buildings',
  },
  buildingCasaFerraz: {
    path: '/assets/buildings/casa_familia_ferraz.png',
    category: 'buildings',
  },
  buildingCasaMoreira: {
    path: '/assets/buildings/casa_familia_moreira.png',
    category: 'buildings',
  },
  buildingCasaFernandes: {
    path: '/assets/buildings/casa_familia_fernandes.png',
    category: 'buildings',
  },
  interiorCasaFamilia: {
    path: '/assets/interiors/interior_casa_familia.jpg',
    category: 'interiors',
    frameWidth: 1920,
    frameHeight: 1080,
  },

  // ===== Prompt E: Living City Kit (4 Continuous Urban Tiles + 8 Urban Props) =====
  tileRuaPedraQuente: {
    path: '/assets/tiles/rua_pedra_quente.png',
    category: 'tiles',
  },
  tileCalcadaMeioFio: {
    path: '/assets/tiles/calcada_meio_fio.png',
    category: 'tiles',
  },
  tileTrilhaTerra: {
    path: '/assets/tiles/trilha_terra.png',
    category: 'tiles',
  },
  tileGramadoVila: {
    path: '/assets/tiles/gramado_vila.png',
    category: 'tiles',
  },
  propMuroArrimoEscada: {
    path: '/assets/props/muro_arrimo_escada.png',
    category: 'props',
  },
  propCercaMadeira: {
    path: '/assets/props/cerca_madeira.png',
    category: 'props',
  },
  propCercaVivaSebe: {
    path: '/assets/props/cerca_viva_sebe.png',
    category: 'props',
  },
  propCanteiroJardim: {
    path: '/assets/props/canteiro_jardim.png',
    category: 'props',
  },
  propCaixaCorreioVila: {
    path: '/assets/props/caixa_correio_vila.png',
    category: 'props',
  },
  propPergoladoBanco: {
    path: '/assets/props/pergolado_banco.png',
    category: 'props',
  },
  propBarrisCaixotesComercio: {
    path: '/assets/props/barris_caixotes_comercio.png',
    category: 'props',
  },
  propTapeteDancaRitmo: {
    path: '/assets/sprites/props/tapete_danca_ritmo_hd.png',
    category: 'props',
  },
  propMesaQuedaBraco: {
    path: '/assets/sprites/props/mesa_queda_braco_hd.png',
    category: 'props',
  },
  enemyEspiritoCemiterioSheet: {
    path: '/assets/sprites/enemies/espirito_cemiterio_sheet.png',
    category: 'enemies',
    frameWidth: 256,
    frameHeight: 256,
  },

  // ===== Prompt E: Complete Lv.2 & Lv.3 Visual Evolution (Exteriors) =====
  buildingFarmhouseNv3: { path: '/assets/buildings/farmhouse_nv3.png', category: 'buildings' },
  buildingBarnNv3: { path: '/assets/buildings/barn_nv3.png', category: 'buildings' },
  buildingGalinheiroNv3: { path: '/assets/buildings/galinheiro_nv3.png', category: 'buildings' },
  buildingOficinaEngenheiroNv2: { path: '/assets/buildings/oficina_engenheiro_nv2.png', category: 'buildings' },
  buildingOficinaEngenheiroNv3: { path: '/assets/buildings/oficina_engenheiro_nv3.png', category: 'buildings' },
  buildingTownHallNv2: { path: '/assets/buildings/town_hall_nv2.png', category: 'buildings' },
  buildingTownHallNv3: { path: '/assets/buildings/town_hall_nv3.png', category: 'buildings' },
  buildingClinicaNv2: { path: '/assets/buildings/clinica_nv2.png', category: 'buildings' },
  buildingClinicaNv3: { path: '/assets/buildings/clinica_nv3.png', category: 'buildings' },
  buildingGeneralStoreNv2: { path: '/assets/buildings/general_store_nv2.png', category: 'buildings' },
  buildingGeneralStoreNv3: { path: '/assets/buildings/general_store_nv3.png', category: 'buildings' },
  buildingWeaponsForgeNv2: { path: '/assets/buildings/weapons_forge_nv2.png', category: 'buildings' },
  buildingWeaponsForgeNv3: { path: '/assets/buildings/weapons_forge_nv3.png', category: 'buildings' },
  buildingTabernaNv2: { path: '/assets/buildings/taberna_nv2.png', category: 'buildings' },
  buildingTabernaNv3: { path: '/assets/buildings/taberna_nv3.png', category: 'buildings' },
  buildingFliperamaNv2: { path: '/assets/buildings/fliperama_nv2.png', category: 'buildings' },
  buildingFliperamaNv3: { path: '/assets/buildings/fliperama_nv3.png', category: 'buildings' },
  buildingChurchNv2: { path: '/assets/buildings/church_nv2.png', category: 'buildings' },
  buildingChurchNv3: { path: '/assets/buildings/church_nv3.png', category: 'buildings' },
  buildingIgrejaEvangelicaNv2: { path: '/assets/buildings/igreja_evangelica_nv2.png', category: 'buildings' },
  buildingIgrejaEvangelicaNv3: { path: '/assets/buildings/igreja_evangelica_nv3.png', category: 'buildings' },
  buildingBakeryNv2: { path: '/assets/buildings/bakery_nv2.png', category: 'buildings' },
  buildingBakeryNv3: { path: '/assets/buildings/bakery_nv3.png', category: 'buildings' },
  buildingAtelieNv2: { path: '/assets/buildings/atelie_nv2.png', category: 'buildings' },
  buildingAtelieNv3: { path: '/assets/buildings/atelie_nv3.png', category: 'buildings' },
  buildingTailorShopNv2: { path: '/assets/buildings/tailor_shop_nv2.png', category: 'buildings' },
  buildingTailorShopNv3: { path: '/assets/buildings/tailor_shop_nv3.png', category: 'buildings' },
  buildingLojaPetsNv2: { path: '/assets/buildings/loja_pets_nv2.png', category: 'buildings' },
  buildingLojaPetsNv3: { path: '/assets/buildings/loja_pets_nv3.png', category: 'buildings' },
  buildingGymNv2: { path: '/assets/buildings/gym_nv2.png', category: 'buildings' },
  buildingGymNv3: { path: '/assets/buildings/gym_nv3.png', category: 'buildings' },
  buildingSalaoNv2: { path: '/assets/buildings/salao_nv2.png', category: 'buildings' },
  buildingSalaoNv3: { path: '/assets/buildings/salao_nv3.png', category: 'buildings' },
  buildingEstaleiroRioNv2: { path: '/assets/buildings/estaleiro_nv2.png', category: 'buildings' },
  buildingEstaleiroRioNv3: { path: '/assets/buildings/estaleiro_nv3.png', category: 'buildings' },
  buildingMuseuCinzaverdeNv2: { path: '/assets/buildings/museu_nv2.png', category: 'buildings' },
  buildingMuseuCinzaverdeNv3: { path: '/assets/buildings/museu_nv3.png', category: 'buildings' },
  buildingApothecaryNv2: { path: '/assets/buildings/apothecary_nv2.png', category: 'buildings' },
  buildingApothecaryNv3: { path: '/assets/buildings/apothecary_nv3.png', category: 'buildings' },

  // ===== Prompt E: Complete Lv.2 & Lv.3 Visual Evolution (Interiors) =====
  interiorCasaNv3: { path: '/assets/interiors/interior_casa_nv3.jpg', category: 'interiors' },
  interiorBarnNv2: { path: '/assets/interiors/interior_barn_nv2.jpg', category: 'interiors' },
  interiorBarnNv3: { path: '/assets/interiors/interior_barn_nv3.jpg', category: 'interiors' },
  interiorGalinheiroNv2: { path: '/assets/interiors/interior_galinheiro_nv2.jpg', category: 'interiors' },
  interiorGalinheiroNv3: { path: '/assets/interiors/interior_galinheiro_nv3.jpg', category: 'interiors' },
  interiorOficinaEngenheiroNv2: { path: '/assets/interiors/interior_oficina_engenheiro_nv2.jpg', category: 'interiors' },
  interiorOficinaEngenheiroNv3: { path: '/assets/interiors/interior_oficina_engenheiro_nv3.jpg', category: 'interiors' },
  interiorPrefeituraNv2: { path: '/assets/interiors/interior_prefeitura_nv2.jpg', category: 'interiors' },
  interiorPrefeituraNv3: { path: '/assets/interiors/interior_prefeitura_nv3.jpg', category: 'interiors' },
  interiorClinicaNv2: { path: '/assets/interiors/interior_clinica_nv2.jpg', category: 'interiors' },
  interiorClinicaNv3: { path: '/assets/interiors/interior_clinica_nv3.jpg', category: 'interiors' },
  interiorLojaNv2: { path: '/assets/interiors/interior_loja_nv2.jpg', category: 'interiors' },
  interiorLojaNv3: { path: '/assets/interiors/interior_loja_nv3.jpg', category: 'interiors' },
  interiorForjaNv2: { path: '/assets/interiors/interior_forja_nv2.jpg', category: 'interiors' },
  interiorForjaNv3: { path: '/assets/interiors/interior_forja_nv3.jpg', category: 'interiors' },
  interiorTabernaNv2: { path: '/assets/interiors/interior_taberna_nv2.jpg', category: 'interiors' },
  interiorTabernaNv3: { path: '/assets/interiors/interior_taberna_nv3.jpg', category: 'interiors' },
  interiorFliperamaNv2: { path: '/assets/interiors/interior_fliperama_nv2.jpg', category: 'interiors' },
  interiorFliperamaNv3: { path: '/assets/interiors/interior_fliperama_nv3.jpg', category: 'interiors' },
  interiorIgrejaNv2: { path: '/assets/interiors/interior_igreja_nv2.jpg', category: 'interiors' },
  interiorIgrejaNv3: { path: '/assets/interiors/interior_igreja_nv3.jpg', category: 'interiors' },
  interiorIgrejaEvangelicaNv2: { path: '/assets/interiors/interior_igreja_evangelica_nv2.jpg', category: 'interiors' },
  interiorIgrejaEvangelicaNv3: { path: '/assets/interiors/interior_igreja_evangelica_nv3.jpg', category: 'interiors' },
  interiorPadariaNv2: { path: '/assets/interiors/interior_padaria_nv2.jpg', category: 'interiors' },
  interiorPadariaNv3: { path: '/assets/interiors/interior_padaria_nv3.jpg', category: 'interiors' },
  interiorAtelieNv2: { path: '/assets/interiors/interior_atelie_nv2.jpg', category: 'interiors' },
  interiorAtelieNv3: { path: '/assets/interiors/interior_atelie_nv3.jpg', category: 'interiors' },
  interiorAlfaiatariaNv2: { path: '/assets/interiors/interior_alfaiataria_nv2.jpg', category: 'interiors' },
  interiorAlfaiatariaNv3: { path: '/assets/interiors/interior_alfaiataria_nv3.jpg', category: 'interiors' },
  interiorLojaPetsNv2: { path: '/assets/interiors/interior_loja_pets_nv2.jpg', category: 'interiors' },
  interiorLojaPetsNv3: { path: '/assets/interiors/interior_loja_pets_nv3.jpg', category: 'interiors' },
  interiorAcademiaNv2: { path: '/assets/interiors/interior_academia_nv2.jpg', category: 'interiors' },
  interiorAcademiaNv3: { path: '/assets/interiors/interior_academia_nv3.jpg', category: 'interiors' },
  interiorSalaoNv2: { path: '/assets/interiors/interior_salao_nv2.jpg', category: 'interiors' },
  interiorSalaoNv3: { path: '/assets/interiors/interior_salao_nv3.jpg', category: 'interiors' },
  interiorEstaleiroNv2: { path: '/assets/interiors/interior_estaleiro_nv2.jpg', category: 'interiors' },
  interiorEstaleiroNv3: { path: '/assets/interiors/interior_estaleiro_nv3.jpg', category: 'interiors' },
  interiorMuseuNv2: { path: '/assets/interiors/interior_museu_nv2.jpg', category: 'interiors' },
  interiorMuseuNv3: { path: '/assets/interiors/interior_museu_nv3.jpg', category: 'interiors' },
  interiorBoticaNv2: { path: '/assets/interiors/interior_botica_nv2.jpg', category: 'interiors' },
  interiorBoticaNv3: { path: '/assets/interiors/interior_botica_nv3.jpg', category: 'interiors' },
} as const satisfies Record<string, AssetManifestEntry>;

export type AssetKey = keyof typeof ASSET_MANIFEST;

/**
 * Maps a Lv.1 exterior building AssetKey to its Lv.2 and Lv.3 evolved AssetKeys.
 * Falls back safely to baseKey when level <= 1 or no higher variant exists.
 */
const BUILDING_EVOLUTION_MAP: Partial<Record<AssetKey, { nv2: AssetKey; nv3: AssetKey }>> = {
  buildingFarmhouse: { nv2: 'buildingFarmhouseNv2', nv3: 'buildingFarmhouseNv3' },
  buildingBarn: { nv2: 'buildingBarnNv2', nv3: 'buildingBarnNv3' },
  buildingEstabulo: { nv2: 'buildingBarnNv2', nv3: 'buildingBarnNv3' },
  buildingGalinheiro: { nv2: 'buildingGalinheiroNv2', nv3: 'buildingGalinheiroNv3' },
  buildingOficinaEngenheiro: { nv2: 'buildingOficinaEngenheiroNv2', nv3: 'buildingOficinaEngenheiroNv3' },
  buildingTownHall: { nv2: 'buildingTownHallNv2', nv3: 'buildingTownHallNv3' },
  buildingClinica: { nv2: 'buildingClinicaNv2', nv3: 'buildingClinicaNv3' },
  buildingGeneralStore: { nv2: 'buildingGeneralStoreNv2', nv3: 'buildingGeneralStoreNv3' },
  buildingWeaponsForge: { nv2: 'buildingWeaponsForgeNv2', nv3: 'buildingWeaponsForgeNv3' },
  buildingTaberna: { nv2: 'buildingTabernaNv2', nv3: 'buildingTabernaNv3' },
  buildingFliperama: { nv2: 'buildingFliperamaNv2', nv3: 'buildingFliperamaNv3' },
  buildingChurch: { nv2: 'buildingChurchNv2', nv3: 'buildingChurchNv3' },
  buildingIgrejaEvangelica: { nv2: 'buildingIgrejaEvangelicaNv2', nv3: 'buildingIgrejaEvangelicaNv3' },
  buildingBakery: { nv2: 'buildingBakeryNv2', nv3: 'buildingBakeryNv3' },
  buildingAtelie: { nv2: 'buildingAtelieNv2', nv3: 'buildingAtelieNv3' },
  buildingTailorShop: { nv2: 'buildingTailorShopNv2', nv3: 'buildingTailorShopNv3' },
  buildingLojaPets: { nv2: 'buildingLojaPetsNv2', nv3: 'buildingLojaPetsNv3' },
  buildingGym: { nv2: 'buildingGymNv2', nv3: 'buildingGymNv3' },
  buildingSalao: { nv2: 'buildingSalaoNv2', nv3: 'buildingSalaoNv3' },
  buildingEstaleiroRio: { nv2: 'buildingEstaleiroRioNv2', nv3: 'buildingEstaleiroRioNv3' },
  buildingMuseuCinzaverde: { nv2: 'buildingMuseuCinzaverdeNv2', nv3: 'buildingMuseuCinzaverdeNv3' },
  buildingApothecary: { nv2: 'buildingApothecaryNv2', nv3: 'buildingApothecaryNv3' },
};

/**
 * Maps a Lv.1 interior background AssetKey (or interior map override) to Lv.2 & Lv.3 HD interior AssetKeys.
 */
const INTERIOR_EVOLUTION_MAP: Partial<Record<AssetKey, { nv2: AssetKey; nv3: AssetKey }>> = {
  interiorCasa: { nv2: 'interiorCasaUpgrade', nv3: 'interiorCasaNv3' },
  interiorOficinaEngenheiro: { nv2: 'interiorOficinaEngenheiroNv2', nv3: 'interiorOficinaEngenheiroNv3' },
  interiorPrefeitura: { nv2: 'interiorPrefeituraNv2', nv3: 'interiorPrefeituraNv3' },
  interiorClinica: { nv2: 'interiorClinicaNv2', nv3: 'interiorClinicaNv3' },
  interiorLoja: { nv2: 'interiorLojaNv2', nv3: 'interiorLojaNv3' },
  interiorForja: { nv2: 'interiorForjaNv2', nv3: 'interiorForjaNv3' },
  interiorTaberna: { nv2: 'interiorTabernaNv2', nv3: 'interiorTabernaNv3' },
  interiorFliperama: { nv2: 'interiorFliperamaNv2', nv3: 'interiorFliperamaNv3' },
  interiorIgreja: { nv2: 'interiorIgrejaNv2', nv3: 'interiorIgrejaNv3' },
  interiorIgrejaEvangelicaHd: { nv2: 'interiorIgrejaEvangelicaNv2', nv3: 'interiorIgrejaEvangelicaNv3' },
  interiorPadaria: { nv2: 'interiorPadariaNv2', nv3: 'interiorPadariaNv3' },
  interiorAtelie: { nv2: 'interiorAtelieNv2', nv3: 'interiorAtelieNv3' },
  interiorLojaPets: { nv2: 'interiorLojaPetsNv2', nv3: 'interiorLojaPetsNv3' },
  interiorAcademia: { nv2: 'interiorAcademiaNv2', nv3: 'interiorAcademiaNv3' },
  interiorSalao: { nv2: 'interiorSalaoNv2', nv3: 'interiorSalaoNv3' },
  interiorMuseu: { nv2: 'interiorMuseuNv2', nv3: 'interiorMuseuNv3' },
  interiorAlquimia: { nv2: 'interiorBoticaNv2', nv3: 'interiorBoticaNv3' },
};

export function getBuildingVariantKey(baseKey: AssetKey, level: number): AssetKey {
  const entry = BUILDING_EVOLUTION_MAP[baseKey];
  if (!entry || level <= 1) return baseKey;
  return level >= 3 ? entry.nv3 : entry.nv2;
}

export function getInteriorVariantKey(
  baseKey: AssetKey,
  level: number,
  interiorMapId?: string
): AssetKey {
  if (level <= 1) return baseKey;
  if (interiorMapId === 'interior_tailor') {
    return level >= 3 ? 'interiorAlfaiatariaNv3' : 'interiorAlfaiatariaNv2';
  }
  const entry = INTERIOR_EVOLUTION_MAP[baseKey];
  if (!entry) return baseKey;
  return level >= 3 ? entry.nv3 : entry.nv2;
}

export interface AssetStats {
  loaded: number;
  total: number;
  ready: boolean;
}

type AssetListener = (stats: AssetStats, loadedKey?: AssetKey) => void;

/**
 * Shared read-only map of loaded AssetKey -> Object URL so React UI components
 * (Hotbar, Radial Wheel, Shops, Crafting, Card Album) can access verified PNGs
 * without prop-drilling every icon URL.
 */
const loadedAssetUrls = new Map<AssetKey, string>();

export function getLoadedAssetUrl(key: AssetKey): string | null {
  return loadedAssetUrls.get(key) ?? null;
}

export type DrawableAsset = ImageBitmap | HTMLImageElement;

export class AssetManager {
  private static readonly INTERIOR_LRU_CAPACITY = 4;
  private static readonly PREDECODE_CATEGORIES: ReadonlySet<AssetCategory> = new Set<AssetCategory>([
    'sprites',
    'animals',
    'ui',
    'enemies',
    'portraits',
  ]);

  private images = new Map<AssetKey, HTMLImageElement | null>();
  private bitmaps = new Map<AssetKey, ImageBitmap>();
  private objectUrls = new Map<AssetKey, string>();
  private pendingLoads = new Map<AssetKey, Promise<HTMLImageElement | null>>();
  private failedLazyKeys = new Set<AssetKey>();
  private interiorLruOrder: AssetKey[] = [];
  private listeners = new Set<AssetListener>();
  private ready = false;
  private destroyed = false;

  constructor() {
    const keys = Object.keys(ASSET_MANIFEST) as AssetKey[];
    for (const key of keys) {
      this.images.set(key, null);
    }
  }

  private isLazyInteriorKey(key: AssetKey): boolean {
    const entry = ASSET_MANIFEST[key];
    return (
      entry.category === 'interiors' &&
      entry.path.toLowerCase().includes('/assets/interiors/interior_') &&
      entry.path.toLowerCase().endsWith('.jpg')
    );
  }

  private shouldPredecodeBitmap(category: AssetCategory): boolean {
    return AssetManager.PREDECODE_CATEGORIES.has(category);
  }

  private touchInteriorLru(key: AssetKey): void {
    const idx = this.interiorLruOrder.indexOf(key);
    if (idx >= 0) {
      this.interiorLruOrder.splice(idx, 1);
    }
    this.interiorLruOrder.push(key);
  }

  private evictOldInteriorsIfNeeded(): void {
    while (this.interiorLruOrder.length > AssetManager.INTERIOR_LRU_CAPACITY) {
      const evictedKey = this.interiorLruOrder.shift();
      if (!evictedKey) break;
      const oldBmp = this.bitmaps.get(evictedKey);
      if (oldBmp) {
        try {
          oldBmp.close();
        } catch {
          // Ignore already-closed bitmap
        }
        this.bitmaps.delete(evictedKey);
      }
      const oldUrl = this.objectUrls.get(evictedKey);
      if (oldUrl) {
        if (loadedAssetUrls.get(evictedKey) === oldUrl) {
          loadedAssetUrls.delete(evictedKey);
        }
        URL.revokeObjectURL(oldUrl);
        this.objectUrls.delete(evictedKey);
      }
      this.images.set(evictedKey, null);
    }
  }

  private async predecodeBitmap(key: AssetKey, img: HTMLImageElement): Promise<void> {
    if (this.destroyed || typeof createImageBitmap !== 'function') return;
    try {
      const bmp = await createImageBitmap(img);
      if (this.destroyed || this.images.get(key) !== img) {
        try {
          bmp.close();
        } catch {
          // Ignore close error
        }
        return;
      }
      const prev = this.bitmaps.get(key);
      if (prev && prev !== bmp) {
        try {
          prev.close();
        } catch {
          // Ignore close error
        }
      }
      this.bitmaps.set(key, bmp);
    } catch {
      // Safe fallback to HTMLImageElement
    }
  }

  /**
   * Loads all eager assets declared in ASSET_MANIFEST from /assets/...
   * Building interior JPGs (/assets/interiors/interior_*.jpg) are deferred to on-demand lazy loading
   * with a 4-entry LRU cache to eliminate boot decode spikes and lower VRAM usage.
   */
  public async loadAll(): Promise<AssetStats> {
    const keys = (Object.keys(ASSET_MANIFEST) as AssetKey[]).filter(
      (key) => !this.isLazyInteriorKey(key)
    );
    const concurrency = 12;
    let cursor = 0;
    const workers = Array.from({ length: Math.min(concurrency, keys.length) }, async () => {
      while (!this.destroyed) {
        const idx = cursor++;
        if (idx >= keys.length) break;
        await this.loadAsset(keys[idx]);
      }
    });
    await Promise.all(workers);
    this.ready = true;
    const stats = this.getStats();
    this.notify(stats);
    return stats;
  }

  /**
   * Explicitly loads a lazy interior image on demand (deduplicated + LRU cached up to 4 interiors).
   */
  public preloadInterior(key: AssetKey): Promise<HTMLImageElement | null> {
    const existing = this.images.get(key) ?? null;
    if (existing) {
      if (this.isLazyInteriorKey(key)) {
        this.touchInteriorLru(key);
      }
      return Promise.resolve(existing);
    }
    if (this.failedLazyKeys.has(key)) {
      return Promise.resolve(null);
    }
    const inflight = this.pendingLoads.get(key);
    if (inflight) return inflight;

    const promise = this.loadAsset(key, true).finally(() => {
      this.pendingLoads.delete(key);
    });
    this.pendingLoads.set(key, promise);
    return promise;
  }

  private async loadAsset(key: AssetKey, isLazy = false): Promise<HTMLImageElement | null> {
    const entry = ASSET_MANIFEST[key];

    try {
      const response = await fetch(entry.path, { cache: 'default' });
      if (!response.ok) {
        this.images.set(key, null);
        if (isLazy) this.failedLazyKeys.add(key);
        return null;
      }

      // Guard against Vite SPA fallback returning index.html (200 text/html) for missing assets
      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        this.images.set(key, null);
        if (isLazy) this.failedLazyKeys.add(key);
        return null;
      }

      const blob = await response.blob();
      if (this.destroyed || blob.size === 0) {
        return null;
      }

      const objectUrl = URL.createObjectURL(blob);
      let img = await this.decodeImage(objectUrl);

      if (this.destroyed || !img || img.naturalWidth === 0 || img.naturalHeight === 0) {
        URL.revokeObjectURL(objectUrl);
        this.images.set(key, null);
        if (isLazy) this.failedLazyKeys.add(key);
        return null;
      }

      let finalUrl = objectUrl;
      if (entry.category === 'buildings' && entry.path.toLowerCase().endsWith('.png')) {
        const cleaned = await this.cleanOrphanPixels(img);
        if (cleaned) {
          URL.revokeObjectURL(objectUrl);
          img = cleaned.img;
          finalUrl = cleaned.url;
        }
      }

      const prevUrl = this.objectUrls.get(key);
      if (prevUrl) {
        URL.revokeObjectURL(prevUrl);
      }

      this.objectUrls.set(key, finalUrl);
      loadedAssetUrls.set(key, finalUrl);
      this.images.set(key, img);

      if (this.isLazyInteriorKey(key)) {
        this.touchInteriorLru(key);
        this.evictOldInteriorsIfNeeded();
      }

      // Asynchronous off-thread ImageBitmap pre-decoding for sprites, animals, enemies, portraits & UI
      if (this.shouldPredecodeBitmap(entry.category)) {
        void this.predecodeBitmap(key, img);
      }

      this.notify(this.getStats(), key);
      return img;
    } catch {
      this.images.set(key, null);
      if (isLazy) this.failedLazyKeys.add(key);
      return null;
    }
  }

  /**
   * Automatic offscreen cleanup for building PNGs:
   * Finds connected components of opaque pixels (alpha > 16) via BFS and removes any
   * disconnected orphan island smaller than 1.5% of the main building's pixel area
   * (e.g., stray border scraps left by transparent cutout tools beside Barn/Stable).
   */
  private async cleanOrphanPixels(
    img: HTMLImageElement
  ): Promise<{ img: HTMLImageElement; url: string } | null> {
    try {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      // Only run pixel-island cleanup on legacy small building cutouts (<= 512px) to keep 60 FPS on HD 1024px builds
      if (w <= 0 || h <= 0 || w > 512 || h > 512) return null;

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const total = w * h;
      const labels = new Int32Array(total);
      const compSizes: number[] = [0]; // 1-indexed component IDs
      const queue = new Int32Array(total);
      let nextLabel = 0;

      for (let i = 0; i < total; i++) {
        if (labels[i] !== 0 || data[i * 4 + 3] <= 16) continue;
        nextLabel += 1;
        let head = 0;
        let tail = 0;
        queue[tail++] = i;
        labels[i] = nextLabel;

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;

          // 8-connectivity so thin eaves/chimneys stay attached to main structure
          for (let dy = -1; dy <= 1; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= h) continue;
            const rowOffset = ny * w;
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = x + dx;
              if (nx < 0 || nx >= w) continue;
              const nIdx = rowOffset + nx;
              if (labels[nIdx] === 0 && data[nIdx * 4 + 3] > 16) {
                labels[nIdx] = nextLabel;
                queue[tail++] = nIdx;
              }
            }
          }
        }
        compSizes.push(tail);
      }

      if (nextLabel <= 1) return null;

      let maxArea = 0;
      for (let id = 1; id <= nextLabel; id++) {
        if (compSizes[id] > maxArea) maxArea = compSizes[id];
      }
      if (maxArea <= 0) return null;

      const minKeepArea = maxArea * 0.015;
      let removedAny = false;
      for (let i = 0; i < total; i++) {
        const lbl = labels[i];
        if (lbl > 0 && compSizes[lbl] < minKeepArea) {
          data[i * 4 + 3] = 0;
          removedAny = true;
        }
      }

      if (!removedAny) return null;
      ctx.putImageData(imageData, 0, 0);

      const cleanedBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!cleanedBlob || this.destroyed) return null;
      const cleanedUrl = URL.createObjectURL(cleanedBlob);
      const cleanedImg = await this.decodeImage(cleanedUrl);
      if (!cleanedImg || cleanedImg.naturalWidth === 0 || this.destroyed) {
        URL.revokeObjectURL(cleanedUrl);
        return null;
      }
      return { img: cleanedImg, url: cleanedUrl };
    } catch {
      return null;
    }
  }

  private decodeImage(src: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(() => resolve(img)).catch(() => resolve(img));
        } else {
          resolve(img);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  public getImage(key: AssetKey): HTMLImageElement | null {
    const img = this.images.get(key) ?? null;
    if (img) {
      if (this.isLazyInteriorKey(key)) {
        this.touchInteriorLru(key);
      }
      return img;
    }
    if (this.isLazyInteriorKey(key) && !this.failedLazyKeys.has(key) && !this.pendingLoads.has(key)) {
      void this.preloadInterior(key);
    }
    return null;
  }

  /**
   * Reads a cached HTMLImageElement without triggering a lazy network fetch.
   */
  public peekImage(key: AssetKey): HTMLImageElement | null {
    return this.images.get(key) ?? null;
  }

  /**
   * Returns a pre-decoded GPU-ready ImageBitmap when available, falling back seamlessly to HTMLImageElement.
   */
  public getDrawable(key: AssetKey): DrawableAsset | null {
    const bmp = this.bitmaps.get(key);
    if (bmp && bmp.width > 0) {
      if (this.isLazyInteriorKey(key)) {
        this.touchInteriorLru(key);
      }
      return bmp;
    }
    return this.getImage(key);
  }

  public getBitmap(key: AssetKey): ImageBitmap | null {
    return this.bitmaps.get(key) ?? null;
  }

  public isPending(key: AssetKey): boolean {
    return this.pendingLoads.has(key);
  }

  public hasFailed(key: AssetKey): boolean {
    return this.failedLazyKeys.has(key);
  }

  public getImageUrl(key: AssetKey): string | null {
    return this.objectUrls.get(key) ?? null;
  }

  public has(key: AssetKey): boolean {
    return this.images.get(key) !== null;
  }

  public getStats(): AssetStats {
    let total = 0;
    let loaded = 0;
    this.images.forEach((img, key) => {
      if (this.isLazyInteriorKey(key)) return;
      total += 1;
      if (img !== null) loaded += 1;
    });
    return {
      loaded,
      total,
      ready: this.ready,
    };
  }

  public subscribe(listener: AssetListener): () => void {
    this.listeners.add(listener);
    listener(this.getStats());
    return () => this.listeners.delete(listener);
  }

  private notify(stats: AssetStats, loadedKey?: AssetKey): void {
    if (this.destroyed) return;
    this.listeners.forEach((listener) => listener(stats, loadedKey));
  }

  /**
   * Draws an image or pre-decoded ImageBitmap with guaranteed pixel-perfect crispness
   * (imageSmoothingEnabled = false) and integer coordinates.
   */
  public static drawCrisp(
    ctx: CanvasRenderingContext2D,
    img: DrawableAsset | HTMLCanvasElement,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number
  ): void {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      img,
      Math.round(sx),
      Math.round(sy),
      Math.round(sw),
      Math.round(sh),
      Math.round(dx),
      Math.round(dy),
      Math.round(dw),
      Math.round(dh)
    );
  }

  public destroy(): void {
    this.destroyed = true;
    this.bitmaps.forEach((bmp) => {
      try {
        bmp.close();
      } catch {
        // Ignore already closed bitmap
      }
    });
    this.bitmaps.clear();
    this.objectUrls.forEach((url, key) => {
      if (loadedAssetUrls.get(key) === url) {
        loadedAssetUrls.delete(key);
      }
      URL.revokeObjectURL(url);
    });
    this.objectUrls.clear();
    this.images.clear();
    this.interiorLruOrder = [];
    this.pendingLoads.clear();
    this.failedLazyKeys.clear();
    this.listeners.clear();
  }
}
