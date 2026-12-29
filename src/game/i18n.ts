import { Language } from './config';
import { SeasonId } from '../time';

export interface TranslationDictionary {
  gameTitle: string;
  gameSubtitle: string;
  selectLanguage: string;
  languagePtBr: string;
  languageEn: string;
  playButton: string;
  locationName: string;
  inputXbox: string;
  inputKeyboard: string;
  langHudBadge: string;
  langHudBadgeGamepad: string;
  safeAreaHud: string;
  safeAreaLabel: string;
  npcGideonName: string;
  npcGideonTitle: string;
  titleHintXbox: string;
  titleHintKeyboard: string;
  controlsMoveXbox: string;
  controlsSprintXbox: string;
  controlsMoveKeyboard: string;
  controlsSprintKeyboard: string;
  debugAssetsSuffix: string;
  // Stage 02: Spring Farming & 12 Cards
  seasons: Record<SeasonId, string>;
  civicWeekdays: readonly [string, string, string, string, string, string, string];
  dayLabel: string;
  goldLabel: string;
  toolHoe: string;
  toolWateringCan: string;
  debugAdvanceTimeShort: string;
  debugAdvanceTimeShortXbox: string;
  debugAdvanceTimeTitle: string;
  cardsHudLabel: string;
  cardsAlbumTitle: string;
  cardsAlbumSubtitle: string;
  cardsAlbumClose: string;
  cardsUndiscovered: string;
  cardsDiscoveredToast: string;
  pickupCardPromptXbox: string;
  pickupCardPromptKeyboard: string;
  regrowBadge: string;
  daysUnit: string;
  // Stage 03: Sleep, Day Summary & Card Lore Modal
  sleepDoorPromptXbox: string;
  sleepDoorPromptKeyboard: string;
  sleepModalQuestion: string;
  sleepYes: string;
  sleepNo: string;
  sleepHintXbox: string;
  sleepHintKeyboard: string;
  daySummaryTitle: string;
  daySummaryClosedDay: string;
  daySummaryGoldEarned: string;
  daySummaryHarvests: string;
  daySummaryShippedItems: string;
  daySummaryExhaustedNote: string;
  daySummaryWakeXbox: string;
  daySummaryWakeKeyboard: string;
  cardLoreContinueXbox: string;
  cardLoreContinueKeyboard: string;
  // Stage 04: Energy, Ledger Book (Inventory 12 Slots + 12 Cards), Shipping Box, Radial Wheel & Dynamic Prompts
  energyLabel: string;
  outOfEnergyWarning: string;
  energyRestoredToast: string;
  energyFullToast: string;
  inventoryFullToast: string;
  shippingBoxPromptXbox: string;
  shippingBoxPromptKeyboard: string;
  shippingBoxEmptyToast: string;
  shippingBoxShippedLabel: string;
  shippedPendingHud: string;
  ledgerHudLabel: string;
  ledgerTitle: string;
  ledgerSubtitle: string;
  ledgerTabInventory: string;
  ledgerTabCards: string;
  inventoryEmptySlot: string;
  inventoryEmptyDesc: string;
  inventorySellPrice: string;
  inventoryEnergyRestore: string;
  inventoryCategoryTool: string;
  inventoryCategorySeed: string;
  inventoryCategoryCrop: string;
  inventoryEatAction: string;
  inventoryEquipAction: string;
  inventoryEquippedBadge: string;
  inventorySwapHint: string;
  cardRegionLabel: string;
  cardHintLabel: string;
  cardPassiveBonusLabel: string;
  card01BonusTag: string;
  radialTitle: string;
  radialHintXbox: string;
  radialHintKeyboard: string;
  // Dynamic Control Legend labels
  promptUse: string;
  promptInteract: string;
  promptLedger: string;
  promptRadial: string;
  promptSlots: string;
  promptBack: string;
  promptTabs: string;
  promptEat: string;
  promptEquip: string;
  promptNav: string;
  // Stage 05: Dialogue, Expressions, Affinity & Civic Reputation
  archetypeEmpathetic: string;
  archetypePragmatic: string;
  archetypeSarcastic: string;
  dialogueContinue: string;
  dialogueChoose: string;
  dialogueSkip: string;
  npcTalkPromptXbox: string;
  npcTalkPromptKeyboard: string;
  toastAffinityWith: string;
  toastWelcomeGift: string;
  reputationBenefactor: string;
  reputationTycoon: string;
  reputationBalanced: string;
  ledgerTabRelationships: string;
  relationshipsSubtitle: string;
  civicReputationTitle: string;
  civicProfileLabel: string;
  affinityHeartsLabel: string;
  affinityPointsUnit: string;
  npcNotMetYet: string;
  // Stage 06: Central Square, Shop, Gifting & NPCs
  locationSquareName: string;
  exitToSquarePrompt: string;
  exitToFarmPrompt: string;
  npcBartolomeuName: string;
  npcBartolomeuTitle: string;
  npcClaraName: string;
  npcClaraTitle: string;
  bakeryCounterPromptXbox: string;
  bakeryCounterPromptKeyboard: string;
  noticeBoardPromptXbox: string;
  noticeBoardPromptKeyboard: string;
  inventoryCategoryFood: string;
  shopTitle: string;
  shopSubtitle: string;
  shopTabBuy: string;
  shopTabSell: string;
  shopBuyAction: string;
  shopSellOneAction: string;
  shopSellAllAction: string;
  shopOwnedLabel: string;
  shopPriceLabel: string;
  shopNoSellableCrops: string;
  shopNotEnoughGold: string;
  shopBoughtToast: string;
  shopSoldToast: string;
  npcActionTalk: string;
  npcActionGiveGift: string;
  npcGiftAlreadyGiven: string;
  npcGiftHintXbox: string;
  npcGiftHintKeyboard: string;
  npcGiftedTodayBadge: string;
  // Stage 07: Civic Seals, Crafting Stations, Fertilizers, Decrees & Public Works
  civicSealsLabel: string;
  civicSealsShort: string;
  inventoryCategoryProcessed: string;
  inventoryCategoryFertilizer: string;
  inventoryGrowthBonus: string;
  shopDiscountBadge: string;
  daySummaryPassiveGold: string;
  stationPromptMillXbox: string;
  stationPromptMillKeyboard: string;
  stationPromptOvenXbox: string;
  stationPromptOvenKeyboard: string;
  stationPromptAlchemyXbox: string;
  stationPromptAlchemyKeyboard: string;
  stationCollectPromptXbox: string;
  stationCollectPromptKeyboard: string;
  craftingIngredientsLabel: string;
  craftingTimeLabel: string;
  craftingStartAction: string;
  craftingBusyTitle: string;
  craftingRemainingLabel: string;
  craftingMissingIngredients: string;
  craftingStartedToast: string;
  craftingCollectedToast: string;
  fertilizerAppliedToast: string;
  fertilizerAlreadyApplied: string;
  civicBoardTitle: string;
  civicBoardSubtitle: string;
  civicBoardTabDecrees: string;
  civicBoardTabWorks: string;
  civicDecreeDeliverAction: string;
  civicDecreeCompleted: string;
  civicDecreeMissingItems: string;
  civicDecreeRewardLabel: string;
  civicDecreeDeliveredToast: string;
  civicWorkBuildAction: string;
  civicWorkBuiltBadge: string;
  civicWorkNotEnoughResources: string;
  civicWorkCostLabel: string;
  civicWorkEffectLabel: string;
  civicWorkBuiltToast: string;
  ledgerCivicWorksTitle: string;
  civicWorkStatusBuilt: string;
  civicWorkStatusPending: string;
  // Stage 08A: Character Creator, 5 Romanceable NPCs, Marriage, Adoption/Family & Xbox Achievements
  creatorTitle: string;
  creatorSubtitle: string;
  creatorRowGender: string;
  creatorRowBodyType: string;
  creatorRowSkinTone: string;
  creatorRowHairStyle: string;
  creatorRowOutfitColor: string;
  creatorRowHairColor: string;
  creatorPreviewTitle: string;
  creatorPreviewHint: string;
  creatorConfirmButton: string;
  creatorHintXbox: string;
  creatorHintKeyboard: string;
  genderMale: string;
  genderFemale: string;
  genderOther: string;
  bodySlim: string;
  bodyStandard: string;
  bodySturdy: string;
  skinFair: string;
  skinWarm: string;
  skinOlive: string;
  skinDeep: string;
  hairBald: string;
  hairShort: string;
  hairLong: string;
  hairCurly: string;
  hairBun: string;
  hairSpiky: string;
  hairColorEbony: string;
  hairColorChestnut: string;
  hairColorAuburn: string;
  hairColorGolden: string;
  hairColorSilver: string;
  npcHelenaName: string;
  npcHelenaTitle: string;
  npcSilasName: string;
  npcSilasTitle: string;
  npcLiviaName: string;
  npcLiviaTitle: string;
  npcCamilaName: string;
  npcCamilaTitle: string;
  npcMateusName: string;
  npcMateusTitle: string;
  romanceEligibleTag: string;
  romanceFriendTag: string;
  romanceDatingBadge: string;
  romanceSpouseBadge: string;
  romanceAskDateAction: string;
  romanceProposeAction: string;
  romanceAdoptionAction: string;
  romanceChildAction: string;
  romanceMarriedMorningToast: string;
  cribInstallAction: string;
  cribInstalledBadge: string;
  cribNotEnoughGoldToast: string;
  cribInstalledToast: string;
  familyQuestTitle: string;
  familyQuestCompletedBadge: string;
  familyQuestRewardToast: string;
  familyQuestNeedsCribHint: string;
  ledgerTabAchievements: string;
  achievementsTitle: string;
  achievementsSubtitle: string;
  achievementUnlockedBannerLabel: string;
  achievementUnlockedTag: string;
  achievementLockedLabel: string;
  debugAffinityButton: string;
  debugAffinityToast: string;
  // Stage 08B: Church Square, 4 Shops, Gym, 6 Attributes, 5 Skills, Professions & 14-Day Family
  locationHouseName: string;
  locationChurchName: string;
  locationGymName: string;
  locationBeachName: string;
  exitToChurchPrompt: string;
  exitToGymPrompt: string;
  exitToBeachPrompt: string;
  exitToSquareSouthPrompt: string;
  exitToSquareWestPrompt: string;
  exitToSquareNorthPrompt: string;
  enterHousePromptXbox: string;
  enterHousePromptKeyboard: string;
  exitHousePrompt: string;
  enterDoorPrefixXbox: string;
  enterDoorPrefixKeyboard: string;
  exitInteriorPromptXbox: string;
  exitInteriorPromptKeyboard: string;
  exitInteriorPrompt: string;
  sleepBedPromptXbox: string;
  sleepBedPromptKeyboard: string;
  npcTenorioName: string;
  npcTenorioTitle: string;
  npcMariaHelenaName: string;
  npcMariaHelenaTitle: string;
  npcBrutoName: string;
  npcBrutoTitle: string;
  npcLucasName: string;
  npcLucasTitle: string;
  npcRafaelName: string;
  npcRafaelTitle: string;
  npcBeatrizName: string;
  npcBeatrizTitle: string;
  npcSofiaName: string;
  npcSofiaTitle: string;
  npcArthurName: string;
  npcArthurTitle: string;
  npcValentinName: string;
  npcValentinTitle: string;
  npcSamiraName: string;
  npcSamiraTitle: string;
  npcHenriqueName: string;
  npcHenriqueTitle: string;
  npcJoseliaName: string;
  npcJoseliaTitle: string;
  npcBentoName: string;
  npcBentoTitle: string;
  npcVesperaName: string;
  npcVesperaTitle: string;
  npcMarcosName: string;
  npcMarcosTitle: string;
  npcValdirName: string;
  npcValdirTitle: string;
  npcOtavioName: string;
  npcOtavioTitle: string;
  npcCeciliaName: string;
  npcCeciliaTitle: string;
  npcMarinaName: string;
  npcMarinaTitle: string;
  npcPastorJonasName: string;
  npcPastorJonasTitle: string;
  npcEsterName: string;
  npcEsterTitle: string;
  npcGabrielName: string;
  npcGabrielTitle: string;
  npcVitorName: string;
  npcVitorTitle: string;
  npcMonicaName: string;
  npcMonicaTitle: string;
  npcIsabelaName: string;
  npcIsabelaTitle: string;
  npcPedrinhoName: string;
  npcPedrinhoTitle: string;
  npcTerezaName: string;
  npcTerezaTitle: string;
  npcCauaName: string;
  npcCauaTitle: string;
  npcBiaName: string;
  npcBiaTitle: string;
  npcRaimundoName: string;
  npcRaimundoTitle: string;
  npcLuciaName: string;
  npcLuciaTitle: string;
  npcTainaName: string;
  npcTainaTitle: string;
  npcRildoName: string;
  npcRildoTitle: string;
  npcSamuelName: string;
  npcSamuelTitle: string;
  npcMatheusHenriqueName: string;
  npcMatheusHenriqueTitle: string;
  npcHeitorName: string;
  npcHeitorTitle: string;
  locationCatacombsName: string;
  locationSwampName: string;
  locationWitchCabinName: string;
  salonChairPromptXbox: string;
  salonChairPromptKeyboard: string;
  salonCharismaBuffHudBadge: string;
  tavernDartsPromptXbox: string;
  tavernDartsPromptKeyboard: string;
  tavernPoolPromptXbox: string;
  tavernPoolPromptKeyboard: string;
  tavernPokerPromptXbox: string;
  tavernPokerPromptKeyboard: string;
  arcadeShooterPromptXbox: string;
  arcadeShooterPromptKeyboard: string;
  arcadeSnakePromptXbox: string;
  arcadeSnakePromptKeyboard: string;
  arcadeBreakoutPromptXbox: string;
  arcadeBreakoutPromptKeyboard: string;
  arcadeFishingPromptXbox: string;
  arcadeFishingPromptKeyboard: string;
  arcadeRacingPromptXbox: string;
  arcadeRacingPromptKeyboard: string;
  arcadeMemoryPromptXbox: string;
  arcadeMemoryPromptKeyboard: string;
  arcadeClawPromptXbox: string;
  arcadeClawPromptKeyboard: string;
  arcadePrizePromptXbox: string;
  arcadePrizePromptKeyboard: string;
  arcadeTicketsHudLabel: string;
  shopOpenAction: string;
  shopGeneralPromptXbox: string;
  shopGeneralPromptKeyboard: string;
  shopFurniturePromptXbox: string;
  shopFurniturePromptKeyboard: string;
  shopTailorPromptXbox: string;
  shopTailorPromptKeyboard: string;
  shopBeachPromptXbox: string;
  shopBeachPromptKeyboard: string;
  shopEquippedBadge: string;
  shopOwnedBadge: string;
  shopEquipOutfitAction: string;
  shopFurnitureInstalledBadge: string;
  shopBackpackUpgradedBadge: string;
  shopCharismaDiscountNote: string;
  shopOutfitEquippedToast: string;
  shopFurnitureBoughtToast: string;
  shopBackpackUpgradedToast: string;
  inventoryCategoryBait: string;
  churchCharityAction: string;
  churchStudyAction: string;
  churchLecternPromptXbox: string;
  churchLecternPromptKeyboard: string;
  mariaTaskAction: string;
  mariaHintAction: string;
  churchTaskDoneTodayToast: string;
  gymWeightsPromptXbox: string;
  gymWeightsPromptKeyboard: string;
  gymBenchPressPromptXbox: string;
  gymBenchPressPromptKeyboard: string;
  gymPunchingBagPromptXbox: string;
  gymPunchingBagPromptKeyboard: string;
  gymMirrorPromptXbox: string;
  gymMirrorPromptKeyboard: string;
  gymRopesPromptXbox: string;
  gymRopesPromptKeyboard: string;
  gymShopPromptXbox: string;
  gymShopPromptKeyboard: string;
  gymLimitReachedToast: string;
  gymNotEnoughEnergyToast: string;
  gymWorkoutCompleteToast: string;
  gymWorkoutsHudLabel: string;
  ledgerTabCharacter: string;
  characterSubtitle: string;
  characterAttributesTitle: string;
  characterSkillsTitle: string;
  characterLevelShort: string;
  characterProfessionNone: string;
  professionModalTitle: string;
  professionModalSubtitle: string;
  professionChooseAction: string;
  professionChosenToast: string;
  debugSkillXpButton: string;
  debugSkillXpToast: string;
  familyPregnancyProgress: string;
  familyAdoptionProgress: string;
  familyDay7Note: string;
  familyDay13Note: string;
  familyNeedsFurnitureShopHint: string;
  familyStartedToast: string;
  familyDaysUnitOf14: string;
  // Stage 08C: Mist Pier Fishing, Whispering Woods, Catacombs/Mines, Combat, 12/12 Cards & JSON Save/Load
  locationWoodsName: string;
  locationMinesName: string;
  locationGraveyardName: string;
  locationQuarryName: string;
  locationWaterfallName: string;
  locationSewersName: string;
  mineFloorBadge: string;
  exitToWoodsPrompt: string;
  exitFromWoodsToFarmPrompt: string;
  inventoryCategoryFish: string;
  inventoryCategoryForage: string;
  inventoryCategoryOre: string;
  inventoryCategoryDrop: string;
  fishingPromptXbox: string;
  fishingPromptKeyboard: string;
  fishingTitle: string;
  fishingHoldXbox: string;
  fishingHoldKeyboard: string;
  fishingCancelHint: string;
  fishingCaughtToast: string;
  fishingEscapedToast: string;
  fishingNeedRodToast: string;
  fishingCard10Toast: string;
  foragePromptXbox: string;
  foragePromptKeyboard: string;
  forageCollectedToast: string;
  barnHatchPromptXbox: string;
  barnHatchPromptKeyboard: string;
  minesEnterPromptXbox: string;
  minesEnterPromptKeyboard: string;
  minesUpLadderPromptXbox: string;
  minesUpLadderPromptKeyboard: string;
  minesDownLadderPromptXbox: string;
  minesDownLadderPromptKeyboard: string;
  minesElevatorPromptXbox: string;
  minesElevatorPromptKeyboard: string;
  minesVaultPromptXbox: string;
  minesVaultPromptKeyboard: string;
  minesHpLabel: string;
  minesFaintedToast: string;
  minesElevatorUnlockedToast: string;
  minesLadderRevealedToast: string;
  minesCard11Toast: string;
  minesCard12Toast: string;
  minesToolsReceivedToast: string;
  minesDefeatEnemyToast: string;
  minesNeedPickaxeToast: string;
  elevatorModalTitle: string;
  elevatorModalSubtitle: string;
  elevatorFloorLabel: string;
  elevatorLockedTag: string;
  elevatorUnlockedTag: string;
  all12CardsCompleteToast: string;
  titleContinueButton: string;
  titleNewGameButton: string;
  pauseHudButton: string;
  pauseTitle: string;
  pauseSubtitle: string;
  pauseResume: string;
  pauseSaveNow: string;
  pauseExportJson: string;
  pauseImportJson: string;
  pauseToggleLang: string;
  pauseLastSaved: string;
  pauseNeverSaved: string;
  saveSuccessToast: string;
  loadSuccessToast: string;
  loadInvalidToast: string;
  autoSaveToast: string;
  // Protagonist Name & Xbox Virtual Keyboard
  creatorRowName: string;
  creatorNamePlaceholder: string;
  creatorOpenVkbButton: string;
  creatorVkbTitle: string;
  creatorVkbHintXbox: string;
  creatorVkbHintKeyboard: string;
  creatorVkbSpace: string;
  creatorVkbDel: string;
  creatorVkbClear: string;
  creatorVkbDone: string;
  characterNameLabel: string;
  characterPronounLabel: string;
  // Stage 11: Cozy-Gothic Audio Sliders
  pauseAudioSection: string;
  pauseVolumeMaster: string;
  pauseVolumeMusic: string;
  pauseVolumeSfx: string;
  pauseSliderHintXbox: string;
  pauseSliderHintKeyboard: string;
  // Stage 11A: Axe, Pickaxe & Closed Gym Exterior
  needAxeToast: string;
  needPickaxeToast: string;
  gymDoorPromptXbox: string;
  gymDoorPromptKeyboard: string;
  gymDoorInteriorSoonToast: string;
  // Stage 11C: 6-Slot Equipment, 24-Slot Bag, Helena Forge, World Map & 3 Expansion Blockades
  inventoryCategoryGear: string;
  ledgerTabMap: string;
  worldMapTitle: string;
  worldMapSubtitle: string;
  worldMapYouAreHere: string;
  worldMapLockedBadge: string;
  worldMapHudButton: string;
  equipPanelTitle: string;
  equipSlotHelmet: string;
  equipSlotArmor: string;
  equipSlotOutfit: string;
  equipSlotBoots: string;
  equipSlotWeapon: string;
  equipSlotAmulet: string;
  equipEmptyLabel: string;
  equipUnequipAction: string;
  equipSuccessToast: string;
  unequipSuccessToast: string;
  shopForgePromptXbox: string;
  shopForgePromptKeyboard: string;
  blockadeBridgePromptXbox: string;
  blockadeBridgePromptKeyboard: string;
  blockadeBridgeMessage: string;
  blockadeGatePromptXbox: string;
  blockadeGatePromptKeyboard: string;
  blockadeGateMessage: string;
  blockadeBoatPromptXbox: string;
  blockadeBoatPromptKeyboard: string;
  blockadeBoatMessage: string;
  // Stage 11B-1: Chest, Fireplace Cooking, Horse, Pets, Livestock, Flowers & Valley Goals
  houseChestPromptXbox: string;
  houseChestPromptKeyboard: string;
  houseChestTitle: string;
  houseChestSubtitle: string;
  houseChestBagHeading: string;
  houseChestBoxHeading: string;
  houseChestTransferAction: string;
  houseChestSwitchPane: string;
  houseChestFullToast: string;
  fireplacePromptXbox: string;
  fireplacePromptKeyboard: string;
  fireplaceTitle: string;
  fireplaceSubtitle: string;
  fireplaceCookButton: string;
  fireplaceCookedToast: string;
  fireplaceMissingToast: string;
  fireplaceSpeedBuffTag: string;
  stewSpeedBuffHudBadge: string;
  horseMountPromptXbox: string;
  horseMountPromptKeyboard: string;
  horseMountedHudBadge: string;
  horseDismountButton: string;
  horseMountedToast: string;
  horseDismountedToast: string;
  horseNoIndoorsToast: string;
  petEnergizedToast: string;
  petAlreadyPettedToast: string;
  animalCollectedToast: string;
  animalAlreadyCollectedToast: string;
  flowerPickedToast: string;
  ledgerTabGoals: string;
  goalsTitle: string;
  goalsSubtitle: string;
  goalsDoneTag: string;
  goalsInProgressTag: string;
  // Stage 11B-2: Automation, 4 Farm Tools, Dig Spots, 5-Level Tool Upgrades & Mines Arsenal
  stationPromptFurnaceXbox: string;
  stationPromptFurnaceKeyboard: string;
  beehiveCollectPromptXbox: string;
  beehiveCollectPromptKeyboard: string;
  beehiveStatusPromptXbox: string;
  beehiveStatusPromptKeyboard: string;
  beehiveCollectedToast: string;
  beehiveNotReadyToast: string;
  sprinklerPlacedToast: string;
  sprinklerBlockedToast: string;
  sprinklerMorningToast: string;
  scytheGrassCutToast: string;
  scytheWheatSweepToast: string;
  digSpotPromptXbox: string;
  digSpotPromptKeyboard: string;
  digSpotNeedShovelToast: string;
  digSpotFoundToast: string;
  animalFedHayToast: string;
  shopTabUpgrades: string;
  toolUpgradeButton: string;
  toolUpgradeMaxBadge: string;
  toolUpgradeSuccessToast: string;
  toolUpgradeMissingToast: string;
  toolUpgradeCurrentLabel: string;
  toolUpgradeNextLabel: string;
  toolUpgradeCostLabel: string;
  bombPlacedToast: string;
  bombOnlyMinesToast: string;
  warHammerStunToast: string;
  mistStaffCastToast: string;
  magnetRingHudBadge: string;
}

export const DICTIONARY: Record<Language, TranslationDictionary> = {
  'pt-BR': {
    gameTitle: 'Aventura Mágica na Fazenda',
    gameSubtitle: 'Raízes antigas, névoa serena e magia adormecida.',
    selectLanguage: 'Escolha o idioma',
    languagePtBr: 'Português (BR)',
    languageEn: 'English',
    playButton: 'Jogar',
    locationName: 'Fazenda Raiz-Funda',
    inputXbox: 'Controle Xbox',
    inputKeyboard: 'Teclado',
    langHudBadge: '[L] PT-BR',
    langHudBadgeGamepad: '[View] PT-BR',
    safeAreaHud: '[F1] Safe Area',
    safeAreaLabel: '90% TITLE-SAFE (576×324)',
    npcGideonName: 'Gideão',
    npcGideonTitle: 'Guardião do Portão Leste',
    titleHintXbox: 'D-Pad / LS: Navegar  ·  [A]: Confirmar  ·  [View]: Idioma',
    titleHintKeyboard: 'WASD / Setas: Navegar  ·  Enter / Espaço: Confirmar  ·  [L]: Idioma',
    controlsMoveXbox: 'LS / D-Pad: Mover',
    controlsSprintXbox: 'RT: Correr',
    controlsMoveKeyboard: 'WASD / Setas: Mover',
    controlsSprintKeyboard: 'Shift: Correr',
    debugAssetsSuffix: 'OK',
    seasons: {
      spring: 'Primavera',
      summer: 'Verão',
      autumn: 'Outono',
      winter: 'Inverno',
    },
    civicWeekdays: [
      'Dia da Prefeitura',
      'Dia do Foguista',
      'Dia do Boticário',
      'Dia da Feira Livre',
      'Dia do Arquivo',
      'Dia da Colheita',
      'Dia das Sombras',
    ],
    dayLabel: 'Dia',
    goldLabel: 'Ouro',
    toolHoe: 'Enxada',
    toolWateringCan: 'Regador',
    debugAdvanceTimeShort: '[T] +2h',
    debugAdvanceTimeShortXbox: '[Menu] +2h',
    debugAdvanceTimeTitle: 'Acelerar Relógio (+2 horas · Teste)',
    cardsHudLabel: 'Cartas',
    cardsAlbumTitle: 'Álbum das 12 Cartas',
    cardsAlbumSubtitle: 'A Lenda de Alistair Vane · Relíquias arcanas de Cinzaverde.',
    cardsAlbumClose: 'Fechar',
    cardsUndiscovered: 'Carta Selada',
    cardsDiscoveredToast: 'Nova Carta Descoberta',
    pickupCardPromptXbox: '[A] Pegar Carta',
    pickupCardPromptKeyboard: '[E] Pegar Carta',
    regrowBadge: 'Rebrota',
    daysUnit: 'd',
    sleepDoorPromptXbox: '[A] Dormir',
    sleepDoorPromptKeyboard: '[E] Dormir',
    sleepModalQuestion: 'Dormir e encerrar o dia?',
    sleepYes: 'Sim',
    sleepNo: 'Não',
    sleepHintXbox: 'D-Pad / LS: Escolher  ·  [A]: Confirmar  ·  [B]: Cancelar',
    sleepHintKeyboard: 'Setas / AD: Escolher  ·  Enter: Confirmar  ·  Esc: Cancelar',
    daySummaryTitle: 'Balanço do Dia',
    daySummaryClosedDay: 'Dia Encerrado',
    daySummaryGoldEarned: 'Lucro da Caixa de Embarque',
    daySummaryHarvests: 'Total de colheitas do dia',
    daySummaryShippedItems: 'Safras embarcadas',
    daySummaryExhaustedNote: 'Você adormeceu de exaustão às 02:00.',
    daySummaryWakeXbox: '[A] Acordar (06:00)',
    daySummaryWakeKeyboard: '[Enter] Acordar (06:00)',
    cardLoreContinueXbox: '[A] Guardar no Álbum',
    cardLoreContinueKeyboard: '[Enter] Guardar no Álbum',
    energyLabel: 'Energia',
    outOfEnergyWarning: 'Sem energia! Coma algo ou durma.',
    energyRestoredToast: 'Energia',
    energyFullToast: 'Energia já está cheia!',
    inventoryFullToast: 'Inventário cheio!',
    shippingBoxPromptXbox: '[A] Caixa de Embarque',
    shippingBoxPromptKeyboard: '[E] Caixa de Embarque',
    shippingBoxEmptyToast: 'Sem colheitas para embarcar.',
    shippingBoxShippedLabel: 'Embarcado',
    shippedPendingHud: 'Embarcado',
    ledgerHudLabel: 'Mochila',
    ledgerTitle: 'Mochila',
    ledgerSubtitle: 'Inventário, Equipamentos, Mapa e a Lenda de Alistair Vane',
    ledgerTabInventory: 'Mochila',
    ledgerTabCards: 'Álbum das 12 Cartas',
    inventoryEmptySlot: 'Espaço Vazio',
    inventoryEmptyDesc: 'Colha safras na Fazenda Raiz-Funda para guardar, comer ou vender na Caixa de Embarque.',
    inventorySellPrice: 'Valor de venda',
    inventoryEnergyRestore: 'Restaura energia',
    inventoryCategoryTool: 'Ferramenta',
    inventoryCategorySeed: 'Semente',
    inventoryCategoryCrop: 'Safra Comestível',
    inventoryEatAction: 'Comer',
    inventoryEquipAction: 'Equipar na Barra',
    inventoryEquippedBadge: 'Na Barra Rápida',
    inventorySwapHint: 'Troca com o slot ativo da Barra Rápida',
    cardRegionLabel: 'Região',
    cardHintLabel: 'Pista',
    cardPassiveBonusLabel: 'Bônus Passivo',
    card01BonusTag: '+10% Carta #01',
    radialTitle: 'Roda de Ferramentas',
    radialHintXbox: 'Incline LS e solte [LT] para equipar',
    radialHintKeyboard: 'Aponte com o Mouse e solte [Q] para equipar',
    promptUse: 'Usar',
    promptInteract: 'Colher / Interagir',
    promptLedger: 'Mochila',
    promptRadial: 'Roda',
    promptSlots: 'Barra',
    promptBack: 'Fechar',
    promptTabs: 'Abas',
    promptEat: 'Comer',
    promptEquip: 'Equipar',
    promptNav: 'Navegar',
    archetypeEmpathetic: 'Empático',
    archetypePragmatic: 'Pragmático',
    archetypeSarcastic: 'Sarcástico',
    dialogueContinue: 'Continuar',
    dialogueChoose: 'Escolher',
    dialogueSkip: 'Completar',
    npcTalkPromptXbox: '[A] Conversar',
    npcTalkPromptKeyboard: '[E] Conversar',
    toastAffinityWith: 'Afinidade com',
    toastWelcomeGift: 'Recebido',
    reputationBenefactor: 'Benfeitor',
    reputationTycoon: 'Magnata',
    reputationBalanced: 'Equilibrado',
    ledgerTabRelationships: 'Relações',
    relationshipsSubtitle: 'Vínculos de afinidade em Raiz-Funda e reputação cívica em Cinzaverde.',
    civicReputationTitle: 'Reputação Cívica',
    civicProfileLabel: 'Perfil Atual',
    affinityHeartsLabel: 'Afinidade',
    affinityPointsUnit: 'pts',
    npcNotMetYet: 'Ainda não conhecido',
    locationSquareName: 'Praça Central de Cinzaverde',
    exitToSquarePrompt: '→ Praça Central',
    exitToFarmPrompt: '← Fazenda Raiz-Funda',
    npcBartolomeuName: 'Prefeito Bartolomeu',
    npcBartolomeuTitle: 'Prefeito de Cinzaverde',
    npcClaraName: 'Dona Clara',
    npcClaraTitle: 'Padeira da Praça Central',
    bakeryCounterPromptXbox: '[A] Padaria & Sementes',
    bakeryCounterPromptKeyboard: '[E] Padaria & Sementes',
    noticeBoardPromptXbox: '[A] Mural de Avisos',
    noticeBoardPromptKeyboard: '[E] Mural de Avisos',
    inventoryCategoryFood: 'Alimento Assado',
    shopTitle: 'Padaria & Empório de Sementes',
    shopSubtitle: 'Dona Clara Moinho · Sementes de Primavera e pães quentes.',
    shopTabBuy: 'Comprar',
    shopTabSell: 'Vender Colheitas',
    shopBuyAction: 'Comprar',
    shopSellOneAction: 'Vender 1',
    shopSellAllAction: 'Vender Tudo',
    shopOwnedLabel: 'Na bolsa',
    shopPriceLabel: 'Preço',
    shopNoSellableCrops: 'Você não possui colheitas no inventário para vender.',
    shopNotEnoughGold: 'Moedas insuficientes!',
    shopBoughtToast: 'Comprado',
    shopSoldToast: 'Vendido',
    npcActionTalk: 'Conversar',
    npcActionGiveGift: 'Dar Presente',
    npcGiftAlreadyGiven: 'já recebeu um presente hoje.',
    npcGiftHintXbox: '[A] Conversar · [X] Presentear',
    npcGiftHintKeyboard: '[E] Conversar · [X] Presentear',
    npcGiftedTodayBadge: 'Presenteado hoje',
    civicSealsLabel: 'Selos Cívicos',
    civicSealsShort: 'Selos',
    inventoryCategoryProcessed: 'Item Processado',
    inventoryCategoryFertilizer: 'Fertilizante',
    inventoryGrowthBonus: 'Acelera crescimento',
    shopDiscountBadge: '-15% Padaria Restaurada',
    daySummaryPassiveGold: 'Renda da Destilaria da Névoa',
    stationPromptMillXbox: '[A] Moinho de Pedra',
    stationPromptMillKeyboard: '[E] Moinho de Pedra',
    stationPromptOvenXbox: '[A] Forno Rústico',
    stationPromptOvenKeyboard: '[E] Forno Rústico',
    stationPromptAlchemyXbox: '[A] Mesa Alquímica',
    stationPromptAlchemyKeyboard: '[E] Mesa Alquímica',
    stationCollectPromptXbox: '[A] Coletar Pronto',
    stationCollectPromptKeyboard: '[E] Coletar Pronto',
    craftingIngredientsLabel: 'Ingredientes',
    craftingTimeLabel: 'Tempo',
    craftingStartAction: 'Produzir',
    craftingBusyTitle: 'Em Processamento',
    craftingRemainingLabel: 'Restante',
    craftingMissingIngredients: 'Ingredientes insuficientes',
    craftingStartedToast: 'Produção iniciada',
    craftingCollectedToast: 'Coletado',
    fertilizerAppliedToast: 'Solo adubado',
    fertilizerAlreadyApplied: 'Este solo já está fertilizado.',
    civicBoardTitle: 'Mural de Decretos & Obras Cívicas',
    civicBoardSubtitle: 'Prefeitura de Cinzaverde · Missões municipais e reconstrução da vila.',
    civicBoardTabDecrees: 'Decretos da Prefeitura',
    civicBoardTabWorks: 'Obras Cívicas',
    civicDecreeDeliverAction: 'Entregar Decreto',
    civicDecreeCompleted: 'Cumprido',
    civicDecreeMissingItems: 'Itens insuficientes',
    civicDecreeRewardLabel: 'Recompensa',
    civicDecreeDeliveredToast: 'Decreto cumprido',
    civicWorkBuildAction: 'Autorizar Obra',
    civicWorkBuiltBadge: 'Concluída',
    civicWorkNotEnoughResources: 'Moedas ou Selos Cívicos insuficientes',
    civicWorkCostLabel: 'Custo',
    civicWorkEffectLabel: 'Efeito',
    civicWorkBuiltToast: 'Obra concluída',
    ledgerCivicWorksTitle: 'Obras Cívicas de Cinzaverde',
    civicWorkStatusBuilt: 'Concluída',
    civicWorkStatusPending: 'Pendente',
    creatorTitle: 'Criação de Personagem',
    creatorSubtitle: 'Personalize o herdeiro da Fazenda Raiz-Funda antes de cruzar os portões.',
    creatorRowGender: 'Sexo / Gênero',
    creatorRowBodyType: 'Tipo de Corpo',
    creatorRowSkinTone: 'Tom de Pele',
    creatorRowHairStyle: 'Estilo de Cabelo',
    creatorRowOutfitColor: 'Cor do Traje Inicial',
    creatorRowHairColor: 'Cor do Chapéu / Cabelo',
    creatorPreviewTitle: 'Prévia 3×',
    creatorPreviewHint: 'Rotação automática',
    creatorConfirmButton: 'Iniciar Jornada',
    creatorHintXbox: 'D-Pad / LS: Navegar e Trocar  ·  [A]: Iniciar Jornada  ·  [View]: Idioma',
    creatorHintKeyboard: 'WASD / Setas: Navegar e Trocar  ·  Enter: Iniciar Jornada  ·  [L]: Idioma',
    genderMale: 'Masculino',
    genderFemale: 'Feminino',
    genderOther: 'Outro',
    bodySlim: 'Esguio',
    bodyStandard: 'Padrão',
    bodySturdy: 'Robusto',
    skinFair: 'Clara',
    skinWarm: 'Dourada',
    skinOlive: 'Oliva',
    skinDeep: 'Ébano',
    hairBald: 'Careca',
    hairShort: 'Curto',
    hairLong: 'Longo',
    hairCurly: 'Cacheado',
    hairBun: 'Coque',
    hairSpiky: 'Espetado',
    hairColorEbony: 'Ébano',
    hairColorChestnut: 'Castanho',
    hairColorAuburn: 'Ruivo',
    hairColorGolden: 'Dourado',
    hairColorSilver: 'Prateado',
    npcHelenaName: 'Helena Ferro-Frio',
    npcHelenaTitle: 'Ferreira de Cinzaverde',
    npcSilasName: 'Dr. Silas Orvalho',
    npcSilasTitle: 'Boticário da Orla Norte',
    npcLiviaName: 'Irmã Lívia',
    npcLiviaTitle: 'Guardiã do Coreto',
    npcCamilaName: 'Camila Ritmo',
    npcCamilaTitle: 'Instrutora da Praça',
    npcMateusName: 'Mateus das Docas',
    npcMateusTitle: 'Carpinteiro Naval',
    romanceEligibleTag: 'Elegível p/ Romance',
    romanceFriendTag: 'Amizade',
    romanceDatingBadge: 'Namorando',
    romanceSpouseBadge: 'Cônjuge',
    romanceAskDateAction: 'Pedir em Namoro',
    romanceProposeAction: 'Pedir em Casamento',
    romanceAdoptionAction: 'Iniciar Processo de Adoção',
    romanceChildAction: 'Ter um Filho (ou Adotar)',
    romanceMarriedMorningToast: 'Café preparado com carinho! +15 Energia matinal',
    cribInstallAction: 'Preparar Quarto / Instalar Berço (300 Ouro)',
    cribInstalledBadge: 'Berço Instalado',
    cribNotEnoughGoldToast: 'Você precisa de 300 Moedas para instalar o berço.',
    cribInstalledToast: 'Quarto preparado! O berço foi instalado em casa.',
    familyQuestTitle: 'Nova Geração em Cinzaverde',
    familyQuestCompletedBadge: 'Família Completa · Nova Geração',
    familyQuestRewardToast: '+500 Ouro · +2 Selos Cívicos · +10 Energia Máx.!',
    familyQuestNeedsCribHint: 'Instale o Berço na porta de casa (300 Ouro) para iniciar.',
    ledgerTabAchievements: 'Conquistas',
    achievementsTitle: 'Conquistas Xbox',
    achievementsSubtitle: 'Marcos da sua jornada em Raiz-Funda e Cinzaverde.',
    achievementUnlockedBannerLabel: 'Conquista Desbloqueada',
    achievementUnlockedTag: 'Desbloqueada',
    achievementLockedLabel: 'Bloqueada',
    debugAffinityButton: '[F2] +200 Afinidade NPC Próximo',
    debugAffinityToast: 'Debug +200 Afinidade',
    locationHouseName: 'Casa da Fazenda Raiz-Funda',
    locationChurchName: 'Praça da Igreja',
    locationGymName: 'Academia Ferro & Vigor',
    locationBeachName: 'Praia & Cais de Cinzaverde',
    exitToChurchPrompt: '↑ Praça da Igreja',
    exitToGymPrompt: '→ Academia Ferro & Vigor',
    exitToBeachPrompt: '↓ Praia & Cais',
    exitToSquareSouthPrompt: '↓ Praça Central',
    exitToSquareWestPrompt: '← Praça Central',
    exitToSquareNorthPrompt: '↑ Praça Central',
    enterHousePromptXbox: '[A] Entrar na Casa',
    enterHousePromptKeyboard: '[E] Entrar na Casa',
    exitHousePrompt: '↓ Sair para a Fazenda',
    enterDoorPrefixXbox: '[A] Entrar:',
    enterDoorPrefixKeyboard: '[E] Entrar:',
    exitInteriorPromptXbox: '[A] Sair',
    exitInteriorPromptKeyboard: '[E] Sair',
    exitInteriorPrompt: '↓ Sair',
    sleepBedPromptXbox: '[A] Dormir na Cama',
    sleepBedPromptKeyboard: '[E] Dormir na Cama',
    npcTenorioName: 'Padre Tenório',
    npcTenorioTitle: 'Pároco da Capela Antiga',
    npcMariaHelenaName: 'Beata Maria Helena',
    npcMariaHelenaTitle: 'Zeladora do Adro',
    npcBrutoName: 'Mestre Bruto Valente',
    npcBrutoTitle: 'Mestre da Academia',
    npcLucasName: 'Lucas Vento-Sul',
    npcLucasTitle: 'Mercador da Loja Geral',
    npcRafaelName: 'Rafael Lenha-Forte',
    npcRafaelTitle: 'Marceneiro & Decoração',
    npcBeatrizName: 'Beatriz Agulha-Dourada',
    npcBeatrizTitle: 'Mestra Alfaiate · Gêmea de Mônica',
    npcSofiaName: 'Sofia Maré-Alta',
    npcSofiaTitle: 'Comerciante do Cais',
    npcArthurName: 'Arthur Sombrio',
    npcArthurTitle: 'Cronista do Adro',
    npcValentinName: 'Valentin Pincel-Fino',
    npcValentinTitle: 'Pintor & Cabeleireiro do Ateliê',
    npcSamiraName: 'Samira Brilho-da-Bruma',
    npcSamiraTitle: 'Cabeleireira & Dona do Salão',
    npcHenriqueName: 'Dr. Zenon Arquimedes',
    npcHenriqueTitle: 'Médico Pesquisador da Clínica',
    npcJoseliaName: 'Enfermeira Josélia Fernandes',
    npcJoseliaTitle: 'Enfermeira Chefe · Clínica Médica',
    npcBentoName: 'Sr. Bento Relojoeiro',
    npcBentoTitle: 'Relojoeiro da Praça',
    npcVesperaName: 'Bruxa Vespera',
    npcVesperaTitle: 'Herbalista do Pântano',
    npcMarcosName: 'Engenheiro Marcos',
    npcMarcosTitle: 'Engenheiro & Construtor de Cinzaverde',
    npcValdirName: 'Irmão Valdir',
    npcValdirTitle: 'Panfleteiro da Praça · Igreja Evangélica',
    npcOtavioName: 'Seu Otávio Alencar',
    npcOtavioTitle: 'Marceneiro Aposentado · Família Alencar',
    npcCeciliaName: 'Dona Cecília Alencar',
    npcCeciliaTitle: 'Bordadeira & Doceira · Família Alencar',
    npcMarinaName: 'Marina Alencar',
    npcMarinaTitle: 'Botânica & Fotógrafa da Bruma',
    npcPastorJonasName: 'Pastor Jonas Nogueira',
    npcPastorJonasTitle: 'Pastor da Igreja Evangélica',
    npcEsterName: 'Ester Nogueira',
    npcEsterTitle: 'Professora de Cinzaverde',
    npcGabrielName: 'Gabriel Nogueira',
    npcGabrielTitle: 'Músico Acústico & Luthier',
    npcVitorName: 'Vitor Vasconcelos',
    npcVitorTitle: 'Contador Municipal · Largo do Relógio',
    npcMonicaName: 'Mônica Vasconcelos',
    npcMonicaTitle: 'Colecionadora de Antiguidades · Gêmea de Beatriz',
    npcIsabelaName: 'Isabela Vasconcelos',
    npcIsabelaTitle: 'Escritora de Romances Góticos',
    npcPedrinhoName: 'João Pedro Vasconcelos',
    npcPedrinhoTitle: 'Fã de Fliperama (8 anos)',
    npcTerezaName: 'Dona Tereza Ferraz',
    npcTerezaTitle: 'Geóloga Veterana da Pedreira',
    npcCauaName: 'Cauã Ferraz',
    npcCauaTitle: 'Guia de Trilhas & Protetor da Fauna',
    npcBiaName: 'Bia Ferraz',
    npcBiaTitle: 'Amiga dos Animais (7 anos)',
    npcRaimundoName: 'Seu Raimundo Moreira',
    npcRaimundoTitle: 'Pescador Veterano do Cais',
    npcLuciaName: 'Dona Lúcia Moreira',
    npcLuciaTitle: 'Artesã de Cerâmica & Redes',
    npcTainaName: 'Tainá Moreira',
    npcTainaTitle: 'Bióloga Marinha · Vila do Cais',
    npcRildoName: 'Rildo Fernandes',
    npcRildoTitle: 'Professor de Informática EAD · Família Fernandes',
    npcSamuelName: 'Samuel Fernandes',
    npcSamuelTitle: 'Adolescente Gamer (13 anos) · Fliperama',
    npcMatheusHenriqueName: 'Matheus Henrique Fernandes',
    npcMatheusHenriqueTitle: 'Futuro Doutor (7 anos) · Família Fernandes',
    npcHeitorName: 'Prof. Heitor',
    npcHeitorTitle: 'Arqueólogo · Curador do Museu',
    locationCatacombsName: 'Catacumbas de Cinzaverde',
    locationSwampName: 'Pântano da Bruma',
    locationWitchCabinName: 'Cabana da Bruxa Vespera',
    salonChairPromptXbox: '[A] Cadeira de Beleza (Cabelo & +5 Carisma)',
    salonChairPromptKeyboard: '[E] Cadeira de Beleza (Cabelo & +5 Carisma)',
    salonCharismaBuffHudBadge: '+5 Carisma (Salão)',
    tavernDartsPromptXbox: '[A] Jogar Dardos (20g)',
    tavernDartsPromptKeyboard: '[E] Jogar Dardos (20g)',
    tavernPoolPromptXbox: '[A] Jogar Sinuca / Bilhar (30g)',
    tavernPoolPromptKeyboard: '[E] Jogar Sinuca / Bilhar (30g)',
    tavernPokerPromptXbox: '[A] Jogar Pôquer de Cinzaverde (25g)',
    tavernPokerPromptKeyboard: '[E] Jogar Pôquer de Cinzaverde (25g)',
    arcadeShooterPromptXbox: '[A] Chuva de Meteoros (1g)',
    arcadeShooterPromptKeyboard: '[E] Chuva de Meteoros (1g)',
    arcadeSnakePromptXbox: '[A] Cobra da Bruma (1g)',
    arcadeSnakePromptKeyboard: '[E] Cobra da Bruma (1g)',
    arcadeBreakoutPromptXbox: '[A] Quebra-Blocos Arcano (1g)',
    arcadeBreakoutPromptKeyboard: '[E] Quebra-Blocos Arcano (1g)',
    arcadeFishingPromptXbox: '[A] Pesca Relâmpago (1g)',
    arcadeFishingPromptKeyboard: '[E] Pesca Relâmpago (1g)',
    arcadeRacingPromptXbox: '[A] Corrida de Carroças (1g)',
    arcadeRacingPromptKeyboard: '[E] Corrida de Carroças (1g)',
    arcadeMemoryPromptXbox: '[A] Memória das Runas (1g)',
    arcadeMemoryPromptKeyboard: '[E] Memória das Runas (1g)',
    arcadeClawPromptXbox: '[A] Garra de Esferas — 20 Pelúcias (1g)',
    arcadeClawPromptKeyboard: '[E] Garra de Esferas — 20 Pelúcias (1g)',
    arcadePrizePromptXbox: '[A] Balcão de Prêmios (Tickets)',
    arcadePrizePromptKeyboard: '[E] Balcão de Prêmios (Tickets)',
    arcadeTicketsHudLabel: 'Tickets',
    shopOpenAction: 'Abrir Loja',
    shopGeneralPromptXbox: '[A] Loja Geral',
    shopGeneralPromptKeyboard: '[E] Loja Geral',
    shopFurniturePromptXbox: '[A] Loja de Decoração',
    shopFurniturePromptKeyboard: '[E] Loja de Decoração',
    shopTailorPromptXbox: '[A] Alfaiataria',
    shopTailorPromptKeyboard: '[E] Alfaiataria',
    shopBeachPromptXbox: '[A] Loja da Praia',
    shopBeachPromptKeyboard: '[E] Loja da Praia',
    shopEquippedBadge: 'Vestindo',
    shopOwnedBadge: 'Adquirido',
    shopEquipOutfitAction: 'Vestir Traje',
    shopFurnitureInstalledBadge: 'Na Casa',
    shopBackpackUpgradedBadge: 'Capacidade Adquirida',
    shopCharismaDiscountNote: 'Desconto total aplicado',
    shopOutfitEquippedToast: 'Novo traje equipado',
    shopFurnitureBoughtToast: 'Móvel instalado dentro de casa',
    shopBackpackUpgradedToast: 'Mochila expandida!',
    inventoryCategoryBait: 'Isca de Pesca',
    churchCharityAction: 'Caridade & Oração (+1 Fé)',
    churchStudyAction: 'Estudar Manuscritos (+1 Sabedoria)',
    churchLecternPromptXbox: '[A] Atril de Manuscritos',
    churchLecternPromptKeyboard: '[E] Atril de Manuscritos',
    mariaTaskAction: 'Cuidar dos Lírios (+1 Fé)',
    mariaHintAction: 'Pedir Pista de Carta',
    churchTaskDoneTodayToast: 'Você já realizou esta atividade na capela hoje.',
    gymWeightsPromptXbox: '[A] Halteres (+25 XP Força · 15 En)',
    gymWeightsPromptKeyboard: '[E] Halteres (+25 XP Força · 15 En)',
    gymBenchPressPromptXbox: '[A] Supino (+35 XP Força · 22 En)',
    gymBenchPressPromptKeyboard: '[E] Supino (+35 XP Força · 22 En)',
    gymPunchingBagPromptXbox: '[A] Saco de Pancadas (+22 XP Força + Resist. · 18 En)',
    gymPunchingBagPromptKeyboard: '[E] Saco de Pancadas (+22 XP Força + Resist. · 18 En)',
    gymMirrorPromptXbox: '[A] Espelho (+1 Carisma · 12 En)',
    gymMirrorPromptKeyboard: '[E] Espelho (+1 Carisma · 12 En)',
    gymRopesPromptXbox: '[A] Cordas (+1 Resistência · 16 En)',
    gymRopesPromptKeyboard: '[E] Cordas (+1 Resistência · 16 En)',
    gymShopPromptXbox: '[A] Balcão da Academia (Suplementos & Cinto)',
    gymShopPromptKeyboard: '[E] Balcão da Academia (Suplementos & Cinto)',
    gymLimitReachedToast: 'Limite diário de treinos atingido! Use um Passe Extra ou descanse até amanhã.',
    gymNotEnoughEnergyToast: 'Precisa de pelo menos 15 de Energia para treinar!',
    gymWorkoutCompleteToast: 'Treino concluído',
    gymWorkoutsHudLabel: 'Treinos hoje',
    ledgerTabCharacter: 'Personagem',
    characterSubtitle: '6 Atributos treináveis e 5 Habilidades com Profissões no Nível 5.',
    characterAttributesTitle: 'Atributos do Personagem',
    characterSkillsTitle: 'Habilidades & Profissões',
    characterLevelShort: 'Nv.',
    characterProfessionNone: 'Profissão desbloqueia no Nv. 5',
    professionModalTitle: 'Escolha de Profissão — Nível 5!',
    professionModalSubtitle: 'Sua maestria atingiu o Nível 5! Escolha uma especialização permanente:',
    professionChooseAction: 'Escolher Profissão',
    professionChosenToast: 'Profissão escolhida',
    debugSkillXpButton: '[F3] +XP Habilidade (Teste Profissão)',
    debugSkillXpToast: 'Debug +100 XP Agricultura',
    familyPregnancyProgress: 'Gestação',
    familyAdoptionProgress: 'Tramitação de Adoção',
    familyDay7Note: 'O quarto em casa está cada vez mais acolhedor — já estamos na metade dos 14 dias!',
    familyDay13Note: 'Falta apenas 1 dia!! Amanhã nosso pequeno tesouro chega ao lar em Raiz-Funda!',
    familyNeedsFurnitureShopHint: 'Compre o Berço de Madeira (300 Ouro) na Loja de Decoração do Rafael.',
    familyStartedToast: 'Contagem de 14 dias iniciada! Acompanhe na aba Relações.',
    familyDaysUnitOf14: 'de 14',
    locationWoodsName: 'Bosque dos Sussurros',
    locationMinesName: 'Catacumbas Municipais',
    locationGraveyardName: 'Cemitério Antigo',
    locationQuarryName: 'Pedreira do Norte',
    locationWaterfallName: 'Cachoeira Escondida',
    locationSewersName: 'Esgotos Urbanos',
    mineFloorBadge: 'Andar',
    exitToWoodsPrompt: '↑ Bosque dos Sussurros',
    exitFromWoodsToFarmPrompt: '↓ Fazenda Raiz-Funda',
    inventoryCategoryFish: 'Peixe Fresco',
    inventoryCategoryForage: 'Coleta Silvestre',
    inventoryCategoryOre: 'Minério / Gema',
    inventoryCategoryDrop: 'Espólio das Minas',
    fishingPromptXbox: '[X] Pescar no Cais',
    fishingPromptKeyboard: '[Espaço] Pescar no Cais',
    fishingTitle: 'Pesca no Cais da Neblina',
    fishingHoldXbox: 'Segure [A] para subir a barra verde',
    fishingHoldKeyboard: 'Segure [Espaço] ou Mouse para subir a barra verde',
    fishingCancelHint: '[B] / [Esc] Recolher linha',
    fishingCaughtToast: 'Pescado',
    fishingEscapedToast: 'O peixe escapou da linha!',
    fishingNeedRodToast: 'Equipe uma Vara de Pescar (Loja da Praia) para pescar.',
    fishingCard10Toast: 'Você pescou a Carta #10 — O Navio Fantasma!',
    foragePromptXbox: '[A] Coletar',
    foragePromptKeyboard: '[E] Coletar',
    forageCollectedToast: 'Coletado',
    barnHatchPromptXbox: '[A] Entrar no Celeiro Antigo',
    barnHatchPromptKeyboard: '[E] Entrar no Celeiro Antigo',
    minesEnterPromptXbox: '[A] Descer às Minas',
    minesEnterPromptKeyboard: '[E] Descer às Minas',
    minesUpLadderPromptXbox: '[A] Subir à Fazenda',
    minesUpLadderPromptKeyboard: '[E] Subir à Fazenda',
    minesDownLadderPromptXbox: '[A] Descer Andar',
    minesDownLadderPromptKeyboard: '[E] Descer Andar',
    minesElevatorPromptXbox: '[A] Elevador das Minas',
    minesElevatorPromptKeyboard: '[E] Elevador das Minas',
    minesVaultPromptXbox: '[A] Abrir Cofre Antigo',
    minesVaultPromptKeyboard: '[E] Abrir Cofre Antigo',
    minesHpLabel: 'Vida',
    minesFaintedToast: 'Você desmaiou nas Catacumbas! Retornou à fazenda (-10% Ouro).',
    minesElevatorUnlockedToast: 'Elevador destravado para este andar!',
    minesLadderRevealedToast: 'Escada para o próximo andar revelada!',
    minesCard11Toast: 'Carta #11 (Coração de Pedra) encontrada na rocha!',
    minesCard12Toast: 'Carta #12 (Pacto Eterno) resgatada do cofre!',
    minesToolsReceivedToast: 'Picareta de Ferro e Espada Enferrujada adicionadas ao inventário!',
    minesDefeatEnemyToast: 'Derrotado',
    minesNeedPickaxeToast: 'Equipe a Picareta de Ferro para quebrar rochas.',
    elevatorModalTitle: 'Elevador das Catacumbas',
    elevatorModalSubtitle: 'Escolha o andar destravado para descer diretamente:',
    elevatorFloorLabel: 'Andar',
    elevatorLockedTag: 'Bloqueado',
    elevatorUnlockedTag: 'Destravado',
    all12CardsCompleteToast: '12/12 CARTAS COMPLETAS! Flor do Pacto Eterno desbloqueada!',
    titleContinueButton: 'Continuar Aventura',
    titleNewGameButton: 'Novo Jogo',
    pauseHudButton: '[Esc] Pausa',
    pauseTitle: 'Menu de Pausa',
    pauseSubtitle: 'Fazenda Raiz-Funda · Salve ou exporte seu progresso em JSON.',
    pauseResume: 'Continuar Jogo',
    pauseSaveNow: 'Salvar Jogo Agora',
    pauseExportJson: 'Exportar Save (.json)',
    pauseImportJson: 'Importar Save (.json)',
    pauseToggleLang: 'Idioma: Português (BR)',
    pauseLastSaved: 'Último save',
    pauseNeverSaved: 'Ainda não salvo',
    saveSuccessToast: 'Progresso salvo com sucesso!',
    loadSuccessToast: 'Aventura carregada com sucesso!',
    loadInvalidToast: 'Arquivo de save inválido ou corrompido.',
    autoSaveToast: 'Jogo salvo automaticamente ao dormir.',
    creatorRowName: 'Nome do Personagem',
    creatorNamePlaceholder: 'Digite seu nome...',
    creatorOpenVkbButton: 'Teclado',
    creatorVkbTitle: 'Teclado Virtual',
    creatorVkbHintXbox: 'D-Pad / LS: Mover  ·  [A]: Letra  ·  [X]: Apagar  ·  [Menu]: Confirmar',
    creatorVkbHintKeyboard: 'Clique / Setas + Enter: Letra  ·  [X]: Apagar  ·  [Esc]: Voltar',
    creatorVkbSpace: 'Espaço',
    creatorVkbDel: 'Apagar',
    creatorVkbClear: 'Limpar',
    creatorVkbDone: 'OK',
    characterNameLabel: 'Protagonista',
    characterPronounLabel: 'Pronomes',
    pauseAudioSection: 'Áudio Cozy-Gothic',
    pauseVolumeMaster: 'Volume Geral',
    pauseVolumeMusic: 'Música',
    pauseVolumeSfx: 'Efeitos (SFX)',
    pauseSliderHintXbox: 'D-Pad / LS [←/→]: Ajustar Volume',
    pauseSliderHintKeyboard: '[←/→] ou Arrastar: Ajustar Volume',
    needAxeToast: 'Use um Machado para cortar esta árvore!',
    needPickaxeToast: 'Use uma Picareta para quebrar esta pedra!',
    gymDoorPromptXbox: '[A] Academia Ferro & Vigor (Treinar)',
    gymDoorPromptKeyboard: '[E] Academia Ferro & Vigor (Treinar)',
    gymDoorInteriorSoonToast: 'Treino concluído na Academia!',
    inventoryCategoryGear: 'Equipamento',
    ledgerTabMap: 'Mapa',
    worldMapTitle: 'Mapa de Cinzaverde',
    worldMapSubtitle: 'Regiões exploráveis e rotas bloqueadas para futuras expansões.',
    worldMapYouAreHere: 'Você está aqui',
    worldMapLockedBadge: 'Expansão Futura (Bloqueado)',
    worldMapHudButton: '[M] Mapa',
    equipPanelTitle: 'Equipamentos (6 Slots)',
    equipSlotHelmet: 'Capacete',
    equipSlotArmor: 'Armadura',
    equipSlotOutfit: 'Traje',
    equipSlotBoots: 'Botas',
    equipSlotWeapon: 'Arma',
    equipSlotAmulet: 'Amuleto',
    equipEmptyLabel: 'Vazio',
    equipUnequipAction: 'Desequipar / Trocar Traje',
    equipSuccessToast: 'Equipado',
    unequipSuccessToast: 'Desequipado',
    shopForgePromptXbox: '[A] Forja de Armas & Armaduras',
    shopForgePromptKeyboard: '[E] Forja de Armas & Armaduras',
    blockadeBridgePromptXbox: '[A] Ler Aviso de Obra',
    blockadeBridgePromptKeyboard: '[E] Ler Aviso de Obra',
    blockadeBridgeMessage:
      'Passagem interditada para reforma — Os reparos da Ponte dependem do Fundo de Obras da Prefeitura. Pague a Taxa da Prefeitura no Quadro de Avisos para restaurar esta ponte e liberar a região!',
    blockadeGatePromptXbox: '[A] Ler Aviso de Obra',
    blockadeGatePromptKeyboard: '[E] Ler Aviso de Obra',
    blockadeGateMessage:
      'Passagem interditada para reforma — A restauração do Portão do Santuário depende do Fundo de Obras da Prefeitura. Contribua na Prefeitura para liberar a passagem!',
    blockadeBoatPromptXbox: '[A] Ler Aviso de Obra',
    blockadeBoatPromptKeyboard: '[E] Ler Aviso de Obra',
    blockadeBoatMessage:
      'Cais interditado para reforma — O conserto do ancoradouro depende do Fundo de Obras da Prefeitura. Pague a Taxa da Prefeitura para liberar a travessia!',
    houseChestPromptXbox: '[A] Abrir Baú (36 Slots)',
    houseChestPromptKeyboard: '[E] Abrir Baú (36 Slots)',
    houseChestTitle: 'Baú da Fazenda (36 Slots)',
    houseChestSubtitle: 'Guarde colheitas, flores, minérios e itens raros com segurança.',
    houseChestBagHeading: 'Mochila',
    houseChestBoxHeading: 'Baú da Casa (36)',
    houseChestTransferAction: 'Guardar / Retirar',
    houseChestSwitchPane: 'Trocar Painel',
    houseChestFullToast: 'Sem espaço disponível para transferir este item!',
    fireplacePromptXbox: '[A] Cozinhar na Lareira',
    fireplacePromptKeyboard: '[E] Cozinhar na Lareira',
    fireplaceTitle: 'Culinária Caseira na Lareira',
    fireplaceSubtitle: 'Prepare caldos, chás e ensopados quentes sobre as brasas.',
    fireplaceCookButton: 'Cozinhar',
    fireplaceCookedToast: 'Prato preparado na lareira',
    fireplaceMissingToast: 'Ingredientes insuficientes na mochila.',
    fireplaceSpeedBuffTag: '+10% Velocidade temporária',
    stewSpeedBuffHudBadge: '+10% Vel.',
    horseMountPromptXbox: '[A] Montar no Cavalo (+55% Vel.)',
    horseMountPromptKeyboard: '[E] Montar no Cavalo (+55% Vel.)',
    horseMountedHudBadge: 'Montado (+55% Vel.)',
    horseDismountButton: '[F] Desmontar',
    horseMountedToast: 'Você montou no cavalo! (+55% velocidade externa)',
    horseDismountedToast: 'Você desmontou do cavalo.',
    horseNoIndoorsToast: 'Você deixou o cavalo descansando lá fora.',
    petEnergizedToast: 'Carinho retribuído! +5 Energia',
    petAlreadyPettedToast: 'Seu bichinho já está feliz hoje!',
    animalCollectedToast: 'Coletado com carinho',
    animalAlreadyCollectedToast: 'Já cuidado e coletado hoje!',
    flowerPickedToast: 'Flor colhida (+12 XP Botânica)',
    ledgerTabGoals: 'Metas do Vale',
    goalsTitle: 'Metas do Vale de Cinzaverde',
    goalsSubtitle: 'Grandes objetivos de longo prazo da sua jornada em Raiz-Funda.',
    goalsDoneTag: 'Concluída',
    goalsInProgressTag: 'Em Progresso',
    stationPromptFurnaceXbox: '[A] Fornalha de Fundição',
    stationPromptFurnaceKeyboard: '[E] Fornalha de Fundição',
    beehiveCollectPromptXbox: '[A] Coletar Mel da Colmeia',
    beehiveCollectPromptKeyboard: '[E] Coletar Mel da Colmeia',
    beehiveStatusPromptXbox: '[A] Inspecionar Colmeia',
    beehiveStatusPromptKeyboard: '[E] Inspecionar Colmeia',
    beehiveCollectedToast: 'Mel colhido da Colmeia!',
    beehiveNotReadyToast: 'As abelhas ainda estão produzindo mel (pronto a cada 2 dias).',
    sprinklerPlacedToast: 'Aspersor instalado na lavoura! Rega automática toda manhã.',
    sprinklerBlockedToast: 'Posicione o Aspersor sobre um espaço livre da lavoura.',
    sprinklerMorningToast: 'Aspersores regaram a lavoura automaticamente!',
    scytheGrassCutToast: 'Feno colhido com a Foice (0 Energia)!',
    scytheWheatSweepToast: 'Colheita em faixa 3×1 com a Foice!',
    digSpotPromptXbox: '[X] Escavar Ponto (Pá)',
    digSpotPromptKeyboard: '[Espaço] Escavar Ponto (Pá)',
    digSpotNeedShovelToast: 'Equipe a Pá de Escavação para desenterrar este ponto!',
    digSpotFoundToast: 'Desenterrado',
    animalFedHayToast: 'Feno servido! O animal adorou!',
    shopTabUpgrades: 'Melhorar Ferramentas',
    toolUpgradeButton: 'Forjar Melhoria',
    toolUpgradeMaxBadge: 'Nível Máximo (Nv. 5)',
    toolUpgradeSuccessToast: 'Ferramenta melhorada na Forja!',
    toolUpgradeMissingToast: 'Ouro ou barras/cristais insuficientes!',
    toolUpgradeCurrentLabel: 'Atual',
    toolUpgradeNextLabel: 'Próximo Nível',
    toolUpgradeCostLabel: 'Custo da Forja',
    bombPlacedToast: 'Bomba armada! Afaste-se (1,5s)!',
    bombOnlyMinesToast: 'A Bomba das Minas só pode ser usada dentro das Catacumbas.',
    warHammerStunToast: 'Onda de choque! Inimigo atordoado!',
    mistStaffCastToast: 'Projétil da Bruma disparado!',
    magnetRingHudBadge: 'Anel Ímã',
  },
  en: {
    gameTitle: 'Magical Farm Adventure',
    gameSubtitle: 'Ancient roots, quiet mist, and slumbering magic.',
    selectLanguage: 'Choose your language',
    languagePtBr: 'Português (BR)',
    languageEn: 'English',
    playButton: 'Play',
    locationName: 'Deep-Root Farm',
    inputXbox: 'Xbox Controller',
    inputKeyboard: 'Keyboard',
    langHudBadge: '[L] EN',
    langHudBadgeGamepad: '[View] EN',
    safeAreaHud: '[F1] Safe Area',
    safeAreaLabel: '90% TITLE-SAFE (576×324)',
    npcGideonName: 'Gideon',
    npcGideonTitle: 'Watcher of the East Gate',
    titleHintXbox: 'D-Pad / LS: Navigate  ·  [A]: Confirm  ·  [View]: Language',
    titleHintKeyboard: 'WASD / Arrows: Navigate  ·  Enter / Space: Confirm  ·  [L]: Language',
    controlsMoveXbox: 'LS / D-Pad: Move',
    controlsSprintXbox: 'RT: Sprint',
    controlsMoveKeyboard: 'WASD / Arrows: Move',
    controlsSprintKeyboard: 'Shift: Sprint',
    debugAssetsSuffix: 'OK',
    seasons: {
      spring: 'Spring',
      summer: 'Summer',
      autumn: 'Autumn',
      winter: 'Winter',
    },
    civicWeekdays: [
      'Town Hall Day',
      "Stoker's Day",
      "Apothecary's Day",
      'Market Day',
      'Archive Day',
      'Harvest Day',
      'Shadow Day',
    ],
    dayLabel: 'Day',
    goldLabel: 'Gold',
    toolHoe: 'Hoe',
    toolWateringCan: 'Watering Can',
    debugAdvanceTimeShort: '[T] +2h',
    debugAdvanceTimeShortXbox: '[Menu] +2h',
    debugAdvanceTimeTitle: 'Advance Clock (+2 hours · Test)',
    cardsHudLabel: 'Cards',
    cardsAlbumTitle: '12-Card Album',
    cardsAlbumSubtitle: 'The Legend of Alistair Vane · Arcane relics of Ashgreen.',
    cardsAlbumClose: 'Close',
    cardsUndiscovered: 'Sealed Card',
    cardsDiscoveredToast: 'New Card Discovered',
    pickupCardPromptXbox: '[A] Take Card',
    pickupCardPromptKeyboard: '[E] Take Card',
    regrowBadge: 'Regrows',
    daysUnit: 'd',
    sleepDoorPromptXbox: '[A] Sleep',
    sleepDoorPromptKeyboard: '[E] Sleep',
    sleepModalQuestion: 'Sleep and end the day?',
    sleepYes: 'Yes',
    sleepNo: 'No',
    sleepHintXbox: 'D-Pad / LS: Choose  ·  [A]: Confirm  ·  [B]: Cancel',
    sleepHintKeyboard: 'Arrows / AD: Choose  ·  Enter: Confirm  ·  Esc: Cancel',
    daySummaryTitle: 'Day Summary',
    daySummaryClosedDay: 'Day Concluded',
    daySummaryGoldEarned: 'Shipping Box Profit',
    daySummaryHarvests: 'Total harvests today',
    daySummaryShippedItems: 'Crops shipped',
    daySummaryExhaustedNote: 'You fell asleep from exhaustion at 02:00.',
    daySummaryWakeXbox: '[A] Wake Up (06:00)',
    daySummaryWakeKeyboard: '[Enter] Wake Up (06:00)',
    cardLoreContinueXbox: '[A] Store in Album',
    cardLoreContinueKeyboard: '[Enter] Store in Album',
    energyLabel: 'Energy',
    outOfEnergyWarning: 'Out of energy! Eat something or sleep.',
    energyRestoredToast: 'Energy',
    energyFullToast: 'Energy is already full!',
    inventoryFullToast: 'Inventory full!',
    shippingBoxPromptXbox: '[A] Shipping Box',
    shippingBoxPromptKeyboard: '[E] Shipping Box',
    shippingBoxEmptyToast: 'No harvested crops to ship.',
    shippingBoxShippedLabel: 'Shipped',
    shippedPendingHud: 'Shipped',
    ledgerHudLabel: 'Backpack',
    ledgerTitle: 'Backpack',
    ledgerSubtitle: 'Inventory, Gear, World Map & the Legend of Alistair Vane',
    ledgerTabInventory: 'Backpack',
    ledgerTabCards: '12-Card Album',
    inventoryEmptySlot: 'Empty Slot',
    inventoryEmptyDesc: 'Harvest crops on Deep-Root Farm to keep, eat for energy, or sell in the Shipping Box.',
    inventorySellPrice: 'Sell price',
    inventoryEnergyRestore: 'Restores energy',
    inventoryCategoryTool: 'Tool',
    inventoryCategorySeed: 'Seed',
    inventoryCategoryCrop: 'Edible Harvest',
    inventoryEatAction: 'Eat',
    inventoryEquipAction: 'Equip to Hotbar',
    inventoryEquippedBadge: 'In Hotbar',
    inventorySwapHint: 'Swaps with active Quick Hotbar slot',
    cardRegionLabel: 'Region',
    cardHintLabel: 'Hint',
    cardPassiveBonusLabel: 'Passive Bonus',
    card01BonusTag: '+10% Card #01',
    radialTitle: 'Tool Wheel',
    radialHintXbox: 'Tilt LS & release [LT] to equip',
    radialHintKeyboard: 'Point Mouse & release [Q] to equip',
    promptUse: 'Use',
    promptInteract: 'Harvest / Interact',
    promptLedger: 'Backpack',
    promptRadial: 'Wheel',
    promptSlots: 'Slots',
    promptBack: 'Close',
    promptTabs: 'Tabs',
    promptEat: 'Eat',
    promptEquip: 'Equip',
    promptNav: 'Navigate',
    archetypeEmpathetic: 'Empathetic',
    archetypePragmatic: 'Pragmatic',
    archetypeSarcastic: 'Sarcastic',
    dialogueContinue: 'Continue',
    dialogueChoose: 'Choose',
    dialogueSkip: 'Complete',
    npcTalkPromptXbox: '[A] Talk',
    npcTalkPromptKeyboard: '[E] Talk',
    toastAffinityWith: 'Affinity with',
    toastWelcomeGift: 'Received',
    reputationBenefactor: 'Benefactor',
    reputationTycoon: 'Tycoon',
    reputationBalanced: 'Balanced',
    ledgerTabRelationships: 'Relationships',
    relationshipsSubtitle: 'Affinity bonds at Deep-Root Farm and civic standing in Ashgreen.',
    civicReputationTitle: 'Civic Reputation',
    civicProfileLabel: 'Current Profile',
    affinityHeartsLabel: 'Affinity',
    affinityPointsUnit: 'pts',
    npcNotMetYet: 'Not yet met',
    locationSquareName: 'Cinzaverde Square',
    exitToSquarePrompt: '→ Cinzaverde Square',
    exitToFarmPrompt: '← Deep-Root Farm',
    npcBartolomeuName: 'Mayor Bartolomeu',
    npcBartolomeuTitle: 'Mayor of Cinzaverde',
    npcClaraName: 'Dona Clara',
    npcClaraTitle: 'Baker of Cinzaverde Square',
    bakeryCounterPromptXbox: '[A] Bakery & Seeds',
    bakeryCounterPromptKeyboard: '[E] Bakery & Seeds',
    noticeBoardPromptXbox: '[A] Notice Board',
    noticeBoardPromptKeyboard: '[E] Notice Board',
    inventoryCategoryFood: 'Baked Food',
    shopTitle: 'Bakery & Seed Shop',
    shopSubtitle: 'Dona Clara Moinho · Spring seeds and hearth-warm loaves.',
    shopTabBuy: 'Buy',
    shopTabSell: 'Sell Crops',
    shopBuyAction: 'Buy',
    shopSellOneAction: 'Sell 1',
    shopSellAllAction: 'Sell All',
    shopOwnedLabel: 'In bag',
    shopPriceLabel: 'Price',
    shopNoSellableCrops: 'You have no harvested crops in your inventory to sell.',
    shopNotEnoughGold: 'Not enough gold!',
    shopBoughtToast: 'Bought',
    shopSoldToast: 'Sold',
    npcActionTalk: 'Talk',
    npcActionGiveGift: 'Give Gift',
    npcGiftAlreadyGiven: 'already received a gift today.',
    npcGiftHintXbox: '[A] Talk · [X] Give Gift',
    npcGiftHintKeyboard: '[E] Talk · [X] Give Gift',
    npcGiftedTodayBadge: 'Gifted today',
    civicSealsLabel: 'Civic Seals',
    civicSealsShort: 'Seals',
    inventoryCategoryProcessed: 'Processed Good',
    inventoryCategoryFertilizer: 'Fertilizer',
    inventoryGrowthBonus: 'Growth boost',
    shopDiscountBadge: '-15% Restored Bakery',
    daySummaryPassiveGold: 'Mist Distillery Passive Income',
    stationPromptMillXbox: '[A] Stone Mill',
    stationPromptMillKeyboard: '[E] Stone Mill',
    stationPromptOvenXbox: '[A] Rustic Oven',
    stationPromptOvenKeyboard: '[E] Rustic Oven',
    stationPromptAlchemyXbox: '[A] Alchemy Bench',
    stationPromptAlchemyKeyboard: '[E] Alchemy Bench',
    stationCollectPromptXbox: '[A] Collect Ready',
    stationCollectPromptKeyboard: '[E] Collect Ready',
    craftingIngredientsLabel: 'Ingredients',
    craftingTimeLabel: 'Time',
    craftingStartAction: 'Craft',
    craftingBusyTitle: 'Processing',
    craftingRemainingLabel: 'Remaining',
    craftingMissingIngredients: 'Missing ingredients',
    craftingStartedToast: 'Crafting started',
    craftingCollectedToast: 'Collected',
    fertilizerAppliedToast: 'Soil fertilized',
    fertilizerAlreadyApplied: 'This soil is already fertilized.',
    civicBoardTitle: 'Civic Decrees & Public Works',
    civicBoardSubtitle: 'Cinzaverde Town Hall · Municipal orders and village reconstruction.',
    civicBoardTabDecrees: 'Town Hall Decrees',
    civicBoardTabWorks: 'Civic Works',
    civicDecreeDeliverAction: 'Deliver Decree',
    civicDecreeCompleted: 'Completed',
    civicDecreeMissingItems: 'Missing items',
    civicDecreeRewardLabel: 'Reward',
    civicDecreeDeliveredToast: 'Decree fulfilled',
    civicWorkBuildAction: 'Approve Work',
    civicWorkBuiltBadge: 'Completed',
    civicWorkNotEnoughResources: 'Insufficient Gold or Civic Seals',
    civicWorkCostLabel: 'Cost',
    civicWorkEffectLabel: 'Effect',
    civicWorkBuiltToast: 'Public work completed',
    ledgerCivicWorksTitle: 'Cinzaverde Civic Works',
    civicWorkStatusBuilt: 'Completed',
    civicWorkStatusPending: 'Pending',
    creatorTitle: 'Character Creation',
    creatorSubtitle: 'Customize the heir to Deep-Root Farm before stepping through the gates.',
    creatorRowGender: 'Sex / Gender',
    creatorRowBodyType: 'Body Type',
    creatorRowSkinTone: 'Skin Tone',
    creatorRowHairStyle: 'Hair Style',
    creatorRowOutfitColor: 'Starting Outfit Color',
    creatorRowHairColor: 'Hat / Hair Color',
    creatorPreviewTitle: '3× Preview',
    creatorPreviewHint: 'Auto-rotating',
    creatorConfirmButton: 'Start Journey',
    creatorHintXbox: 'D-Pad / LS: Navigate & Cycle  ·  [A]: Start Journey  ·  [View]: Language',
    creatorHintKeyboard: 'WASD / Arrows: Navigate & Cycle  ·  Enter: Start Journey  ·  [L]: Language',
    genderMale: 'Male',
    genderFemale: 'Female',
    genderOther: 'Other',
    bodySlim: 'Slim',
    bodyStandard: 'Standard',
    bodySturdy: 'Sturdy',
    skinFair: 'Fair',
    skinWarm: 'Warm',
    skinOlive: 'Olive',
    skinDeep: 'Deep',
    hairBald: 'Bald',
    hairShort: 'Short',
    hairLong: 'Long',
    hairCurly: 'Curly',
    hairBun: 'Bun',
    hairSpiky: 'Spiky',
    hairColorEbony: 'Ebony',
    hairColorChestnut: 'Chestnut',
    hairColorAuburn: 'Auburn',
    hairColorGolden: 'Golden',
    hairColorSilver: 'Silver',
    npcHelenaName: 'Helena Cold-Iron',
    npcHelenaTitle: 'Cinzaverde Blacksmith',
    npcSilasName: 'Dr. Silas Dew',
    npcSilasTitle: 'North Edge Apothecary',
    npcLiviaName: 'Sister Livia',
    npcLiviaTitle: 'Gazebo Chronicler',
    npcCamilaName: 'Camila Rhythm',
    npcCamilaTitle: 'Square Instructor',
    npcMateusName: 'Mateus of the Docks',
    npcMateusTitle: 'Southern Shipwright',
    romanceEligibleTag: 'Romance Eligible',
    romanceFriendTag: 'Friendship',
    romanceDatingBadge: 'Dating',
    romanceSpouseBadge: 'Spouse',
    romanceAskDateAction: 'Ask to Date',
    romanceProposeAction: 'Propose Marriage',
    romanceAdoptionAction: 'Start Adoption Process',
    romanceChildAction: 'Have a Child (or Adopt)',
    romanceMarriedMorningToast: 'Caring morning breakfast! +15 Morning Energy',
    cribInstallAction: 'Prepare Room / Install Crib (300 Gold)',
    cribInstalledBadge: 'Crib Installed',
    cribNotEnoughGoldToast: 'You need 300 Gold to install the nursery crib.',
    cribInstalledToast: 'Nursery ready! The crib has been installed at home.',
    familyQuestTitle: 'New Generation in Cinzaverde',
    familyQuestCompletedBadge: 'Family Complete · New Generation',
    familyQuestRewardToast: '+500 Gold · +2 Civic Seals · +10 Max Energy!',
    familyQuestNeedsCribHint: 'Install the Crib at your house door (300 Gold) to begin.',
    ledgerTabAchievements: 'Achievements',
    achievementsTitle: 'Xbox Achievements',
    achievementsSubtitle: 'Milestones from your life across Deep-Root Farm and Cinzaverde.',
    achievementUnlockedBannerLabel: 'Achievement Unlocked',
    achievementUnlockedTag: 'Unlocked',
    achievementLockedLabel: 'Locked',
    debugAffinityButton: '[F2] +200 Nearest NPC Affinity',
    debugAffinityToast: 'Debug +200 Affinity',
    locationHouseName: 'Deep-Root Farmhouse',
    locationChurchName: 'Church Square',
    locationGymName: 'Iron & Vigor Gym',
    locationBeachName: 'Cinzaverde Beach & Pier',
    exitToChurchPrompt: '↑ Church Square',
    exitToGymPrompt: '→ Iron & Vigor Gym',
    exitToBeachPrompt: '↓ Beach & Pier',
    exitToSquareSouthPrompt: '↓ Cinzaverde Square',
    exitToSquareWestPrompt: '← Cinzaverde Square',
    exitToSquareNorthPrompt: '↑ Cinzaverde Square',
    enterHousePromptXbox: '[A] Enter Farmhouse',
    enterHousePromptKeyboard: '[E] Enter Farmhouse',
    exitHousePrompt: '↓ Exit to Farm',
    enterDoorPrefixXbox: '[A] Enter:',
    enterDoorPrefixKeyboard: '[E] Enter:',
    exitInteriorPromptXbox: '[A] Exit',
    exitInteriorPromptKeyboard: '[E] Exit',
    exitInteriorPrompt: '↓ Exit',
    sleepBedPromptXbox: '[A] Sleep in Bed',
    sleepBedPromptKeyboard: '[E] Sleep in Bed',
    npcTenorioName: 'Father Tenório',
    npcTenorioTitle: 'Ancient Chapel Pastor',
    npcMariaHelenaName: 'Devout Maria Helena',
    npcMariaHelenaTitle: 'Churchyard Keeper',
    npcBrutoName: 'Master Bruto Valente',
    npcBrutoTitle: 'Gym Strongman',
    npcLucasName: 'Lucas Southwind',
    npcLucasTitle: 'General Store Keeper',
    npcRafaelName: 'Rafael Strongwood',
    npcRafaelTitle: 'Carpenter & Decor',
    npcBeatrizName: 'Beatriz Goldneedle',
    npcBeatrizTitle: 'Master Tailor · Mônica’s Twin',
    npcSofiaName: 'Sofia Hightide',
    npcSofiaTitle: 'Pier Tackle Keeper',
    npcArthurName: 'Arthur Dusk',
    npcArthurTitle: 'Churchyard Chronicler',
    npcValentinName: 'Valentin Fine-Brush',
    npcValentinTitle: 'Atelier Painter & Stylist',
    npcSamiraName: 'Samira Mist-Glow',
    npcSamiraTitle: 'Stylist & Salon Owner',
    npcHenriqueName: 'Dr. Zenon Arquimedes',
    npcHenriqueTitle: 'Clinic Research Physician',
    npcJoseliaName: 'Nurse Josélia Fernandes',
    npcJoseliaTitle: 'Head Nurse · Medical Clinic',
    npcBentoName: 'Mr. Bento the Clockmaker',
    npcBentoTitle: 'Square Clockmaker',
    npcVesperaName: 'Witch Vespera',
    npcVesperaTitle: 'Swamp Herbalist',
    npcMarcosName: 'Engineer Marcos',
    npcMarcosTitle: 'Cinzaverde Engineer & Builder',
    npcValdirName: 'Brother Valdir',
    npcValdirTitle: 'Square Pamphleteer · Evangelical Church',
    npcOtavioName: 'Mr. Otávio Alencar',
    npcOtavioTitle: 'Retired Carpenter · Alencar Family',
    npcCeciliaName: 'Mrs. Cecília Alencar',
    npcCeciliaTitle: 'Embroiderer & Jam Maker · Alencar Family',
    npcMarinaName: 'Marina Alencar',
    npcMarinaTitle: 'Mist Botanist & Photographer',
    npcPastorJonasName: 'Pastor Jonas Nogueira',
    npcPastorJonasTitle: 'Evangelical Church Pastor',
    npcEsterName: 'Ester Nogueira',
    npcEsterTitle: 'Cinzaverde Schoolteacher',
    npcGabrielName: 'Gabriel Nogueira',
    npcGabrielTitle: 'Acoustic Musician & Luthier',
    npcVitorName: 'Vitor Vasconcelos',
    npcVitorTitle: 'Municipal Accountant · Clock Square',
    npcMonicaName: 'Mônica Vasconcelos',
    npcMonicaTitle: 'Antiques Collector · Beatriz’s Twin',
    npcIsabelaName: 'Isabela Vasconcelos',
    npcIsabelaTitle: 'Gothic Romance Novelist',
    npcPedrinhoName: 'João Pedro Vasconcelos',
    npcPedrinhoTitle: 'Arcade Fan (8 yrs)',
    npcTerezaName: 'Mrs. Tereza Ferraz',
    npcTerezaTitle: 'Veteran Quarry Geologist',
    npcCauaName: 'Cauã Ferraz',
    npcCauaTitle: 'Trail Guide & Wildlife Protector',
    npcBiaName: 'Bia Ferraz',
    npcBiaTitle: 'Animal Friend (7 yrs)',
    npcRaimundoName: 'Mr. Raimundo Moreira',
    npcRaimundoTitle: 'Veteran Pier Fisherman',
    npcLuciaName: 'Mrs. Lúcia Moreira',
    npcLuciaTitle: 'Ceramics & Net Artisan',
    npcTainaName: 'Tainá Moreira',
    npcTainaTitle: 'Marine Biologist · Pier Village',
    npcRildoName: 'Rildo Fernandes',
    npcRildoTitle: 'Remote IT Teacher · Fernandes Family',
    npcSamuelName: 'Samuel Fernandes',
    npcSamuelTitle: 'Teen Gamer (13 yrs) · Arcade',
    npcMatheusHenriqueName: 'Matheus Henrique Fernandes',
    npcMatheusHenriqueTitle: 'Future Doctor (7 yrs) · Fernandes Family',
    npcHeitorName: 'Prof. Heitor',
    npcHeitorTitle: 'Archaeologist · Museum Curator',
    locationCatacombsName: 'Cinzaverde Catacombs',
    locationSwampName: 'Mist Swamp',
    locationWitchCabinName: "Witch Vespera's Cabin",
    salonChairPromptXbox: '[A] Styling Chair (Hair & +5 Charisma)',
    salonChairPromptKeyboard: '[E] Styling Chair (Hair & +5 Charisma)',
    salonCharismaBuffHudBadge: '+5 Charisma (Salon)',
    tavernDartsPromptXbox: '[A] Play Darts (20g)',
    tavernDartsPromptKeyboard: '[E] Play Darts (20g)',
    tavernPoolPromptXbox: '[A] Play Pool / Billiards (30g)',
    tavernPoolPromptKeyboard: '[E] Play Pool / Billiards (30g)',
    tavernPokerPromptXbox: '[A] Play Cinzaverde Poker (25g)',
    tavernPokerPromptKeyboard: '[E] Play Cinzaverde Poker (25g)',
    arcadeShooterPromptXbox: '[A] Meteor Shower (1g)',
    arcadeShooterPromptKeyboard: '[E] Meteor Shower (1g)',
    arcadeSnakePromptXbox: '[A] Mist Serpent (1g)',
    arcadeSnakePromptKeyboard: '[E] Mist Serpent (1g)',
    arcadeBreakoutPromptXbox: '[A] Arcane Breakout (1g)',
    arcadeBreakoutPromptKeyboard: '[E] Arcane Breakout (1g)',
    arcadeFishingPromptXbox: '[A] Lightning Fishing (1g)',
    arcadeFishingPromptKeyboard: '[E] Lightning Fishing (1g)',
    arcadeRacingPromptXbox: '[A] Wagon Rush (1g)',
    arcadeRacingPromptKeyboard: '[E] Wagon Rush (1g)',
    arcadeMemoryPromptXbox: '[A] Rune Memory (1g)',
    arcadeMemoryPromptKeyboard: '[E] Rune Memory (1g)',
    arcadeClawPromptXbox: '[A] Capsule Claw — 20 Plushies (1g)',
    arcadeClawPromptKeyboard: '[E] Capsule Claw — 20 Plushies (1g)',
    arcadePrizePromptXbox: '[A] Prize Counter (Tickets)',
    arcadePrizePromptKeyboard: '[E] Prize Counter (Tickets)',
    arcadeTicketsHudLabel: 'Tickets',
    shopOpenAction: 'Open Shop',
    shopGeneralPromptXbox: '[A] General Store',
    shopGeneralPromptKeyboard: '[E] General Store',
    shopFurniturePromptXbox: '[A] Furniture Shop',
    shopFurniturePromptKeyboard: '[E] Furniture Shop',
    shopTailorPromptXbox: '[A] Tailor Shop',
    shopTailorPromptKeyboard: '[E] Tailor Shop',
    shopBeachPromptXbox: '[A] Beach Shop',
    shopBeachPromptKeyboard: '[E] Beach Shop',
    shopEquippedBadge: 'Wearing',
    shopOwnedBadge: 'Owned',
    shopEquipOutfitAction: 'Wear Outfit',
    shopFurnitureInstalledBadge: 'In House',
    shopBackpackUpgradedBadge: 'Owned Tier',
    shopCharismaDiscountNote: 'Total discount applied',
    shopOutfitEquippedToast: 'New outfit equipped',
    shopFurnitureBoughtToast: 'Furniture placed inside your farmhouse',
    shopBackpackUpgradedToast: 'Backpack expanded!',
    inventoryCategoryBait: 'Fishing Bait',
    churchCharityAction: 'Charity & Prayer (+1 Faith)',
    churchStudyAction: 'Study Manuscripts (+1 Wisdom)',
    churchLecternPromptXbox: '[A] Manuscript Lectern',
    churchLecternPromptKeyboard: '[E] Manuscript Lectern',
    mariaTaskAction: 'Tend Lilies (+1 Faith)',
    mariaHintAction: 'Ask for a Card Hint',
    churchTaskDoneTodayToast: 'You already completed this chapel activity today.',
    gymWeightsPromptXbox: '[A] Dumbbells (+25 STR XP · 15 En)',
    gymWeightsPromptKeyboard: '[E] Dumbbells (+25 STR XP · 15 En)',
    gymBenchPressPromptXbox: '[A] Bench Press (+35 STR XP · 22 En)',
    gymBenchPressPromptKeyboard: '[E] Bench Press (+35 STR XP · 22 En)',
    gymPunchingBagPromptXbox: '[A] Punching Bag (+22 STR XP + Endur. · 18 En)',
    gymPunchingBagPromptKeyboard: '[E] Punching Bag (+22 STR XP + Endur. · 18 En)',
    gymMirrorPromptXbox: '[A] Mirror (+1 Charisma · 12 En)',
    gymMirrorPromptKeyboard: '[E] Mirror (+1 Charisma · 12 En)',
    gymRopesPromptXbox: '[A] Ropes (+1 Endurance · 16 En)',
    gymRopesPromptKeyboard: '[E] Ropes (+1 Endurance · 16 En)',
    gymShopPromptXbox: '[A] Gym Counter (Supplements & Gear)',
    gymShopPromptKeyboard: '[E] Gym Counter (Supplements & Gear)',
    gymLimitReachedToast: 'Daily workout limit reached! Use an Extra Pass or rest until tomorrow.',
    gymNotEnoughEnergyToast: 'Need at least 15 Energy to train!',
    gymWorkoutCompleteToast: 'Workout complete',
    gymWorkoutsHudLabel: 'Workouts today',
    ledgerTabCharacter: 'Character',
    characterSubtitle: '6 trainable Attributes and 5 Skills with Level 5 Professions.',
    characterAttributesTitle: 'Character Attributes',
    characterSkillsTitle: 'Skills & Professions',
    characterLevelShort: 'Lv.',
    characterProfessionNone: 'Profession unlocks at Lv. 5',
    professionModalTitle: 'Profession Choice — Level 5!',
    professionModalSubtitle: 'Your mastery reached Level 5! Choose a permanent specialization:',
    professionChooseAction: 'Choose Profession',
    professionChosenToast: 'Profession chosen',
    debugSkillXpButton: '[F3] +Skill XP (Test Profession)',
    debugSkillXpToast: 'Debug +100 Farming XP',
    familyPregnancyProgress: 'Pregnancy',
    familyAdoptionProgress: 'Adoption Process',
    familyDay7Note: 'Our home feels warmer every day — already halfway through the 14 days!',
    familyDay13Note: 'Only 1 day left!! Tomorrow our little treasure arrives home at Deep-Root!',
    familyNeedsFurnitureShopHint: 'Buy the Wooden Crib (300 Gold) at Rafael’s Furniture Shop.',
    familyStartedToast: '14-day countdown started! Track it in the Relationships tab.',
    familyDaysUnitOf14: 'of 14',
    locationWoodsName: 'Whispering Woods',
    locationMinesName: 'Municipal Catacombs',
    locationGraveyardName: 'Ancient Graveyard',
    locationQuarryName: 'Northern Quarry',
    locationWaterfallName: 'Hidden Waterfall',
    locationSewersName: 'Urban Sewers',
    mineFloorBadge: 'Floor',
    exitToWoodsPrompt: '↑ Whispering Woods',
    exitFromWoodsToFarmPrompt: '↓ Deep-Root Farm',
    inventoryCategoryFish: 'Fresh Fish',
    inventoryCategoryForage: 'Wild Forage',
    inventoryCategoryOre: 'Ore / Gem',
    inventoryCategoryDrop: 'Mine Drop',
    fishingPromptXbox: '[X] Fish at Mist Pier',
    fishingPromptKeyboard: '[Space] Fish at Mist Pier',
    fishingTitle: 'Mist Pier Fishing',
    fishingHoldXbox: 'Hold [A] to raise the green bar',
    fishingHoldKeyboard: 'Hold [Space] or Mouse to raise the green bar',
    fishingCancelHint: '[B] / [Esc] Reel in line',
    fishingCaughtToast: 'Caught',
    fishingEscapedToast: 'The fish slipped off the hook!',
    fishingNeedRodToast: 'Equip a Fishing Rod (Beach Shop) to fish here.',
    fishingCard10Toast: 'You reeled in Card #10 — The Ghost Ship!',
    foragePromptXbox: '[A] Forage',
    foragePromptKeyboard: '[E] Forage',
    forageCollectedToast: 'Foraged',
    barnHatchPromptXbox: '[A] Enter Ancient Barn',
    barnHatchPromptKeyboard: '[E] Enter Ancient Barn',
    minesEnterPromptXbox: '[A] Enter Catacombs',
    minesEnterPromptKeyboard: '[E] Enter Catacombs',
    minesUpLadderPromptXbox: '[A] Climb to Farm',
    minesUpLadderPromptKeyboard: '[E] Climb to Farm',
    minesDownLadderPromptXbox: '[A] Descend Floor',
    minesDownLadderPromptKeyboard: '[E] Descend Floor',
    minesElevatorPromptXbox: '[A] Mine Elevator',
    minesElevatorPromptKeyboard: '[E] Mine Elevator',
    minesVaultPromptXbox: '[A] Open Ancient Vault',
    minesVaultPromptKeyboard: '[E] Open Ancient Vault',
    minesHpLabel: 'HP',
    minesFaintedToast: 'You fainted in the Catacombs! Returned to the farm (-10% Gold).',
    minesElevatorUnlockedToast: 'Mine Elevator unlocked for this floor!',
    minesLadderRevealedToast: 'Ladder to the next floor revealed!',
    minesCard11Toast: 'Card #11 (Stone Heart) uncovered from the rock!',
    minesCard12Toast: 'Card #12 (Eternal Pact) claimed from the vault!',
    minesToolsReceivedToast: 'Iron Pickaxe and Rusty Sword added to your inventory!',
    minesDefeatEnemyToast: 'Defeated',
    minesNeedPickaxeToast: 'Equip the Iron Pickaxe to break rocks.',
    elevatorModalTitle: 'Catacombs Elevator',
    elevatorModalSubtitle: 'Select an unlocked floor to descend directly:',
    elevatorFloorLabel: 'Floor',
    elevatorLockedTag: 'Locked',
    elevatorUnlockedTag: 'Unlocked',
    all12CardsCompleteToast: '12/12 CARDS COMPLETE! Eternal Pact Flower unlocked!',
    titleContinueButton: 'Continue Adventure',
    titleNewGameButton: 'New Game',
    pauseHudButton: '[Esc] Pause',
    pauseTitle: 'Pause Menu',
    pauseSubtitle: 'Deep-Root Farm · Save or export your adventure as JSON.',
    pauseResume: 'Resume Game',
    pauseSaveNow: 'Save Game Now',
    pauseExportJson: 'Export Save (.json)',
    pauseImportJson: 'Import Save (.json)',
    pauseToggleLang: 'Language: English',
    pauseLastSaved: 'Last saved',
    pauseNeverSaved: 'Not saved yet',
    saveSuccessToast: 'Game saved successfully!',
    loadSuccessToast: 'Adventure loaded successfully!',
    loadInvalidToast: 'Invalid or corrupted save file.',
    autoSaveToast: 'Game auto-saved while sleeping.',
    creatorRowName: 'Character Name',
    creatorNamePlaceholder: 'Enter your name...',
    creatorOpenVkbButton: 'Keypad',
    creatorVkbTitle: 'Virtual Keyboard',
    creatorVkbHintXbox: 'D-Pad / LS: Move  ·  [A]: Type  ·  [X]: Delete  ·  [Menu]: Confirm',
    creatorVkbHintKeyboard: 'Click / Arrows + Enter: Type  ·  [X]: Delete  ·  [Esc]: Back',
    creatorVkbSpace: 'Space',
    creatorVkbDel: 'Del',
    creatorVkbClear: 'Clear',
    creatorVkbDone: 'OK',
    characterNameLabel: 'Protagonist',
    characterPronounLabel: 'Pronouns',
    pauseAudioSection: 'Cozy-Gothic Audio',
    pauseVolumeMaster: 'Master Volume',
    pauseVolumeMusic: 'Music',
    pauseVolumeSfx: 'Sound Effects (SFX)',
    pauseSliderHintXbox: 'D-Pad / LS [←/→]: Adjust Volume',
    pauseSliderHintKeyboard: '[←/→] or Drag: Adjust Volume',
    needAxeToast: 'Use an Axe to chop this tree!',
    needPickaxeToast: 'Use a Pickaxe to break this rock!',
    gymDoorPromptXbox: '[A] Iron & Vigor Gym (Train)',
    gymDoorPromptKeyboard: '[E] Iron & Vigor Gym (Train)',
    gymDoorInteriorSoonToast: 'Gym session complete!',
    inventoryCategoryGear: 'Equipment',
    ledgerTabMap: 'Map',
    worldMapTitle: 'Map of Cinzaverde',
    worldMapSubtitle: 'Explorable regions and sealed routes for future expansions.',
    worldMapYouAreHere: 'You are here',
    worldMapLockedBadge: 'Future Expansion (Locked)',
    worldMapHudButton: '[M] Map',
    equipPanelTitle: 'Equipment (6 Slots)',
    equipSlotHelmet: 'Helmet',
    equipSlotArmor: 'Armor',
    equipSlotOutfit: 'Outfit',
    equipSlotBoots: 'Boots',
    equipSlotWeapon: 'Weapon',
    equipSlotAmulet: 'Amulet',
    equipEmptyLabel: 'Empty',
    equipUnequipAction: 'Unequip / Cycle Outfit',
    equipSuccessToast: 'Equipped',
    unequipSuccessToast: 'Unequipped',
    shopForgePromptXbox: '[A] Weapons & Armor Forge',
    shopForgePromptKeyboard: '[E] Weapons & Armor Forge',
    blockadeBridgePromptXbox: '[A] Read Works Notice',
    blockadeBridgePromptKeyboard: '[E] Read Works Notice',
    blockadeBridgeMessage:
      'Passage closed for repair — Bridge restoration depends on the Town Hall Public Works Fund. Pay the Town Hall Tax at the Notice Board to restore this bridge and unlock the region!',
    blockadeGatePromptXbox: '[A] Read Works Notice',
    blockadeGatePromptKeyboard: '[E] Read Works Notice',
    blockadeGateMessage:
      'Passage closed for repair — Sanctuary Gate restoration depends on the Town Hall Public Works Fund. Contribute at Town Hall to unlock the passage!',
    blockadeBoatPromptXbox: '[A] Read Works Notice',
    blockadeBoatPromptKeyboard: '[E] Read Works Notice',
    blockadeBoatMessage:
      'Pier closed for repair — Mooring restoration depends on the Town Hall Public Works Fund. Pay the Town Hall Tax to open the crossing!',
    houseChestPromptXbox: '[A] Open Chest (36 Slots)',
    houseChestPromptKeyboard: '[E] Open Chest (36 Slots)',
    houseChestTitle: 'Farmhouse Storage Chest (36 Slots)',
    houseChestSubtitle: 'Safely store harvests, flowers, ores, and rare treasures.',
    houseChestBagHeading: 'Backpack',
    houseChestBoxHeading: 'House Chest (36)',
    houseChestTransferAction: 'Store / Withdraw',
    houseChestSwitchPane: 'Switch Pane',
    houseChestFullToast: 'No free space to transfer this item!',
    fireplacePromptXbox: '[A] Cook at Fireplace',
    fireplacePromptKeyboard: '[E] Cook at Fireplace',
    fireplaceTitle: 'Hearth Home Cooking',
    fireplaceSubtitle: 'Simmer warm soups, floral teas, and hearty stews over the embers.',
    fireplaceCookButton: 'Cook',
    fireplaceCookedToast: 'Prepared at the fireplace',
    fireplaceMissingToast: 'Missing ingredients in your backpack.',
    fireplaceSpeedBuffTag: '+10% Temporary Speed',
    stewSpeedBuffHudBadge: '+10% Spd',
    horseMountPromptXbox: '[A] Mount Horse (+55% Spd)',
    horseMountPromptKeyboard: '[E] Mount Horse (+55% Spd)',
    horseMountedHudBadge: 'Mounted (+55% Spd)',
    horseDismountButton: '[F] Dismount',
    horseMountedToast: 'You mounted your horse! (+55% outdoor speed)',
    horseDismountedToast: 'You dismounted your horse.',
    horseNoIndoorsToast: 'Your horse waits peacefully outside.',
    petEnergizedToast: 'Happy pet! +5 Energy',
    petAlreadyPettedToast: 'Your pet is already happy today!',
    animalCollectedToast: 'Collected with care',
    animalAlreadyCollectedToast: 'Already cared for today!',
    flowerPickedToast: 'Flower picked (+12 Botany XP)',
    ledgerTabGoals: 'Valley Goals',
    goalsTitle: 'Cinzaverde Valley Goals',
    goalsSubtitle: 'Long-term milestones guiding your life at Deep-Root Farm.',
    goalsDoneTag: 'Completed',
    goalsInProgressTag: 'In Progress',
    stationPromptFurnaceXbox: '[A] Smelting Furnace',
    stationPromptFurnaceKeyboard: '[E] Smelting Furnace',
    beehiveCollectPromptXbox: '[A] Collect Beehive Honey',
    beehiveCollectPromptKeyboard: '[E] Collect Beehive Honey',
    beehiveStatusPromptXbox: '[A] Inspect Beehive',
    beehiveStatusPromptKeyboard: '[E] Inspect Beehive',
    beehiveCollectedToast: 'Honey collected from Beehive!',
    beehiveNotReadyToast: 'Bees are still crafting honey (ready every 2 days).',
    sprinklerPlacedToast: 'Sprinkler placed! Auto-waters crops every morning.',
    sprinklerBlockedToast: 'Place the Sprinkler on an open tile inside the farm plot.',
    sprinklerMorningToast: 'Sprinklers automatically watered your crops!',
    scytheGrassCutToast: 'Hay gathered with Scythe (0 Energy)!',
    scytheWheatSweepToast: '3×1 Golden Wheat sweep with Scythe!',
    digSpotPromptXbox: '[X] Dig Spot (Shovel)',
    digSpotPromptKeyboard: '[Space] Dig Spot (Shovel)',
    digSpotNeedShovelToast: 'Equip the Excavation Shovel to dig up this spot!',
    digSpotFoundToast: 'Unearthed',
    animalFedHayToast: 'Hay fed! Your animal is delighted!',
    shopTabUpgrades: 'Upgrade Tools',
    toolUpgradeButton: 'Forge Upgrade',
    toolUpgradeMaxBadge: 'Max Level (Lv. 5)',
    toolUpgradeSuccessToast: 'Tool upgraded at the Forge!',
    toolUpgradeMissingToast: 'Not enough Gold or metal bars/crystals!',
    toolUpgradeCurrentLabel: 'Current',
    toolUpgradeNextLabel: 'Next Tier',
    toolUpgradeCostLabel: 'Forge Cost',
    bombPlacedToast: 'Bomb armed! Stand back (1.5s)!',
    bombOnlyMinesToast: 'Mine Bombs can only be placed inside the Catacombs.',
    warHammerStunToast: 'Shockwave! Enemy stunned!',
    mistStaffCastToast: 'Mist Bolt cast!',
    magnetRingHudBadge: 'Magnet Ring',
  },
};

export type TranslationKey = keyof TranslationDictionary;

export class I18nManager {
  private language: Language;
  private listeners = new Set<(lang: Language) => void>();

  constructor(initialLanguage: Language = 'pt-BR') {
    this.language = initialLanguage;
  }

  public getLanguage(): Language {
    return this.language;
  }

  public setLanguage(lang: Language): void {
    if (this.language === lang) return;
    this.language = lang;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    this.listeners.forEach((listener) => listener(lang));
  }

  public toggleLanguage(): Language {
    const next: Language = this.language === 'pt-BR' ? 'en' : 'pt-BR';
    this.setLanguage(next);
    return next;
  }

  public t<K extends TranslationKey>(key: K): TranslationDictionary[K] {
    return DICTIONARY[this.language][key];
  }

  public getDictionary(): TranslationDictionary {
    return DICTIONARY[this.language];
  }

  public subscribe(listener: (lang: Language) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
