import type { AssetKey } from '../assetManager';
import type { ItemId } from '../game/farming';

/**
 * Primary PNG asset mapping shared by UI (HotbarIcons) and World Ground Drops (renderer.ts).
 * Every entry maps an ItemId to an exact matching PNG asset key from ASSET_MANIFEST.
 * Items without a dedicated standalone PNG are mapped in ITEM_PIXEL_ART_SVG_MAP below
 * with distinct, dark-outlined 16x16 pixel-art icons shared by UI and Canvas ground drops.
 */
export const ITEM_PNG_ASSET_MAP: Partial<Record<ItemId, AssetKey>> = {
  hoe: 'uiHoe',
  watering_can: 'uiWateringCan',
  axe: 'uiAxe',
  iron_pickaxe: 'uiPickaxe',
  rusty_sword: 'weaponEspadaMadeira',
  fishing_rod_basic: 'uiFishingRod',
  fishing_rod_fiber: 'uiFishingRod',
  food_clara_bread: 'uiClaraBread',
  wood: 'itemMadeiraHd',
  hardwood: 'itemMadeiraHd',
  stone: 'uiStone',
  copper_ore: 'oreCobre',
  iron_ore: 'oreFerro',
  gold_ore: 'oreOuro',
  emerald_crystal: 'oreCristalBruma',
  fish_needle: 'uiFish',
  fish_catfish: 'uiFish',
  fish_ghost_salmon: 'uiFish',
  fert_organic_bio: 'uiElixirMist',
  fert_corrosive_silas: 'uiElixirMist',
  mist_essence: 'uiElixirMist',
  seed_mist_turnip: 'uiSeeds',
  seed_golden_wheat: 'uiSeeds',
  seed_ash_fennel: 'uiSeeds',
  seed_wall_strawberry: 'uiSeeds',
  seed_eternal_pact_flower: 'uiSeeds',
  crop_mist_turnip: 'cropMistTurnip',
  crop_golden_wheat: 'cropGoldenWheat',
  crop_ash_fennel: 'cropAshFennel',
  crop_wall_strawberry: 'cropWallStrawberry',
  gear_sword_iron: 'uiSword',
  gear_sword_mist: 'gearSwordMist',
  gear_helmet_iron: 'gearHelmetIron',
  gear_armor_plate: 'gearArmorPlate',
  gear_boots_iron: 'gearBootsIron',
  flower_lirio_bruma: 'flowerLirioBruma',
  flower_dente_ouro: 'flowerDenteOuro',
  flower_lavanda_cinza: 'flowerLavandaCinza',
  flower_rosa_noturna: 'flowerRosaNoturna',
  // Automation Machines, Tools & Mines Arsenal
  sprinkler_basic: 'machineAspersor',
  sprinkler_quality: 'machineAspersor',
  sprinkler_mist: 'machineAspersor',
  scythe: 'uiFoice',
  milk_pail: 'uiBaldeLeite',
  shears: 'uiTesouraTosa',
  shovel: 'uiPaEscavacao',
  mine_bomb: 'gearBomba',
  gear_magnet_ring: 'gearAnelIma',
  gear_war_hammer: 'gearMarteloGuerra',
  gear_mist_staff: 'gearCajadoBruma',
  flower_mist_lotus: 'flowerLirioBruma',
  forage_wild_berries: 'itemFrutasSilvestres',
  forage_pinecone: 'itemPinha',
  tonic_energy_clinic: 'uiElixirMist',
  elixir_vigor_clinic: 'uiElixirMist',
  forage_swamp_mushroom: 'natureCogumeloPantano',
  phosphor_mushroom: 'natureCogumeloPantano',
  potion_swamp_vigor: 'uiElixirMist',
  potion_mist_clarity: 'uiElixirMist',
  plush_01: 'plush01',
  plush_02: 'plush02',
  plush_03: 'plush03',
  plush_04: 'plush04',
  plush_05: 'plush05',
  plush_06: 'plush06',
  plush_07: 'plush07',
  plush_08: 'plush08',
  plush_09: 'plush09',
  plush_10: 'plush10',
  plush_11: 'plush11',
  plush_12: 'plush12',
  plush_13: 'plush13',
  plush_14: 'plush14',
  plush_15: 'plush15',
  plush_16: 'plush16',
  plush_17: 'plush17',
  plush_18: 'plush18',
  plush_19: 'plush19',
  plush_20: 'plush20',
  // Relics, Artisan Foods & Placeable Machines
  relic_fossil_bruma: 'relicFossilBruma',
  relic_sol_antigo: 'relicSolAntigo',
  ancient_relic: 'relicSolAntigo',
  clandestine_relic: 'relicFossilBruma',
  proc_artisan_cheese: 'foodQueijoArtesanal',
  food_royal_mead: 'foodHidromelReal',
  machine_ore_furnace: 'machineFornalhaMinerios',
  machine_smelting_furnace: 'machineFornalhaMinerios',
  machine_auto_sprinkler: 'machineAspersorAutomatico',
  machine_cheese_jam_press: 'machinePrensaQueijoGeleia',
  machine_mead_barrel: 'machineBarrilHidromel',
  // Kitchen Dishes & Fishing Album Species
  food_sopa_cogumelos: 'foodSopaCogumelos',
  food_torta_frutas: 'foodTortaFrutas',
  food_maca_mel: 'foodMacaMel',
  food_bolo_pinha: 'foodBoloPinha',
  food_peixe_grelhado: 'foodPeixeGrelhado',
  food_cha_bruma: 'foodChaBruma',
  fish_truta_cachoeira: 'fishTrutaCachoeira',
  fish_carpa_dourada: 'fishCarpaDourada',
  fish_salmao_real: 'fishSalmaoReal',
  fish_esturjao_antigo: 'fishEsturjaoAntigo',
  fish_bagre_pantano: 'fishBagrePantano',
  fish_enguia_luminosa: 'fishEnguiaLuminosa',
  fish_cavala_mar: 'fishCavalaMar',
  fish_peixe_lua_bruma: 'fishPeixeLuaBruma',
  seed_forbidden_mist: 'uiSeeds',
  gear_shadow_blade: 'weaponAdagaSombras',
  gear_forest_bow: 'weaponArcoBosque',
  gear_solar_sword: 'weaponEspadaSolarMitica',
  gear_leather_tunic: 'outfitTunicaCouro',
  gear_gothic_coat: 'outfitCasacoNobre',
  gear_crystal_armor: 'outfitArmaduraCristal',
  gear_royal_gala: 'outfitTrajeRealGala',
  gear_straw_hat: 'accChapeuPalha',
  gear_witch_hat: 'accChapeuBruxo',
  gear_winged_boots: 'accBotasAladas',
  gear_amulet_mist: 'accAmuletoEsmeralda',
  gear_shadow_emerald_amulet: 'accAmuletoEsmeralda',
  gear_occult_amulet: 'accAmuletoEsmeralda',
  engagement_amulet: 'accAmuletoEsmeralda',
  seed_tree_common: 'itemSementeArvoreHd',
  seed_tree_fruit: 'itemSeedTreeFruit',
  // Paper-Doll Modular Gear (Headgear, Boots, Gloves & Weapons)
  hat_straw: 'accChapeuPalha',
  hat_iron_helm: 'gearHelmetIron',
  hat_witch: 'accChapeuBruxo',
  hat_crown: 'pdHatCrown',
  boots_leather: 'pdIconBootsLeather',
  boots_ranger: 'pdIconBootsRanger',
  boots_steel: 'pdIconBootsSteel',
  boots_mystic: 'pdIconBootsMystic',
  gloves_leather: 'pdIconGlovesLeather',
  gloves_archer: 'pdIconGlovesArcher',
  gloves_iron: 'pdIconGlovesIron',
  gloves_noble: 'pdIconGlovesNoble',
  weapon_oak_bow: 'pdIconWeaponOakBow',
  weapon_mystic_staff: 'pdIconWeaponMysticStaff',
  weapon_runic_sword: 'pdIconWeaponRunicSword',
  weapon_obsidian_axe: 'pdIconWeaponObsidianAxe',
};

function wrapPixelSvg(inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${inner}</svg>`;
}

/**
 * Distinct, dark-outlined 16x16 pixel-art SVG sprites for all 23 previously unmapped
 * catalog items plus crafted/smelted/cooked items without standalone PNGs.
 * Shared across UI (HotbarIcons) and World/Mine Ground Drops (renderer.ts) so zero
 * ITEM_CATALOG entries ever fall back to flat colored squares or misleading stand-ins.
 */
export const ITEM_PIXEL_ART_SVG_MAP: Partial<Record<ItemId, string>> = {
  // ===== 23 Audited Catalog Items (Combat / Fishing / Utility / Gear / Farm / Meats) =====
  bait_mist: wrapPixelSvg(`
    <rect x="4" y="2" width="8" height="2" fill="#2A1E17"/>
    <rect x="5" y="2" width="6" height="2" fill="#D9B45B"/>
    <rect x="3" y="4" width="10" height="10" fill="#18232E"/>
    <rect x="4" y="5" width="8" height="8" fill="#2D3D4E"/>
    <rect x="5" y="6" width="6" height="6" fill="#23966F"/>
    <rect x="5" y="7" width="5" height="4" fill="#3FE0A0"/>
    <rect x="6" y="7" width="2" height="2" fill="#C9FFEE"/>
    <rect x="9" y="9" width="2" height="2" fill="#E8A849"/>
    <rect x="11" y="5" width="1" height="4" fill="#9FB6C8"/>
  `),
  shadow_wing: wrapPixelSvg(`
    <rect x="1" y="5" width="13" height="5" fill="#16131C"/>
    <rect x="2" y="4" width="11" height="5" fill="#32284A"/>
    <rect x="3" y="3" width="9" height="4" fill="#5B4B82"/>
    <rect x="4" y="4" width="7" height="1" fill="#D9B45B"/>
    <rect x="2" y="9" width="4" height="3" fill="#241D36"/>
    <rect x="7" y="9" width="3" height="4" fill="#241D36"/>
    <rect x="11" y="8" width="3" height="3" fill="#32284A"/>
    <rect x="4" y="6" width="3" height="2" fill="#7D6BA8"/>
    <rect x="9" y="6" width="3" height="1" fill="#9F8CCC"/>
  `),
  ancient_bone: wrapPixelSvg(`
    <rect x="2" y="2" width="5" height="5" fill="#2B241E"/>
    <rect x="9" y="9" width="5" height="5" fill="#2B241E"/>
    <rect x="4" y="4" width="8" height="8" fill="#2B241E"/>
    <rect x="3" y="3" width="3" height="3" fill="#EFE4CE"/>
    <rect x="4" y="2" width="2" height="2" fill="#FFF8EA"/>
    <rect x="5" y="5" width="6" height="6" fill="#D6C6AA"/>
    <rect x="6" y="6" width="4" height="4" fill="#EFE4CE"/>
    <rect x="7" y="6" width="2" height="1" fill="#8C7B63"/>
    <rect x="10" y="10" width="3" height="3" fill="#EFE4CE"/>
    <rect x="11" y="10" width="2" height="2" fill="#FFF8EA"/>
  `),
  farm_warp_totem: wrapPixelSvg(`
    <rect x="4" y="1" width="8" height="13" fill="#241811"/>
    <rect x="3" y="11" width="10" height="4" fill="#241811"/>
    <rect x="5" y="2" width="6" height="10" fill="#6E4B32"/>
    <rect x="6" y="3" width="4" height="8" fill="#8C6242"/>
    <rect x="4" y="12" width="8" height="2" fill="#4A3222"/>
    <rect x="5" y="4" width="6" height="4" fill="#1F6F54"/>
    <rect x="6" y="5" width="4" height="2" fill="#3FE0A0"/>
    <rect x="7" y="5" width="2" height="1" fill="#E6FFF5"/>
    <rect x="6" y="9" width="4" height="2" fill="#D9B45B"/>
    <rect x="7" y="2" width="2" height="1" fill="#3FE0A0"/>
  `),
  gear_amulet_mist: wrapPixelSvg(`
    <rect x="4" y="1" width="8" height="2" fill="#2B2014"/>
    <rect x="5" y="2" width="6" height="1" fill="#D9B45B"/>
    <rect x="4" y="3" width="1" height="4" fill="#D9B45B"/>
    <rect x="11" y="3" width="1" height="4" fill="#D9B45B"/>
    <rect x="4" y="6" width="8" height="8" fill="#2B2014"/>
    <rect x="5" y="7" width="6" height="6" fill="#D9B45B"/>
    <rect x="6" y="8" width="4" height="4" fill="#2E9E74"/>
    <rect x="6" y="8" width="3" height="3" fill="#3FE0A0"/>
    <rect x="7" y="9" width="1" height="1" fill="#E6FFF5"/>
  `),
  gear_lucky_ring: wrapPixelSvg(`
    <rect x="4" y="4" width="8" height="10" fill="#2B2014"/>
    <rect x="3" y="6" width="10" height="6" fill="#2B2014"/>
    <rect x="5" y="5" width="6" height="8" fill="#D9A83B"/>
    <rect x="4" y="6" width="8" height="6" fill="#F2C94C"/>
    <rect x="6" y="7" width="4" height="4" fill="#1C1816"/>
    <rect x="5" y="2" width="6" height="4" fill="#1D5C43"/>
    <rect x="6" y="3" width="4" height="3" fill="#3FE0A0"/>
    <rect x="7" y="3" width="2" height="1" fill="#D4FFF0"/>
  `),
  animal_egg: wrapPixelSvg(`
    <rect x="5" y="2" width="6" height="12" fill="#3B2E22"/>
    <rect x="4" y="4" width="8" height="9" fill="#3B2E22"/>
    <rect x="6" y="3" width="4" height="10" fill="#EFE4CE"/>
    <rect x="5" y="5" width="6" height="7" fill="#FFF8EA"/>
    <rect x="5" y="10" width="6" height="2" fill="#DFD0B2"/>
    <rect x="6" y="5" width="2" height="3" fill="#FFFFFF"/>
    <rect x="9" y="9" width="1" height="2" fill="#C9B796"/>
  `),
  animal_duck_egg: wrapPixelSvg(`
    <rect x="5" y="2" width="6" height="12" fill="#243832"/>
    <rect x="4" y="4" width="8" height="9" fill="#243832"/>
    <rect x="6" y="3" width="4" height="10" fill="#BFE2D4"/>
    <rect x="5" y="5" width="6" height="7" fill="#D9F2E6"/>
    <rect x="5" y="10" width="6" height="2" fill="#9BC7B6"/>
    <rect x="6" y="5" width="2" height="3" fill="#F4FFFA"/>
    <rect x="9" y="7" width="1" height="1" fill="#6FA390"/>
    <rect x="7" y="10" width="1" height="1" fill="#6FA390"/>
  `),
  animal_duck_feather: wrapPixelSvg(`
    <rect x="2" y="11" width="3" height="3" fill="#2A241E"/>
    <rect x="4" y="9" width="4" height="4" fill="#1E3629"/>
    <rect x="6" y="5" width="6" height="6" fill="#1E3629"/>
    <rect x="9" y="2" width="5" height="5" fill="#1E3629"/>
    <rect x="3" y="12" width="2" height="1" fill="#FFF4DE"/>
    <rect x="5" y="10" width="2" height="2" fill="#D9B45B"/>
    <rect x="6" y="7" width="4" height="3" fill="#2B7A5A"/>
    <rect x="8" y="4" width="4" height="4" fill="#3FE0A0"/>
    <rect x="10" y="3" width="3" height="2" fill="#B4FFE4"/>
    <rect x="7" y="8" width="2" height="1" fill="#70F0C2"/>
  `),
  animal_milk: wrapPixelSvg(`
    <rect x="5" y="1" width="6" height="4" fill="#2B1D1B"/>
    <rect x="4" y="5" width="8" height="10" fill="#26323D"/>
    <rect x="6" y="2" width="4" height="2" fill="#B53838"/>
    <rect x="6" y="4" width="4" height="1" fill="#C9D4E0"/>
    <rect x="5" y="6" width="6" height="8" fill="#EFE4CE"/>
    <rect x="5" y="6" width="5" height="7" fill="#FFFFFF"/>
    <rect x="5" y="9" width="6" height="3" fill="#5D9AC2"/>
    <rect x="6" y="10" width="4" height="1" fill="#E8F6FF"/>
  `),
  animal_goat_milk: wrapPixelSvg(`
    <rect x="5" y="1" width="6" height="4" fill="#2B2114"/>
    <rect x="4" y="5" width="8" height="10" fill="#302820"/>
    <rect x="6" y="2" width="4" height="2" fill="#D9A83B"/>
    <rect x="6" y="4" width="4" height="1" fill="#D6C6AA"/>
    <rect x="5" y="6" width="6" height="8" fill="#F2E4C8"/>
    <rect x="5" y="6" width="5" height="7" fill="#FFF9EC"/>
    <rect x="5" y="9" width="6" height="3" fill="#D9943B"/>
    <rect x="6" y="10" width="4" height="1" fill="#FFF0C4"/>
  `),
  animal_wool: wrapPixelSvg(`
    <rect x="4" y="2" width="8" height="12" fill="#3A3128"/>
    <rect x="2" y="4" width="12" height="8" fill="#3A3128"/>
    <rect x="5" y="3" width="6" height="10" fill="#EFE4CE"/>
    <rect x="3" y="5" width="10" height="6" fill="#FFF8EA"/>
    <rect x="5" y="5" width="2" height="2" fill="#D6C6AA"/>
    <rect x="9" y="8" width="2" height="2" fill="#D6C6AA"/>
    <rect x="6" y="4" width="3" height="2" fill="#FFFFFF"/>
    <rect x="7" y="3" width="2" height="10" fill="#B53838"/>
    <rect x="6" y="7" width="4" height="2" fill="#D94B4B"/>
  `),
  animal_mist_truffle: wrapPixelSvg(`
    <rect x="4" y="3" width="8" height="10" fill="#1A130F"/>
    <rect x="2" y="5" width="12" height="7" fill="#1A130F"/>
    <rect x="5" y="4" width="6" height="8" fill="#3B2B22"/>
    <rect x="3" y="6" width="10" height="5" fill="#4D372B"/>
    <rect x="5" y="5" width="3" height="2" fill="#63483A"/>
    <rect x="5" y="7" width="2" height="2" fill="#3FE0A0"/>
    <rect x="9" y="8" width="2" height="2" fill="#3FE0A0"/>
    <rect x="7" y="10" width="2" height="1" fill="#D9B45B"/>
  `),
  honey_wild: wrapPixelSvg(`
    <rect x="4" y="1" width="8" height="3" fill="#2E1E14"/>
    <rect x="5" y="2" width="6" height="2" fill="#9E6E42"/>
    <rect x="3" y="4" width="10" height="10" fill="#3A2514"/>
    <rect x="4" y="5" width="8" height="8" fill="#D98A24"/>
    <rect x="5" y="6" width="6" height="6" fill="#F2B830"/>
    <rect x="5" y="6" width="2" height="4" fill="#FFF0A8"/>
    <rect x="4" y="4" width="8" height="2" fill="#F2C94C"/>
    <rect x="10" y="6" width="1" height="3" fill="#FFF0A8"/>
  `),
  honey_mist: wrapPixelSvg(`
    <rect x="4" y="1" width="8" height="3" fill="#1C242B"/>
    <rect x="5" y="2" width="6" height="2" fill="#D9B45B"/>
    <rect x="3" y="4" width="10" height="10" fill="#182C2A"/>
    <rect x="4" y="5" width="8" height="8" fill="#1F9972"/>
    <rect x="5" y="6" width="6" height="6" fill="#3FE0A0"/>
    <rect x="5" y="6" width="2" height="4" fill="#D4FFF0"/>
    <rect x="4" y="4" width="8" height="2" fill="#7BF2C8"/>
    <rect x="9" y="8" width="2" height="2" fill="#FFF0B8"/>
  `),
  proc_mayonnaise: wrapPixelSvg(`
    <rect x="4" y="1" width="8" height="3" fill="#382A16"/>
    <rect x="5" y="2" width="6" height="2" fill="#E8B849"/>
    <rect x="3" y="4" width="10" height="10" fill="#2E3642"/>
    <rect x="4" y="5" width="8" height="8" fill="#EFE4CE"/>
    <rect x="5" y="6" width="6" height="6" fill="#FFF9E0"/>
    <rect x="6" y="7" width="4" height="4" fill="#F2C94C"/>
    <rect x="7" y="8" width="2" height="2" fill="#FFFDF2"/>
  `),
  proc_fine_fabric: wrapPixelSvg(`
    <rect x="2" y="3" width="12" height="10" fill="#2B181A"/>
    <rect x="3" y="4" width="10" height="8" fill="#8C2434"/>
    <rect x="4" y="5" width="8" height="6" fill="#B83349"/>
    <rect x="3" y="5" width="10" height="1" fill="#F2C94C"/>
    <rect x="3" y="10" width="10" height="1" fill="#F2C94C"/>
    <rect x="6" y="4" width="4" height="8" fill="#EFE4CE"/>
    <rect x="7" y="4" width="2" height="8" fill="#D9A83B"/>
  `),
  hay_bundle: wrapPixelSvg(`
    <rect x="2" y="4" width="12" height="9" fill="#3B2B14"/>
    <rect x="3" y="5" width="10" height="7" fill="#C99634"/>
    <rect x="4" y="5" width="8" height="4" fill="#E8B849"/>
    <rect x="4" y="6" width="8" height="1" fill="#FFF0B8"/>
    <rect x="4" y="9" width="8" height="1" fill="#A67622"/>
    <rect x="6" y="4" width="1" height="9" fill="#9E2A2B"/>
    <rect x="9" y="4" width="1" height="9" fill="#9E2A2B"/>
  `),
  pet_food: wrapPixelSvg(`
    <rect x="1" y="7" width="14" height="7" fill="#2B1618"/>
    <rect x="2" y="8" width="12" height="5" fill="#9E2A2B"/>
    <rect x="3" y="9" width="10" height="3" fill="#C94245"/>
    <rect x="3" y="5" width="10" height="3" fill="#3B2414"/>
    <rect x="4" y="5" width="8" height="3" fill="#B5743B"/>
    <rect x="5" y="4" width="2" height="2" fill="#E8A849"/>
    <rect x="9" y="4" width="2" height="2" fill="#E8A849"/>
    <rect x="7" y="5" width="2" height="2" fill="#D98A36"/>
    <rect x="6" y="10" width="4" height="1" fill="#FFF4DE"/>
  `),
  meat_poultry: wrapPixelSvg(`
    <rect x="3" y="3" width="8" height="8" fill="#381E14"/>
    <rect x="8" y="8" width="6" height="5" fill="#381E14"/>
    <rect x="4" y="4" width="6" height="6" fill="#C46D48"/>
    <rect x="5" y="5" width="4" height="4" fill="#E69A73"/>
    <rect x="5" y="5" width="2" height="2" fill="#F7C7A8"/>
    <rect x="9" y="9" width="3" height="2" fill="#EFE4CE"/>
    <rect x="11" y="10" width="2" height="2" fill="#FFF8EA"/>
  `),
  meat_beef: wrapPixelSvg(`
    <rect x="2" y="3" width="12" height="10" fill="#2E1014"/>
    <rect x="3" y="4" width="10" height="8" fill="#8C2029"/>
    <rect x="4" y="5" width="8" height="6" fill="#BD313C"/>
    <rect x="5" y="6" width="2" height="2" fill="#FFF4DE"/>
    <rect x="8" y="6" width="3" height="1" fill="#F2B8B8"/>
    <rect x="9" y="8" width="2" height="2" fill="#F2B8B8"/>
    <rect x="4" y="10" width="6" height="1" fill="#701820"/>
  `),
  meat_pork: wrapPixelSvg(`
    <rect x="2" y="4" width="12" height="9" fill="#381820"/>
    <rect x="3" y="5" width="10" height="7" fill="#B54D5E"/>
    <rect x="4" y="6" width="8" height="5" fill="#E68797"/>
    <rect x="4" y="6" width="7" height="1" fill="#FAD9DF"/>
    <rect x="9" y="8" width="3" height="3" fill="#EFE4CE"/>
    <rect x="10" y="9" width="2" height="2" fill="#FFF8EA"/>
  `),
  meat_game: wrapPixelSvg(`
    <rect x="2" y="3" width="11" height="10" fill="#260E12"/>
    <rect x="11" y="6" width="3" height="4" fill="#260E12"/>
    <rect x="3" y="4" width="9" height="8" fill="#6E1D27"/>
    <rect x="4" y="5" width="7" height="6" fill="#992D3B"/>
    <rect x="5" y="6" width="4" height="2" fill="#C44E5B"/>
    <rect x="6" y="9" width="3" height="1" fill="#D9B45B"/>
    <rect x="11" y="7" width="2" height="2" fill="#EFE4CE"/>
  `),

  // ===== Additional Crafted / Smelted / Cooked / Placeable Items Without Standalone PNGs =====
  proc_golden_flour: wrapPixelSvg(`
    <rect x="4" y="1" width="8" height="3" fill="#3B2B18"/>
    <rect x="5" y="2" width="6" height="2" fill="#D9B45B"/>
    <rect x="2" y="4" width="12" height="11" fill="#3B2B18"/>
    <rect x="3" y="5" width="10" height="9" fill="#B89B74"/>
    <rect x="4" y="6" width="8" height="7" fill="#EFE4CE"/>
    <rect x="6" y="4" width="4" height="1" fill="#9E2A2B"/>
    <rect x="7" y="7" width="2" height="5" fill="#D9A83B"/>
    <rect x="6" y="8" width="1" height="2" fill="#E8B849"/>
    <rect x="9" y="8" width="1" height="2" fill="#E8B849"/>
  `),
  coal: wrapPixelSvg(`
    <rect x="3" y="3" width="10" height="10" fill="#0F1117"/>
    <rect x="2" y="5" width="12" height="7" fill="#0F1117"/>
    <rect x="4" y="4" width="8" height="8" fill="#262A34"/>
    <rect x="3" y="6" width="10" height="5" fill="#343A47"/>
    <rect x="5" y="5" width="3" height="2" fill="#5A6378"/>
    <rect x="9" y="8" width="2" height="2" fill="#181B22"/>
  `),
  marble_block: wrapPixelSvg(`
    <rect x="1" y="3" width="14" height="11" fill="#39414D"/>
    <rect x="2" y="4" width="12" height="9" fill="#DCE3EB"/>
    <rect x="2" y="10" width="12" height="3" fill="#B4BFCB"/>
    <rect x="3" y="5" width="10" height="2" fill="#F7FAFC"/>
    <rect x="5" y="7" width="3" height="1" fill="#8B98A8"/>
    <rect x="9" y="8" width="3" height="1" fill="#8B98A8"/>
    <rect x="7" y="9" width="2" height="2" fill="#8B98A8"/>
  `),
  bar_copper: wrapPixelSvg(`
    <rect x="2" y="5" width="12" height="8" fill="#2B160C"/>
    <rect x="3" y="7" width="10" height="5" fill="#8A4224"/>
    <rect x="4" y="5" width="8" height="5" fill="#CC7041"/>
    <rect x="5" y="6" width="6" height="2" fill="#F2A779"/>
  `),
  bar_iron: wrapPixelSvg(`
    <rect x="2" y="5" width="12" height="8" fill="#1C222B"/>
    <rect x="3" y="7" width="10" height="5" fill="#505C6E"/>
    <rect x="4" y="5" width="8" height="5" fill="#8D99AB"/>
    <rect x="5" y="6" width="6" height="2" fill="#DCE6F2"/>
  `),
  bar_gold: wrapPixelSvg(`
    <rect x="2" y="5" width="12" height="8" fill="#33210A"/>
    <rect x="3" y="7" width="10" height="5" fill="#A67421"/>
    <rect x="4" y="5" width="8" height="5" fill="#EBB23E"/>
    <rect x="5" y="6" width="6" height="2" fill="#FFF3BA"/>
  `),
  bar_crystal: wrapPixelSvg(`
    <rect x="2" y="5" width="12" height="8" fill="#112E26"/>
    <rect x="3" y="7" width="10" height="5" fill="#1E8C64"/>
    <rect x="4" y="5" width="8" height="5" fill="#3FE0A0"/>
    <rect x="5" y="6" width="6" height="2" fill="#C4FFEB"/>
  `),
  mist_quartz: wrapPixelSvg(`
    <rect x="5" y="1" width="6" height="13" fill="#233645"/>
    <rect x="3" y="4" width="10" height="9" fill="#233645"/>
    <rect x="6" y="2" width="4" height="11" fill="#7FB2C4"/>
    <rect x="4" y="5" width="8" height="7" fill="#A6D2E8"/>
    <rect x="7" y="3" width="2" height="8" fill="#F2FAFF"/>
    <rect x="5" y="8" width="2" height="4" fill="#5B6E8C"/>
  `),
  forage_apple: wrapPixelSvg(`
    <rect x="6" y="1" width="6" height="3" fill="#261C14"/>
    <rect x="3" y="4" width="10" height="10" fill="#381012"/>
    <rect x="7" y="2" width="2" height="3" fill="#6E4B32"/>
    <rect x="9" y="2" width="3" height="2" fill="#438050"/>
    <rect x="4" y="5" width="8" height="8" fill="#B52B2B"/>
    <rect x="5" y="6" width="2" height="3" fill="#ED7E6F"/>
    <rect x="6" y="6" width="1" height="1" fill="#FFF4DE"/>
  `),
  rare_herb: wrapPixelSvg(`
    <rect x="6" y="2" width="4" height="12" fill="#193324"/>
    <rect x="3" y="5" width="10" height="6" fill="#193324"/>
    <rect x="7" y="6" width="2" height="7" fill="#3E6B48"/>
    <rect x="4" y="7" width="3" height="3" fill="#4C7E56"/>
    <rect x="9" y="7" width="3" height="3" fill="#4C7E56"/>
    <rect x="5" y="4" width="6" height="3" fill="#3FE0A0"/>
    <rect x="7" y="2" width="2" height="3" fill="#F2C94C"/>
  `),
  shadow_potion: wrapPixelSvg(`
    <rect x="5" y="1" width="6" height="4" fill="#241638"/>
    <rect x="3" y="5" width="10" height="9" fill="#241638"/>
    <rect x="6" y="2" width="4" height="2" fill="#D9B45B"/>
    <rect x="7" y="4" width="2" height="2" fill="#7D4CD9"/>
    <rect x="4" y="6" width="8" height="7" fill="#4C2680"/>
    <rect x="5" y="7" width="6" height="5" fill="#8C58E6"/>
    <rect x="6" y="8" width="2" height="2" fill="#E3CEFF"/>
  `),
  unlock_scroll: wrapPixelSvg(`
    <rect x="2" y="2" width="12" height="12" fill="#382514"/>
    <rect x="3" y="3" width="10" height="2" fill="#D9B45B"/>
    <rect x="4" y="5" width="8" height="6" fill="#EFE4CE"/>
    <rect x="3" y="11" width="10" height="2" fill="#D9B45B"/>
    <rect x="6" y="7" width="4" height="2" fill="#3FE0A0"/>
  `),
  valdir_pamphlet: wrapPixelSvg(`
    <rect x="2" y="1" width="12" height="14" fill="#3B2B14"/>
    <rect x="3" y="2" width="10" height="12" fill="#E8C547"/>
    <rect x="4" y="3" width="8" height="10" fill="#F7DF74"/>
    <rect x="7" y="2" width="1" height="12" fill="#C29B2B"/>
    <rect x="5" y="4" width="2" height="1" fill="#8C2F39"/>
    <rect x="9" y="4" width="3" height="1" fill="#3B2B1E"/>
    <rect x="5" y="7" width="2" height="1" fill="#3B2B1E"/>
    <rect x="9" y="7" width="2" height="1" fill="#8C2F39"/>
    <rect x="5" y="10" width="2" height="1" fill="#3B2B1E"/>
    <rect x="9" y="10" width="3" height="1" fill="#3B2B1E"/>
  `),
  crop_eternal_pact_flower: wrapPixelSvg(`
    <rect x="6" y="8" width="4" height="7" fill="#1C3324"/>
    <rect x="3" y="2" width="10" height="9" fill="#362712"/>
    <rect x="7" y="9" width="2" height="5" fill="#3E6B48"/>
    <rect x="4" y="4" width="8" height="6" fill="#D9B45B"/>
    <rect x="6" y="2" width="4" height="9" fill="#E8A849"/>
    <rect x="5" y="5" width="6" height="4" fill="#3FE0A0"/>
    <rect x="7" y="6" width="2" height="2" fill="#FFF0B8"/>
  `),
  crop_forbidden_mist: wrapPixelSvg(`
    <rect x="6" y="8" width="4" height="7" fill="#192E26"/>
    <rect x="3" y="2" width="10" height="8" fill="#2A1645"/>
    <rect x="7" y="8" width="2" height="6" fill="#2D5A4A"/>
    <rect x="4" y="4" width="8" height="5" fill="#7A3FD9"/>
    <rect x="6" y="2" width="4" height="7" fill="#A67BFF"/>
    <rect x="7" y="5" width="2" height="2" fill="#3FE0A0"/>
  `),
  machine_campfire: wrapPixelSvg(`
    <rect x="1" y="10" width="14" height="5" fill="#241E1C"/>
    <rect x="2" y="11" width="12" height="3" fill="#6B7280"/>
    <rect x="4" y="10" width="8" height="3" fill="#6E4427"/>
    <rect x="5" y="5" width="6" height="5" fill="#E86A24"/>
    <rect x="6" y="3" width="4" height="6" fill="#F5A623"/>
    <rect x="7" y="5" width="2" height="4" fill="#FFF3B0"/>
  `),
  machine_stone_mill: wrapPixelSvg(`
    <rect x="2" y="4" width="12" height="11" fill="#282E38"/>
    <rect x="3" y="8" width="10" height="6" fill="#6F7682"/>
    <rect x="4" y="5" width="8" height="4" fill="#8B93A0"/>
    <rect x="5" y="6" width="6" height="2" fill="#C4CCD8"/>
    <rect x="7" y="2" width="2" height="5" fill="#8C5934"/>
    <rect x="5" y="3" width="6" height="1" fill="#D9B45B"/>
  `),
  machine_rustic_oven: wrapPixelSvg(`
    <rect x="2" y="3" width="12" height="12" fill="#2B1810"/>
    <rect x="6" y="1" width="4" height="3" fill="#4A3528"/>
    <rect x="3" y="4" width="10" height="10" fill="#7C4A32"/>
    <rect x="5" y="8" width="6" height="5" fill="#1C1410"/>
    <rect x="6" y="10" width="4" height="3" fill="#F59E0B"/>
    <rect x="7" y="11" width="2" height="2" fill="#FEF08A"/>
  `),
  machine_alchemy_bench: wrapPixelSvg(`
    <rect x="1" y="7" width="14" height="8" fill="#26180F"/>
    <rect x="2" y="8" width="12" height="3" fill="#6E4427"/>
    <rect x="3" y="11" width="2" height="4" fill="#4A2E1A"/>
    <rect x="11" y="11" width="2" height="4" fill="#4A2E1A"/>
    <rect x="4" y="4" width="3" height="4" fill="#3FE0A0"/>
    <rect x="9" y="3" width="3" height="5" fill="#A67BFF"/>
    <rect x="5" y="3" width="1" height="1" fill="#EFE4CE"/>
    <rect x="10" y="2" width="1" height="1" fill="#EFE4CE"/>
  `),
  food_turnip_soup: wrapPixelSvg(`
    <rect x="2" y="7" width="12" height="7" fill="#2B1D14"/>
    <rect x="3" y="6" width="10" height="2" fill="#E8A849"/>
    <rect x="4" y="6" width="8" height="2" fill="#FFF0B8"/>
    <rect x="6" y="6" width="2" height="1" fill="#3FE0A0"/>
    <rect x="3" y="8" width="10" height="4" fill="#755640"/>
    <rect x="5" y="2" width="1" height="2" fill="#EFE4CE"/>
    <rect x="9" y="1" width="1" height="3" fill="#EFE4CE"/>
  `),
  food_flower_tea: wrapPixelSvg(`
    <rect x="2" y="5" width="11" height="9" fill="#282E38"/>
    <rect x="3" y="6" width="8" height="7" fill="#EFE4CE"/>
    <rect x="4" y="7" width="6" height="5" fill="#D9B45B"/>
    <rect x="4" y="6" width="6" height="2" fill="#3FE0A0"/>
    <rect x="11" y="7" width="2" height="4" fill="#EFE4CE"/>
    <rect x="6" y="2" width="1" height="2" fill="#A6FFE0"/>
  `),
  food_fish_stew: wrapPixelSvg(`
    <rect x="2" y="7" width="12" height="7" fill="#18202B"/>
    <rect x="3" y="6" width="10" height="2" fill="#A65238"/>
    <rect x="5" y="5" width="6" height="2" fill="#E8A849"/>
    <rect x="6" y="6" width="4" height="1" fill="#7FB2C4"/>
    <rect x="3" y="8" width="10" height="4" fill="#4E5869"/>
    <rect x="5" y="2" width="1" height="2" fill="#EFE4CE"/>
  `),
  food_strawberry_jam: wrapPixelSvg(`
    <rect x="3" y="2" width="10" height="13" fill="#2B1C1E"/>
    <rect x="4" y="2" width="8" height="3" fill="#EFE4CE"/>
    <rect x="5" y="2" width="2" height="2" fill="#9E2A2B"/>
    <rect x="9" y="2" width="2" height="2" fill="#9E2A2B"/>
    <rect x="5" y="5" width="6" height="1" fill="#D9B45B"/>
    <rect x="5" y="7" width="6" height="6" fill="#A63238"/>
    <rect x="6" y="10" width="4" height="2" fill="#EFE4CE"/>
  `),
  food_artisan_jam: wrapPixelSvg(`
    <rect x="3" y="2" width="10" height="13" fill="#2B1C1E"/>
    <rect x="4" y="2" width="8" height="3" fill="#EFE4CE"/>
    <rect x="5" y="5" width="6" height="1" fill="#D9B45B"/>
    <rect x="5" y="7" width="6" height="6" fill="#9E2A2B"/>
    <rect x="6" y="8" width="4" height="3" fill="#D9667B"/>
    <rect x="6" y="10" width="4" height="2" fill="#FFF0B8"/>
  `),
  food_barley_cider: wrapPixelSvg(`
    <rect x="3" y="3" width="10" height="11" fill="#382210"/>
    <rect x="4" y="5" width="7" height="8" fill="#8C5320"/>
    <rect x="5" y="6" width="5" height="6" fill="#E8A849"/>
    <rect x="4" y="4" width="7" height="2" fill="#FFF7DC"/>
    <rect x="11" y="6" width="2" height="5" fill="#D9B45B"/>
  `),
  food_lantern_soup: wrapPixelSvg(`
    <rect x="2" y="7" width="12" height="7" fill="#2B1A12"/>
    <rect x="3" y="8" width="10" height="5" fill="#4A3528"/>
    <rect x="4" y="7" width="8" height="3" fill="#D96B2B"/>
    <rect x="5" y="7" width="3" height="2" fill="#E8A849"/>
    <rect x="9" y="8" width="2" height="1" fill="#3FE0A0"/>
  `),
  food_mist_coffee: wrapPixelSvg(`
    <rect x="3" y="5" width="10" height="9" fill="#26201D"/>
    <rect x="4" y="6" width="7" height="6" fill="#EFE4CE"/>
    <rect x="5" y="7" width="5" height="4" fill="#3B2216"/>
    <rect x="11" y="7" width="2" height="3" fill="#D9B45B"/>
    <rect x="6" y="3" width="1" height="2" fill="#3FE0A0"/>
  `),
  food_mist_cocktail: wrapPixelSvg(`
    <polygon points="3,4 13,4 8,9" fill="#3FE0A0"/>
    <rect x="4" y="4" width="8" height="2" fill="#A6FFE0"/>
    <rect x="7" y="9" width="2" height="4" fill="#EFE4CE"/>
    <rect x="5" y="13" width="6" height="1" fill="#D9B45B"/>
    <rect x="10" y="2" width="2" height="2" fill="#D9667B"/>
  `),
  food_assado_cacador: wrapPixelSvg(`
    <rect x="2" y="8" width="12" height="6" fill="#2B1C14"/>
    <rect x="3" y="10" width="10" height="2" fill="#D9B45B"/>
    <rect x="4" y="5" width="8" height="5" fill="#7B2D1E"/>
    <rect x="5" y="6" width="6" height="3" fill="#B64A2B"/>
    <rect x="6" y="4" width="2" height="2" fill="#3FE0A0"/>
  `),
  food_caldo_abobora_nabo: wrapPixelSvg(`
    <rect x="2" y="7" width="12" height="7" fill="#2B1A10"/>
    <rect x="3" y="8" width="10" height="5" fill="#5C3B28"/>
    <rect x="4" y="7" width="8" height="3" fill="#E8A849"/>
    <rect x="5" y="8" width="6" height="1" fill="#FDE68A"/>
  `),
  food_pao_alho_ervas: wrapPixelSvg(`
    <rect x="1" y="5" width="14" height="9" fill="#382210"/>
    <rect x="2" y="7" width="12" height="6" fill="#A6652A"/>
    <rect x="3" y="5" width="10" height="5" fill="#D99B43"/>
    <rect x="5" y="6" width="2" height="2" fill="#3FE0A0"/>
    <rect x="9" y="6" width="2" height="2" fill="#6EA057"/>
  `),
  food_pao_mel_dourado: wrapPixelSvg(`
    <rect x="1" y="5" width="14" height="9" fill="#382210"/>
    <rect x="2" y="7" width="12" height="6" fill="#A6652A"/>
    <rect x="3" y="5" width="10" height="5" fill="#D99B43"/>
    <rect x="5" y="6" width="2" height="2" fill="#FEF08A"/>
    <rect x="9" y="6" width="2" height="2" fill="#F59E0B"/>
  `),
  food_cha_lavanda: wrapPixelSvg(`
    <rect x="3" y="6" width="10" height="8" fill="#241E2B"/>
    <rect x="4" y="7" width="7" height="6" fill="#EFE4CE"/>
    <rect x="11" y="8" width="2" height="3" fill="#D8C8AE"/>
    <rect x="5" y="8" width="5" height="3" fill="#A67BFF"/>
    <rect x="6" y="4" width="1" height="2" fill="#EFE4CE"/>
  `),
  food_cha_frutas_quente: wrapPixelSvg(`
    <rect x="3" y="6" width="10" height="8" fill="#2B181A"/>
    <rect x="4" y="7" width="7" height="6" fill="#EFE4CE"/>
    <rect x="11" y="8" width="2" height="3" fill="#D8C8AE"/>
    <rect x="5" y="8" width="5" height="3" fill="#D94B4B"/>
    <rect x="6" y="4" width="1" height="2" fill="#EFE4CE"/>
  `),
  food_espetinho_fogueira: wrapPixelSvg(`
    <rect x="2" y="12" width="12" height="2" fill="#A88254"/>
    <rect x="3" y="6" width="3" height="5" fill="#A63A2B"/>
    <rect x="7" y="5" width="3" height="6" fill="#C49A6C"/>
    <rect x="11" y="6" width="3" height="5" fill="#8C2C20"/>
    <rect x="8" y="4" width="2" height="1" fill="#3FE0A0"/>
  `),
  food_prato_mineiro: wrapPixelSvg(`
    <rect x="1" y="8" width="14" height="6" fill="#2B241E"/>
    <rect x="2" y="9" width="12" height="4" fill="#EFE4CE"/>
    <rect x="3" y="6" width="4" height="4" fill="#D99B43"/>
    <rect x="7" y="5" width="4" height="5" fill="#8C2B22"/>
    <rect x="10" y="7" width="3" height="3" fill="#FEF08A"/>
    <rect x="11" y="8" width="1" height="1" fill="#F59E0B"/>
  `),
  // ===== Paper-Doll Modular Gear Crisp 16x16 Pixel-Art Fallbacks =====
  hat_crown: wrapPixelSvg(`
    <rect x="2" y="10" width="12" height="4" fill="#3B250C"/>
    <rect x="2" y="5" width="3" height="6" fill="#3B250C"/>
    <rect x="6" y="3" width="4" height="8" fill="#3B250C"/>
    <rect x="11" y="5" width="3" height="6" fill="#3B250C"/>
    <rect x="3" y="6" width="2" height="5" fill="#F2C94C"/>
    <rect x="7" y="4" width="2" height="7" fill="#FFF0A8"/>
    <rect x="11" y="6" width="2" height="5" fill="#F2C94C"/>
    <rect x="3" y="10" width="10" height="3" fill="#D9A83B"/>
    <rect x="4" y="10" width="8" height="2" fill="#F2C94C"/>
    <rect x="7" y="10" width="2" height="2" fill="#3FE0A0"/>
    <rect x="4" y="10" width="1" height="1" fill="#C94245"/>
    <rect x="11" y="10" width="1" height="1" fill="#C94245"/>
  `),
  boots_leather: wrapPixelSvg(`
    <rect x="3" y="3" width="6" height="9" fill="#26170E"/>
    <rect x="3" y="10" width="10" height="4" fill="#26170E"/>
    <rect x="4" y="4" width="4" height="7" fill="#7D4E2D"/>
    <rect x="5" y="4" width="2" height="6" fill="#A3693E"/>
    <rect x="4" y="11" width="8" height="2" fill="#633D22"/>
    <rect x="8" y="10" width="3" height="2" fill="#8C5934"/>
    <rect x="4" y="5" width="4" height="1" fill="#D9B45B"/>
  `),
  boots_ranger: wrapPixelSvg(`
    <rect x="3" y="2" width="6" height="10" fill="#18241C"/>
    <rect x="3" y="10" width="10" height="4" fill="#18241C"/>
    <rect x="4" y="3" width="4" height="8" fill="#2E593F"/>
    <rect x="5" y="4" width="2" height="6" fill="#467D5B"/>
    <rect x="4" y="11" width="8" height="2" fill="#5C3B24"/>
    <rect x="8" y="10" width="3" height="2" fill="#7A4F30"/>
    <rect x="4" y="4" width="4" height="1" fill="#D9B45B"/>
    <rect x="4" y="8" width="4" height="1" fill="#D9B45B"/>
  `),
  boots_steel: wrapPixelSvg(`
    <rect x="3" y="2" width="6" height="10" fill="#1C222B"/>
    <rect x="3" y="10" width="10" height="4" fill="#1C222B"/>
    <rect x="4" y="3" width="4" height="8" fill="#7B8799"/>
    <rect x="5" y="3" width="2" height="7" fill="#C9D4E3"/>
    <rect x="4" y="11" width="8" height="2" fill="#4E5869"/>
    <rect x="8" y="10" width="3" height="2" fill="#9AA7B8"/>
    <rect x="4" y="6" width="4" height="1" fill="#3FE0A0"/>
  `),
  boots_mystic: wrapPixelSvg(`
    <rect x="3" y="2" width="6" height="10" fill="#1A152B"/>
    <rect x="3" y="10" width="10" height="4" fill="#1A152B"/>
    <rect x="4" y="3" width="4" height="8" fill="#4C2E7A"/>
    <rect x="5" y="3" width="2" height="7" fill="#7A4FC2"/>
    <rect x="4" y="11" width="8" height="2" fill="#2E1D4D"/>
    <rect x="8" y="10" width="3" height="2" fill="#5D3A99"/>
    <rect x="4" y="4" width="4" height="1" fill="#3FE0A0"/>
    <rect x="9" y="11" width="2" height="1" fill="#A6FFE0"/>
  `),
  gloves_leather: wrapPixelSvg(`
    <rect x="3" y="3" width="10" height="10" fill="#26170E"/>
    <rect x="2" y="7" width="3" height="4" fill="#26170E"/>
    <rect x="4" y="4" width="2" height="4" fill="#9E653B"/>
    <rect x="7" y="4" width="2" height="4" fill="#A86E42"/>
    <rect x="10" y="4" width="2" height="4" fill="#8C5934"/>
    <rect x="4" y="8" width="8" height="4" fill="#75492A"/>
    <rect x="3" y="8" width="2" height="2" fill="#9E653B"/>
    <rect x="4" y="11" width="8" height="1" fill="#D9B45B"/>
  `),
  gloves_archer: wrapPixelSvg(`
    <rect x="3" y="3" width="10" height="10" fill="#18241C"/>
    <rect x="2" y="7" width="3" height="4" fill="#18241C"/>
    <rect x="4" y="4" width="2" height="4" fill="#8C5934"/>
    <rect x="7" y="4" width="2" height="4" fill="#9E653B"/>
    <rect x="10" y="4" width="2" height="4" fill="#75492A"/>
    <rect x="4" y="8" width="8" height="4" fill="#2E593F"/>
    <rect x="3" y="8" width="2" height="2" fill="#467D5B"/>
    <rect x="5" y="10" width="6" height="2" fill="#D9B45B"/>
  `),
  gloves_iron: wrapPixelSvg(`
    <rect x="3" y="3" width="10" height="10" fill="#1C222B"/>
    <rect x="2" y="7" width="3" height="4" fill="#1C222B"/>
    <rect x="4" y="4" width="2" height="4" fill="#9AA7B8"/>
    <rect x="7" y="4" width="2" height="4" fill="#C9D4E3"/>
    <rect x="10" y="4" width="2" height="4" fill="#7B8799"/>
    <rect x="4" y="8" width="8" height="4" fill="#5D687A"/>
    <rect x="3" y="8" width="2" height="2" fill="#9AA7B8"/>
    <rect x="5" y="9" width="6" height="1" fill="#E6EEF7"/>
    <rect x="4" y="11" width="8" height="1" fill="#3FE0A0"/>
  `),
  gloves_noble: wrapPixelSvg(`
    <rect x="3" y="3" width="10" height="10" fill="#2B181E"/>
    <rect x="2" y="7" width="3" height="4" fill="#2B181E"/>
    <rect x="4" y="4" width="2" height="4" fill="#F5EFE2"/>
    <rect x="7" y="4" width="2" height="4" fill="#FFFFFF"/>
    <rect x="10" y="4" width="2" height="4" fill="#E3D6BE"/>
    <rect x="4" y="8" width="8" height="4" fill="#8C2434"/>
    <rect x="3" y="8" width="2" height="2" fill="#EFE4CE"/>
    <rect x="4" y="10" width="8" height="2" fill="#F2C94C"/>
  `),
  weapon_oak_bow: wrapPixelSvg(`
    <rect x="3" y="2" width="3" height="12" fill="#2B1B10"/>
    <rect x="5" y="1" width="4" height="3" fill="#2B1B10"/>
    <rect x="8" y="3" width="3" height="4" fill="#2B1B10"/>
    <rect x="9" y="6" width="3" height="4" fill="#2B1B10"/>
    <rect x="8" y="9" width="3" height="4" fill="#2B1B10"/>
    <rect x="5" y="12" width="4" height="3" fill="#2B1B10"/>
    <rect x="4" y="3" width="1" height="10" fill="#EFE4CE"/>
    <rect x="6" y="2" width="2" height="2" fill="#9E653B"/>
    <rect x="8" y="4" width="2" height="3" fill="#8C532B"/>
    <rect x="9" y="6" width="2" height="4" fill="#6E401F"/>
    <rect x="8" y="9" width="2" height="3" fill="#8C532B"/>
    <rect x="6" y="12" width="2" height="2" fill="#9E653B"/>
    <rect x="9" y="7" width="2" height="2" fill="#D9B45B"/>
  `),
  weapon_mystic_staff: wrapPixelSvg(`
    <rect x="2" y="11" width="4" height="4" fill="#241610"/>
    <rect x="5" y="8" width="4" height="4" fill="#241610"/>
    <rect x="8" y="5" width="4" height="4" fill="#241610"/>
    <rect x="9" y="1" width="6" height="6" fill="#182C2A"/>
    <rect x="3" y="12" width="2" height="2" fill="#6E4427"/>
    <rect x="6" y="9" width="2" height="2" fill="#8C5934"/>
    <rect x="9" y="6" width="2" height="2" fill="#6E4427"/>
    <rect x="10" y="2" width="4" height="4" fill="#D9B45B"/>
    <rect x="11" y="2" width="3" height="3" fill="#3FE0A0"/>
    <rect x="12" y="3" width="1" height="1" fill="#E6FFF5"/>
  `),
  weapon_runic_sword: wrapPixelSvg(`
    <rect x="2" y="11" width="4" height="4" fill="#1A1E29"/>
    <rect x="4" y="8" width="5" height="5" fill="#2B2014"/>
    <rect x="6" y="5" width="5" height="5" fill="#1A2636"/>
    <rect x="9" y="2" width="5" height="5" fill="#1A2636"/>
    <rect x="11" y="1" width="4" height="4" fill="#1A2636"/>
    <rect x="3" y="12" width="2" height="2" fill="#8C5934"/>
    <rect x="5" y="9" width="3" height="3" fill="#F2C94C"/>
    <rect x="7" y="6" width="3" height="3" fill="#A8C4E0"/>
    <rect x="10" y="3" width="3" height="3" fill="#DCEEFF"/>
    <rect x="12" y="2" width="2" height="2" fill="#FFFFFF"/>
    <rect x="8" y="7" width="1" height="1" fill="#3FE0A0"/>
    <rect x="10" y="5" width="1" height="1" fill="#3FE0A0"/>
  `),
  weapon_obsidian_axe: wrapPixelSvg(`
    <rect x="2" y="11" width="4" height="4" fill="#1A1224"/>
    <rect x="5" y="8" width="4" height="4" fill="#1A1224"/>
    <rect x="7" y="2" width="8" height="8" fill="#140D1C"/>
    <rect x="3" y="12" width="2" height="2" fill="#5C3B24"/>
    <rect x="6" y="9" width="2" height="2" fill="#75492A"/>
    <rect x="8" y="3" width="6" height="6" fill="#35204D"/>
    <rect x="9" y="3" width="5" height="4" fill="#5D358A"/>
    <rect x="11" y="2" width="3" height="5" fill="#B87AFF"/>
    <rect x="13" y="3" width="1" height="3" fill="#F0DBFF"/>
    <rect x="9" y="7" width="2" height="1" fill="#3FE0A0"/>
  `),
};

const pixelSvgDataUrlCache = new Map<ItemId, string>();
const pixelSvgImageCache = new Map<ItemId, HTMLImageElement>();

/**
 * Returns a memoized crisp SVG data URI for items mapped in ITEM_PIXEL_ART_SVG_MAP.
 */
export function getItemPixelSvgDataUrl(itemId: ItemId): string | null {
  const existing = pixelSvgDataUrlCache.get(itemId);
  if (existing) return existing;
  const svg = ITEM_PIXEL_ART_SVG_MAP[itemId];
  if (!svg) return null;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
  pixelSvgDataUrlCache.set(itemId, url);
  return url;
}

/**
 * Lazily caches an HTMLImageElement decoded from ITEM_PIXEL_ART_SVG_MAP so Canvas
 * ground drops and mine drops draw the exact same distinct pixel-art sprite as the UI.
 */
export function getItemPixelCanvasImage(itemId: ItemId): HTMLImageElement | null {
  const cached = pixelSvgImageCache.get(itemId);
  if (cached) {
    return cached.complete && cached.naturalWidth > 0 ? cached : null;
  }
  const url = getItemPixelSvgDataUrl(itemId);
  if (!url || typeof Image === 'undefined') return null;
  const img = new Image();
  img.src = url;
  pixelSvgImageCache.set(itemId, img);
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export const ITEM_FALLBACK_PNG_MAP: Partial<Record<ItemId, AssetKey>> = {
  wood: 'uiWood',
  hardwood: 'uiWood',
  copper_ore: 'uiCopperOre',
  iron_ore: 'uiIronOre',
  gold_ore: 'uiGoldOre',
  emerald_crystal: 'uiEmeraldCrystal',
  machine_ore_furnace: 'machineFornalha',
  machine_smelting_furnace: 'machineFornalha',
  machine_auto_sprinkler: 'machineAspersor',
  gear_shadow_blade: 'gearSwordMist',
  gear_solar_sword: 'gearSwordMist',
  seed_tree_common: 'itemSeedTreeCommon',
  seed_tree_fruit: 'uiSeeds',
  hat_straw: 'accChapeuPalha',
  hat_iron_helm: 'gearHelmetIron',
  hat_witch: 'accChapeuBruxo',
  boots_leather: 'gearBootsIron',
  boots_ranger: 'gearBootsIron',
  boots_steel: 'gearBootsIron',
  boots_mystic: 'accBotasAladas',
  weapon_oak_bow: 'weaponArcoBosque',
  weapon_mystic_staff: 'gearCajadoBruma',
  weapon_runic_sword: 'gearSwordMist',
  weapon_obsidian_axe: 'toolMachadoObsidiana',
};

/**
 * Last-resort PNG fallback map used only if a pixel-art SVG icon is still decoding
 * on its very first Canvas frame. Ensures 100% of ITEM_CATALOG has a non-square sprite.
 */
export const WORLD_DROP_EXTRA_PNG_MAP: Partial<Record<ItemId, AssetKey>> = {
  bait_mist: 'uiElixirMist',
  shadow_wing: 'animalCorvo',
  ancient_bone: 'relicFossilBruma',
  farm_warp_totem: 'relicSolAntigo',
  gear_amulet_mist: 'accAmuletoEsmeralda',
  gear_lucky_ring: 'gearAnelIma',
  animal_egg: 'animalGalinha',
  animal_duck_egg: 'animalPato',
  animal_duck_feather: 'animalPato',
  animal_milk: 'uiBaldeLeite',
  animal_goat_milk: 'uiBaldeLeite',
  animal_wool: 'animalOvelha',
  animal_mist_truffle: 'natureCogumeloPantano',
  honey_wild: 'foodMacaMel',
  honey_mist: 'foodHidromelReal',
  proc_mayonnaise: 'foodQueijoArtesanal',
  proc_fine_fabric: 'furnitureEstanteTecidos',
  proc_golden_flour: 'cropGoldenWheat',
  hay_bundle: 'cropGoldenWheat',
  pet_food: 'foodBoloPinha',
  meat_poultry: 'foodPeixeGrelhado',
  meat_beef: 'foodSopaCogumelos',
  meat_pork: 'foodPeixeGrelhado',
  meat_game: 'foodSopaCogumelos',
  coal: 'uiStone',
  marble_block: 'uiStone',
  mist_quartz: 'oreCristalBruma',
  bar_copper: 'oreCobre',
  bar_iron: 'oreFerro',
  bar_gold: 'oreOuro',
  bar_crystal: 'oreCristalBruma',
  forage_apple: 'foodMacaMel',
  rare_herb: 'cropAshFennel',
  food_turnip_soup: 'foodSopaCogumelos',
  food_caldo_abobora_nabo: 'foodSopaCogumelos',
  food_flower_tea: 'foodChaBruma',
  food_cha_lavanda: 'foodChaBruma',
  food_cha_frutas_quente: 'foodChaBruma',
  food_fish_stew: 'foodPeixeGrelhado',
  food_pao_alho_ervas: 'uiClaraBread',
  food_pao_mel_dourado: 'foodBoloPinha',
  food_espetinho_fogueira: 'foodPeixeGrelhado',
  food_prato_mineiro: 'foodSopaCogumelos',
  food_assado_cacador: 'foodPeixeGrelhado',
  food_strawberry_jam: 'foodTortaFrutas',
  food_artisan_jam: 'foodTortaFrutas',
  food_barley_cider: 'foodHidromelReal',
  food_lantern_soup: 'foodSopaCogumelos',
  food_mist_coffee: 'foodChaBruma',
  food_mist_cocktail: 'foodHidromelReal',
  shadow_potion: 'uiElixirMist',
  valdir_pamphlet: 'itemCartaMistica',
  unlock_scroll: 'itemCartaMistica',
  crop_eternal_pact_flower: 'flowerLirioBruma',
  crop_forbidden_mist: 'flowerRosaNoturna',
  machine_stone_mill: 'machinePrensaQueijoGeleia',
  machine_rustic_oven: 'machineFornalhaMinerios',
  machine_alchemy_bench: 'machineBarrilHidromel',
  machine_campfire: 'propFogueiraApagada',
  hat_crown: 'gearHelmetIron',
  boots_leather: 'gearBootsIron',
  boots_ranger: 'gearBootsIron',
  boots_steel: 'gearBootsIron',
  boots_mystic: 'accBotasAladas',
  gloves_leather: 'gearAnelIma',
  gloves_archer: 'gearAnelIma',
  gloves_iron: 'gearArmorPlate',
  gloves_noble: 'accAmuletoEsmeralda',
  weapon_oak_bow: 'weaponArcoBosque',
  weapon_mystic_staff: 'gearCajadoBruma',
  weapon_runic_sword: 'gearSwordMist',
  weapon_obsidian_axe: 'toolMachadoObsidiana',
};
