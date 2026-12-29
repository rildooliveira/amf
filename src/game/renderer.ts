import {
  AssetKey,
  AssetManager,
  getBuildingVariantKey,
  getInteriorVariantKey,
} from '../assetManager';
import { getBlueprintById } from '../data/blueprints';
import {
  getItemPixelCanvasImage,
  ITEM_FALLBACK_PNG_MAP,
  ITEM_PNG_ASSET_MAP,
  WORLD_DROP_EXTRA_PNG_MAP,
} from '../data/itemSprites';
import { CosmeticsState, getCosmeticById } from '../cosmeticsRegistry';
import { MUSEUM_DONATIONS_CATALOG } from '../data/museum';
import { getPlushieDef, PlushieItemId } from '../data/plushies';
import type { EquipmentLoadout } from '../equipment';
import {
  getInteriorDefinition,
  InteriorDefinition,
  isFamilyInterior,
  isInteriorMap,
} from '../interiors';
import {
  composeRagnarokSheet,
  getBodyScaleX,
  getBodyScaleY,
  getCustomizedPlayerSheet,
  getRagnarokAccessoryAsset,
  getRagnarokAnchors,
  getRagnarokAssetKeys,
  getRagnarokHeldToolCellIndex,
  getTintedCitizenSheet,
  loadRagnarokAnchors,
  RAGNAROK_ASSETS_BY_GENDER,
  RAGNAROK_TOOLS_SHEET_KEY,
  type RagnarokDirection,
} from '../playerCustomizer';
import { SKIN_TONE_PALETTES } from '../characterCreator';
import { CharacterAgeGroup, NPC_CATALOG } from '../relationships';
import { TimeSnapshot } from '../time';
import type { MossGolemEntity, PlacedFarmMachine } from './automation';
import { CardCollectionSystem, WorldCardPickup } from './cards';
import {
  AmbientApparition,
  BoatSnapshot,
  BuildingLevels,
  CraftingStationSnapshot,
  Direction,
  GameState,
  MapId,
  PALETTE,
  PlacedHousePlushie,
  PlacedSprinkler,
  SCREEN,
  ToolUpgradeLevels,
  WORLD,
  WorldGroundDrop,
} from './config';
import type { ValleyProjectId } from '../data/restorationProjects';
import {
  ArableTileState,
  CROP_CATALOG,
  CropId,
  FarmingSystem,
  ITEM_CATALOG,
  ItemId,
  PlantedTreeState,
} from './farming';
import {
  DigSpotNode,
  ForageNode,
  GameMap,
  HostileCreatureEntity,
  NpcEntity,
  TallGrassNode,
  TileType,
  TownCitizenEntity,
  WildFlowerNode,
  WorldAnimalEntity,
  WorldProp,
} from './map';
import {
  ActiveMineBomb,
  getMineBiomeForFloor,
  MINE_CONFIG,
  MINE_ENEMY_CATALOG,
  MineDropEntity,
  MineEnemyEntity,
  MineFloorState,
  MineMechanismEntity,
  MineRockEntity,
  MistProjectileEntity,
  SwordSlashEffect,
} from './mines';
import { Player } from './player';

interface FogBand {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  alpha: number;
  phase: number;
}

interface Firefly {
  baseX: number;
  baseY: number;
  radiusX: number;
  radiusY: number;
  speed: number;
  phase: number;
  isRune: boolean;
}

export class Renderer {
  private static readonly HD_SCALE = 3; // 1920x1080 Full HD backing buffer (3x 640x360 logical world)

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private groundCanvas: HTMLCanvasElement;
  private groundCtx: CanvasRenderingContext2D;
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private assets: AssetManager;

  public viewW: number = SCREEN.WIDTH;
  public viewH: number = SCREEN.HEIGHT;
  private renderScale: number = Renderer.HD_SCALE;

  public camX = 0;
  public camY = 0;
  private smoothCamX = 0;
  private smoothCamY = 0;
  private lastCameraMapId = '';

  private shakeTimer = 0;
  private shakeDuration = 0.2;
  private shakeIntensity = 0;

  private fogBands: FogBand[] = [];
  private fireflies: Firefly[] = [];
  private currentRenderIsIndoor = false;
  private currentBeehiveReady = false;
  private currentBeehiveMagical = false;
  private currentLanguage: 'pt-BR' | 'en' = 'pt-BR';
  private currentEquippedArmorId: string | null = null;
  private currentEquipment: EquipmentLoadout | null = null;
  private currentBuildingLevels: BuildingLevels | null = null;
  private currentAttackCooldownRatio = 0;
  private currentCosmetics: CosmeticsState | null = null;
  private currentToolLevels: ToolUpgradeLevels | null = null;
  private currentEquippedItemId: ItemId | null = null;
  private currentPickaxeTargetRockId: string | null = null;
  private currentPlayerWorldX = 0;
  private currentPlayerWorldY = 0;
  private currentPentagramKeyUnlocked = false;
  private currentTwinsSwapped = false;
  private currentValdirAnim: {
    birraFrame: 0 | 1 | 2 | 3 | null;
    bubbleText: string | null;
    bubbleX: number;
    bubbleY: number;
    huffSteam: boolean;
  } | null = null;

  // Performance caches (eliminates per-frame createPattern, createRadialGradient, ctx.clip, and ctx.filter bottlenecks)
  private glowSpriteCache: Map<string, HTMLCanvasElement> = new Map();
  private tintedToolCache: Map<string, HTMLCanvasElement> = new Map();
  private seaMaskCanvas: HTMLCanvasElement | null = null;
  private seaMaskMapKey = '';
  private seaLayerCanvas: HTMLCanvasElement | null = null;
  private seaLayerCtx: CanvasRenderingContext2D | null = null;
  private seaPattern: CanvasPattern | null = null;
  private seaPatternImg: HTMLImageElement | null = null;
  private seaDepthGrad: CanvasGradient | null = null;
  private seaDepthGradKey = '';
  private riverMaskCanvas: HTMLCanvasElement | null = null;
  private riverMaskMapKey = '';
  private riverLayerCanvas: HTMLCanvasElement | null = null;
  private riverLayerCtx: CanvasRenderingContext2D | null = null;
  private riverPattern: CanvasPattern | null = null;
  private riverPatternImg: HTMLImageElement | null = null;
  private vignetteGrad: CanvasGradient | null = null;
  private vignetteGradKey = '';
  private croppedBoundsCache = new Map<string, { sx: number; sy: number; sw: number; sh: number }>();
  private currentPlacedMachines: PlacedFarmMachine[] = [];
  private synthesizedWalkCache = new Map<AssetKey, HTMLCanvasElement[]>();
  private playerNextBlinkAt = 0;
  private playerBlinkEndAt = 0;

  constructor(canvas: HTMLCanvasElement, map: GameMap, assets: AssetManager) {
    this.canvas = canvas;
    this.assets = assets;
    this.canvas.width = SCREEN.WIDTH * Renderer.HD_SCALE;
    this.canvas.height = SCREEN.HEIGHT * Renderer.HD_SCALE;

    const ctx = this.canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Could not initialize 2D rendering context');
    }
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;

    // Offscreen static ground buffer (960x640) for crisp 60fps performance
    this.groundCanvas = document.createElement('canvas');
    this.groundCanvas.width = map.width;
    this.groundCanvas.height = map.height;
    const gCtx = this.groundCanvas.getContext('2d', { alpha: false });
    if (!gCtx) {
      throw new Error('Could not initialize offscreen ground context');
    }
    this.groundCtx = gCtx;
    this.groundCtx.imageSmoothingEnabled = false;

    // Offscreen dynamic Cozy-Gothic lightmap buffer (resizes automatically with widescreen viewport)
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = SCREEN.WIDTH;
    this.lightCanvas.height = SCREEN.HEIGHT;
    const lCtx = this.lightCanvas.getContext('2d');
    if (!lCtx) {
      throw new Error('Could not initialize offscreen lighting context');
    }
    this.lightCtx = lCtx;
    this.lightCtx.imageSmoothingEnabled = false;

    this.bakeStaticGround(map);
    this.initAtmosphere(map);
  }

  /**
   * Returns a cached 128x128 offscreen radial glow sprite for the given RGB color & falloff.
   * Baked once per color and reused at 60 FPS with a single GPU-accelerated drawImage().
   */
  private getGlowSprite(rgbKey: string, midAlpha = 0.42): HTMLCanvasElement {
    const cacheKey = `${rgbKey}|${midAlpha}`;
    const existing = this.glowSpriteCache.get(cacheKey);
    if (existing) return existing;

    const size = 128;
    const half = size * 0.5;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    if (octx) {
      const grad = octx.createRadialGradient(half, half, 4, half, half, half);
      grad.addColorStop(0, `rgba(${rgbKey}, 1)`);
      grad.addColorStop(0.52, `rgba(${rgbKey}, ${midAlpha})`);
      grad.addColorStop(1, `rgba(${rgbKey}, 0)`);
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
    }
    this.glowSpriteCache.set(cacheKey, off);
    return off;
  }

  /**
   * Computes and caches the exact opaque pixel bounding box (alpha > 16) once per image
   * so props/boats/hedges/fountains with large transparent margins sit flush on their shadows.
   */
  private getCroppedBounds(
    cacheKey: string,
    img: HTMLImageElement
  ): { sx: number; sy: number; sw: number; sh: number } {
    const cached = this.croppedBoundsCache.get(cacheKey);
    if (cached) return cached;
    const nw = Math.max(1, img.naturalWidth);
    const nh = Math.max(1, img.naturalHeight);
    const fallback = { sx: 0, sy: 0, sw: nw, sh: nh };
    try {
      const sampleW = Math.min(nw, 256);
      const sampleH = Math.min(nh, 256);
      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) {
        this.croppedBoundsCache.set(cacheKey, fallback);
        return fallback;
      }
      octx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = octx.getImageData(0, 0, sampleW, sampleH).data;
      let minX = sampleW;
      let minY = sampleH;
      let maxX = -1;
      let maxY = -1;
      for (let py = 0; py < sampleH; py++) {
        const rowOff = py * sampleW * 4;
        for (let px = 0; px < sampleW; px++) {
          if (data[rowOff + px * 4 + 3] > 18) {
            if (px < minX) minX = px;
            if (px > maxX) maxX = px;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
        }
      }
      if (maxX < minX || maxY < minY) {
        this.croppedBoundsCache.set(cacheKey, fallback);
        return fallback;
      }
      const scaleX = nw / sampleW;
      const scaleY = nh / sampleH;
      const sx = Math.max(0, Math.floor(minX * scaleX));
      const sy = Math.max(0, Math.floor(minY * scaleY));
      const ex = Math.min(nw, Math.ceil((maxX + 1) * scaleX));
      const ey = Math.min(nh, Math.ceil((maxY + 1) * scaleY));
      const bounds = { sx, sy, sw: Math.max(1, ex - sx), sh: Math.max(1, ey - sy) };
      this.croppedBoundsCache.set(cacheKey, bounds);
      return bounds;
    } catch {
      this.croppedBoundsCache.set(cacheKey, fallback);
      return fallback;
    }
  }

  private drawCachedGlow(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    rgbKey: string,
    alpha: number,
    midAlpha = 0.42
  ): void {
    if (alpha <= 0.004 || radius <= 0.5) return;
    const sprite = this.getGlowSprite(rgbKey, midAlpha);
    const prevAlpha = ctx.globalAlpha;
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.globalAlpha = Math.max(0, Math.min(1, prevAlpha * alpha));
    ctx.imageSmoothingEnabled = true;
    const d = Math.round(radius * 2);
    ctx.drawImage(sprite, Math.round(cx - radius), Math.round(cy - radius), d, d);
    ctx.globalAlpha = prevAlpha;
    ctx.imageSmoothingEnabled = prevSmooth;
  }

  private drawCachedGlowRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    rgbKey: string,
    alpha: number,
    midAlpha = 0.45
  ): void {
    if (alpha <= 0.004 || w <= 1 || h <= 1) return;
    const sprite = this.getGlowSprite(rgbKey, midAlpha);
    const prevAlpha = ctx.globalAlpha;
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.globalAlpha = Math.max(0, Math.min(1, prevAlpha * alpha));
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sprite, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    ctx.globalAlpha = prevAlpha;
    ctx.imageSmoothingEnabled = prevSmooth;
  }

  /**
   * Pre-bakes a tinted (and orientation-normalized) tool/weapon sprite once into an offscreen
   * canvas cache so the 60 FPS render loop never invokes software-rasterized ctx.filter.
   * Also transposes inverted hoe PNGs (enxada_madeira / enxada_dourada) so every tool shares
   * canonical grip-bottom-left / blade-top-right geometry.
   */
  private getCachedTintedTool(
    assetKey: string,
    img: HTMLImageElement,
    filterCss: string
  ): HTMLImageElement | HTMLCanvasElement {
    const needsHoeTranspose =
      assetKey === 'toolEnxadaMadeira' || assetKey === 'toolEnxadaDourada';
    if (!needsHoeTranspose && (!filterCss || filterCss === 'none')) return img;
    const cacheKey = `${assetKey}|${filterCss}|${needsHoeTranspose ? 'T' : 'N'}`;
    const cached = this.tintedToolCache.get(cacheKey);
    if (cached) return cached;

    const w = Math.max(1, img.naturalWidth);
    const h = Math.max(1, img.naturalHeight);
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (octx) {
      octx.imageSmoothingEnabled = false;
      if (filterCss && filterCss !== 'none') {
        octx.filter = filterCss;
      }
      if (needsHoeTranspose) {
        // Exact diagonal transpose (u, v) -> (v, u): maps top-right handle -> bottom-left grip,
        // and bottom-left blade -> top-right head facing up & forward away from body.
        octx.translate(w * 0.5, h * 0.5);
        octx.scale(1, -1);
        octx.rotate(-Math.PI * 0.5);
        octx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
      } else {
        octx.drawImage(img, 0, 0, w, h);
      }
      octx.filter = 'none';
    }
    this.tintedToolCache.set(cacheKey, off);
    return off;
  }

  /**
   * True Widescreen Viewport: fills 100% of the monitor/window maintaining exact 1:1 square pixels
   * with ZERO stretching or distortion, expanding horizontal FOV naturally on wide & ultrawide screens.
   */
  public resizeViewport(cssW: number, cssH: number): void {
    const safeCssW = Math.max(320, Math.round(cssW));
    const safeCssH = Math.max(200, Math.round(cssH));
    // Cap DPR at 1.5 and backing resolution at 2560x1440 to prevent wasteful 4K pixel-art over-rendering
    const dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
    let targetW = Math.round(safeCssW * dpr);
    let targetH = Math.round(safeCssH * dpr);
    const maxW = 2560;
    const maxH = 1440;
    if (targetW > maxW || targetH > maxH) {
      const clampRatio = Math.min(maxW / targetW, maxH / targetH);
      targetW = Math.max(640, Math.round(targetW * clampRatio));
      targetH = Math.max(360, Math.round(targetH * clampRatio));
    }

    const aspect = targetW / targetH;
    const baseAspect = SCREEN.WIDTH / SCREEN.HEIGHT; // 16:9
    if (aspect >= baseAspect) {
      // Widescreen / Ultrawide: keep exact vertical pixel height and expand horizontal camera FOV!
      this.viewH = SCREEN.HEIGHT;
      this.viewW = Math.min(1152, SCREEN.HEIGHT * aspect);
    } else {
      // Narrower screens (16:10, 4:3): keep exact horizontal pixel width and expand vertical FOV
      this.viewW = SCREEN.WIDTH;
      this.viewH = Math.min(640, SCREEN.WIDTH / aspect);
    }

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.ctx.imageSmoothingEnabled = false;
    }

    // Exact 1:1 square pixel scale (targetW / viewW === targetH / viewH)
    this.renderScale = targetH / this.viewH;

    const lw = Math.max(1, Math.ceil(this.viewW));
    const lh = Math.max(1, Math.ceil(this.viewH));
    if (this.lightCanvas.width !== lw || this.lightCanvas.height !== lh) {
      this.lightCanvas.width = lw;
      this.lightCanvas.height = lh;
      this.lightCtx.imageSmoothingEnabled = false;
    }
  }

  private initAtmosphere(map: GameMap): void {
    // Low mist ribbons sliding slowly along all four borders of Deep-Root Farm
    this.fogBands = [
      // North treeline mist
      { x: 40, y: 68, w: 220, h: 36, speed: 9, alpha: 0.22, phase: 0.2 },
      { x: 340, y: 76, w: 260, h: 42, speed: 7, alpha: 0.19, phase: 1.8 },
      { x: 680, y: 66, w: 240, h: 38, speed: 10, alpha: 0.21, phase: 3.1 },
      // South fence mist
      { x: 80, y: map.height - 64, w: 250, h: 44, speed: 8.5, alpha: 0.24, phase: 0.7 },
      { x: 420, y: map.height - 54, w: 290, h: 48, speed: 6.5, alpha: 0.22, phase: 2.4 },
      { x: 740, y: map.height - 68, w: 220, h: 42, speed: 9.5, alpha: 0.2, phase: 4.1 },
      // West border mist near the ancient barn
      { x: -20, y: 210, w: 150, h: 90, speed: 5.5, alpha: 0.18, phase: 1.1 },
      { x: -30, y: 410, w: 170, h: 96, speed: 6.2, alpha: 0.2, phase: 2.9 },
      // East gate mist around Gideon
      { x: map.width - 150, y: 260, w: 180, h: 86, speed: -6.0, alpha: 0.21, phase: 0.5 },
      { x: map.width - 170, y: 430, w: 190, h: 84, speed: -5.2, alpha: 0.19, phase: 3.6 },
    ];

    // Subtle twilight fireflies & barn rune motes
    this.fireflies = [
      // Barn runic motes (#3FE0A0)
      { baseX: 144, baseY: 220, radiusX: 20, radiusY: 14, speed: 1.1, phase: 0.0, isRune: true },
      { baseX: 132, baseY: 210, radiusX: 16, radiusY: 18, speed: 0.9, phase: 2.1, isRune: true },
      { baseX: 156, baseY: 226, radiusX: 18, radiusY: 12, speed: 1.3, phase: 4.0, isRune: true },
      { baseX: 144, baseY: 232, radiusX: 26, radiusY: 10, speed: 0.8, phase: 5.2, isRune: true },
      // Cozy evening fireflies (#E8A849) near woods, well, and east gate
      { baseX: 540, baseY: 175, radiusX: 22, radiusY: 14, speed: 0.7, phase: 1.2, isRune: false },
      { baseX: 690, baseY: 185, radiusX: 28, radiusY: 18, speed: 0.65, phase: 3.4, isRune: false },
      { baseX: 780, baseY: 280, radiusX: 24, radiusY: 16, speed: 0.85, phase: 0.8, isRune: false },
      { baseX: 830, baseY: 365, radiusX: 20, radiusY: 14, speed: 0.75, phase: 2.7, isRune: false },
      { baseX: 165, baseY: 480, radiusX: 24, radiusY: 12, speed: 0.6, phase: 4.5, isRune: false },
      { baseX: 460, baseY: 540, radiusX: 30, radiusY: 14, speed: 0.72, phase: 1.9, isRune: false },
    ];
  }

  public rebakeGround(map: GameMap): void {
    this.bakeStaticGround(map);
    this.initAtmosphere(map);
  }

  private bakeStaticGround(map: GameMap): void {
    if (this.groundCanvas.width !== map.width || this.groundCanvas.height !== map.height) {
      this.groundCanvas.width = map.width;
      this.groundCanvas.height = map.height;
    }
    const g = this.groundCtx;
    const T = map.tileSize;
    g.imageSmoothingEnabled = false;

    const interiorDef = getInteriorDefinition(map.id);
    if (interiorDef) {
      this.bakeInteriorGround(g, map, interiorDef);
      return;
    }

    for (let r = 0; r < map.rows; r++) {
      for (let c = 0; c < map.cols; c++) {
        const tile = map.tiles[r][c];
        const seed = map.tileSeeds[r][c];
        const x = c * T;
        const y = r * T;

        if (tile === TileType.DarkForestFloor) {
          this.drawForestFloorTile(g, x, y, seed);
        } else if (tile === TileType.Grass || tile === TileType.GrassWild) {
          this.drawGrassTile(g, x, y, seed, tile === TileType.GrassWild, map, c, r);
        } else if (tile === TileType.Cobblestone) {
          this.drawCobblestoneTile(g, x, y, seed, map, c, r);
        } else if (tile === TileType.Sidewalk) {
          this.drawSidewalkTile(g, x, y, seed, map, c, r);
        } else if (tile === TileType.DirtTrail) {
          this.drawDirtTrailTile(g, x, y, seed, map, c, r);
        } else if (tile === TileType.Soil) {
          this.drawSoilTile(g, x, y, seed, map, c, r);
        } else if (tile === TileType.WoodFloor) {
          this.drawWoodFloorTile(g, x, y, seed, map.id === 'beach');
        } else if (tile === TileType.Water) {
          this.drawWaterTile(g, x, y, seed, r);
        } else if (tile === TileType.Sand) {
          this.drawSandTile(g, x, y, seed, map, c, r);
        }
      }
    }
  }

  /**
   * Bakes a Stardew-style Cozy-Gothic interior room surrounded by elegant #1B2A38 borders,
   * themed room flooring, wainscoted north interior walls, and crisp gilded doorway framing.
   */
  private bakeInteriorGround(
    g: CanvasRenderingContext2D,
    map: GameMap,
    def: InteriorDefinition
  ): void {
    const T = map.tileSize;
    // 1. Elegant #1B2A38 surrounding darkness outside the room walls
    g.fillStyle = PALETTE.night;
    g.fillRect(0, 0, map.width, map.height);

    const rx = def.col0 * T;
    const ry = def.row0 * T;
    const rw = def.cols * T;
    const rh = def.rows * T;
    // Structured 64px-tall north architectural wall with clear 8px dark baseboard separating wall from floor
    const wallH = 64;
    const wallTop = ry - wallH + 16;
    const baseboardY = ry + 8;

    // 2. Room outer dark frame drop border
    g.fillStyle = '#121D27';
    g.fillRect(rx - 8, wallTop - 8, rw + 16, rh + wallH + 8);

    // 3. Structured 64px north wall (upper plaster/stone paneling + middle dado rail + lower wainscot + 8px dark baseboard)
    g.fillStyle = def.wallMain;
    g.fillRect(rx, wallTop, rw, wallH);

    // Upper stone/wood architectural panel recesses
    for (let wx = rx + 6; wx < rx + rw - 10; wx += 32) {
      g.fillStyle = 'rgba(255, 240, 208, 0.08)';
      g.fillRect(wx, wallTop + 6, 26, 24);
      g.fillStyle = 'rgba(18, 24, 34, 0.24)';
      g.fillRect(wx + 2, wallTop + 8, 22, 20);
      // Lower vertical wainscoting panels
      g.fillStyle = 'rgba(20, 16, 14, 0.26)';
      g.fillRect(wx + 1, wallTop + 36, 24, 18);
      g.fillStyle = 'rgba(255, 240, 208, 0.05)';
      g.fillRect(wx + 3, wallTop + 38, 20, 14);
    }

    // Subtle framed north windows with soft exterior daylight (for rooms without custom wall windows)
    if (
      def.id !== 'house' &&
      def.id !== 'interior_church' &&
      def.id !== 'interior_helena' &&
      def.id !== 'interior_silas'
    ) {
      const winPositions = [rx + Math.round(rw * 0.22) - 18, rx + Math.round(rw * 0.78) - 18];
      for (const wx of winPositions) {
        g.fillStyle = PALETTE.woodDark;
        g.fillRect(wx, wallTop + 10, 36, 26);
        g.fillStyle = '#7FB2C4';
        g.fillRect(wx + 3, wallTop + 13, 30, 20);
        g.fillStyle = '#B7D9E6';
        g.fillRect(wx + 3, wallTop + 22, 30, 11);
        // Window mullions & sill
        g.fillStyle = PALETTE.woodMid;
        g.fillRect(wx + 17, wallTop + 13, 2, 20);
        g.fillRect(wx + 3, wallTop + 22, 30, 2);
        g.fillStyle = def.wallTrim;
        g.fillRect(wx - 2, wallTop + 35, 40, 3);
      }
    }

    // Crown molding & dado molding rail
    g.fillStyle = def.wallTrim;
    g.fillRect(rx, wallTop, rw, 4);
    g.fillRect(rx, wallTop + 32, rw, 3);

    // Crisp 8px dark baseboard clearly separating north wall from floor
    g.fillStyle = '#221A17';
    g.fillRect(rx, baseboardY, rw, 8);
    g.fillStyle = def.wallTrim;
    g.fillRect(rx, baseboardY, rw, 2);
    g.fillStyle = '#141112';
    g.fillRect(rx, baseboardY + 7, rw, 1);

    // 4. Themed floor tiles inside the room
    for (let r = def.row0; r < def.row0 + def.rows; r++) {
      for (let c = def.col0; c < def.col0 + def.cols; c++) {
        const x = c * T;
        const y = r * T;
        const seed = map.tileSeeds[r]?.[c] ?? 0.5;
        this.drawThemedInteriorTile(g, def, c, r, x, y, seed);
      }
    }

    // Soft natural daylight cast onto the floor below the north wall
    g.fillStyle = 'rgba(20, 26, 36, 0.22)';
    g.fillRect(rx, ry + 16, rw, 3);

    // 5. Doorway threshold floor extension (2 tiles wide at bottom center)
    const doorX = def.doorCol * T;
    const doorY = (def.row0 + def.rows) * T;
    for (let dc = 0; dc < 2; dc++) {
      this.drawThemedInteriorTile(
        g,
        def,
        def.doorCol + dc,
        def.row0 + def.rows,
        doorX + dc * T,
        doorY,
        0.45
      );
    }

    // 6. Special room floor inlays (Tatami, Crimson Church Aisle, Plum Tailor Carpet, Town Hall Trim)
    if (def.floorTheme === 'gym_wood_tatami') {
      const tx = (def.col0 + 8) * T + 6;
      const ty = (def.row0 + 1) * T + 18;
      const tw = 5 * T + 12;
      const th = 7 * T + 4;
      g.fillStyle = PALETTE.crimson;
      g.fillRect(tx - 4, ty - 4, tw + 8, th + 8);
      g.fillStyle = '#4B5768';
      g.fillRect(tx, ty, tw, th);
      g.fillStyle = '#3B4656';
      for (let my = ty; my < ty + th; my += 32) {
        g.fillRect(tx, my, tw, 2);
      }
      for (let mx = tx; mx < tx + tw; mx += 32) {
        g.fillRect(mx, ty, 2, th);
      }
    } else if (def.floorTheme === 'church_stone') {
      const cx = def.doorCol * T + 4;
      const cy = (def.row0 + 2) * T + 12;
      const cw = 2 * T - 8;
      const ch = (def.rows - 2) * T - 14;
      g.fillStyle = '#6B1C1D';
      g.fillRect(cx - 2, cy, cw + 4, ch);
      g.fillStyle = PALETTE.crimson;
      g.fillRect(cx, cy, cw, ch);
      g.fillStyle = PALETTE.uiGold;
      g.fillRect(cx + 3, cy, 2, ch);
      g.fillRect(cx + cw - 5, cy, 2, ch);
    } else if (def.floorTheme === 'tailor_plum') {
      const px = (def.col0 + 1) * T + 8;
      const py = (def.row0 + 2) * T + 8;
      const pw = (def.cols - 2) * T - 16;
      const ph = (def.rows - 3) * T - 6;
      g.fillStyle = '#3D1A30';
      g.fillRect(px - 3, py - 3, pw + 6, ph + 6);
      g.fillStyle = '#5D2A4A';
      g.fillRect(px, py, pw, ph);
      g.strokeStyle = PALETTE.uiGold;
      g.lineWidth = 1;
      g.strokeRect(px + 4.5, py + 4.5, pw - 9, ph - 9);
    } else if (def.floorTheme === 'townhall_noble') {
      g.strokeStyle = 'rgba(217, 180, 91, 0.45)';
      g.lineWidth = 2;
      g.strokeRect(rx + 14, ry + 26, rw - 28, rh - 40);
    }

    // 7. Side & bottom walls with cleanly aligned south doorway pilasters flanking the exit mat
    g.fillStyle = def.wallTrim;
    g.fillRect(rx - 5, wallTop, 5, rh + wallH - 12);
    g.fillRect(rx + rw, wallTop, 5, rh + wallH - 12);
    g.fillRect(rx - 5, ry + rh, doorX - (rx - 5), 5);
    g.fillRect(doorX + 2 * T, ry + rh, rx + rw + 5 - (doorX + 2 * T), 5);
    // Clean south doorway wooden jambs framing the exit threshold without overlapping HUD text
    g.fillStyle = PALETTE.woodDark;
    g.fillRect(doorX - 4, ry + rh - 2, 5, 10);
    g.fillRect(doorX + 2 * T - 1, ry + rh - 2, 5, 10);
    g.fillStyle = PALETTE.uiGold;
    g.fillRect(doorX - 3, ry + rh, 3, 4);
    g.fillRect(doorX + 2 * T, ry + rh, 3, 4);
  }

  private drawThemedInteriorTile(
    g: CanvasRenderingContext2D,
    def: InteriorDefinition,
    c: number,
    r: number,
    x: number,
    y: number,
    seed: number
  ): void {
    switch (def.floorTheme) {
      case 'bakery_checker': {
        const isLight = (c + r) % 2 === 0;
        g.fillStyle = isLight ? '#D4BA94' : '#8A6345';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = isLight ? '#C6A97F' : '#7A563B';
        g.fillRect(x + 1, y + 30, 30, 2);
        g.fillRect(x + 30, y + 1, 2, 30);
        break;
      }
      case 'church_stone': {
        g.fillStyle = (c + r) % 2 === 0 ? '#4B5364' : '#434B5B';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#333A48';
        g.fillRect(x, y + 31, 32, 1);
        g.fillRect(x + 31, y, 1, 32);
        g.fillStyle = 'rgba(239, 228, 206, 0.06)';
        g.fillRect(x + 3, y + 3, 12, 3);
        break;
      }
      case 'forge_stone': {
        g.fillStyle = seed > 0.5 ? '#2C313B' : '#262A33';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#1D2028';
        g.fillRect(x, y + 15, 32, 1);
        g.fillRect(x, y + 31, 32, 1);
        g.fillRect(x + 15, y, 1, 16);
        g.fillRect(x + 28, y + 16, 1, 16);
        break;
      }
      case 'lab_stone': {
        g.fillStyle = (c + r) % 2 === 0 ? '#313E44' : '#2B373D';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#202B30';
        g.fillRect(x, y + 31, 32, 1);
        g.fillRect(x + 31, y, 1, 32);
        if (seed > 0.78) {
          g.fillStyle = 'rgba(63, 224, 160, 0.12)';
          g.fillRect(x + 8, y + 10, 6, 4);
        }
        break;
      }
      case 'gym_wood_tatami': {
        g.fillStyle = '#9E7952';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#876542';
        g.fillRect(x, y + 7, 32, 1);
        g.fillRect(x, y + 15, 32, 1);
        g.fillRect(x, y + 23, 32, 1);
        g.fillRect(x, y + 31, 32, 1);
        g.fillStyle = '#B08A61';
        g.fillRect(x + 2, y + 2, 14, 2);
        break;
      }
      case 'townhall_noble': {
        g.fillStyle = '#473026';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#36231B';
        g.fillRect(x, y + 10, 32, 1);
        g.fillRect(x, y + 21, 32, 1);
        g.fillRect(x, y + 31, 32, 1);
        g.fillStyle = '#573C2F';
        g.fillRect(x + 3, y + 3, 18, 2);
        break;
      }
      case 'furniture_sawdust': {
        g.fillStyle = '#876342';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#6B4C30';
        g.fillRect(x, y + 10, 32, 1);
        g.fillRect(x, y + 21, 32, 1);
        g.fillRect(x, y + 31, 32, 1);
        if (seed > 0.35) {
          g.fillStyle = '#D9B45B';
          g.fillRect(x + Math.floor(seed * 24) + 3, y + Math.floor((seed * 73) % 24) + 3, 2, 2);
          g.fillStyle = '#E8CC8C';
          g.fillRect(x + Math.floor((seed * 41) % 22) + 4, y + Math.floor((seed * 97) % 22) + 4, 2, 1);
        }
        break;
      }
      case 'beach_weathered': {
        g.fillStyle = '#7A6C5E';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#5F5347';
        g.fillRect(x, y + 10, 32, 1);
        g.fillRect(x, y + 21, 32, 1);
        g.fillRect(x, y + 31, 32, 1);
        g.fillStyle = '#928373';
        g.fillRect(x + 4, y + 3, 14, 2);
        break;
      }
      case 'cult_obsidian': {
        g.fillStyle = (c + r) % 2 === 0 ? '#18131A' : '#1E1721';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#110D13';
        g.fillRect(x, y + 31, 32, 1);
        g.fillRect(x + 31, y, 1, 32);
        if (seed > 0.8) {
          g.fillStyle = 'rgba(184, 38, 52, 0.16)';
          g.fillRect(x + 10, y + 12, 8, 2);
        }
        break;
      }
      case 'evangelical_wood': {
        g.fillStyle = '#9E744A';
        g.fillRect(x, y, 32, 32);
        g.fillStyle = '#845E39';
        g.fillRect(x, y + 7, 32, 1);
        g.fillRect(x, y + 15, 32, 1);
        g.fillRect(x, y + 23, 32, 1);
        g.fillRect(x, y + 31, 32, 1);
        g.fillStyle = '#B58B5E';
        g.fillRect(x + 4, y + 2, 16, 2);
        break;
      }
      case 'tailor_plum':
      case 'general_wood':
      case 'house_wood':
      default: {
        this.drawWoodFloorTile(g, x, y, seed, false);
        break;
      }
    }
  }

  private drawSandTile(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    seed: number,
    map: GameMap,
    c: number,
    r: number
  ): void {
    // Warm golden coastal sand with organic sunlit & damp grain variation
    const isNearShore = r >= 12;
    g.fillStyle = isNearShore ? '#B8955E' : '#D4B278';
    g.fillRect(x, y, 32, 32);

    // Subtle wind-rippled sand streaks
    const p1 = Math.floor((seed * 83) % 18);
    const p2 = Math.floor((seed * 47) % 18);
    g.fillStyle = isNearShore ? '#A78450' : '#C6A266';
    g.fillRect(x + p1, y + p2, 10, 3);
    g.fillRect(x + ((p1 + 14) % 22), y + ((p2 + 12) % 24), 8, 2);
    g.fillStyle = isNearShore ? '#C9A76E' : '#E2C58E';
    g.fillRect(x + ((p1 + 5) % 22), y + ((p2 + 6) % 24), 7, 2);

    // Occasional tiny coastal seashells & smooth dark pebbles
    if (seed > 0.72) {
      const sx = x + Math.floor((seed * 97) % 22) + 4;
      const sy = y + Math.floor((seed * 61) % 22) + 4;
      g.fillStyle = seed > 0.86 ? '#EFE4CE' : '#D9A796';
      g.fillRect(sx, sy, 3, 2);
      g.fillStyle = '#A67D6B';
      g.fillRect(sx + 1, sy + 1, 1, 1);
    } else if (seed < 0.24) {
      const px = x + Math.floor((seed * 131) % 22) + 4;
      const py = y + Math.floor((seed * 79) % 22) + 4;
      g.fillStyle = '#6B5D4F';
      g.fillRect(px, py, 3, 2);
      g.fillStyle = '#9E8C76';
      g.fillRect(px, py, 2, 1);
    }

    // Soft feathered grass-to-sand transition along borders touching grass
    const isGrass = (nc: number, nr: number) => {
      if (nc < 0 || nc >= map.cols || nr < 0 || nr >= map.rows) return false;
      const t = map.tiles[nr][nc];
      return t === TileType.Grass || t === TileType.GrassWild;
    };
    if (isGrass(c, r - 1)) {
      g.fillStyle = PALETTE.grass;
      g.fillRect(x, y, 32, 3);
      g.fillStyle = PALETTE.grassLight;
      g.fillRect(x + 3, y + 2, 6, 3);
      g.fillRect(x + 16, y + 2, 7, 2);
      g.fillRect(x + 25, y + 2, 5, 3);
    }
    if (isGrass(c - 1, r)) {
      g.fillStyle = PALETTE.grass;
      g.fillRect(x, y, 3, 32);
      g.fillStyle = PALETTE.grassLight;
      g.fillRect(x + 2, y + 6, 2, 6);
      g.fillRect(x + 2, y + 19, 2, 5);
    }
    if (isGrass(c + 1, r)) {
      g.fillStyle = PALETTE.grass;
      g.fillRect(x + 29, y, 3, 32);
      g.fillStyle = PALETTE.grassLight;
      g.fillRect(x + 28, y + 8, 2, 6);
      g.fillRect(x + 28, y + 21, 2, 5);
    }
  }

  private drawWoodFloorTile(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    seed: number,
    isPier: boolean
  ): void {
    if (isPier) {
      // Detailed coastal timber pier planks with weathered grain, seams, & iron bolts
      g.fillStyle = '#332820';
      g.fillRect(x, y, 32, 32);
      const pierPlanks = ['#66503E', '#5A4636', '#6E5744', '#523F30'];
      for (let i = 0; i < 4; i++) {
        const px = x + i * 8;
        g.fillStyle = pierPlanks[(Math.floor(seed * 23) + i) % pierPlanks.length];
        g.fillRect(px + 1, y, 7, 32);
        // Subtle weathered wood grain highlight
        g.fillStyle = '#7A624E';
        g.fillRect(px + 2, y + ((i * 7 + Math.floor(seed * 17)) % 20) + 2, 2, 8);
        // Plank vertical gap
        g.fillStyle = '#241B16';
        g.fillRect(px, y, 1, 32);
        // Iron bolt nails near top & bottom crossbeams
        g.fillStyle = '#2A313D';
        g.fillRect(px + 3, y + 3, 2, 2);
        g.fillRect(px + 3, y + 27, 2, 2);
      }
      // Transverse horizontal dock support rail shadow
      g.fillStyle = 'rgba(27, 42, 56, 0.22)';
      g.fillRect(x, y + 6, 32, 2);
      g.fillRect(x, y + 24, 32, 2);
      return;
    }

    g.fillStyle = '#4A3528';
    g.fillRect(x, y, 32, 32);
    // Horizontal indoor timber planks with seam lines & subtle nail dots
    const plankColors = ['#634734', '#583E2D', '#6D4F3A'];
    for (let i = 0; i < 4; i++) {
      const py = y + i * 8;
      g.fillStyle = plankColors[(Math.floor(seed * 19) + i) % plankColors.length];
      g.fillRect(x, py + 1, 32, 7);
      g.fillStyle = PALETTE.woodDark;
      g.fillRect(x, py, 32, 1);
      const jointX = x + ((Math.floor(seed * 53) + i * 11) % 24) + 3;
      g.fillRect(jointX, py, 1, 8);
      g.fillStyle = PALETTE.stoneDark;
      g.fillRect(jointX - 2, py + 3, 1, 1);
      g.fillRect(jointX + 2, py + 3, 1, 1);
    }
  }

  private drawWaterTile(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    _seed: number,
    row = 14
  ): void {
    // Seamless unified base water tone (zero horizontal bands or tile seams; animated HD patterns layer cleanly on top)
    const isShallow = row <= 14;
    const isMid = row >= 15 && row <= 16;
    g.fillStyle = isShallow ? '#266577' : isMid ? '#1E5066' : '#173E54';
    g.fillRect(x, y, 32, 32);
  }

  private drawForestFloorTile(g: CanvasRenderingContext2D, x: number, y: number, seed: number): void {
    // Lush dark mossy forest floor with zero dark horizontal bands!
    g.fillStyle = PALETTE.grassDeep;
    g.fillRect(x, y, 32, 32);

    const p1 = Math.floor((seed * 83) % 20);
    const p2 = Math.floor((seed * 47) % 20);
    g.fillStyle = '#233F2E';
    g.fillRect(x + p1, y + p2, 9, 5);
    g.fillRect(x + ((p1 + 13) % 22), y + ((p2 + 15) % 22), 7, 4);

    if (seed > 0.35) {
      g.fillStyle = PALETTE.grassDark;
      g.fillRect(x + Math.floor(seed * 18) + 4, y + 10, 5, 3);
      g.fillRect(x + Math.floor(seed * 12) + 8, y + 22, 6, 3);
    }
    if (seed > 0.72) {
      g.fillStyle = '#3B6345';
      g.fillRect(x + ((p1 + 5) % 24) + 2, y + ((p2 + 7) % 22) + 3, 2, 3);
      g.fillRect(x + ((p1 + 8) % 24) + 2, y + ((p2 + 9) % 22) + 3, 2, 2);
    }
  }

  private drawSeamlessMacroTile(
    g: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    c: number,
    r: number,
    span = 2
  ): void {
    const subW = img.naturalWidth / span;
    const subH = img.naturalHeight / span;
    const sx = ((c % span) + span) % span * subW;
    const sy = ((r % span) + span) % span * subH;
    g.save();
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, sx, sy, subW, subH, x, y, 32, 32);
    g.restore();
  }

  private drawGrassTile(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    seed: number,
    isWild: boolean,
    map?: GameMap,
    c = 0,
    r = 0
  ): void {
    const isTownMap = map?.id === 'square' || map?.id === 'church' || map?.id === 'gym';
    const villageGrassImg = isTownMap ? this.assets.getImage('tileGramadoVila') : null;
    if (villageGrassImg && villageGrassImg.naturalWidth > 0) {
      this.drawSeamlessMacroTile(g, villageGrassImg, x, y, c, r, 2);
      if (isWild && seed > 0.65) {
        const fx = x + Math.floor((seed * 71) % 20) + 5;
        const fy = y + Math.floor((seed * 89) % 20) + 5;
        g.fillStyle = seed > 0.84 ? PALETTE.uiGold : '#EFE4CE';
        g.fillRect(fx, fy, 2, 2);
      }
      return;
    }

    g.fillStyle = PALETTE.grass;
    g.fillRect(x, y, 32, 32);

    // Richer multi-tone organic meadow patches so the ground never looks flat
    const p1 = Math.floor((seed * 97) % 18);
    const p2 = Math.floor((seed * 53) % 18);
    g.fillStyle = PALETTE.grassDark;
    g.fillRect(x + p1, y + p2, 8, 4);
    g.fillRect(x + ((p1 + 14) % 22), y + ((p2 + 12) % 22), 7, 3);
    g.fillStyle = '#477850';
    g.fillRect(x + ((p1 + 6) % 22), y + ((p2 + 18) % 22), 6, 3);

    // Varied multi-blade grass tufts
    g.fillStyle = PALETTE.grassLight;
    const bx = x + Math.floor((seed * 23) % 22) + 3;
    const by = y + Math.floor((seed * 41) % 20) + 4;
    g.fillRect(bx, by, 1, 4);
    g.fillRect(bx + 2, by + 1, 1, 3);
    g.fillRect(bx + 4, by + 2, 1, 2);
    if (seed > 0.25) {
      const bx2 = x + ((bx + 13) % 24) + 3;
      const by2 = y + ((by + 11) % 22) + 3;
      g.fillStyle = PALETTE.grassDark;
      g.fillRect(bx2 - 1, by2 + 2, 5, 2);
      g.fillStyle = PALETTE.grassLight;
      g.fillRect(bx2, by2, 1, 3);
      g.fillRect(bx2 + 2, by2 + 1, 1, 2);
    }

    // Varied Cozy-Gothic wildflowers & clover clusters across meadows
    if (isWild || seed > 0.62) {
      const fx = x + Math.floor((seed * 71) % 20) + 5;
      const fy = y + Math.floor((seed * 89) % 20) + 5;
      g.fillStyle = PALETTE.grassDark;
      g.fillRect(fx - 1, fy + 1, 5, 2);
      if (seed > 0.88) {
        g.fillStyle = PALETTE.uiText;
        g.fillRect(fx, fy - 1, 3, 3);
        g.fillStyle = PALETTE.uiGold;
        g.fillRect(fx + 1, fy, 1, 1);
      } else if (seed > 0.76) {
        g.fillStyle = PALETTE.uiGold;
        g.fillRect(fx, fy, 2, 2);
        g.fillRect(fx + 5, fy + 3, 2, 2);
      } else if (seed > 0.64) {
        g.fillStyle = '#9C8CC4';
        g.fillRect(fx, fy, 2, 2);
        g.fillStyle = PALETTE.uiText;
        g.fillRect(fx + 1, fy, 1, 1);
      } else if (isWild && seed < 0.24) {
        g.fillStyle = '#C4684B';
        g.fillRect(fx, fy, 2, 2);
        g.fillStyle = PALETTE.uiGold;
        g.fillRect(fx + 5, fy - 1, 1, 1);
      }
    }
  }

  private drawCobblestoneTile(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    seed: number,
    map: GameMap,
    c: number,
    r: number
  ): void {
    const isTownMap = map.id === 'square' || map.id === 'church' || map.id === 'gym';
    const warmStoneImg = isTownMap ? this.assets.getImage('tileRuaPedraQuente') : null;
    if (warmStoneImg && warmStoneImg.naturalWidth > 0) {
      this.drawSeamlessMacroTile(g, warmStoneImg, x, y, c, r, 2);
    } else {
      // Base mortar
      g.fillStyle = PALETTE.stoneDark;
      g.fillRect(x, y, 32, 32);

      // Hand-laid 3x2 stone pattern with deterministic subtle variation
      const stones = [
        { ox: 1, oy: 1, w: 9, h: 13 },
        { ox: 12, oy: 1, w: 10, h: 13 },
        { ox: 24, oy: 1, w: 7, h: 13 },
        { ox: 1, oy: 16, w: 13, h: 14 },
        { ox: 16, oy: 16, w: 15, h: 14 },
      ];

      for (let i = 0; i < stones.length; i++) {
        const s = stones[i];
        const shadeShift = (Math.floor(seed * 100) + i * 17) % 3;
        g.fillStyle = shadeShift === 0 ? PALETTE.stone : shadeShift === 1 ? '#3C4452' : '#323845';
        g.fillRect(x + s.ox, y + s.oy, s.w, s.h);
        g.fillStyle = PALETTE.stoneLight;
        g.fillRect(x + s.ox + 1, y + s.oy + 1, s.w - 3, 1);
        g.fillRect(x + s.ox + 1, y + s.oy + 1, 1, s.h - 4);
        g.fillStyle = PALETTE.stoneDark;
        g.fillRect(x + s.ox, y + s.oy, 1, 1);
        g.fillRect(x + s.ox + s.w - 1, y + s.oy + s.h - 1, 1, 1);
      }
    }

    // Soft grass edging where cobblestone borders grass
    const isGrass = (nc: number, nr: number) => {
      if (nc < 0 || nc >= map.cols || nr < 0 || nr >= map.rows) return false;
      const t = map.tiles[nr][nc];
      return t === TileType.Grass || t === TileType.GrassWild;
    };

    g.fillStyle = 'rgba(42, 68, 45, 0.55)';
    if (isGrass(c, r - 1)) {
      g.fillRect(x, y, 32, 2);
    }
    if (isGrass(c, r + 1)) {
      g.fillRect(x, y + 30, 32, 2);
    }
    if (isGrass(c - 1, r)) {
      g.fillRect(x, y, 2, 32);
    }
    if (isGrass(c + 1, r)) {
      g.fillRect(x + 30, y, 2, 32);
    }
  }

  private drawSidewalkTile(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    seed: number,
    map: GameMap,
    c: number,
    r: number
  ): void {
    const sidewalkImg = this.assets.getImage('tileCalcadaMeioFio');
    if (sidewalkImg && sidewalkImg.naturalWidth > 0) {
      this.drawSeamlessMacroTile(g, sidewalkImg, x, y, c, r, 2);
    } else {
      g.fillStyle = '#B8A890';
      g.fillRect(x, y, 32, 32);
      g.fillStyle = seed > 0.5 ? '#C6B79F' : '#AE9E87';
      g.fillRect(x + 1, y + 1, 14, 14);
      g.fillRect(x + 17, y + 1, 14, 14);
      g.fillRect(x + 1, y + 17, 14, 14);
      g.fillRect(x + 17, y + 17, 14, 14);
    }
    // Crisp stone curb edge where sidewalk meets lower cobblestone street
    if (r + 1 < map.rows && map.tiles[r + 1][c] === TileType.Cobblestone) {
      g.fillStyle = 'rgba(239, 228, 206, 0.5)';
      g.fillRect(x, y + 29, 32, 1);
      g.fillStyle = 'rgba(34, 28, 24, 0.55)';
      g.fillRect(x, y + 30, 32, 2);
    }
  }

  private drawDirtTrailTile(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    seed: number,
    map: GameMap,
    c: number,
    r: number
  ): void {
    const dirtImg = this.assets.getImage('tileTrilhaTerra');
    if (dirtImg && dirtImg.naturalWidth > 0) {
      this.drawSeamlessMacroTile(g, dirtImg, x, y, c, r, 2);
    } else {
      g.fillStyle = '#8F6C49';
      g.fillRect(x, y, 32, 32);
      g.fillStyle = '#7D5D3E';
      const px = Math.floor((seed * 73) % 18);
      const py = Math.floor((seed * 41) % 18);
      g.fillRect(x + px, y + py, 10, 4);
      g.fillStyle = '#A37E59';
      g.fillRect(x + ((px + 12) % 22), y + ((py + 10) % 22), 7, 3);
    }
    // Subtle feathered grass transition along dirt trail borders
    const isGrass = (nc: number, nr: number) => {
      if (nc < 0 || nc >= map.cols || nr < 0 || nr >= map.rows) return false;
      const t = map.tiles[nr][nc];
      return t === TileType.Grass || t === TileType.GrassWild;
    };
    g.fillStyle = 'rgba(56, 89, 58, 0.45)';
    if (isGrass(c, r - 1)) g.fillRect(x, y, 32, 2);
    if (isGrass(c, r + 1)) g.fillRect(x, y + 30, 32, 2);
    if (isGrass(c - 1, r)) g.fillRect(x, y, 2, 32);
    if (isGrass(c + 1, r)) g.fillRect(x + 30, y, 2, 32);
  }

  private drawSoilTile(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    seed: number,
    map: GameMap,
    c: number,
    r: number
  ): void {
    // Arable central farm plot (untilled soft earthy meadow ready to be hoed into #4A3528 tilled soil)
    g.fillStyle = '#385D41';
    g.fillRect(x, y, 32, 32);

    // Subtle loamy earth speckles hinting this field is fertile & tillable
    g.fillStyle = '#3F5038';
    const px = x + Math.floor((seed * 23) % 20) + 4;
    const py = y + Math.floor((seed * 59) % 20) + 4;
    g.fillRect(px, py, 6, 3);
    g.fillRect(x + ((px + 13) % 22) + 3, y + ((py + 11) % 22) + 3, 4, 2);

    g.fillStyle = PALETTE.grassLight;
    g.fillRect(x + Math.floor((seed * 41) % 22) + 4, y + Math.floor((seed * 19) % 22) + 4, 1, 2);

    // Clean recessed border edge around the arable field perimeter
    const isSoil = (nc: number, nr: number) =>
      nc >= 0 && nc < map.cols && nr >= 0 && nr < map.rows && map.tiles[nr][nc] === TileType.Soil;

    const topEdge = !isSoil(c, r - 1);
    const bottomEdge = !isSoil(c, r + 1);
    const leftEdge = !isSoil(c - 1, r);
    const rightEdge = !isSoil(c + 1, r);

    if (topEdge) {
      g.fillStyle = PALETTE.grassDark;
      g.fillRect(x, y, 32, 2);
      g.fillStyle = PALETTE.soilDark;
      g.fillRect(x, y + 2, 32, 1);
    }
    if (bottomEdge) {
      g.fillStyle = PALETTE.soilDark;
      g.fillRect(x, y + 29, 32, 1);
      g.fillStyle = PALETTE.grassDark;
      g.fillRect(x, y + 30, 32, 2);
    }
    if (leftEdge) {
      g.fillStyle = PALETTE.grassDark;
      g.fillRect(x, y, 2, 32);
      g.fillStyle = PALETTE.soilDark;
      g.fillRect(x + 2, y, 1, 32);
    }
    if (rightEdge) {
      g.fillStyle = PALETTE.soilDark;
      g.fillRect(x + 29, y, 1, 32);
      g.fillStyle = PALETTE.grassDark;
      g.fillRect(x + 30, y, 2, 32);
    }

    // Small wooden corner stakes framing the arable field
    if (
      (topEdge && leftEdge) ||
      (topEdge && rightEdge) ||
      (bottomEdge && leftEdge) ||
      (bottomEdge && rightEdge)
    ) {
      const sx = leftEdge ? x + 2 : x + 25;
      const sy = topEdge ? y + 1 : y + 24;
      g.fillStyle = PALETTE.woodDark;
      g.fillRect(sx, sy, 5, 7);
      g.fillStyle = PALETTE.woodTrim;
      g.fillRect(sx + 1, sy, 3, 2);
    }
  }

  public triggerCameraShake(intensity: number, duration = 0.18): void {
    if (intensity <= 0) return;
    if (intensity >= this.shakeIntensity || this.shakeTimer <= 0) {
      this.shakeIntensity = intensity;
      this.shakeDuration = Math.max(0.08, duration);
      this.shakeTimer = this.shakeDuration;
    }
  }

  public updateCamera(
    gameState: GameState,
    player: Player,
    map: GameMap,
    time: number,
    dt = 0.016
  ): void {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
    let targetX: number;
    let targetY: number;

    const interiorDef = getInteriorDefinition(map.id);
    if (gameState !== 'PLAYING') {
      // Gentle cinematic drift across Deep-Root Farm showcasing the barn, house, soil plot, and Gideon
      const maxX = Math.max(0, map.width - this.viewW);
      const maxY = Math.max(0, map.height - this.viewH);
      targetX = maxX * (0.36 + 0.28 * Math.sin(time * 0.14));
      targetY = maxY * (0.34 + 0.12 * Math.cos(time * 0.11));
    } else if (interiorDef) {
      // Center fixed 640x360 pixel-art interior scenes cleanly inside widescreen viewport with zero stretching
      targetX = -(this.viewW - SCREEN.WIDTH) * 0.5;
      targetY = -(this.viewH - SCREEN.HEIGHT) * 0.5;
    } else {
      // Lock camera smoothly onto player center
      targetX = player.x - this.viewW * 0.5;
      targetY = player.y - player.spriteHeight * 0.35 - this.viewH * 0.5;
    }

    // Clamp to map bounds (interiors stay cleanly centered at exact 1:1 aspect ratio)
    const clampedX = interiorDef
      ? -(this.viewW - SCREEN.WIDTH) * 0.5
      : map.width <= this.viewW
      ? -(this.viewW - map.width) * 0.5
      : Math.max(0, Math.min(map.width - this.viewW, targetX));
    const clampedY = interiorDef
      ? -(this.viewH - SCREEN.HEIGHT) * 0.5
      : map.height <= this.viewH
      ? -(this.viewH - map.height) * 0.5
      : Math.max(0, Math.min(map.height - this.viewH, targetY));

    // Snap immediately on map switch, interior, title menu, or teleport; otherwise smooth 60fps lerp
    const distFromTarget = Math.hypot(clampedX - this.smoothCamX, clampedY - this.smoothCamY);
    if (
      map.id !== this.lastCameraMapId ||
      interiorDef ||
      gameState !== 'PLAYING' ||
      distFromTarget > 220
    ) {
      this.smoothCamX = clampedX;
      this.smoothCamY = clampedY;
      this.lastCameraMapId = map.id;
    } else {
      const follow = 1 - Math.exp(-10.5 * safeDt);
      this.smoothCamX += (clampedX - this.smoothCamX) * follow;
      this.smoothCamY += (clampedY - this.smoothCamY) * follow;
      if (Math.abs(clampedX - this.smoothCamX) < 0.08) this.smoothCamX = clampedX;
      if (Math.abs(clampedY - this.smoothCamY) < 0.08) this.smoothCamY = clampedY;
    }

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
      const decay = this.shakeDuration > 0 ? this.shakeTimer / this.shakeDuration : 0;
      const amp = this.shakeIntensity * decay;
      shakeX = Math.sin(time * 62) * amp;
      shakeY = Math.cos(time * 54) * amp;
    }

    // Quantize to exact screen pixel grid for ultra-fluid motion with zero shimmer
    this.camX = Math.round((this.smoothCamX + shakeX) * this.renderScale) / this.renderScale;
    this.camY = Math.round((this.smoothCamY + shakeY) * this.renderScale) / this.renderScale;
  }

  public render(
    gameState: GameState,
    map: GameMap,
    player: Player,
    farming: FarmingSystem,
    cards: CardCollectionSystem,
    timeSnap: TimeSnapshot,
    fogMultiplier: number,
    time: number,
    showSafeArea: boolean,
    nearNpcPrompt: { x: number; y: number; text: string } | null,
    pickupPrompt: { x: number; y: number; text: string } | null,
    worldPrompt: { x: number; y: number; text: string } | null,
    exitSignPrompt: { x: number; y: number; text: string } | null,
    debugAssetsText: string,
    fadeAlpha = 0,
    craftingStations: CraftingStationSnapshot[] = [],
    bakeryRestored = false,
    mineFloorState: MineFloorState | null = null,
    activeSlash: SwordSlashEffect | null = null,
    showGhostShipShimmer = false,
    stage11b2?: {
      beehiveReady: boolean;
      beehiveMagical: boolean;
      chargeHighlightTiles: Array<{ col: number; row: number }>;
      chargeTierColor: string;
      hasMagnetRing: boolean;
      equippedArmorId?: string | null;
      placedHousePlushies?: PlacedHousePlushie[];
      placedMachines?: PlacedFarmMachine[];
      mossGolems?: MossGolemEntity[];
      cosmetics?: CosmeticsState;
      language?: 'pt-BR' | 'en';
      adultParrotRadar?: {
        active: boolean;
        alertX: number | null;
        alertY: number | null;
      };
      // Phase 3C: Upgraded Farmhouse, 20-Plushie Shelf, Nursery & Museum Vitrines
      houseUpgraded?: boolean;
      unlockedPlushieIds?: PlushieItemId[];
      cribInstalled?: boolean;
      hasChild?: boolean;
      museumDonatedIds?: string[];
      // Gameplay Overhaul: Full 6-slot visible gear, Evolutionary Buildings & Attack Cooldown Arc
      equipment?: EquipmentLoadout;
      buildingLevels?: BuildingLevels;
      attackCooldownRatio?: number;
      toolLevels?: ToolUpgradeLevels;
      equippedItemId?: ItemId | null;
      // Phase 3D: 4 Valley Restoration Projects, Navigable River Boat, Wake Particles & Celebration Fireworks
      boat?: BoatSnapshot;
      boatWakeParticles?: Array<{ x: number; y: number; life: number; maxLife: number; radius: number }>;
      completedValleyProjects?: ValleyProjectId[];
      waterfallChestOpened?: boolean;
      celebrationFireworks?: Array<{ x: number; y: number; color: string; life: number; maxLife: number; size: number }>;
      // Hidden Morality: Atmospheric Night Apparitions & Pentagram Sewer Gate state
      ambientApparitions?: AmbientApparition[];
      pentagramKeyUnlocked?: boolean;
      groundDrops?: WorldGroundDrop[];
      // Brother Valdir special animation & comical speech bubble state
      valdirAnim?: {
        birraFrame: 0 | 1 | 2 | 3 | null;
        bubbleText: string | null;
        bubbleX: number;
        bubbleY: number;
        huffSteam: boolean;
      } | null;
      // Full-screen Night Sky -> Dawn sleep cutscene state
      sleepCutscene?: {
        phase: 'night_fade_in' | 'night_hold' | 'dawn_fade_out';
        progress: number;
        fromDay: number;
        toDay: number;
        exhausted?: boolean;
      } | null;
      // Builder Mode brick roads, planted grass, safe crop uproot highlight, & Time-Warp Potion overhead clock
      farmBrickTiles?: Array<{ col: number; row: number }>;
      farmGrassTiles?: Array<{ col: number; row: number }>;
      builderPreview?: {
        col: number;
        row: number;
        tool: 'brick' | 'grass';
        exists: boolean;
        valid: boolean;
        hasBricks: boolean;
      } | null;
      pendingUprootTile?: { col: number; row: number } | null;
      timeWarp?: {
        remainingSec: number;
        scale: number;
        stacks: number;
      } | null;
      twinsSwapped?: boolean;
    }
  ): void {
    const ctx = this.ctx;
    ctx.setTransform(this.renderScale, 0, 0, this.renderScale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const isFarm = map.id === 'farm';
    const isGreenhouse = map.id === 'interior_greenhouse';
    const isMines = map.id === 'mines';
    const isCatacombs = map.id === 'catacombs';
    const isEveningWindow = gameState !== 'PLAYING' ? true : timeSnap.minutes >= 17 * 60;
    const isTwilightOrNight = isEveningWindow;

    const isIndoor = isInteriorMap(map.id);
    this.currentRenderIsIndoor = isIndoor;
    this.currentBeehiveReady = stage11b2?.beehiveReady ?? false;
    this.currentBeehiveMagical = stage11b2?.beehiveMagical ?? false;
    this.currentEquippedArmorId = stage11b2?.equippedArmorId ?? null;
    this.currentEquipment = stage11b2?.equipment ?? null;
    this.currentBuildingLevels = stage11b2?.buildingLevels ?? null;
    this.currentAttackCooldownRatio = stage11b2?.attackCooldownRatio ?? 0;
    this.currentCosmetics = stage11b2?.cosmetics ?? null;
    this.currentToolLevels = stage11b2?.toolLevels ?? null;
    this.currentEquippedItemId = stage11b2?.equippedItemId ?? null;
    this.currentLanguage = stage11b2?.language ?? 'pt-BR';
    this.currentPentagramKeyUnlocked = stage11b2?.pentagramKeyUnlocked ?? false;
    this.currentTwinsSwapped = stage11b2?.twinsSwapped ?? false;
    this.currentValdirAnim = stage11b2?.valdirAnim ?? null;
    this.currentPlacedMachines = stage11b2?.placedMachines ?? [];

    if (map.groundDirty) {
      this.bakeStaticGround(map);
      map.groundDirty = false;
    }

    // 0. Title Screen Atmospheric Hero Art (public/assets/ui/hero_art_16x9.jpg) + Drifting Mist
    if (gameState === 'TITLE_MENU') {
      const heroImg = this.assets.getImage('heroArt16x9');
      if (heroImg) {
        this.drawTitleHeroBackdrop(ctx, heroImg, time);
        this.drawVignette(ctx);
        if (fadeAlpha > 0.005) {
          ctx.fillStyle = `rgba(27, 42, 56, ${Math.min(1, fadeAlpha).toFixed(3)})`;
          ctx.fillRect(0, 0, this.viewW, this.viewH);
        }
        if (showSafeArea) {
          this.drawSafeAreaGuide(ctx, debugAssetsText);
        }
        return;
      }
    }

    // 1. Clear with official Night Shadow (#1B2A38)
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // 2. Draw dedicated 16:9 interior background (with automatic Lv.1 / Lv.2 / Lv.3 HD visual evolution!)
    const activeInteriorDef = isIndoor ? getInteriorDefinition(map.id) : null;
    const isUpgradedHouse =
      map.id === 'house' &&
      (Boolean(stage11b2?.houseUpgraded) || (this.currentBuildingLevels?.house ?? 1) >= 2);
    const interiorUpgradeLevel = this.getInteriorUpgradeLevel(
      map.id,
      this.currentBuildingLevels,
      Boolean(stage11b2?.houseUpgraded)
    );
    const interiorBgImg = activeInteriorDef
      ? this.getEvolvedInteriorImage(activeInteriorDef.bgAssetKey, interiorUpgradeLevel, map.id)
      : null;
    if (interiorBgImg && interiorBgImg.naturalWidth > 0) {
      const isBarnInterior = map.id === 'interior_barn';
      const isHdPhotoInterior =
        !isBarnInterior &&
        (interiorBgImg.naturalWidth >= 1000 ||
          isUpgradedHouse ||
          map.id === 'interior_museum' ||
          map.id === 'interior_cult_hall' ||
          map.id === 'interior_evangelical_church' ||
          map.id === 'interior_engineer' ||
          map.id === 'interior_petshop' ||
          isFamilyInterior(map.id));
      if (isBarnInterior) {
        // Fit full 4:3 barn artwork into 640x360 so both the gothic attic windows and bottom double doors stay visible
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(interiorBgImg, -this.camX, -this.camY, SCREEN.WIDTH, SCREEN.HEIGHT);
        ctx.restore();
        ctx.save();
        ctx.translate(-this.camX, -this.camY);
        this.drawAncientBarnInteriorAtmosphere(ctx, time);
        ctx.restore();
      } else if (isHdPhotoInterior) {
        // Aspect-ratio-preserving cover crop at full HD sharpness (zero blur or stretching)
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        const imgAspect = interiorBgImg.naturalWidth / Math.max(1, interiorBgImg.naturalHeight);
        const targetAspect = SCREEN.WIDTH / SCREEN.HEIGHT;
        let sx = 0;
        let sy = 0;
        let sw = interiorBgImg.naturalWidth;
        let sh = interiorBgImg.naturalHeight;
        if (imgAspect > targetAspect + 0.01) {
          sw = Math.round(interiorBgImg.naturalHeight * targetAspect);
          sx = Math.round((interiorBgImg.naturalWidth - sw) * 0.5);
        } else if (imgAspect < targetAspect - 0.01) {
          sh = Math.round(interiorBgImg.naturalWidth / targetAspect);
          sy = Math.round((interiorBgImg.naturalHeight - sh) * 0.5);
        }
        ctx.drawImage(
          interiorBgImg,
          sx,
          sy,
          sw,
          sh,
          -this.camX,
          -this.camY,
          SCREEN.WIDTH,
          SCREEN.HEIGHT
        );
        ctx.restore();
      } else {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(interiorBgImg, -this.camX, -this.camY, SCREEN.WIDTH, SCREEN.HEIGHT);
      }
      ctx.imageSmoothingEnabled = false;
    } else if (isUpgradedHouse) {
      ctx.save();
      ctx.translate(-this.camX, -this.camY);
      this.drawUpgradedHouseInteriorFallback(
        ctx,
        time,
        Boolean(stage11b2?.cribInstalled || stage11b2?.hasChild),
        Boolean(stage11b2?.hasChild)
      );
      ctx.restore();
    } else if (map.id === 'interior_museum') {
      ctx.save();
      ctx.translate(-this.camX, -this.camY);
      this.drawMuseumInteriorFallback(ctx, time, (stage11b2?.museumDonatedIds?.length ?? 0) >= 9);
      ctx.restore();
    } else if (map.id === 'interior_cult_hall') {
      ctx.save();
      ctx.translate(-this.camX, -this.camY);
      this.drawCultHallInteriorFallback(ctx, time);
      ctx.restore();
    } else if (map.id === 'interior_evangelical_church') {
      ctx.save();
      ctx.translate(-this.camX, -this.camY);
      this.drawEvangelicalChurchInteriorFallback(ctx, time);
      ctx.restore();
    } else if (map.id === 'sewers') {
      const sewerBg = this.assets.getImage('interiorEsgotoHd');
      if (sewerBg && sewerBg.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(sewerBg, -this.camX, -this.camY, map.width, map.height);
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = 'rgba(10, 22, 24, 0.22)';
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      } else {
        ctx.drawImage(this.groundCanvas, -this.camX, -this.camY);
      }
    } else if (isCatacombs) {
      const cataBg = this.assets.getImage('interiorCatacumbasHd');
      if (cataBg && cataBg.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(cataBg, -this.camX, -this.camY, map.width, map.height);
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = 'rgba(12, 16, 26, 0.28)';
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      } else {
        ctx.drawImage(this.groundCanvas, -this.camX, -this.camY);
      }
    } else if (map.id === 'quarry') {
      const quarryBg = this.assets.getImage('cenarioPedreiraHd');
      if (quarryBg && quarryBg.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(quarryBg, -this.camX, -this.camY, map.width, map.height);
        ctx.imageSmoothingEnabled = false;
        // Seamlessly cover broken hand-painted quarry floor boulders with crushed quarry earth & pebble chips
        if (map.quarryDepletedPatches.length > 0) {
          ctx.save();
          ctx.translate(-this.camX, -this.camY);
          for (const patch of map.quarryDepletedPatches) {
            const pcx = patch.x + patch.w * 0.5;
            const pcy = patch.y + patch.h * 0.54;
            const rx = patch.w * 0.64;
            const ry = patch.h * 0.58;
            const dirtGrad = ctx.createRadialGradient(pcx, pcy, 4, pcx, pcy, Math.max(rx, ry));
            dirtGrad.addColorStop(0, 'rgba(134, 123, 105, 0.98)');
            dirtGrad.addColorStop(0.66, 'rgba(126, 115, 98, 0.94)');
            dirtGrad.addColorStop(1, 'rgba(126, 115, 98, 0)');
            ctx.fillStyle = dirtGrad;
            ctx.beginPath();
            ctx.ellipse(pcx, pcy, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            // Scattered chipped pebbles matching the mined ore color
            const chipColor =
              patch.oreKind === 'marble'
                ? '#DCD7CC'
                : patch.oreKind === 'gold'
                ? '#C89E44'
                : patch.oreKind === 'copper'
                ? '#AD6438'
                : patch.oreKind === 'coal'
                ? '#363A44'
                : '#6D685E';
            const chipOffsets = [
              [-9, -3, 3, 2],
              [6, -5, 3, 2],
              [-4, 5, 4, 2],
              [9, 4, 3, 2],
              [0, 0, 2, 2],
            ];
            for (const [ox, oy, cw, ch] of chipOffsets) {
              ctx.fillStyle = 'rgba(42, 37, 30, 0.45)';
              ctx.fillRect(Math.round(pcx + ox), Math.round(pcy + oy + 1), cw, ch);
              ctx.fillStyle = chipColor;
              ctx.fillRect(Math.round(pcx + ox), Math.round(pcy + oy), cw, ch);
            }
          }
          ctx.restore();
        }
      } else {
        ctx.drawImage(this.groundCanvas, -this.camX, -this.camY);
      }
    } else if (isMines) {
      const mineBg = this.assets.getImage('interiorMinaAndar');
      if (mineBg && mineBg.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(mineBg, -this.camX, -this.camY, map.width, map.height);
        ctx.imageSmoothingEnabled = false;
        // Distinct 3-biome atmospheric tint & ambient motes across Floors 1..30
        const floorNum = mineFloorState?.floor ?? 1;
        const biome = getMineBiomeForFloor(floorNum);
        const depthRatio = ((floorNum - 1) % 10) / 9;
        if (biome.id === 'stone_iron') {
          const stoneTints: Record<number, string> = {
            1: 'rgba(42, 26, 16, 0.28)',
            2: 'rgba(20, 34, 46, 0.34)',
            3: 'rgba(22, 24, 48, 0.36)',
            4: 'rgba(46, 34, 14, 0.32)',
            5: 'rgba(12, 42, 34, 0.38)',
          };
          ctx.fillStyle =
            stoneTints[floorNum] ??
            `rgba(${Math.round(28 + depthRatio * 34)}, ${Math.round(30 - depthRatio * 8)}, ${Math.round(36 - depthRatio * 14)}, ${(0.34 + depthRatio * 0.08).toFixed(2)})`;
        } else if (biome.id === 'magma_basalt') {
          // Magma & Basalt (Floors 11–20): deep volcanic crimson-amber glow
          ctx.fillStyle = `rgba(${Math.round(72 + depthRatio * 34)}, ${Math.round(20 + depthRatio * 8)}, 12, ${(0.36 + depthRatio * 0.1).toFixed(2)})`;
        } else {
          // Obsidian & Mist (Floors 21–30): abyssal violet-indigo & spectral mist
          ctx.fillStyle = `rgba(${Math.round(28 + depthRatio * 18)}, ${Math.round(14 + depthRatio * 16)}, ${Math.round(58 + depthRatio * 22)}, ${(0.4 + depthRatio * 0.1).toFixed(2)})`;
        }
        ctx.fillRect(0, 0, this.viewW, this.viewH);

        // Biome-specific drifting motes (dust, rising magma embers, or spectral mist wisps)
        ctx.save();
        const moteCount = biome.id === 'stone_iron' ? 20 : 28;
        for (let i = 0; i < moteCount; i++) {
          const mx =
            biome.id === 'magma_basalt'
              ? ((i * 73 + Math.sin(time * 1.8 + i) * 20) % (this.viewW + 20) + this.viewW) %
                this.viewW
              : ((i * 89 + time * (8 + (i % 4) * 3)) % (this.viewW + 40)) - 20;
          const my =
            biome.id === 'magma_basalt'
              ? ((this.viewH - ((i * 47 + time * (16 + (i % 5) * 5)) % (this.viewH + 20))) +
                  this.viewH) %
                this.viewH
              : ((i * 53 + Math.sin(time * 1.1 + i) * 18) % (this.viewH + 20) + this.viewH) %
                this.viewH;
          const alpha = 0.24 + 0.28 * Math.sin(time * 2.6 + i * 1.7);
          if (biome.id === 'magma_basalt') {
            ctx.fillStyle =
              i % 3 === 0
                ? `rgba(255, 206, 92, ${alpha.toFixed(2)})`
                : `rgba(255, 108, 42, ${alpha.toFixed(2)})`;
          } else if (biome.id === 'obsidian_mist') {
            ctx.fillStyle =
              i % 2 === 0
                ? `rgba(192, 132, 252, ${alpha.toFixed(2)})`
                : `rgba(45, 212, 191, ${alpha.toFixed(2)})`;
          } else {
            ctx.fillStyle =
              floorNum >= 5
                ? `rgba(63, 224, 160, ${alpha.toFixed(2)})`
                : floorNum >= 4
                ? `rgba(242, 201, 76, ${alpha.toFixed(2)})`
                : `rgba(210, 228, 245, ${alpha.toFixed(2)})`;
          }
          ctx.fillRect(Math.round(mx), Math.round(my), biome.id === 'obsidian_mist' ? 3 : 2, 2);
        }
        ctx.restore();
      } else {
        ctx.drawImage(this.groundCanvas, -this.camX, -this.camY);
      }
    } else if (map.id === 'interior_salon') {
      this.drawSalonInteriorFallback(ctx, time);
    } else if (map.id === 'interior_arcade') {
      this.drawArcadeInteriorFallback(ctx, time);
    } else {
      ctx.drawImage(this.groundCanvas, -this.camX, -this.camY);
    }

    ctx.save();
    ctx.translate(-this.camX, -this.camY);

    // 3. Dynamic tilled / watered soil tiles & HD animated rivers/brooks + bridges
    if (isFarm || isGreenhouse) {
      if (isFarm) {
        if (timeSnap.season === 'winter') {
          this.drawWinterGroundOverlay(ctx, map);
        }
        this.drawFarmRiverAnimation(ctx, map, time);
        if (stage11b2?.farmGrassTiles && stage11b2.farmGrassTiles.length > 0) {
          this.drawFarmPlantedGrass(ctx, map, stage11b2.farmGrassTiles);
        }
        if (stage11b2?.farmBrickTiles && stage11b2.farmBrickTiles.length > 0) {
          this.drawFarmBrickRoads(ctx, stage11b2.farmBrickTiles);
        }
      }
      this.drawTilledPlots(ctx, farming, isGreenhouse);

      // 4. Target tile highlight (Builder preview, pending crop uproot confirm, charge area, or dotted 32x32 outline)
      if (gameState === 'PLAYING') {
        if (isFarm && stage11b2?.builderPreview) {
          this.drawBuilderTilePreview(ctx, stage11b2.builderPreview, time);
        } else {
          const chargeTiles = stage11b2?.chargeHighlightTiles;
          if (chargeTiles && chargeTiles.length > 0) {
            this.drawChargeTileHighlights(
              ctx,
              chargeTiles,
              stage11b2?.chargeTierColor ?? '#D9B45B',
              time
            );
          } else {
            const target = farming.getTargetTileAhead(
              player.x,
              player.y,
              player.facing,
              map.cols,
              map.rows
            );
            this.drawTargetTileHighlight(
              ctx,
              target.col,
              target.row,
              isGreenhouse
                ? farming.isArable(target.col, target.row, true)
                : map.canTillFarmTile(target.col, target.row),
              time
            );
          }
        }
        if (stage11b2?.pendingUprootTile) {
          this.drawPendingUprootHighlight(
            ctx,
            stage11b2.pendingUprootTile.col,
            stage11b2.pendingUprootTile.row,
            time
          );
        }
      }

      // 5. Ground-level animated runic spill in front of the Ancient Barn door (#3FE0A0)
      if (isFarm) {
        this.drawBarnGroundGlow(ctx, time);
      }
    } else if (map.id === 'square') {
      if (timeSnap.season === 'winter') {
        this.drawWinterGroundOverlay(ctx, map);
      }
      this.drawFarmRiverAnimation(ctx, map, time);
      this.drawSquareDampSheen(ctx, time);
    } else if (
      map.id === 'church' ||
      map.id === 'woods' ||
      map.id === 'quarry' ||
      map.id === 'sewers' ||
      map.id === 'swamp' ||
      map.id === 'graveyard' ||
      map.id === 'gym'
    ) {
      if (timeSnap.season === 'winter' && map.id !== 'sewers') {
        this.drawWinterGroundOverlay(ctx, map);
      }
      if (map.id !== 'quarry') {
        this.drawFarmRiverAnimation(ctx, map, time);
      }
    } else if (map.id === 'waterfall') {
      if (timeSnap.season === 'winter') {
        this.drawWinterGroundOverlay(ctx, map);
      }
      this.drawFarmRiverAnimation(ctx, map, time);
      this.drawWaterfallCascade(ctx, time);
    } else if (map.id === 'beach') {
      if (timeSnap.season === 'winter') {
        this.drawWinterGroundOverlay(ctx, map);
      }
      this.drawFarmRiverAnimation(ctx, map, time);
      this.drawBeachWaterAnimation(ctx, map, time, showGhostShipShimmer);
    } else if (isMines && mineFloorState) {
      this.drawMineFloorGroundFeatures(ctx, mineFloorState, time);
    } else if (map.id === 'interior_church' && !interiorBgImg) {
      this.drawChurchFloorLightBeams(ctx, time);
    } else if (map.id === 'interior_tavern') {
      this.drawTavernGameHotspots(ctx, time);
    } else if (isUpgradedHouse) {
      this.drawUpgradedHouseLiveDetails(
        ctx,
        time,
        stage11b2?.unlockedPlushieIds ?? [],
        Boolean(stage11b2?.hasChild),
        (stage11b2?.museumDonatedIds?.length ?? 0) >= 9
      );
    } else if (map.id === 'interior_museum') {
      this.drawMuseumVitrines(ctx, time, stage11b2?.museumDonatedIds ?? []);
    }

    // 5a. Subtle luminous directional trail arrows on all open outdoor map exits
    if (!isIndoor && !isMines) {
      this.drawMapExitIndicators(ctx, map, time);
    }

    // 5b. Daily upturned-earth Dig Spots (Farm, Woods, Beach) drawn flat on the ground
    if (!isIndoor && !isMines && map.digSpots.length > 0) {
      for (const spot of map.digSpots) {
        if (spot.dug) continue;
        if (
          spot.x < this.camX - 32 ||
          spot.x > this.camX + this.viewW + 32 ||
          spot.y < this.camY - 32 ||
          spot.y > this.camY + this.viewH + 32
        ) {
          continue;
        }
        this.drawDigSpot(ctx, spot, time);
      }
    }

    // 6. Player footstep dust, grass splashes & tool impact particles
    ctx.save();
    for (const p of player.dustParticles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife)) * 0.85;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.restore();

    // 7. Y-Sorted render queue (Props + Planted Crops + Visible World Cards + Player)
    const renderItems: Array<{ sortY: number; draw: () => void }> = [];

    const stationMap = new Map<string, CraftingStationSnapshot>();
    for (const st of craftingStations) {
      stationMap.set(st.stationId, st);
    }

    const npcByPropId = new Map<string, NpcEntity>();
    for (const npc of map.npcs) {
      // Strict same-environment rule: only bind NPCs residing in the active map/interior
      if (npc.mapId !== map.id) continue;
      npcByPropId.set(npc.id, npc);
    }

    const outdoorNightCurfew = !isIndoor && timeSnap.minutes >= 20 * 60;
    const outdoorWeatherShelter =
      !isIndoor && (timeSnap.weather === 'rain' || timeSnap.weather === 'storm');
    this.currentPlayerWorldX = player.x;
    this.currentPlayerWorldY = player.y;
    this.currentPickaxeTargetRockId =
      gameState === 'PLAYING' && this.currentEquippedItemId === 'iron_pickaxe'
        ? map.findTargetBreakableRock(player.x, player.y, player.facing)?.id ?? null
        : null;
    for (const prop of map.props) {
      if (
        prop.x + prop.w < this.camX - 48 ||
        prop.x > this.camX + this.viewW + 48 ||
        prop.y + prop.h < this.camY - 48 ||
        prop.y > this.camY + this.viewH + 48
      ) {
        continue;
      }
      const npcEntity = npcByPropId.get(prop.id);
      if (prop.id.startsWith('npc-') && (!npcEntity || npcEntity.mapId !== map.id)) {
        continue;
      }
      // Smart Outdoor Routine: keep NPCs visible while actively walking home or to a door,
      // and hide them only once they have retired inside or when already sheltered.
      const isActivelyWalkingToShelter =
        npcEntity?.routineState === 'walkingToDoor' ||
        npcEntity?.routineState === 'walking_home';
      if (
        !isIndoor &&
        npcEntity &&
        !isActivelyWalkingToShelter &&
        (npcEntity.routineState === 'inside' ||
          !GameMap.isNpcVisibleOutdoors(
            npcEntity.npcId,
            timeSnap.minutes,
            timeSnap.weekdayIndex,
            timeSnap.weather
          ))
      ) {
        continue;
      }
      renderItems.push({
        sortY: prop.sortY,
        draw: () =>
          this.drawProp(
            ctx,
            prop,
            time,
            timeSnap.minutes,
            isTwilightOrNight,
            stationMap,
            bakeryRestored,
            npcEntity
          ),
      });
    }

    // Planted crops & sprinklers Y-sorted at bottom of their 32x32 tile (Farm & Greenhouse!)
    if (isFarm || isGreenhouse) {
      const activeTileMap = isGreenhouse ? farming.greenhouseTiles : farming.tiles;
      const activeSprinklers = isGreenhouse ? farming.greenhouseSprinklers : farming.sprinklers;
      activeTileMap.forEach((tile) => {
        if (!tile.crop) return;
        const tx = tile.col * WORLD.TILE_SIZE;
        const ty = tile.row * WORLD.TILE_SIZE;
        if (
          tx + 32 < this.camX - 16 ||
          tx > this.camX + this.viewW + 16 ||
          ty + 32 < this.camY - 16 ||
          ty > this.camY + this.viewH + 16
        ) {
          return;
        }
        renderItems.push({
          sortY: ty + 24,
          draw: () => this.drawPlantedCrop(ctx, tile, time),
        });
      });

      // Placed Farm / Greenhouse Automation Sprinklers
      for (const sp of activeSprinklers) {
        const sx = sp.col * WORLD.TILE_SIZE;
        const sy = sp.row * WORLD.TILE_SIZE;
        if (
          sx + 32 < this.camX - 24 ||
          sx > this.camX + this.viewW + 24 ||
          sy + 32 < this.camY - 24 ||
          sy > this.camY + this.viewH + 24
        ) {
          continue;
        }
        renderItems.push({
          sortY: sy + 22,
          draw: () => this.drawPlacedSprinkler(ctx, sp, farming.sprinklerSprayTimer, time),
        });
      }

      // Bloco 1: Farm Weeds (small & large) Y-sorted in farm soil/meadow
      if (isFarm && farming.weeds.length > 0) {
        for (const weed of farming.weeds) {
          const wx = weed.col * WORLD.TILE_SIZE;
          const wy = weed.row * WORLD.TILE_SIZE;
          if (
            wx + 32 < this.camX - 24 ||
            wx > this.camX + this.viewW + 24 ||
            wy + 32 < this.camY - 24 ||
            wy > this.camY + this.viewH + 24
          ) {
            continue;
          }
          renderItems.push({
            sortY: wy + 25,
            draw: () => this.drawFarmWeed(ctx, weed.col, weed.row, weed.size, time),
          });
        }
      }

      // Bloco 1: Player-Planted 4-Stage Trees (Common & Fruit) Y-sorted on the Farm
      if (isFarm && farming.plantedTrees.length > 0) {
        for (const ptree of farming.plantedTrees) {
          const tx = ptree.col * WORLD.TILE_SIZE;
          const ty = ptree.row * WORLD.TILE_SIZE;
          if (
            tx + 96 < this.camX - 64 ||
            tx - 64 > this.camX + this.viewW + 64 ||
            ty + 64 < this.camY - 120 ||
            ty - 120 > this.camY + this.viewH + 64
          ) {
            continue;
          }
          renderItems.push({
            sortY: ty + 28,
            draw: () => this.drawPlantedFarmTree(ctx, ptree, time),
          });
        }
      }

      // Stage 3B: Player-placed Automation Machines (Ore Furnace, Cheese & Jam Press, Mead Barrel)
      if (isFarm && stage11b2?.placedMachines?.length) {
        for (const machine of stage11b2.placedMachines) {
          const mx = machine.col * WORLD.TILE_SIZE;
          const my = machine.row * WORLD.TILE_SIZE;
          if (
            mx + 40 < this.camX - 32 ||
            mx > this.camX + this.viewW + 32 ||
            my + 40 < this.camY - 32 ||
            my > this.camY + this.viewH + 32
          ) {
            continue;
          }
          renderItems.push({
            sortY: my + 28,
            draw: () => this.drawPlacedFarmMachine(ctx, machine, time, stationMap),
          });
        }
      }

      // Stage 3B: Autonomous Moss Golem Farm Helpers (4x4 spritesheet / handcrafted fallback)
      if (isFarm && stage11b2?.mossGolems?.length) {
        for (const golem of stage11b2.mossGolems) {
          if (
            golem.x < this.camX - 64 ||
            golem.x > this.camX + this.viewW + 64 ||
            golem.y < this.camY - 64 ||
            golem.y > this.camY + this.viewH + 64
          ) {
            continue;
          }
          renderItems.push({
            sortY: golem.y + 4,
            draw: () => this.drawMossGolem(ctx, golem, time),
          });
        }
      }
    }

    // Scythe-cuttable Wild Tall Grass Tufts (Farm & Whispering Woods)
    if (!isIndoor && !isMines && map.tallGrassNodes.length > 0) {
      for (const tuft of map.tallGrassNodes) {
        if (tuft.cut) continue;
        if (
          tuft.x < this.camX - 32 ||
          tuft.x > this.camX + this.viewW + 32 ||
          tuft.y < this.camY - 32 ||
          tuft.y > this.camY + this.viewH + 32
        ) {
          continue;
        }
        renderItems.push({
          sortY: tuft.y + 8,
          draw: () => this.drawTallGrassTuft(ctx, tuft, time),
        });
      }
    }

    // Whispering Woods & Graveyard daily forageables / relics (Hardwood, Phosphor Mushroom, Rare Herb, Ancient Bone)
    if ((map.id === 'woods' || map.id === 'graveyard') && map.forageNodes.length > 0) {
      for (const node of map.forageNodes) {
        if (node.collected) continue;
        renderItems.push({
          sortY: node.y + 8,
          draw: () => this.drawForageNode(ctx, node, time),
        });
      }
    }

    // Collectible World Ground Drops (items dropped when backpack is full / over weight limit)
    if (stage11b2?.groundDrops && stage11b2.groundDrops.length > 0) {
      for (const drop of stage11b2.groundDrops) {
        if (drop.mapId !== map.id) continue;
        if (
          drop.x < this.camX - 48 ||
          drop.x > this.camX + this.viewW + 48 ||
          drop.y < this.camY - 48 ||
          drop.y > this.camY + this.viewH + 48
        ) {
          continue;
        }
        renderItems.push({
          sortY: drop.y + 6,
          draw: () => this.drawWorldGroundDrop(ctx, drop, time),
        });
      }
    }

    // Harvestable Wild Flowers (15-20 daily across expanded outdoor maps)
    for (const fl of map.flowerNodes) {
      if (fl.collected) continue;
      if (
        fl.x < this.camX - 36 ||
        fl.x > this.camX + this.viewW + 36 ||
        fl.y < this.camY - 36 ||
        fl.y > this.camY + this.viewH + 36
      ) {
        continue;
      }
      renderItems.push({
        sortY: fl.y + 6,
        draw: () => this.drawWildFlower(ctx, fl, time),
      });
    }

    // All Live Animals (Farm Pets, Mountable Horse, Corral Livestock & Wild/Urban Fauna)
    for (const animal of map.animals) {
      if (animal.mountedHidden || animal.hunted || animal.shelteredHidden) continue;
      if (
        animal.x < this.camX - 64 ||
        animal.x > this.camX + this.viewW + 64 ||
        animal.y < this.camY - 64 ||
        animal.y > this.camY + this.viewH + 64
      ) {
        continue;
      }
      renderItems.push({
        sortY: animal.y,
        draw: () => this.drawWorldAnimal(ctx, animal, time),
      });
    }

    // Pre-3C: Hostile Fauna (Catacomb Specters & Territorial Swamp Alligators)
    for (const hostile of map.hostiles) {
      if (hostile.defeated) continue;
      if (
        hostile.x < this.camX - 72 ||
        hostile.x > this.camX + this.viewW + 72 ||
        hostile.y < this.camY - 72 ||
        hostile.y > this.camY + this.viewH + 72
      ) {
        continue;
      }
      renderItems.push({
        sortY: hostile.y,
        draw: () => this.drawHostileCreature(ctx, hostile, time),
      });
    }

    // Pre-3C: Adult Parrot Companion gliding near player outdoors + Card/Rare Resource Radar!
    const parrotRadar = stage11b2?.adultParrotRadar;
    if (parrotRadar?.active && !isIndoor && !isMines) {
      renderItems.push({
        sortY: player.y + 4,
        draw: () =>
          this.drawAdultParrotCompanion(
            ctx,
            player.x,
            player.y,
            time,
            parrotRadar.alertX,
            parrotRadar.alertY
          ),
      });
    }

    // Ambient Town Citizens strolling Square, Church & Beach (walk visibly home at night/rain until sheltered)
    for (const citizen of map.citizens) {
      if (citizen.sheltered) continue;
      if ((outdoorNightCurfew || outdoorWeatherShelter) && !citizen.walkingHome) continue;
      if (
        citizen.x < this.camX - 64 ||
        citizen.x > this.camX + this.viewW + 64 ||
        citizen.y < this.camY - 64 ||
        citizen.y > this.camY + this.viewH + 64
      ) {
        continue;
      }
      renderItems.push({
        sortY: citizen.y,
        draw: () => this.drawTownCitizen(ctx, citizen),
      });
    }

    // Municipal Catacombs live rocks, vault chest, and enemies
    if (isMines && mineFloorState) {
      for (const rock of mineFloorState.rocks) {
        renderItems.push({
          sortY: rock.y + 12,
          draw: () => this.drawMineRock(ctx, rock, time),
        });
      }
      for (const mech of mineFloorState.mechanisms) {
        renderItems.push({
          sortY: mech.y + 10,
          draw: () => this.drawMineMechanism(ctx, mech, time),
        });
      }
      if (mineFloorState.vaultZone) {
        const vz = mineFloorState.vaultZone;
        renderItems.push({
          sortY: vz.y + 12,
          draw: () =>
            this.drawMineVaultChest(ctx, vz.x, vz.y, vz.opened, time),
        });
      }
      for (const enemy of mineFloorState.enemies) {
        renderItems.push({
          sortY: enemy.y + 8,
          draw: () => this.drawMineEnemy(ctx, enemy, time),
        });
      }
      for (const bomb of mineFloorState.bombs) {
        renderItems.push({
          sortY: bomb.y + 10,
          draw: () => this.drawMineBomb(ctx, bomb, time),
        });
      }
      for (const drop of mineFloorState.drops) {
        renderItems.push({
          sortY: drop.y + 6,
          draw: () => this.drawMineDrop(ctx, drop, time),
        });
      }
      for (const sw of mineFloorState.shockwaves) {
        renderItems.push({
          sortY: sw.y - 40,
          draw: () => {
            const alpha = Math.max(0.1, Math.min(0.92, sw.timer / Math.max(0.01, sw.duration)));
            const outerRgb =
              sw.color === '#C084FC'
                ? '192, 132, 252'
                : sw.color === '#2DD4BF'
                ? '45, 212, 191'
                : '255, 118, 56';
            const innerRgb =
              sw.color === '#C084FC'
                ? '240, 210, 255'
                : sw.color === '#2DD4BF'
                ? '185, 255, 240'
                : '255, 224, 130';
            ctx.save();
            ctx.strokeStyle = `rgba(${outerRgb}, ${alpha})`;
            ctx.lineWidth = 6 * alpha + 2;
            ctx.beginPath();
            ctx.ellipse(sw.x, sw.y, sw.radius, sw.radius * 0.66, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = `rgba(${innerRgb}, ${alpha * 0.9})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(sw.x, sw.y, Math.max(4, sw.radius - 6), Math.max(3, (sw.radius - 6) * 0.66), 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          },
        });
      }
    }

    // Catacombs exit staircase & ancient lootable chests (zero elevators!)
    if (isCatacombs && map.catacombExitZone) {
      const ez = map.catacombExitZone;
      renderItems.push({
        sortY: ez.y - 8,
        draw: () => this.drawCatacombExitStairs(ctx, ez.x, ez.y, time),
      });
    }
    if (isCatacombs && map.catacombChestZones.length > 0) {
      for (const ch of map.catacombChestZones) {
        renderItems.push({
          sortY: ch.y + 8,
          draw: () => this.drawTreasureChestSprite(ctx, ch.x, ch.y, ch.opened, time, 'emerald', 30),
        });
      }
    }

    // Collectible Legend Cards visible on current map / time / proximity
    for (const pickup of cards.worldPickups) {
      if (
        !cards.isPickupVisible(
          pickup,
          map.id,
          timeSnap.nightCardWindow,
          player.x,
          player.y,
          isEveningWindow,
          timeSnap.season
        )
      ) {
        continue;
      }
      renderItems.push({
        sortY:
          pickup.nightOnly || pickup.proximityRevealRadius !== undefined
            ? pickup.y + 128
            : pickup.y,
        draw: () => this.drawWorldCardPickup(ctx, pickup, time),
      });
    }

    // Collectible Plushies placed as cozy decorations inside the protagonist's Farmhouse ('house')
    if (map.id === 'house' && stage11b2?.placedHousePlushies?.length) {
      for (const plush of stage11b2.placedHousePlushies) {
        const def = getPlushieDef(plush.itemId);
        if (!def) continue;
        renderItems.push({
          sortY: plush.y + 10,
          draw: () => {
            const img = this.assets.getImage(def.assetKey);
            // Soft drop shadow
            ctx.fillStyle = 'rgba(20, 30, 42, 0.36)';
            ctx.beginPath();
            ctx.ellipse(plush.x, plush.y + 8, 12, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            if (img && img.naturalWidth > 0) {
              AssetManager.drawCrisp(
                ctx,
                img,
                0,
                0,
                img.naturalWidth,
                img.naturalHeight,
                Math.round(plush.x - 16),
                Math.round(plush.y - 22),
                32,
                32
              );
            }
          },
        });
      }
    }

    // Bloco 4: Family House Bedroom Padlocks (locked <4♥) & Exclusive Diary Sparkles (unlocked >=4♥)
    if (isFamilyInterior(map.id) && map.familyBedroomDoors.length > 0) {
      for (const door of map.familyBedroomDoors) {
        if (!door.unlocked) {
          renderItems.push({
            sortY: door.doorY + 18,
            draw: () => this.drawFamilyBedroomPadlock(ctx, door.doorX, door.doorY - 26, time),
          });
        } else {
          renderItems.push({
            sortY: door.objectY + 14,
            draw: () => this.drawFamilyDiarySparkle(ctx, door.objectX, door.objectY - 8, time),
          });
        }
      }
    }

    // Phase 3D: Wooden River Boat Piers on river-connected maps
    if (!isIndoor && map.boatPiers.length > 0) {
      for (const pier of map.boatPiers) {
        renderItems.push({
          sortY: pier.y - 12,
          draw: () => this.drawRiverBoatPier(ctx, pier.x, pier.y, time),
        });
      }
    }

    // Phase 3D: Hidden Waterfall Chest on the misty emerald rock ledge
    if (map.id === 'waterfall' && map.waterfallChestZone) {
      const chest = map.waterfallChestZone;
      const opened = Boolean(stage11b2?.waterfallChestOpened);
      renderItems.push({
        sortY: chest.y + 8,
        draw: () => this.drawWaterfallSecretChest(ctx, chest.x, chest.y, opened, time),
      });
    }

    // Phase 3D: Pier Lighthouse at the southern coast (illuminated once Project 4 is completed)
    if (map.id === 'beach') {
      const lit = Boolean(stage11b2?.completedValleyProjects?.includes('mist_seal_lighthouse'));
      renderItems.push({
        sortY: 11 * 32 + 24,
        draw: () => this.drawCoastalLighthouse(ctx, 40 * 32 - 8, 8 * 32 + 12, lit, time),
      });
    }

    // Phase 3D: Navigable River Boat (moored or actively piloted by the player) + wake foam
    const boatSnap = stage11b2?.boat;
    const isPlayerInBoat = Boolean(
      gameState === 'PLAYING' && boatSnap && boatSnap.unlocked && boatSnap.mounted
    );
    if (
      boatSnap &&
      boatSnap.unlocked &&
      boatSnap.mapId === map.id &&
      !isIndoor
    ) {
      const wakeList = stage11b2?.boatWakeParticles ?? [];
      renderItems.push({
        sortY: boatSnap.y + 2,
        draw: () => {
          this.drawBoatWakeParticles(ctx, wakeList);
          this.drawNavigableRiverBoat(
            ctx,
            boatSnap.x,
            boatSnap.y,
            boatSnap.facing,
            time,
            isPlayerInBoat ? player : null,
            timeSnap.lanternActive
          );
        },
      });
    }

    if (gameState === 'PLAYING' && !isPlayerInBoat) {
      renderItems.push({
        sortY: player.isSeatedOnBench ? player.y + 30 : player.y,
        draw: () =>
          this.drawPlayer(ctx, player, time, timeSnap.lanternActive || isMines || isCatacombs),
      });
    }

    renderItems.sort((a, b) => a.sortY - b.sortY);
    for (const item of renderItems) {
      item.draw();
    }

    // 7b. Active real-time sword slash / war-hammer shockwave, Mist Staff bolts & Forest Bow emerald arrows
    if (activeSlash && activeSlash.timer > 0) {
      this.drawSwordSlashArc(ctx, activeSlash);
    }
    if (isMines && mineFloorState && mineFloorState.projectiles.length > 0) {
      for (const proj of mineFloorState.projectiles) {
        this.drawMistProjectile(ctx, proj, time);
      }
    }
    if (map.worldArrows.length > 0) {
      for (const arrow of map.worldArrows) {
        if (arrow.kind === 'mist_bolt') {
          this.drawMistProjectile(ctx, { ...arrow, kind: 'mist_bolt' }, time);
        } else {
          this.drawForestArrow(ctx, arrow.x, arrow.y, arrow.vx, arrow.vy, time);
        }
      }
    }

    // 8. Farm action particles (soil clods, water droplets, harvest sparkles)
    for (const fp of farming.particles) {
      const alpha = Math.max(0, fp.life / fp.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fp.color;
      ctx.fillRect(Math.round(fp.x), Math.round(fp.y), fp.size, fp.size);
      ctx.restore();
    }

    // 9. Chimney smoke & evening fireflies/runic motes (outdoor maps only)
    if (map.id === 'farm' || map.id === 'square') {
      this.drawChimneySmoke(ctx, map, time);
    }
    if (!isIndoor) {
      this.drawFireflies(ctx, map, time, timeSnap.season);
      // 9b. Stage 3A: Day 14 Grand Seasonal Festival OR Phase 3D Permanent Square Revitalization bunting/lanterns!
      const squareRevitalized = Boolean(
        map.id === 'square' && stage11b2?.completedValleyProjects?.includes('greenhouse_square')
      );
      const renaissanceLit = Boolean(
        stage11b2?.completedValleyProjects?.includes('mist_seal_lighthouse')
      );
      if (
        (timeSnap.day === 14 || squareRevitalized || (renaissanceLit && map.id === 'square')) &&
        !isMines &&
        !isCatacombs &&
        map.id !== 'sewers'
      ) {
        this.drawFestivalDecorations(ctx, map, timeSnap.season, time);
      }
      // 9c. Phase 3D: Valley Bridge & Roads Renewal illuminated evening road glow
      if (
        isTwilightOrNight &&
        stage11b2?.completedValleyProjects?.includes('valley_bridges_roads') &&
        (map.id === 'farm' || map.id === 'square' || map.id === 'woods' || map.id === 'swamp')
      ) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const roadGlow = ctx.createRadialGradient(
          player.x,
          player.y,
          12,
          player.x,
          player.y,
          140
        );
        roadGlow.addColorStop(0, 'rgba(244, 206, 118, 0.14)');
        roadGlow.addColorStop(1, 'rgba(244, 206, 118, 0)');
        ctx.fillStyle = roadGlow;
        ctx.fillRect(player.x - 140, player.y - 140, 280, 280);
        ctx.restore();
      }
      // 9d. Phase 3D: Celebratory Golden Fireworks particles on Project Completion
      const fireworks = stage11b2?.celebrationFireworks;
      if (fireworks && fireworks.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const fw of fireworks) {
          const alpha = Math.max(0, fw.life / fw.maxLife);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = fw.color;
          ctx.beginPath();
          ctx.arc(fw.x, fw.y, fw.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      // 10. Drifting low fog (#5B587A) intensified smoothly during twilight, night & Fog weather
      this.drawEdgeFog(ctx, map, time, fogMultiplier);
      // 10b. Card #02 passive visual: subtle emerald shimmer drifting across misty nights
      if (cards.isUnlocked(2) && timeSnap.nightCardWindow) {
        this.drawNocturnalCard02Shimmer(ctx, map, time);
      }
      // 10c. Hidden Morality: Atmospheric Night Apparitions (ghosts & flying demons, non-colliding, no HP)
      const apparitions = stage11b2?.ambientApparitions;
      if (apparitions && apparitions.length > 0) {
        this.drawAmbientApparitions(ctx, apparitions, time);
      }
    }

    ctx.restore();

    // 10c. Stage 3A: 60 FPS Screen-Space Seasonal Particles (Petals, Leaves, Snow) & Dynamic Weather (Rain, Storm, Dense Fog)
    if (!isIndoor && !isMines && !isCatacombs && map.id !== 'sewers') {
      this.drawSeasonalAndWeatherOverlay(ctx, timeSnap, time);
    }

    // 11. Dynamic Cozy-Gothic Time-of-Day Lighting Layer (Morning -> Afternoon -> Twilight -> Night cutouts)
    this.drawDynamicLighting(
      ctx,
      map,
      player,
      cards,
      timeSnap,
      gameState,
      time,
      stage11b2?.hasMagnetRing ?? false
    );

    // 12. World-space prompts & floating texts drawn in native HD vector space above lighting
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;

    const toHdX = (wx: number) => Math.round((wx - this.camX) * this.renderScale);
    const toHdY = (wy: number) => Math.round((wy - this.camY) * this.renderScale);

    // Compact digital countdown clock above player's head while Time-Warp Potion is active
    if (gameState === 'PLAYING' && stage11b2?.timeWarp && stage11b2.timeWarp.remainingSec > 0) {
      const mountLift = player.isMountedOnHorse ? 14 : isPlayerInBoat ? 10 : 0;
      const clockX = toHdX(isPlayerInBoat && boatSnap ? boatSnap.x : player.x);
      const clockY = toHdY((isPlayerInBoat && boatSnap ? boatSnap.y : player.y) - 62 - mountLift);
      this.drawPlayerTimeWarpClock(
        ctx,
        clockX,
        clockY,
        stage11b2.timeWarp.remainingSec,
        stage11b2.timeWarp.scale,
        time
      );
    }

    if (gameState === 'PLAYING' && nearNpcPrompt) {
      const bob = Math.sin(time * 3.4) * 1.5;
      this.drawNpcSpeechBalloon(
        ctx,
        toHdX(nearNpcPrompt.x),
        toHdY(nearNpcPrompt.y - 54 + bob),
        nearNpcPrompt.text
      );
    }

    // Brother Valdir periodic comical speech bubbles in Central Square (NEVER shown when sheltered in rain/storm/night!)
    const valdirBubble = stage11b2?.valdirAnim;
    if (
      gameState === 'PLAYING' &&
      !outdoorWeatherShelter &&
      !outdoorNightCurfew &&
      valdirBubble?.bubbleText &&
      (!nearNpcPrompt || Math.hypot(nearNpcPrompt.x - valdirBubble.bubbleX, nearNpcPrompt.y - valdirBubble.bubbleY) > 48)
    ) {
      const bob = Math.sin(time * 4.2) * 1.6;
      this.drawNpcSpeechBalloon(
        ctx,
        toHdX(valdirBubble.bubbleX),
        toHdY(valdirBubble.bubbleY - 58 + bob),
        valdirBubble.bubbleText
      );
    }

    if (gameState === 'PLAYING' && pickupPrompt) {
      this.drawNpcNameplate(
        ctx,
        toHdX(pickupPrompt.x),
        toHdY(pickupPrompt.y - 22),
        pickupPrompt.text
      );
    }

    if (gameState === 'PLAYING' && worldPrompt) {
      this.drawNpcNameplate(
        ctx,
        toHdX(worldPrompt.x),
        toHdY(worldPrompt.y),
        worldPrompt.text
      );
    }

    if (gameState === 'PLAYING' && exitSignPrompt) {
      const bob = Math.sin(time * 2.8) * 1.5;
      this.drawNpcNameplate(
        ctx,
        toHdX(exitSignPrompt.x),
        toHdY(exitSignPrompt.y + bob),
        exitSignPrompt.text
      );
    }

    this.drawFloatingTexts(ctx, farming);
    ctx.restore();
    ctx.setTransform(this.renderScale, 0, 0, this.renderScale, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // 13. Subtle cozy vignette framing
    this.drawVignette(ctx);

    // 14. Full-screen Night Sky -> Dawn sleep cutscene OR standard map/faint dark fade
    if (stage11b2?.sleepCutscene) {
      this.drawSleepNightToDawnOverlay(ctx, stage11b2.sleepCutscene, time);
    } else if (fadeAlpha > 0.005) {
      ctx.fillStyle = `rgba(27, 42, 56, ${Math.min(1, fadeAlpha).toFixed(3)})`;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }

    // 15. Optional [F1] 90% Title-Safe Area Guide + discreet debug asset counter
    if (showSafeArea) {
      this.drawSafeAreaGuide(ctx, debugAssetsText);
    }
  }

  /**
   * Stage 3A: HD Continuous River with Worked Banks (`rio_margem_esquerda.png` / `rio_margem_direita.png`),
   * Southward-Flowing Current (`rio_agua_correnteza.png`), and HD Stone-and-Wood Crossing Bridges
   * (`rio_ponte_madeira_pedra.png`) across Waterfall -> Woods -> Square -> Swamp -> Beach -> Sea!
   */
  private drawMapExitIndicators(ctx: CanvasRenderingContext2D, map: GameMap, time: number): void {
    const pulse = 0.52 + 0.36 * Math.sin(time * 3.2);
    const bob = Math.sin(time * 3.2) * 3;
    const drawChevron = (cx: number, cy: number, dir: 'north' | 'south' | 'east' | 'west') => {
      if (
        cx < this.camX - 32 ||
        cx > this.camX + this.viewW + 32 ||
        cy < this.camY - 32 ||
        cy > this.camY + this.viewH + 32
      ) {
        return;
      }
      ctx.save();
      const ox = dir === 'east' ? bob : dir === 'west' ? -bob : 0;
      const oy = dir === 'south' ? bob : dir === 'north' ? -bob : 0;
      ctx.translate(cx + ox, cy + oy);
      if (dir === 'south') ctx.rotate(Math.PI);
      else if (dir === 'east') ctx.rotate(Math.PI * 0.5);
      else if (dir === 'west') ctx.rotate(-Math.PI * 0.5);

      // Soft warm golden glow beneath chevron
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 16);
      grad.addColorStop(0, `rgba(217, 180, 91, ${(0.38 * pulse).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(217, 180, 91, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      // Double luminous chevron arrow pointing into the open passage
      ctx.strokeStyle = `rgba(255, 240, 184, ${(0.88 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, 2);
      ctx.lineTo(0, -5);
      ctx.lineTo(7, 2);
      ctx.moveTo(-5, 7);
      ctx.lineTo(0, 2);
      ctx.lineTo(5, 7);
      ctx.stroke();
      ctx.restore();
    };

    if (map.northExitZone) {
      drawChevron(map.northExitZone.x + map.northExitZone.w * 0.5, map.northExitZone.y + 20, 'north');
    }
    if (map.northeastExitZone) {
      drawChevron(
        map.northeastExitZone.x + map.northeastExitZone.w * 0.5,
        map.northeastExitZone.y + 20,
        'north'
      );
    }
    if (map.southExitZone) {
      drawChevron(
        map.southExitZone.x + map.southExitZone.w * 0.5,
        map.southExitZone.y + map.southExitZone.h - 20,
        'south'
      );
    }
    if (map.swampExitZone) {
      drawChevron(
        map.swampExitZone.x + map.swampExitZone.w * 0.5,
        map.swampExitZone.y + map.swampExitZone.h - 20,
        'south'
      );
    }
    if (map.eastExitZone) {
      drawChevron(
        map.eastExitZone.x + map.eastExitZone.w - 18,
        map.eastExitZone.y + map.eastExitZone.h * 0.5,
        'east'
      );
    }
    if (map.westExitZone) {
      drawChevron(map.westExitZone.x + 18, map.westExitZone.y + map.westExitZone.h * 0.5, 'west');
    }
  }

  private drawFarmRiverAnimation(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    time: number
  ): void {
    const T = map.tileSize;
    const isSwamp = map.id === 'swamp';
    const isBeach = map.id === 'beach';
    const waterImg = this.assets.getImage('tileRioAgua');
    const leftBankImg = this.assets.getImage('tileRioMargemEsq');
    const rightBankImg = this.assets.getImage('tileRioMargemDir');
    const bridgeImg = this.assets.getImage('tileRioPonte');

    // Collect all visible river water tiles in one pass
    const minC = Math.max(0, Math.floor(this.camX / T) - 1);
    const maxC = Math.min(map.cols - 1, Math.ceil((this.camX + this.viewW) / T) + 1);
    const minR = Math.max(0, Math.floor(this.camY / T) - 1);
    const maxR = Math.min(map.rows - 1, Math.ceil((this.camY + this.viewH) / T) + 1);

    const waterCells: Array<{ c: number; r: number; x: number; y: number }> = [];
    for (let r = minR; r <= maxR; r++) {
      if (isBeach && r >= 14) continue;
      for (let c = minC; c <= maxC; c++) {
        if (isBeach && c < 41) continue;
        if (map.tiles[r]?.[c] !== TileType.Water) continue;
        waterCells.push({ c, r, x: c * T, y: r * T });
      }
    }

    if (waterCells.length > 0) {
      // 1. Offscreen masked river water (ZERO per-frame ctx.clip() & cached CanvasPattern!)
      const riverKey = `${map.id}:${map.width}x${map.height}`;
      if (!this.riverMaskCanvas || this.riverMaskMapKey !== riverKey) {
        const mask = document.createElement('canvas');
        mask.width = Math.max(1, map.width);
        mask.height = Math.max(1, map.height);
        const mCtx = mask.getContext('2d');
        if (mCtx) {
          mCtx.fillStyle = '#FFFFFF';
          for (let r = 0; r < map.rows; r++) {
            if (isBeach && r >= 14) continue;
            for (let c = 0; c < map.cols; c++) {
              if (isBeach && c < 41) continue;
              if (map.tiles[r]?.[c] === TileType.Water) {
                mCtx.fillRect(c * T, r * T, T, T);
              }
            }
          }
        }
        this.riverMaskCanvas = mask;
        this.riverMaskMapKey = riverKey;
      }

      const drawX = Math.max(0, Math.floor(this.camX));
      const drawY = Math.max(0, Math.floor(this.camY));
      const drawW = Math.min(map.width, Math.ceil(this.camX + this.viewW)) - drawX;
      const drawH = Math.min(map.height, Math.ceil(this.camY + this.viewH)) - drawY;

      if (drawW > 0 && drawH > 0) {
        if (
          !this.riverLayerCanvas ||
          this.riverLayerCanvas.width < drawW ||
          this.riverLayerCanvas.height < drawH
        ) {
          const layer = document.createElement('canvas');
          layer.width = Math.max(drawW, Math.ceil(this.viewW) + 4);
          layer.height = Math.max(drawH, Math.ceil(this.viewH) + 4);
          this.riverLayerCanvas = layer;
          this.riverLayerCtx = layer.getContext('2d');
        }
        const rlCtx = this.riverLayerCtx;
        if (rlCtx && this.riverLayerCanvas) {
          rlCtx.save();
          rlCtx.globalCompositeOperation = 'source-over';
          rlCtx.clearRect(0, 0, drawW, drawH);

          if (waterImg && waterImg.naturalWidth > 0) {
            if (this.riverPatternImg !== waterImg || !this.riverPattern) {
              this.riverPattern = rlCtx.createPattern(waterImg, 'repeat');
              this.riverPatternImg = waterImg;
            }
            if (this.riverPattern) {
              const texScale = 0.5;
              const driftY = (time * (isSwamp ? 16 : 26)) % (waterImg.naturalHeight * texScale);
              const swayX = Math.sin(time * 0.8) * 3.5;
              rlCtx.save();
              rlCtx.imageSmoothingEnabled = true;
              rlCtx.translate(swayX - drawX, driftY - drawY);
              rlCtx.scale(texScale, texScale);
              rlCtx.fillStyle = this.riverPattern;
              const pad = 64;
              rlCtx.fillRect(
                (drawX - pad - swayX) / texScale,
                (drawY - pad - driftY) / texScale,
                (drawW + pad * 2) / texScale,
                (drawH + pad * 2) / texScale
              );
              rlCtx.restore();
            }
          }

          if (isSwamp) {
            rlCtx.fillStyle = 'rgba(22, 68, 50, 0.24)';
            rlCtx.fillRect(0, 0, drawW, drawH);
          }

          // Soft organic animated specular current glints (world-space continuous, no tile grid!)
          rlCtx.fillStyle = isSwamp ? 'rgba(176, 245, 206, 0.22)' : 'rgba(232, 248, 252, 0.26)';
          const speed = isSwamp ? 16 : 26;
          for (let i = 0; i < 24; i++) {
            const gx = (i * 89 + 37) % Math.max(64, map.width);
            const gy = (i * 71 + time * speed) % Math.max(64, map.height);
            if (gx < drawX - 16 || gx > drawX + drawW + 16 || gy < drawY - 16 || gy > drawY + drawH + 16) {
              continue;
            }
            const waveW = 5 + Math.sin(time * 2.3 + i) * 2.5;
            rlCtx.beginPath();
            rlCtx.ellipse(gx - drawX, gy - drawY, waveW, 1.4, 0, 0, Math.PI * 2);
            rlCtx.fill();
          }

          // Mask to exact river water shape in a single composite pass
          rlCtx.globalCompositeOperation = 'destination-in';
          rlCtx.drawImage(this.riverMaskCanvas, drawX, drawY, drawW, drawH, 0, 0, drawW, drawH);
          rlCtx.restore();

          ctx.drawImage(this.riverLayerCanvas, 0, 0, drawW, drawH, drawX, drawY, drawW, drawH);
        }
      }

      // 2. Smooth HD Riverbanks (organic northern grass lip + vertical east/west riverbanks with zero 90° clipping)
      for (const cell of waterCells) {
        const isLeftBank = cell.c > 0 && map.tiles[cell.r]?.[cell.c - 1] !== TileType.Water;
        const isRightBank =
          cell.c < map.cols - 1 && map.tiles[cell.r]?.[cell.c + 1] !== TileType.Water;
        const isTopBank = cell.r > 0 && map.tiles[cell.r - 1]?.[cell.c] !== TileType.Water;

        if (!isTopBank && isLeftBank && leftBankImg && leftBankImg.naturalWidth > 0) {
          AssetManager.drawCrisp(
            ctx,
            leftBankImg,
            0,
            0,
            leftBankImg.naturalWidth,
            leftBankImg.naturalHeight,
            cell.x,
            cell.y,
            T,
            T
          );
        } else if (!isTopBank && isRightBank && rightBankImg && rightBankImg.naturalWidth > 0) {
          AssetManager.drawCrisp(
            ctx,
            rightBankImg,
            0,
            0,
            rightBankImg.naturalWidth,
            rightBankImg.naturalHeight,
            cell.x,
            cell.y,
            T,
            T
          );
        }
        if (isTopBank) {
          // Layered grassy bank overhang + pebble edge + soft animated shore foam
          ctx.fillStyle = isSwamp ? 'rgba(34, 58, 42, 0.88)' : 'rgba(54, 88, 56, 0.86)';
          ctx.fillRect(cell.x, cell.y - 1, T, 5);
          ctx.fillStyle = isSwamp ? 'rgba(48, 72, 54, 0.72)' : 'rgba(116, 98, 74, 0.65)';
          ctx.fillRect(cell.x, cell.y + 4, T, 2);
          const foamShift = Math.sin(time * 2.4 + cell.c * 0.9) * 1.1;
          ctx.fillStyle = 'rgba(220, 246, 250, 0.38)';
          ctx.fillRect(cell.x, Math.round(cell.y + 6 + foamShift * 0.5), T, 2);
        }
      }
    }

    // 3. Transparent Wooden River Bridges (`rio_ponte_madeira.png`, 512x197 ~2.6:1) drawn ABOVE animated water & banks
    if (bridgeImg && bridgeImg.naturalWidth > 0) {
      const aspect = bridgeImg.naturalHeight / bridgeImg.naturalWidth; // ~197 / 512 = 0.3848
      const makeBridge = (centerX: number, deckTopY: number, spanW: number) => {
        const w = Math.round(spanW);
        const h = Math.round(w * aspect);
        return {
          x: Math.round(centerX - w * 0.5),
          y: Math.round(deckTopY),
          w,
          h,
        };
      };

      const bridges: Array<{ x: number; y: number; w: number; h: number }> = [];
      if (map.id === 'square') {
        // River spans cols 42..46 (center x = 44.5*T); deck aligns exactly with strict handrail colliders
        bridges.push(
          makeBridge(44.5 * T, 10 * T - 10, 6.6 * T),
          makeBridge(44.5 * T, 15 * T - 10, 6.6 * T)
        );
      } else if (map.id === 'beach') {
        bridges.push(makeBridge(44.5 * T, 7 * T + 6, 6.6 * T));
      } else if (map.id === 'swamp') {
        // Swamp river spans cols 4..10 (center x = 7.5*T); deck aligns exactly with strict handrail colliders
        bridges.push(makeBridge(7.5 * T, 13 * T - 4, 8.6 * T));
      }

      for (const b of bridges) {
        if (
          b.x + b.w < this.camX - 16 ||
          b.x > this.camX + this.viewW + 16 ||
          b.y + b.h < this.camY - 16 ||
          b.y > this.camY + this.viewH + 16
        ) {
          continue;
        }
        AssetManager.drawCrisp(
          ctx,
          bridgeImg,
          0,
          0,
          bridgeImg.naturalWidth,
          bridgeImg.naturalHeight,
          b.x,
          b.y,
          b.w,
          b.h
        );
      }
    }
  }

  /**
   * Subtle crisp frost & snow sheen laid gently over outdoor ground tiles during Winter.
   */
  private drawWinterGroundOverlay(ctx: CanvasRenderingContext2D, map: GameMap): void {
    const T = map.tileSize;
    const startC = Math.max(0, Math.floor(this.camX / T));
    const endC = Math.min(map.cols - 1, Math.ceil((this.camX + this.viewW) / T));
    const startR = Math.max(0, Math.floor(this.camY / T));
    const endR = Math.min(map.rows - 1, Math.ceil((this.camY + this.viewH) / T));

    ctx.save();
    for (let r = startR; r <= endR; r++) {
      for (let c = startC; c <= endC; c++) {
        const tile = map.tiles[r]?.[c];
        if (tile === TileType.Water || tile === TileType.WoodFloor) continue;
        const x = c * T;
        const y = r * T;
        const seed = map.tileSeeds[r]?.[c] ?? 0;
        ctx.fillStyle =
          tile === TileType.Cobblestone || tile === TileType.Sand
            ? 'rgba(220, 236, 252, 0.22)'
            : 'rgba(228, 240, 255, 0.42)';
        ctx.fillRect(x, y, T, T);
        if (seed % 3 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
          ctx.fillRect(x + (seed % 18) + 3, y + ((seed * 5) % 18) + 4, 8, 3);
        }
      }
    }
    ctx.restore();
  }

  /**
   * Day 14 Grand Seasonal Festival world decorations (Spring bunting flags on Square,
   * Summer glowing river lanterns, Autumn lantern garlands on Church/Graveyard, Winter Gala lights).
   */
  private drawFestivalDecorations(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    season: TimeSnapshot['season'],
    time: number
  ): void {
    const T = map.tileSize;
    ctx.save();

    if ((season === 'spring' || season === 'winter') && map.id === 'square') {
      // Festive bunting flag lines strung across Central Square promenade
      const colors =
        season === 'spring'
          ? ['#E85D75', '#D9B45B', '#3FE0A0', '#EFE4CE', '#7FB2C4']
          : ['#D9B45B', '#EFE4CE', '#9CC4E8', '#E8A849', '#FFFFFF'];
      const lines = [
        { x1: 8 * T, y1: 11 * T, x2: 24 * T, y2: 11 * T },
        { x1: 8 * T, y1: 16 * T, x2: 24 * T, y2: 16 * T },
      ];
      for (const ln of lines) {
        ctx.strokeStyle = 'rgba(217, 180, 91, 0.72)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ln.x1, ln.y1);
        ctx.quadraticCurveTo((ln.x1 + ln.x2) * 0.5, ln.y1 + 14, ln.x2, ln.y2);
        ctx.stroke();

        const count = 16;
        for (let i = 1; i < count; i++) {
          const u = i / count;
          const fx = ln.x1 + (ln.x2 - ln.x1) * u;
          const sag = Math.sin(u * Math.PI) * 7 + Math.sin(time * 2.5 + i) * 1.2;
          const fy = ln.y1 + sag;
          ctx.fillStyle = colors[i % colors.length];
          ctx.beginPath();
          ctx.moveTo(fx - 4, fy);
          ctx.lineTo(fx + 4, fy);
          ctx.lineTo(fx, fy + 8);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (season === 'summer' && (map.id === 'square' || map.id === 'beach' || map.id === 'swamp')) {
      // Glowing paper boats & floating lanterns drifting south along the river!
      const riverCol = map.id === 'swamp' ? 7 : 44;
      for (let i = 0; i < 8; i++) {
        const lx = riverCol * T + Math.sin(time * 1.2 + i * 1.7) * 18;
        const ly = ((time * 22 + i * 135) % (map.height - 64)) + 32;
        const pulse = 0.75 + 0.25 * Math.sin(time * 3.5 + i);
        ctx.fillStyle = `rgba(232, 168, 73, ${(0.32 * pulse).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(lx, ly, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EFE4CE';
        ctx.fillRect(Math.round(lx - 4), Math.round(ly - 2), 8, 5);
        ctx.fillStyle = '#FFF0B8';
        ctx.fillRect(Math.round(lx - 2), Math.round(ly - 4), 4, 4);
      }
    } else if (season === 'autumn' && (map.id === 'church' || map.id === 'graveyard')) {
      // Floating emerald & amber Mist Lanterns hovering gently around Church Square & Graveyard
      for (let i = 0; i < 12; i++) {
        const lx = 8 * T + ((i * 89) % (28 * T));
        const ly = 6 * T + ((i * 67) % (18 * T)) + Math.sin(time * 1.8 + i) * 5;
        const isEmerald = i % 2 === 0;
        ctx.fillStyle = isEmerald ? 'rgba(63, 224, 160, 0.3)' : 'rgba(232, 168, 73, 0.34)';
        ctx.beginPath();
        ctx.arc(lx, ly, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isEmerald ? '#A6FFE0' : '#FFF0B8';
        ctx.fillRect(Math.round(lx - 2), Math.round(ly - 3), 5, 6);
      }
    }

    ctx.restore();
  }

  /**
   * 60 FPS Screen-Space Seasonal Particles (Spring petals, Autumn leaves, Winter snowflakes)
   * and Dynamic Weather Layers (Rain streaks + splash rings, Storm lightning, Dense drifting Fog).
   */
  private drawSeasonalAndWeatherOverlay(
    ctx: CanvasRenderingContext2D,
    timeSnap: TimeSnapshot,
    time: number
  ): void {
    const W = this.viewW;
    const H = this.viewH;
    const { season, weather } = timeSnap;

    ctx.save();

    // 0. Subtle 4-Season Ground & Foliage Atmospheric Glaze (Spring bloom, Summer warmth, Autumn amber, Winter frost)
    if (season === 'spring') {
      ctx.fillStyle = 'rgba(186, 240, 206, 0.035)';
      ctx.fillRect(0, 0, W, H);
    } else if (season === 'summer') {
      ctx.fillStyle = 'rgba(255, 224, 146, 0.055)';
      ctx.fillRect(0, 0, W, H);
    } else if (season === 'autumn') {
      ctx.fillStyle = 'rgba(218, 134, 52, 0.075)';
      ctx.fillRect(0, 0, W, H);
    } else if (season === 'winter') {
      ctx.fillStyle = 'rgba(196, 226, 250, 0.07)';
      ctx.fillRect(0, 0, W, H);
    }

    // 1. Seasonal Ambient Particles (Spring petals, Summer golden fireflies/motes, Autumn leaves, Winter snowflakes)
    if (season === 'spring' && weather !== 'storm') {
      // Pink & ivory cherry/meadow petals drifting lazily on the spring breeze
      for (let i = 0; i < 22; i++) {
        const speedX = 16 + (i % 5) * 4;
        const speedY = 14 + (i % 4) * 3.5;
        const px = ((i * 73 + time * speedX + Math.sin(time * 1.4 + i) * 16) % (W + 20)) - 10;
        const py = ((i * 47 + time * speedY) % (H + 20)) - 10;
        const flutter = Math.sin(time * 4.5 + i * 1.9);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 240, 244, 0.78)' : 'rgba(244, 178, 200, 0.76)';
        ctx.fillRect(Math.round(px), Math.round(py), flutter > 0 ? 3 : 2, 2);
      }
    } else if (season === 'summer' && weather !== 'storm') {
      // Warm golden summer fireflies & sunlit pollen motes drifting across the valley
      const isWarmNight = timeSnap.minutes >= 18 * 60;
      const moteCount = isWarmNight ? 24 : 16;
      for (let i = 0; i < moteCount; i++) {
        const px = ((i * 83 + Math.sin(time * 0.9 + i * 1.7) * 32 + time * 8) % (W + 20)) - 10;
        const py = ((i * 59 + Math.cos(time * 1.1 + i * 2.1) * 22) % (H - 20)) + 10;
        const glowPulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.8 + i * 1.3));
        ctx.fillStyle = isWarmNight
          ? `rgba(255, 232, 118, ${(glowPulse * 0.85).toFixed(2)})`
          : `rgba(255, 244, 186, ${(glowPulse * 0.55).toFixed(2)})`;
        ctx.fillRect(Math.round(px), Math.round(py), isWarmNight ? 3 : 2, isWarmNight ? 3 : 2);
      }
    } else if (season === 'autumn') {
      // Warm amber, crimson & terracotta dry autumn leaves falling & swaying
      const leafColors = ['#D97B38', '#B84A2E', '#E8A849', '#8E3824'];
      for (let i = 0; i < 24; i++) {
        const speedX = 18 + (i % 4) * 5;
        const speedY = 20 + (i % 5) * 4;
        const px = ((i * 61 + time * speedX + Math.sin(time * 2.1 + i) * 20) % (W + 24)) - 12;
        const py = ((i * 53 + time * speedY) % (H + 24)) - 12;
        ctx.fillStyle = leafColors[i % leafColors.length];
        ctx.fillRect(Math.round(px), Math.round(py), 3, 2);
        ctx.fillStyle = 'rgba(255, 224, 152, 0.45)';
        ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
    } else if (season === 'winter') {
      // Falling snowflakes (extra dense during Winter rain/snowstorm days!)
      const count = weather === 'storm' ? 76 : weather === 'rain' ? 54 : 30;
      const windX = weather === 'storm' ? -46 : -14;
      for (let i = 0; i < count; i++) {
        const speedY = (weather === 'storm' ? 56 : 28) + (i % 5) * 6;
        const rawX = i * 41 + time * windX + Math.sin(time * 1.6 + i) * 12;
        const px = ((rawX % (W + 20)) + (W + 20)) % (W + 20) - 10;
        const py = ((i * 37 + time * speedY) % (H + 20)) - 10;
        const size = i % 4 === 0 ? 2 : 1.5;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.88)' : 'rgba(214, 236, 255, 0.72)';
        ctx.fillRect(Math.round(px), Math.round(py), Math.ceil(size), Math.ceil(size));
      }
    }

    // 2. Dynamic Rain & Storm Streaks + Ground Splash Ripples (Spring / Summer / Autumn)
    if (season !== 'winter' && (weather === 'rain' || weather === 'storm')) {
      const isStorm = weather === 'storm';
      const dropCount = isStorm ? 96 : 62;
      const slantX = isStorm ? -6 : -3.5;
      const dropLen = isStorm ? 12 : 9;
      ctx.strokeStyle = isStorm ? 'rgba(196, 224, 246, 0.48)' : 'rgba(178, 214, 238, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < dropCount; i++) {
        const speed = (isStorm ? 340 : 250) + (i % 5) * 28;
        const rx = ((i * 59 + time * (isStorm ? -135 : -78)) % (W + 40) + (W + 40)) % (W + 40) - 20;
        const ry = ((i * 43 + time * speed) % (H + 30)) - 15;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + slantX, ry + dropLen);
      }
      ctx.stroke();

      // Tiny puddle splash rings on the ground
      ctx.strokeStyle = 'rgba(218, 240, 255, 0.34)';
      for (let i = 0; i < (isStorm ? 18 : 11); i++) {
        const cycle = (time * 2.4 + i * 0.41) % 1;
        const sx = ((i * 97 + Math.floor(time * 2.4 + i * 0.41) * 31) % (W - 32)) + 16;
        const sy = ((i * 67 + Math.floor(time * 2.4 + i * 0.41) * 53) % (H - 48)) + 36;
        const rad = 1.5 + cycle * 4.5;
        ctx.globalAlpha = (1 - cycle) * 0.55;
        ctx.beginPath();
        ctx.ellipse(sx, sy, rad, rad * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Occasional soft atmospheric lightning flash during Storm
      if (isStorm) {
        const flashCycle = time % 13.7;
        if (flashCycle > 0.0 && flashCycle < 0.24) {
          const flashAlpha = Math.sin((flashCycle / 0.24) * Math.PI) * 0.22;
          ctx.fillStyle = `rgba(226, 240, 255, ${flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, W, H);
        }
      }
    }

    // 3. Dense Drifting Fog Layers (`weather === 'fog'`)
    if (weather === 'fog') {
      ctx.fillStyle = 'rgba(176, 184, 206, 0.14)';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) {
        const bw = 240 + (i % 3) * 80;
        const bh = 64 + (i % 2) * 28;
        const bx = ((time * (10 + i * 2.5) + i * 115) % (W + bw)) - bw;
        const by = 24 + i * 48 + Math.sin(time * 0.6 + i) * 8;
        const grad = ctx.createRadialGradient(
          bx + bw * 0.5,
          by + bh * 0.5,
          8,
          bx + bw * 0.5,
          by + bh * 0.5,
          bw * 0.5
        );
        grad.addColorStop(0, 'rgba(202, 212, 228, 0.26)');
        grad.addColorStop(0.6, 'rgba(156, 168, 194, 0.12)');
        grad.addColorStop(1, 'rgba(156, 168, 194, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(Math.round(bx), Math.round(by), bw, bh);
      }
    }

    ctx.restore();
  }

  /**
   * Organic Continuous Auto-Tiled Tilled Soil:
   * - Fills 100% of every 32x32 tilled tile (ZERO green grass gaps between adjacent plots).
   * - Auto-tiles N/S/E/W neighbors into a single cohesive soil bed (#4A3528 dry / #332016 watered).
   * - Adds subtle irregular organic furrows & earth grain, with rounded grass transition edges
   *   ONLY where a tile borders un-tilled grass.
   */
  private drawWaterfallCascade(ctx: CanvasRenderingContext2D, time: number): void {
    const T = WORLD.TILE_SIZE;
    const x0 = 11 * T;
    const w = 8 * T;
    const topY = 2 * T + 8;
    const h = 4 * T;
    const baseY = topY + h + 8;
    ctx.save();

    // HD 4x1 animated Waterfall spritesheet (public/assets/props/cachoeira_sheet.png), anchored cleanly at water base
    const wfSheet = this.assets.getImage('propCachoeiraSheet');
    if (wfSheet && wfSheet.naturalWidth > 0 && wfSheet.naturalHeight > 0) {
      const fw = Math.floor(wfSheet.naturalWidth / 4);
      const fh = wfSheet.naturalHeight;
      const frame = Math.floor(time * 6.5) % 4;
      const drawH = Math.round(h + 26);
      const drawW = Math.max(w, Math.round(drawH * (fw / Math.max(1, fh))));
      const drawX = Math.round(x0 + w * 0.5 - drawW * 0.5);
      const drawY = Math.round(baseY - drawH);
      this.configureSpriteSmoothing(ctx, fw, drawW);
      ctx.drawImage(wfSheet, frame * fw, 0, fw, fh, drawX, drawY, drawW, drawH);

      // Subtle animated water-line foam glints at base of cascade (no floating shadow!)
      const pulse = Math.sin(time * 5.2) * 2;
      ctx.fillStyle = 'rgba(235, 252, 255, 0.52)';
      for (let i = 0; i < 6; i++) {
        const bx = x0 + 18 + i * 38 + Math.round(Math.sin(time * 3.2 + i) * 3);
        ctx.fillRect(bx, baseY - 6 + Math.round(pulse * 0.4), 16, 3);
      }
      ctx.restore();
      return;
    }

    // Procedural fallback while HD waterfall sheet is not yet loaded
    ctx.fillStyle = 'rgba(130, 224, 218, 0.42)';
    ctx.fillRect(x0, topY, w, h);
    for (let i = 0; i < 12; i++) {
      const rx = x0 + 8 + i * 20;
      const offset = Math.floor((time * 72 + i * 19) % h);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(235, 252, 255, 0.72)' : 'rgba(63, 224, 160, 0.48)';
      ctx.fillRect(rx, topY + offset, 6, Math.min(26, h - offset));
      if (offset > h - 26) {
        ctx.fillRect(rx, topY, 6, 26 - (h - offset));
      }
    }
    const pulse = Math.sin(time * 5.2) * 3;
    ctx.fillStyle = 'rgba(235, 252, 255, 0.65)';
    for (let i = 0; i < 8; i++) {
      const bx = x0 + 10 + i * 30 + Math.round(Math.sin(time * 3 + i) * 3);
      ctx.fillRect(bx, topY + h - 4 + Math.round(pulse * 0.4), 18, 4);
    }
    ctx.restore();
  }

  private drawTilledPlots(
    ctx: CanvasRenderingContext2D,
    farming: FarmingSystem,
    inGreenhouse = false
  ): void {
    const T = WORLD.TILE_SIZE;
    const tileMap = inGreenhouse ? farming.greenhouseTiles : farming.tiles;
    tileMap.forEach((tile) => {
      if (!tile.tilled) return;
      const x = tile.col * T;
      const y = tile.row * T;

      if (
        x + T < this.camX ||
        x > this.camX + this.viewW ||
        y + T < this.camY ||
        y > this.camY + this.viewH
      ) {
        return;
      }

      const hasN = Boolean(farming.getTile(tile.col, tile.row - 1, inGreenhouse)?.tilled);
      const hasS = Boolean(farming.getTile(tile.col, tile.row + 1, inGreenhouse)?.tilled);
      const hasW = Boolean(farming.getTile(tile.col - 1, tile.row, inGreenhouse)?.tilled);
      const hasE = Boolean(farming.getTile(tile.col + 1, tile.row, inGreenhouse)?.tilled);

      // 1. Full 100% 32x32 rich continuous soil fill — zero green gaps between connected tiles!
      const baseSoil = tile.watered ? '#332016' : '#4A3528';
      const furrowDark = tile.watered ? '#24150E' : '#3A281E';
      const ridgeLight = tile.watered ? '#432B1E' : '#5D4434';
      const edgeRim = tile.watered ? '#26170F' : '#39271C';

      ctx.fillStyle = baseSoil;
      ctx.fillRect(x, y, T, T);

      // 2. Subtle organic soil grain speckles & pebbles (deterministic per tile)
      const h = (tile.col * 73 + tile.row * 137) & 255;
      ctx.fillStyle = ridgeLight;
      ctx.fillRect(x + ((h * 3) % 24) + 3, y + ((h * 5) % 22) + 4, 2, 2);
      ctx.fillRect(x + ((h * 7) % 22) + 5, y + ((h * 11) % 20) + 6, 2, 1);
      ctx.fillStyle = furrowDark;
      ctx.fillRect(x + ((h * 13) % 22) + 4, y + ((h * 17) % 22) + 5, 2, 2);

      // 3. Organic slightly irregular horizontal furrows that seamlessly continue across E/W neighbors
      const furrowStartX = hasW ? x : x + 4;
      const furrowEndX = hasE ? x + T : x + T - 4;
      const furrowW = Math.max(0, furrowEndX - furrowStartX);
      for (let i = 0; i < 4; i++) {
        const fy = y + 5 + i * 7 + ((h + i) % 2);
        if (fy >= y + T - 3) continue;
        ctx.fillStyle = furrowDark;
        ctx.fillRect(furrowStartX, fy, furrowW, 2);
        ctx.fillStyle = ridgeLight;
        ctx.fillRect(furrowStartX + (hasW ? 0 : 1), fy + 2, Math.max(0, furrowW - (hasE ? 0 : 1)), 1);
      }

      // 4. Auto-tiled outer grass-edge borders ONLY on edges touching un-tilled grass
      if (!hasN) {
        ctx.fillStyle = PALETTE.grass;
        ctx.fillRect(x, y, T, 2);
        ctx.fillStyle = PALETTE.grassDark;
        ctx.fillRect(x + 2, y + 2, T - 4, 1);
        ctx.fillStyle = edgeRim;
        ctx.fillRect(x + (hasW ? 0 : 2), y + 3, T - (hasW ? 0 : 2) - (hasE ? 0 : 2), 1);
      }
      if (!hasS) {
        ctx.fillStyle = PALETTE.grass;
        ctx.fillRect(x, y + T - 2, T, 2);
        ctx.fillStyle = PALETTE.grassDark;
        ctx.fillRect(x + 2, y + T - 3, T - 4, 1);
        ctx.fillStyle = edgeRim;
        ctx.fillRect(x + (hasW ? 0 : 2), y + T - 4, T - (hasW ? 0 : 2) - (hasE ? 0 : 2), 1);
      }
      if (!hasW) {
        ctx.fillStyle = PALETTE.grass;
        ctx.fillRect(x, y, 2, T);
        ctx.fillStyle = PALETTE.grassDark;
        ctx.fillRect(x + 2, y + 2, 1, T - 4);
        ctx.fillStyle = edgeRim;
        ctx.fillRect(x + 3, y + (hasN ? 0 : 2), 1, T - (hasN ? 0 : 2) - (hasS ? 0 : 2));
      }
      if (!hasE) {
        ctx.fillStyle = PALETTE.grass;
        ctx.fillRect(x + T - 2, y, 2, T);
        ctx.fillStyle = PALETTE.grassDark;
        ctx.fillRect(x + T - 3, y + 2, 1, T - 4);
        ctx.fillStyle = edgeRim;
        ctx.fillRect(x + T - 4, y + (hasN ? 0 : 2), 1, T - (hasN ? 0 : 2) - (hasS ? 0 : 2));
      }

      // Gently rounded outer corners where two perpendicular edges meet grass
      ctx.fillStyle = PALETTE.grass;
      if (!hasN && !hasW) ctx.fillRect(x, y, 4, 4);
      if (!hasN && !hasE) ctx.fillRect(x + T - 4, y, 4, 4);
      if (!hasS && !hasW) ctx.fillRect(x, y + T - 4, 4, 4);
      if (!hasS && !hasE) ctx.fillRect(x + T - 4, y + T - 4, 4, 4);

      // Moist specular pixels when watered
      if (tile.watered) {
        ctx.fillStyle = 'rgba(166, 255, 224, 0.22)';
        ctx.fillRect(x + 7, y + 7, 2, 1);
        ctx.fillRect(x + 21, y + 14, 2, 1);
        ctx.fillRect(x + 12, y + 22, 2, 1);
      }

      // Stage 07: Fertilizer flecks on tilled soil
      if (tile.fertilizer === 'organic') {
        ctx.fillStyle = '#4C7E56';
        ctx.fillRect(x + 5, y + 10, 2, 2);
        ctx.fillRect(x + 22, y + 8, 2, 2);
        ctx.fillRect(x + 16, y + 24, 2, 2);
        ctx.fillStyle = PALETTE.uiGold;
        ctx.fillRect(x + 10, y + 18, 2, 2);
        ctx.fillRect(x + 24, y + 21, 2, 2);
      } else if (tile.fertilizer === 'corrosive') {
        ctx.fillStyle = PALETTE.rune;
        ctx.fillRect(x + 6, y + 9, 2, 2);
        ctx.fillRect(x + 22, y + 12, 2, 2);
        ctx.fillRect(x + 11, y + 24, 2, 2);
        ctx.fillStyle = PALETTE.lamp;
        ctx.fillRect(x + 17, y + 16, 2, 2);
        ctx.fillRect(x + 25, y + 23, 2, 2);
      }
    });
  }

  private drawTargetTileHighlight(
    ctx: CanvasRenderingContext2D,
    col: number,
    row: number,
    isArable: boolean,
    time: number
  ): void {
    const x = col * WORLD.TILE_SIZE;
    const y = row * WORLD.TILE_SIZE;
    const pulse = 0.72 + 0.28 * Math.sin(time * 5.2);
    const alpha = isArable ? 0.9 * pulse : 0.32 * pulse;

    ctx.save();
    ctx.strokeStyle = `rgba(217, 180, 91, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(x + 1.5, y + 1.5, WORLD.TILE_SIZE - 3, WORLD.TILE_SIZE - 3);
    ctx.setLineDash([]);

    if (isArable) {
      // Crisp corner pixel ticks in Civic Gold (#D9B45B)
      ctx.fillStyle = `rgba(217, 180, 91, ${alpha.toFixed(2)})`;
      ctx.fillRect(x + 1, y + 1, 4, 1);
      ctx.fillRect(x + 1, y + 1, 1, 4);
      ctx.fillRect(x + 27, y + 1, 4, 1);
      ctx.fillRect(x + 30, y + 1, 1, 4);
      ctx.fillRect(x + 1, y + 30, 4, 1);
      ctx.fillRect(x + 1, y + 27, 1, 4);
      ctx.fillRect(x + 27, y + 30, 4, 1);
      ctx.fillRect(x + 30, y + 27, 1, 4);
    }
    ctx.restore();
  }

  private drawPlantedCrop(
    ctx: CanvasRenderingContext2D,
    tile: ArableTileState,
    time: number
  ): void {
    const crop = tile.crop;
    if (!crop) return;

    const def = CROP_CATALOG[crop.cropId];
    const x = tile.col * WORLD.TILE_SIZE;
    const y = tile.row * WORLD.TILE_SIZE;

    // Gentle ethereal mist shimmer on Mature Mist-Turnip (Nabo da Bruma, Stage 4)
    if (crop.stage === 4 && def.hasMatureGlow) {
      const pulse = 0.65 + 0.35 * Math.sin(time * 3.1 + tile.col);
      ctx.save();
      const grad = ctx.createRadialGradient(x + 16, y + 16, 2, x + 16, y + 16, 18);
      grad.addColorStop(0, `rgba(63, 224, 160, ${(0.38 * pulse).toFixed(2)})`);
      grad.addColorStop(0.55, `rgba(166, 255, 224, ${(0.16 * pulse).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(63, 224, 160, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 4, y - 4, 40, 40);
      ctx.restore();
    }

    // Use real mature crop PNG (public/assets/crops/*.png) at Stage 4 (or 5-stage sheet if >=160px wide)
    const img = def.assetKey ? this.assets.getImage(def.assetKey) : null;
    if (img) {
      if (img.naturalWidth >= 160) {
        AssetManager.drawCrisp(ctx, img, crop.stage * 32, 0, 32, img.naturalHeight, x, y - 2, 32, 32);
        return;
      }
      if (crop.stage === 4) {
        const sway = Math.round(Math.sin(time * 2.2 + tile.col * 0.9) * 1);
        AssetManager.drawCrisp(
          ctx,
          img,
          0,
          0,
          img.naturalWidth,
          img.naturalHeight,
          x + 2 + sway,
          y - 2,
          28,
          28
        );
        return;
      }
    }

    // Handcrafted procedural 5-stage Cozy-Gothic pixel-art fallback (also used for Stages 0-3 sprouts)
    this.drawProceduralCrop(ctx, crop.cropId, crop.stage, x, y, time + tile.col * 0.7);
  }

  private drawProceduralCrop(
    ctx: CanvasRenderingContext2D,
    cropId: CropId,
    stage: 0 | 1 | 2 | 3 | 4,
    x: number,
    y: number,
    t: number
  ): void {
    const cx = x + 16;
    const sway = stage >= 2 ? Math.round(Math.sin(t * 2.1) * 1) : 0;

    // Stage 0: Planted Seeds
    if (stage === 0) {
      ctx.fillStyle = PALETTE.soilDark;
      ctx.fillRect(cx - 6, y + 18, 12, 4);
      ctx.fillStyle =
        cropId === 'mist_turnip'
          ? '#A6FFE0'
          : cropId === 'golden_wheat'
          ? PALETTE.uiGold
          : cropId === 'ash_fennel'
          ? '#9EA8B5'
          : PALETTE.roofLight;
      ctx.fillRect(cx - 4, y + 18, 2, 2);
      ctx.fillRect(cx + 1, y + 17, 2, 2);
      ctx.fillRect(cx + 3, y + 19, 2, 2);
      return;
    }

    // Stage 1: Tender Sprout
    if (stage === 1) {
      ctx.fillStyle = PALETTE.grassDark;
      ctx.fillRect(cx - 1, y + 16, 2, 6);
      ctx.fillStyle = PALETTE.grassLight;
      ctx.fillRect(cx - 4, y + 14, 3, 2);
      ctx.fillRect(cx + 1, y + 14, 3, 2);
      ctx.fillStyle = PALETTE.grass;
      ctx.fillRect(cx - 3, y + 15, 2, 2);
      ctx.fillRect(cx + 1, y + 15, 2, 2);
      return;
    }

    // Stages 2, 3, 4 tailored cleanly per Spring crop
    if (cropId === 'mist_turnip') {
      // Leafy plume
      ctx.fillStyle = PALETTE.grassDark;
      ctx.fillRect(cx - 7 + sway, y + 10, 14, 7);
      ctx.fillStyle = PALETTE.grassLight;
      ctx.fillRect(cx - 5 + sway, y + 8, 4, 6);
      ctx.fillRect(cx + 1 + sway, y + 8, 4, 6);
      ctx.fillStyle = PALETTE.grass;
      ctx.fillRect(cx - 2 + sway, y + 6, 4, 7);

      if (stage >= 3) {
        // Pale-mist turnip crown peeking out
        ctx.fillStyle = '#B8C4D4';
        ctx.fillRect(cx - 5, y + 16, 10, 8);
        ctx.fillStyle = PALETTE.uiText;
        ctx.fillRect(cx - 4, y + 16, 8, 6);
      }
      if (stage === 4) {
        // Full plump luminous Mist-Turnip with subtle #3FE0A0 / #A6FFE0 shimmer
        ctx.fillStyle = PALETTE.fog;
        ctx.fillRect(cx - 7, y + 16, 14, 9);
        ctx.fillStyle = PALETTE.uiText;
        ctx.fillRect(cx - 6, y + 15, 12, 9);
        ctx.fillStyle = PALETTE.runeCore;
        ctx.fillRect(cx - 4, y + 16, 4, 4);
        ctx.fillStyle = PALETTE.rune;
        ctx.fillRect(cx + 1, y + 18, 3, 3);
        // Tiny floating mist sparkle
        const sparkY = y + 4 + Math.round(Math.sin(t * 3.5) * 2);
        ctx.fillStyle = PALETTE.runeCore;
        ctx.fillRect(cx + 5, sparkY, 2, 2);
      }
      return;
    }

    if (cropId === 'golden_wheat') {
      const stalkColor = stage === 4 ? PALETTE.uiGold : stage === 3 ? '#A69D52' : PALETTE.grass;
      const tipColor = stage === 4 ? PALETTE.lampCore : stage === 3 ? PALETTE.uiGold : PALETTE.grassLight;
      const stalkH = stage === 2 ? 12 : stage === 3 ? 16 : 19;
      const topY = y + 25 - stalkH;

      for (const ox of [-6, -2, 2, 6]) {
        ctx.fillStyle = stage === 4 ? '#9E7832' : PALETTE.grassDark;
        ctx.fillRect(cx + ox, topY + 4, 2, stalkH - 4);
        ctx.fillStyle = stalkColor;
        ctx.fillRect(cx + ox + sway, topY + 2, 2, stalkH - 5);
        ctx.fillStyle = tipColor;
        ctx.fillRect(cx + ox + sway, topY, 3, stage === 4 ? 6 : 4);
      }
      return;
    }

    if (cropId === 'ash_fennel') {
      // Feathery ash-sage stalks
      ctx.fillStyle = PALETTE.grassDark;
      ctx.fillRect(cx - 6, y + 12, 12, 11);
      ctx.fillStyle = '#6C8478';
      ctx.fillRect(cx - 7 + sway, y + 9, 5, 8);
      ctx.fillRect(cx + 2 + sway, y + 9, 5, 8);
      ctx.fillRect(cx - 2 + sway, y + 7, 4, 9);

      if (stage >= 3) {
        // Silvery ash-fennel umbel blossoms
        ctx.fillStyle = PALETTE.hatGrayLight;
        ctx.fillRect(cx - 8 + sway, y + 7, 4, 3);
        ctx.fillRect(cx + 4 + sway, y + 7, 4, 3);
        ctx.fillRect(cx - 2 + sway, y + 5, 4, 3);
      }
      if (stage === 4) {
        // Plump silver-white fennel bulb + warm golden pollen tips
        ctx.fillStyle = PALETTE.hatGray;
        ctx.fillRect(cx - 6, y + 18, 12, 7);
        ctx.fillStyle = PALETTE.uiText;
        ctx.fillRect(cx - 4, y + 18, 8, 5);
        ctx.fillStyle = PALETTE.uiGold;
        ctx.fillRect(cx - 7 + sway, y + 6, 2, 2);
        ctx.fillRect(cx + 5 + sway, y + 6, 2, 2);
        ctx.fillRect(cx - 1 + sway, y + 4, 2, 2);
      }
      return;
    }

    if (cropId === 'eternal_pact_flower') {
      // Legendary Eternal Pact Flower (reward for completing all 12 Tarot Cards)
      ctx.fillStyle = PALETTE.grassDark;
      ctx.fillRect(cx - 2, y + 12, 4, 13);
      ctx.fillStyle = PALETTE.rune;
      ctx.fillRect(cx - 7 + sway, y + 15, 5, 3);
      ctx.fillRect(cx + 2 + sway, y + 15, 5, 3);
      if (stage >= 3) {
        ctx.fillStyle = PALETTE.uiGold;
        ctx.fillRect(cx - 5 + sway, y + 8, 10, 7);
        ctx.fillStyle = PALETTE.rune;
        ctx.fillRect(cx - 3 + sway, y + 9, 6, 5);
      }
      if (stage === 4) {
        ctx.fillStyle = PALETTE.lamp;
        ctx.fillRect(cx - 7 + sway, y + 6, 14, 9);
        ctx.fillStyle = PALETTE.uiGold;
        ctx.fillRect(cx - 5 + sway, y + 4, 10, 12);
        ctx.fillStyle = PALETTE.rune;
        ctx.fillRect(cx - 4 + sway, y + 7, 8, 6);
        ctx.fillStyle = PALETTE.lampCore;
        ctx.fillRect(cx - 2 + sway, y + 8, 4, 4);
      }
      return;
    }

    // Wall-Strawberry (Morango de Muro)
    ctx.fillStyle = PALETTE.grassDeep;
    ctx.fillRect(cx - 9, y + 13, 18, 11);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(cx - 8, y + 11, 16, 10);
    ctx.fillStyle = PALETTE.grassLight;
    ctx.fillRect(cx - 6 + sway, y + 10, 5, 4);
    ctx.fillRect(cx + 2 + sway, y + 11, 5, 4);

    if (stage === 3) {
      // Delicate cream-white strawberry blossoms
      ctx.fillStyle = PALETTE.uiText;
      ctx.fillRect(cx - 6, y + 14, 3, 3);
      ctx.fillRect(cx + 3, y + 13, 3, 3);
      ctx.fillRect(cx - 1, y + 17, 3, 3);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(cx - 5, y + 15, 1, 1);
      ctx.fillRect(cx + 4, y + 14, 1, 1);
      ctx.fillRect(cx, y + 18, 1, 1);
    } else if (stage === 4) {
      // Plump ripe crimson-terracotta Wall-Strawberries
      const berries = [
        { bx: cx - 7, by: y + 15 },
        { bx: cx + 2, by: y + 14 },
        { bx: cx - 2, by: y + 18 },
      ];
      for (const b of berries) {
        ctx.fillStyle = PALETTE.roofDark;
        ctx.fillRect(b.bx, b.by, 5, 6);
        ctx.fillStyle = PALETTE.roof;
        ctx.fillRect(b.bx + 1, b.by, 3, 5);
        ctx.fillStyle = PALETTE.roofLight;
        ctx.fillRect(b.bx + 1, b.by + 1, 2, 2);
        ctx.fillStyle = PALETTE.uiGold;
        ctx.fillRect(b.bx + 2, b.by + 3, 1, 1);
      }
    }
  }

  private drawWorldCardPickup(
    ctx: CanvasRenderingContext2D,
    pickup: WorldCardPickup,
    time: number
  ): void {
    const cx = Math.round(pickup.x);
    const bob = Math.sin(time * 2.8) * 2.6;
    const cy = Math.round(pickup.y - 12 + bob);
    const pulse = 0.65 + 0.35 * Math.sin(time * 3.6);
    const cardImg = this.assets.getImage('itemCartaMistica');
    const isSubtle = pickup.proximityRevealRadius !== undefined;
    const auraR = isSubtle ? 15 : 22;

    // Soft golden & emerald mystic aura behind the floating card
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, auraR);
    grad.addColorStop(0, `rgba(217, 180, 91, ${((isSubtle ? 0.48 : 0.56) * pulse).toFixed(2)})`);
    grad.addColorStop(0.55, `rgba(63, 224, 160, ${((isSubtle ? 0.2 : 0.3) * pulse).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(217, 180, 91, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ground shadow
    ctx.fillStyle = 'rgba(20, 30, 42, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, Math.round(pickup.y + 2), isSubtle ? 6 : 8, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // HD Mystic Tarot Card PNG sprite (carta_mistica.png)
    if (cardImg && cardImg.naturalWidth > 0) {
      const size = isSubtle ? 22 : 28;
      AssetManager.drawCrisp(
        ctx,
        cardImg,
        0,
        0,
        cardImg.naturalWidth,
        cardImg.naturalHeight,
        Math.round(cx - size * 0.5),
        Math.round(cy - size * 0.5),
        size,
        size
      );
      if (pulse > 0.78) {
        ctx.fillStyle = PALETTE.lampCore;
        ctx.fillRect(cx + Math.round(size * 0.32), cy - Math.round(size * 0.36), 1, 5);
        ctx.fillRect(cx + Math.round(size * 0.32) - 2, cy - Math.round(size * 0.36) + 2, 5, 1);
      }
      return;
    }

    // Minimal golden sparkle fallback while PNG finishes decoding
    ctx.fillStyle = PALETTE.uiGold;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D, farming: FarmingSystem): void {
    if (farming.floatingTexts.length === 0) return;

    ctx.save();
    ctx.font = '700 26px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const ft of farming.floatingTexts) {
      const alpha = Math.min(1, ft.life / (ft.maxLife * 0.45));
      ctx.globalAlpha = Math.max(0, alpha);
      const tx = Math.round((ft.x - this.camX) * this.renderScale);
      const ty = Math.round((ft.y - this.camY) * this.renderScale);
      // Crisp HD outline shadow for instant readability on a 40-inch TV
      ctx.lineWidth = 5;
      ctx.strokeStyle = PALETTE.night;
      ctx.strokeText(ft.text, tx, ty);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, tx, ty);
    }

    ctx.restore();
  }

  private drawBarnGroundGlow(ctx: CanvasRenderingContext2D, time: number): void {
    const pulse = 0.65 + 0.35 * Math.sin(time * 2.2);
    const doorX = 2 * WORLD.TILE_SIZE + 80; // Center of barn door
    const doorY = 7 * WORLD.TILE_SIZE - 4;

    ctx.save();
    // Trapezoidal emerald light beam spilling out onto the cobblestones
    ctx.fillStyle = `rgba(63, 224, 160, ${(0.22 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(doorX - 7, doorY);
    ctx.lineTo(doorX + 7, doorY);
    ctx.lineTo(doorX + 26, doorY + 34);
    ctx.lineTo(doorX - 26, doorY + 34);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(166, 255, 224, ${(0.18 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(doorX - 3, doorY);
    ctx.lineTo(doorX + 3, doorY);
    ctx.lineTo(doorX + 12, doorY + 22);
    ctx.lineTo(doorX - 12, doorY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawSquareDampSheen(ctx: CanvasRenderingContext2D, time: number): void {
    // Subtle damp rain-puddle sheen across Cinzaverde Square cobblestones
    const puddles = [
      { x: 268, y: 342, w: 34, h: 10 },
      { x: 560, y: 318, w: 42, h: 12 },
      { x: 356, y: 468, w: 36, h: 10 },
      { x: 642, y: 452, w: 30, h: 9 },
      { x: 184, y: 124, w: 28, h: 8 },
    ];
    const shimmer = 0.08 + 0.05 * Math.sin(time * 1.8);
    ctx.save();
    for (const p of puddles) {
      ctx.fillStyle = 'rgba(27, 42, 56, 0.28)';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = `rgba(166, 210, 232, ${shimmer.toFixed(3)})`;
      ctx.fillRect(p.x + 3, p.y + 2, p.w - 10, 2);
    }
    ctx.restore();
  }

  private drawProp(
    ctx: CanvasRenderingContext2D,
    prop: WorldProp,
    time: number,
    minutes: number,
    isTwilightOrNight: boolean,
    stationMap: Map<string, CraftingStationSnapshot>,
    bakeryRestored: boolean,
    npcEntity?: NpcEntity
  ): void {
    switch (prop.kind) {
      case 'house':
        this.drawHouse(ctx, prop.x, prop.y, prop.w, time);
        break;
      case 'barn':
        this.drawBarn(ctx, prop.x, prop.y, prop.w, time);
        break;
      case 'well':
        this.drawWell(ctx, prop.x, prop.y, time);
        break;
      case 'gideon':
        this.drawGideon(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'bartolomeu':
        this.drawBartolomeu(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'clara':
        this.drawClara(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'helena':
        this.drawHelena(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'silas':
        this.drawSilas(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'livia':
        this.drawLivia(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'camila':
        this.drawCamila(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'mateus':
        this.drawMateus(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'tree':
        this.drawTree(ctx, prop);
        break;
      case 'fence-h':
        this.drawHorizontalFence(ctx, prop.x, prop.y);
        break;
      case 'fence-v':
        this.drawVerticalFence(ctx, prop.x, prop.y);
        break;
      case 'hedge-wall':
        this.drawHedgeWall(ctx, prop.x, prop.y);
        break;
      case 'gate-post':
        this.drawGatePost(ctx, prop.x, prop.y, time);
        break;
      case 'lantern-post':
        this.drawLanternPost(ctx, prop.x, prop.y, time);
        break;
      case 'iron-lamp':
        this.drawIronStreetLamp(ctx, prop.x, prop.y, time, isTwilightOrNight);
        break;
      case 'rock':
        this.drawRock(ctx, prop, time);
        break;
      case 'farm-twig':
        this.drawFarmTwig(ctx, prop);
        break;
      case 'shipping-box':
        this.drawShippingBox(ctx, prop.x, prop.y, time);
        break;
      case 'town-hall':
        this.drawTownHall(ctx, prop.x, prop.y, prop.w, time);
        break;
      case 'notice-board':
        this.drawNoticeBoard(ctx, prop.x, prop.y);
        break;
      case 'clock-tower':
        this.drawClockTower(ctx, prop.x, prop.y, prop.w, prop.h, minutes, time);
        break;
      case 'gazebo':
        this.drawGazebo(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'bakery':
        this.drawBakery(ctx, prop.x, prop.y, prop.w, time, bakeryRestored);
        break;
      case 'bakery-counter':
        this.drawBakeryCounter(ctx, prop.x, prop.y, prop.w, time);
        break;
      case 'fennel-planter':
        this.drawFennelPlanter(ctx, prop.x, prop.y, time + (prop.variant ?? 0));
        break;
      case 'station-mill':
        this.drawStoneMill(ctx, prop.x, prop.y, time, stationMap.get('mill'));
        break;
      case 'station-oven':
        this.drawRusticOven(ctx, prop.x, prop.y, time, stationMap.get('oven'));
        break;
      case 'station-alchemy':
        this.drawAlchemyBench(ctx, prop.x, prop.y, time, stationMap.get('alchemy'));
        break;
      case 'station-furnace':
        this.drawSmeltingFurnace(ctx, prop.x, prop.y, time, stationMap.get('furnace'));
        break;
      case 'beehive':
        this.drawBeehive(ctx, prop.x, prop.y, time);
        break;
      case 'helena-forge':
        this.drawHelenaForge(ctx, prop.x, prop.y, time);
        break;
      case 'mist-distillery':
        this.drawMistDistillery(ctx, prop.x, prop.y, time);
        break;
      case 'chapel':
        this.drawChapel(ctx, prop.x, prop.y, prop.w, prop.h, isTwilightOrNight, time);
        break;
      case 'museu-cinzaverde':
        this.drawMuseuCinzaverde(ctx, prop.x, prop.y, prop.w, prop.h, isTwilightOrNight, time);
        break;
      case 'bell-tower':
        this.drawBellTower(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'stone-bench':
        this.drawStoneBench(ctx, prop.x, prop.y);
        break;
      case 'lily-planter':
        this.drawLilyPlanter(ctx, prop.x, prop.y, time + (prop.variant ?? 0));
        break;
      case 'chapel-lectern':
        this.drawChapelLectern(ctx, prop.x, prop.y, time);
        break;
      case 'shop-general':
        this.drawUrbanShopBuilding(ctx, prop.x, prop.y, prop.w, prop.h, '#3E6B48', '#EFE4CE', 'general');
        break;
      case 'shop-furniture':
        this.drawUrbanShopBuilding(ctx, prop.x, prop.y, prop.w, prop.h, '#755640', '#D9B45B', 'furniture');
        break;
      case 'shop-tailor':
        this.drawUrbanShopBuilding(ctx, prop.x, prop.y, prop.w, prop.h, '#6B2A3C', '#D9B45B', 'tailor');
        break;
      case 'shop-beach':
        this.drawUrbanShopBuilding(ctx, prop.x, prop.y, prop.w, prop.h, '#295066', '#3FE0A0', 'beach');
        break;
      case 'gym-building':
        this.drawGymBuilding(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'igreja-evangelica':
        this.drawIgrejaEvangelicaBuilding(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'casa-alencar':
        this.drawFamilyHouseBuilding(ctx, 'buildingCasaAlencar', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'casa-nogueira':
        this.drawFamilyHouseBuilding(ctx, 'buildingCasaNogueira', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'casa-vasconcelos':
        this.drawFamilyHouseBuilding(ctx, 'buildingCasaVasconcelos', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'casa-ferraz':
        this.drawFamilyHouseBuilding(ctx, 'buildingCasaFerraz', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'casa-moreira':
        this.drawFamilyHouseBuilding(ctx, 'buildingCasaMoreira', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'casa-fernandes':
        this.drawFamilyHouseBuilding(ctx, 'buildingCasaFernandes', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'portao-pentagrama':
        this.drawPortaoPentagrama(ctx, prop.x, prop.y, prop.w, prop.h, time, this.currentPentagramKeyUnlocked);
        break;
      case 'cult-hooded-figure':
        this.drawCultHoodedFigure(ctx, prop.x, prop.y, prop.w, prop.h, time + (prop.variant ?? 0));
        break;
      case 'gym-weights':
        this.drawGymWeights(ctx, prop.x, prop.y);
        break;
      case 'gym-mirror':
        this.drawGymMirror(ctx, prop.x, prop.y, time);
        break;
      case 'gym-ropes':
        this.drawGymRopes(ctx, prop.x, prop.y);
        break;
      case 'house-bed':
        this.drawHouseBed(ctx, prop.x, prop.y);
        break;
      case 'house-hearth':
        this.drawHouseHearth(ctx, prop.x, prop.y, time);
        break;
      case 'house-rug':
        this.drawHouseRug(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'house-bookshelf':
        this.drawHouseBookshelf(ctx, prop.x, prop.y);
        break;
      case 'house-painting':
        this.drawHousePainting(ctx, prop.x, prop.y);
        break;
      case 'house-table-lamp':
        this.drawHouseTableLamp(ctx, prop.x, prop.y, time);
        break;
      case 'house-crib':
        this.drawHouseCrib(ctx, prop.x, prop.y, false, time);
        break;
      case 'house-crib-baby':
        this.drawHouseCrib(ctx, prop.x, prop.y, true, time);
        break;
      case 'house-wardrobe': {
        const wardrobeImg = this.assets.getImage('furnitureGuardaRoupa');
        ctx.save();
        ctx.fillStyle = 'rgba(18, 12, 8, 0.24)';
        ctx.beginPath();
        ctx.ellipse(prop.x + prop.w * 0.5, prop.y + prop.h - 2, prop.w * 0.4, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        if (wardrobeImg && wardrobeImg.naturalWidth > 0) {
          AssetManager.drawCrisp(
            ctx,
            wardrobeImg,
            0,
            0,
            wardrobeImg.naturalWidth,
            wardrobeImg.naturalHeight,
            prop.x,
            prop.y,
            prop.w,
            prop.h
          );
        } else {
          ctx.fillStyle = '#5A3A24';
          ctx.fillRect(prop.x + 6, prop.y + 4, prop.w - 12, prop.h - 6);
          ctx.strokeStyle = '#D9B45B';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(prop.x + 8, prop.y + 8, prop.w - 16, prop.h - 14);
        }
        ctx.restore();
        break;
      }
      case 'house-stove': {
        const stoveImg = this.assets.getImage('furnitureFogaoCasaHd');
        ctx.save();
        // Tight grounded contact shadow beneath cast-iron stove legs
        ctx.fillStyle = 'rgba(18, 12, 8, 0.26)';
        ctx.beginPath();
        ctx.ellipse(prop.x + prop.w * 0.5, prop.y + prop.h - 1, prop.w * 0.42, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();

        const sx = Math.round(prop.x);
        const sy = Math.round(prop.y);
        const sw = Math.round(prop.w);
        const sh = Math.round(prop.h);
        const emberPulse = 0.72 + 0.28 * Math.sin(time * 7.2);

        if (stoveImg && stoveImg.naturalWidth > 0) {
          const drawW = Math.round(sw + 10);
          const drawH = Math.round(sh + 14);
          const drawX = Math.round(sx + sw * 0.5 - drawW * 0.5);
          const drawY = Math.round(sy + sh - drawH + 3);
          this.configureSpriteSmoothing(ctx, stoveImg.naturalWidth, drawH);
          ctx.drawImage(
            stoveImg,
            0,
            0,
            stoveImg.naturalWidth,
            stoveImg.naturalHeight,
            drawX,
            drawY,
            drawW,
            drawH
          );
          // Rising steam wisps from simmering stovetop pot
          for (let i = 0; i < 3; i++) {
            const ph = (time * 0.85 + i * 0.33) % 1;
            ctx.fillStyle = `rgba(245, 240, 228, ${((1 - ph) * 0.48).toFixed(2)})`;
            ctx.fillRect(
              Math.round(sx + sw * 0.36 + Math.sin(time * 3 + i * 2) * 3),
              Math.round(sy - 4 - ph * 12),
              3,
              3
            );
          }
          // Subtle warm firebox glow
          this.drawCachedGlow(ctx, sx + sw * 0.5, sy + sh * 0.62, 26, '255,152,64', 0.3 * emberPulse, 0.42);
          ctx.restore();
          break;
        }

        // Chimney flue pipe behind stove
        ctx.fillStyle = '#252930';
        ctx.fillRect(sx + sw - 15, sy - 14, 9, 20);
        ctx.fillStyle = '#3B424D';
        ctx.fillRect(sx + sw - 14, sy - 14, 3, 20);

        // Cast-iron legs
        ctx.fillStyle = '#1B1F26';
        ctx.fillRect(sx + 5, sy + sh - 7, 5, 6);
        ctx.fillRect(sx + sw - 10, sy + sh - 7, 5, 6);

        // Main stove body
        ctx.fillStyle = '#2A303B';
        ctx.fillRect(sx + 3, sy + 12, sw - 6, sh - 17);
        ctx.fillStyle = '#3B4452';
        ctx.fillRect(sx + 5, sy + 14, sw - 10, sh - 21);

        // Cooktop iron plate with two burner rings
        ctx.fillStyle = '#1F242D';
        ctx.fillRect(sx + 1, sy + 8, sw - 2, 7);
        ctx.fillStyle = '#4B5566';
        ctx.fillRect(sx + 3, sy + 9, sw - 6, 3);
        // Glowing firebox window + oven door with brass handle
        ctx.fillStyle = '#1A1412';
        ctx.fillRect(sx + 7, sy + 19, 14, 10);
        ctx.fillStyle = `rgba(255, 132, 42, ${emberPulse.toFixed(2)})`;
        ctx.fillRect(sx + 9, sy + 21, 10, 6);
        ctx.fillStyle = '#FFE47A';
        ctx.fillRect(sx + 11, sy + 23, 6, 3);
        // Brass oven door
        ctx.fillStyle = '#222730';
        ctx.fillRect(sx + 24, sy + 19, sw - 31, 16);
        ctx.strokeStyle = '#D9B45B';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(sx + 24.5, sy + 19.5, sw - 32, 15);
        ctx.fillStyle = '#E8C56E';
        ctx.fillRect(sx + 28, sy + 22, sw - 39, 2);

        // Simmering copper pot on left burner + rising steam wisps
        ctx.fillStyle = '#A6562E';
        ctx.fillRect(sx + 7, sy + 2, 15, 8);
        ctx.fillStyle = '#D8834E';
        ctx.fillRect(sx + 9, sy + 3, 10, 3);
        ctx.fillStyle = '#D9B45B';
        ctx.fillRect(sx + 6, sy + 1, 17, 2);
        for (let i = 0; i < 3; i++) {
          const ph = (time * 0.85 + i * 0.33) % 1;
          ctx.fillStyle = `rgba(245, 240, 228, ${((1 - ph) * 0.52).toFixed(2)})`;
          ctx.fillRect(
            Math.round(sx + 13 + Math.sin(time * 3 + i * 2) * 3),
            Math.round(sy - 2 - ph * 12),
            3,
            3
          );
        }
        // Subtle warm glow from firebox
        this.drawCachedGlow(ctx, sx + 14, sy + 24, 24, '255,152,64', 0.34 * emberPulse, 0.42);
        ctx.restore();
        break;
      }
      case 'house-tv': {
        const tvImg = this.assets.getImage('furnitureHouseTv');
        ctx.save();
        // Tight grounded floor contact shadow under TV legs
        ctx.fillStyle = 'rgba(18, 12, 8, 0.24)';
        ctx.beginPath();
        ctx.ellipse(prop.x + prop.w * 0.5, prop.y + prop.h - 2, prop.w * 0.38, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm ambient room light cast from the active CRT television onto the floor
        const channelIdx = Math.floor(time / 5.5) % 3;
        const glowRgb =
          channelIdx === 0 ? '125,212,245' : channelIdx === 1 ? '255,198,118' : '155,196,255';
        const roomGlowPulse = 0.2 + Math.sin(time * 4.4) * 0.04;
        this.drawCachedGlow(
          ctx,
          prop.x + prop.w * 0.46,
          prop.y + prop.h * 0.72,
          prop.w * 0.82,
          glowRgb,
          roomGlowPulse,
          0.35
        );

        if (tvImg && tvImg.naturalWidth > 0) {
          AssetManager.drawCrisp(
            ctx,
            tvImg,
            0,
            0,
            tvImg.naturalWidth,
            tvImg.naturalHeight,
            prop.x,
            prop.y,
            prop.w,
            prop.h
          );
        } else {
          ctx.fillStyle = '#5A3A24';
          ctx.fillRect(prop.x + 5, prop.y + 8, prop.w - 10, prop.h - 12);
          ctx.fillStyle = '#2A4050';
          ctx.fillRect(prop.x + 9, prop.y + 12, prop.w - 22, prop.h - 24);
        }

        // Animated live CRT broadcast inside the exact glass screen window (32%..58% X, 46%..67% Y)
        const sx = Math.round(prop.x + prop.w * 0.325);
        const sy = Math.round(prop.y + prop.h * 0.465);
        const sw = Math.max(12, Math.round(prop.w * 0.255));
        const sh = Math.max(9, Math.round(prop.h * 0.21));
        ctx.beginPath();
        ctx.rect(sx, sy, sw, sh);
        ctx.clip();

        if (channelIdx === 0) {
          // Channel 1: Weather Forecast (Previsão do Tempo) — sky, pulsing sun, drifting cloud, valley ridge
          ctx.fillStyle = '#4E94B8';
          ctx.fillRect(sx, sy, sw, sh);
          ctx.fillStyle = '#3B6E47';
          ctx.fillRect(sx, sy + sh - 3, sw, 3);
          const sunPulse = Math.sin(time * 4.5) * 0.5;
          ctx.fillStyle = '#FFE07D';
          ctx.beginPath();
          ctx.arc(sx + sw * 0.32, sy + sh * 0.36, 2.4 + sunPulse * 0.4, 0, Math.PI * 2);
          ctx.fill();
          const cloudX = sx + ((time * 6.5) % (sw + 6)) - 4;
          ctx.fillStyle = '#EDF5FA';
          ctx.fillRect(Math.round(cloudX), Math.round(sy + sh * 0.42), 6, 3);
          ctx.fillRect(Math.round(cloudX + 1), Math.round(sy + sh * 0.42 - 1), 4, 2);
          if (Math.sin(time * 3.2) > 0) {
            ctx.fillStyle = '#B8E8FF';
            ctx.fillRect(Math.round(cloudX + 1), Math.round(sy + sh * 0.65), 1, 2);
            ctx.fillRect(Math.round(cloudX + 4), Math.round(sy + sh * 0.72), 1, 2);
          }
        } else if (channelIdx === 1) {
          // Channel 2: Valley Cooking Show (Culinária) — warm kitchen, bubbling soup pot & rising steam
          ctx.fillStyle = '#8C5230';
          ctx.fillRect(sx, sy, sw, sh);
          ctx.fillStyle = '#C98A4B';
          ctx.fillRect(sx, sy + sh - 3, sw, 3);
          ctx.fillStyle = '#2B303A';
          ctx.fillRect(Math.round(sx + sw * 0.28), Math.round(sy + sh * 0.48), Math.round(sw * 0.44), Math.round(sh * 0.38));
          ctx.fillStyle = '#E8A849';
          ctx.fillRect(Math.round(sx + sw * 0.32), Math.round(sy + sh * 0.44), Math.round(sw * 0.36), 2);
          const steamY = (time * 8) % 5;
          ctx.fillStyle = 'rgba(255, 248, 232, 0.85)';
          ctx.fillRect(Math.round(sx + sw * 0.42), Math.round(sy + sh * 0.38 - steamY), 1.5, 2);
          ctx.fillRect(Math.round(sx + sw * 0.56), Math.round(sy + sh * 0.42 - ((steamY + 2.5) % 5)), 1.5, 2);
        } else {
          // Channel 3: Cinzaverde News (Notícias do Vale) — studio blue, anchor & scrolling red ticker
          ctx.fillStyle = '#223D63';
          ctx.fillRect(sx, sy, sw, sh);
          // News desk & presenter silhouette
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(sx + 2, sy + sh - 5, sw - 4, 2);
          const headBob = Math.sin(time * 6.0) > 0.3 ? -0.5 : 0;
          ctx.fillStyle = '#EFE4CE';
          ctx.fillRect(Math.round(sx + sw * 0.44), Math.round(sy + sh * 0.22 + headBob), 3, 3);
          ctx.fillStyle = '#3B567A';
          ctx.fillRect(Math.round(sx + sw * 0.36), Math.round(sy + sh * 0.44), 5, 4);
          // Scrolling bottom news ticker
          ctx.fillStyle = '#A82834';
          ctx.fillRect(sx, sy + sh - 3, sw, 3);
          const tickX = sx + sw - ((time * 14) % (sw + 10));
          ctx.fillStyle = '#FFF5D6';
          ctx.fillRect(Math.round(tickX), sy + sh - 2, 7, 1);
          // Blinking LIVE indicator
          if (Math.floor(time * 2.5) % 2 === 0) {
            ctx.fillStyle = '#FF4D4D';
            ctx.fillRect(sx + 2, sy + 2, 2, 2);
          }
        }

        // Subtle animated CRT scanline + glass highlight reflection
        const scanY = sy + Math.floor((time * 14) % sh);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(sx, scanY, sw, 1);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.fillRect(sx + 1, sy + 1, Math.max(3, Math.round(sw * 0.3)), 1.5);
        ctx.restore();
        break;
      }
      case 'pier-bollard':
        this.drawPierBollard(ctx, prop.x, prop.y);
        break;
      case 'tenorio':
        this.drawStage08BNpc(ctx, prop.x, prop.y, time, 'tenorio', npcEntity);
        break;
      case 'maria_helena':
        this.drawStage08BNpc(ctx, prop.x, prop.y, time, 'maria_helena', npcEntity);
        break;
      case 'bruto':
        this.drawStage08BNpc(ctx, prop.x, prop.y, time, 'bruto', npcEntity);
        break;
      case 'lucas':
        this.drawStage08BNpc(ctx, prop.x, prop.y, time, 'lucas', npcEntity);
        break;
      case 'rafael':
        this.drawStage08BNpc(ctx, prop.x, prop.y, time, 'rafael', npcEntity);
        break;
      case 'beatriz':
        this.drawStage08BNpc(ctx, prop.x, prop.y, time, 'beatriz', npcEntity);
        break;
      case 'sofia':
        this.drawStage08BNpc(ctx, prop.x, prop.y, time, 'sofia', npcEntity);
        break;
      case 'arthur':
        this.drawStage08BNpc(ctx, prop.x, prop.y, time, 'arthur', npcEntity);
        break;
      case 'gnarled-tree':
        this.drawGnarledTree(ctx, prop.x, prop.y, time);
        break;
      case 'menhir-stone':
        this.drawMenhirStone(ctx, prop.x, prop.y, time, prop.variant ?? 0);
        break;
      case 'mine-torch':
        this.drawMineTorch(ctx, prop.x, prop.y, time, prop.variant ?? 0);
        break;
      case 'silas-dispensary':
        this.drawSilasDispensaryExterior(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'interior-exit-mat':
        this.drawInteriorExitMat(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'house-window':
        this.drawHouseTimeWindow(ctx, prop.x, prop.y, prop.w, prop.h, minutes, time);
        break;
      case 'church-pew':
        this.drawChurchPew(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'church-altar':
        this.drawChurchAltar(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'church-stained-window':
        this.drawChurchStainedWindow(ctx, prop.x, prop.y, prop.w, prop.h, prop.variant ?? 0, time);
        break;
      case 'bakery-oven':
        this.drawBakeryOven(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'bakery-herb-shelf':
        this.drawBakeryHerbShelf(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'bakery-table':
        this.drawBakeryTable(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'townhall-desk':
        this.drawTownHallDesk(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'townhall-banner':
        this.drawTownHallBanner(ctx, prop.x, prop.y, prop.w, prop.h, prop.variant ?? 0);
        break;
      case 'townhall-decrees-stand':
        this.drawTownHallDecreesStand(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'shop-counter':
        this.drawInteriorShopCounter(ctx, prop.x, prop.y, prop.w, prop.h, prop.variant ?? 0);
        break;
      case 'general-seed-shelf':
        this.drawGeneralSeedShelf(ctx, prop.x, prop.y, prop.w, prop.h, prop.variant ?? 0);
        break;
      case 'general-crate':
        this.drawGeneralCrate(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'general-potted-plant':
        this.drawGeneralPottedPlant(ctx, prop.x, prop.y);
        break;
      case 'carpentry-bench':
        this.drawCarpentryBench(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'carpentry-lumber':
        this.drawCarpentryLumber(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'carpentry-display-chair':
        this.drawCarpentryDisplayChair(ctx, prop.x, prop.y);
        break;
      case 'tailor-mannequin':
        this.drawTailorMannequin(ctx, prop.x, prop.y, prop.variant ?? 0);
        break;
      case 'tailor-fabric-rack':
        this.drawTailorFabricRack(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'tailor-mirror':
        this.drawGymMirror(ctx, prop.x - 8, prop.y, time);
        break;
      case 'beach-net-wall':
        this.drawBeachNetWall(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'beach-chart-table':
        this.drawBeachChartTable(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'beach-rod-rack':
        this.drawBeachRodRack(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'forge-furnace':
        this.drawForgeFurnace(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'forge-anvil':
        this.drawForgeAnvil(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'forge-gears-wall':
        this.drawForgeGearsWall(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'forge-blueprint-desk':
        this.drawForgeBlueprintDesk(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'lab-flask-shelf':
        this.drawLabFlaskShelf(ctx, prop.x, prop.y, prop.w, prop.h, time, prop.variant ?? 0);
        break;
      case 'lab-alchemy-table':
        this.drawLabAlchemyTable(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'lab-med-cot':
        this.drawLabMedCot(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'blockade-bridge':
        this.drawBlockadeBridge(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'blockade-gate':
        this.drawBlockadeGate(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'blockade-boat':
        this.drawBlockadeBoat(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'border-stone-wall':
        this.drawBorderStoneWall(ctx, prop.x, prop.y, prop.w, prop.h, prop.variant ?? 0);
        break;
      case 'border-cliff':
        this.drawBorderCliff(ctx, prop.x, prop.y, prop.w, prop.h, prop.variant ?? 0);
        break;
      case 'mountain-rock':
        this.drawMountainRock(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'dense-bush':
        this.drawDenseBush(ctx, prop, time);
        break;
      case 'flower-vase':
        this.drawFlowerVase(ctx, prop.x, prop.y, prop.w, prop.h);
        break;
      case 'valentin':
        this.drawNpcSheetSprite(
          ctx,
          'valentinSheet',
          'valentinNeutral',
          prop.x,
          prop.y,
          time,
          prop.x * 0.04,
          npcEntity
        );
        break;
      case 'taberna':
        this.drawHdBuildingProp(
          ctx,
          'buildingTaberna',
          prop.x,
          prop.y,
          prop.w,
          prop.h,
          this.currentBuildingLevels?.village_shops ?? 1
        );
        break;
      case 'atelie':
        this.drawHdBuildingProp(
          ctx,
          'buildingAtelie',
          prop.x,
          prop.y,
          prop.w,
          prop.h,
          this.currentBuildingLevels?.village_shops ?? 1
        );
        break;
      case 'estufa':
        this.drawHdBuildingProp(ctx, 'buildingEstufa', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'galinheiro': {
        const coopLvl = this.currentBuildingLevels?.coop ?? 1;
        this.drawHdBuildingProp(ctx, 'buildingGalinheiro', prop.x, prop.y, prop.w, prop.h, coopLvl);
        break;
      }
      case 'estabulo': {
        const barnLvl = this.currentBuildingLevels?.barn ?? 1;
        this.drawHdBuildingProp(ctx, 'buildingEstabulo', prop.x, prop.y, prop.w, prop.h, barnLvl);
        break;
      }
      case 'cripta-alistair':
        this.drawAlistairCrypt(ctx, prop, time);
        break;
      case 'lapide-quebrada':
        this.drawGraveyardTombstone(ctx, prop, time);
        break;
      case 'graveyard-iron-fence':
        this.drawGraveyardIronFence(ctx, prop);
        break;
      case 'graveyard-iron-gate':
        this.drawGraveyardIronGate(ctx, prop, time);
        break;
      case 'bueiro-esgoto':
        this.drawHdBuildingProp(ctx, 'buildingBueiroEsgoto', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'mine-entrance':
        this.drawMountainMineEntrance(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'estacao-diligencia':
        this.drawHdBuildingProp(ctx, 'buildingEstacaoDiligencia', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'shadow-merchant':
        this.drawShadowMerchantProp(ctx, prop.x, prop.y, time);
        break;
      case 'atelier-painting-mist':
        this.drawAtelierWallPainting(ctx, prop.x, prop.y, prop.w, prop.h, 'mist');
        break;
      case 'atelier-painting-valley':
        this.drawAtelierWallPainting(ctx, prop.x, prop.y, prop.w, prop.h, 'valley');
        break;
      case 'samira':
        if (
          !this.drawNpcSheetSprite(
            ctx,
            'samiraSheet',
            'samiraNeutral',
            prop.x,
            prop.y,
            time,
            prop.x * 0.04,
            npcEntity
          )
        ) {
          // Crisp fallback using Beatriz's HD 4x4 sheet tinted emerald-gold if samira_sheet.png is not yet placed
          this.drawSamiraFallbackSprite(ctx, prop.x, prop.y, npcEntity);
        }
        break;
      case 'salao':
        this.drawSalonBuildingProp(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'fliperama':
        this.drawArcadeBuildingProp(ctx, prop.x, prop.y, prop.w, prop.h, time);
        break;
      case 'plush-mist-slime':
        this.drawMistSlimePlushie(ctx, prop.x, prop.y, time);
        break;
      case 'trophy-gamer':
        this.drawGamerTrophy(ctx, prop.x, prop.y, time);
        break;
      case 'clinica':
        this.drawHdBuildingProp(
          ctx,
          'buildingClinica',
          prop.x,
          prop.y,
          prop.w,
          prop.h,
          this.currentBuildingLevels?.civic_buildings ?? 1
        );
        break;
      case 'henrique':
        this.drawNpcSheetSprite(
          ctx,
          'henriqueSheet',
          'henriqueNeutral',
          prop.x,
          prop.y,
          time,
          prop.x * 0.04,
          npcEntity
        );
        break;
      case 'joselia':
        this.drawNpcSheetSprite(
          ctx,
          'joseliaSheet',
          'joseliaNeutral',
          prop.x,
          prop.y,
          time,
          prop.x * 0.04,
          npcEntity
        );
        break;
      case 'bento':
        this.drawNpcSheetSprite(
          ctx,
          'bentoSheet',
          'bentoNeutral',
          prop.x,
          prop.y,
          time,
          prop.x * 0.04,
          npcEntity
        );
        break;
      case 'vespera':
        this.drawNpcSheetSprite(
          ctx,
          'vesperaSheet',
          'vesperaNeutral',
          prop.x,
          prop.y,
          time,
          prop.x * 0.04,
          npcEntity
        );
        break;
      case 'cabana-bruxa':
        this.drawHdBuildingProp(ctx, 'buildingCabanaBruxa', prop.x, prop.y, prop.w, prop.h);
        break;
      case 'esgoto-saida-rio': {
        // Wide 2:1 riverbank sewer outfall (`props/esgoto_saida_rio.png`, 512x260):
        // Left half (wall + rusted pipes) anchors into Square cobblestone edge; right half pours straight into the river!
        const rx = Math.round(prop.x);
        const ry = Math.round(prop.y);
        const rw = prop.w;
        const rh = prop.h;
        this.drawHdBuildingProp(ctx, 'buildingEsgotoSaidaRio', rx, ry, rw, rh);

        // Subtle animated white water foam & emerald mist where the right-half outfall waterfall hits the river
        ctx.save();
        const foamX = rx + rw * 0.74;
        const foamY = ry + rh - 10;
        const foamPulse = 0.5 + 0.5 * Math.sin(time * 4.6);
        const foamGrad = ctx.createRadialGradient(foamX, foamY, 2, foamX, foamY, 26);
        foamGrad.addColorStop(0, `rgba(216, 248, 244, ${(0.44 * (0.7 + 0.3 * foamPulse)).toFixed(2)})`);
        foamGrad.addColorStop(0.55, `rgba(98, 212, 188, ${(0.24 * foamPulse).toFixed(2)})`);
        foamGrad.addColorStop(1, 'rgba(63, 224, 160, 0)');
        ctx.fillStyle = foamGrad;
        ctx.beginPath();
        ctx.ellipse(foamX, foamY, 26 + foamPulse * 5, 9 + foamPulse * 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Gentle drifting emerald mist motes rising from the grated right-half arch
        for (let i = 0; i < 3; i++) {
          const phase = (time * 0.55 + i * 0.33) % 1;
          const mx = rx + rw * (0.65 + i * 0.08) + Math.sin(time * 2.2 + i * 2) * 4;
          const my = ry + rh * 0.62 - phase * 22;
          const ma = Math.sin(phase * Math.PI) * 0.32;
          ctx.fillStyle = `rgba(116, 242, 198, ${ma.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(mx, my, 4 + phase * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'tampa-bueiro-esgoto': {
        // Flat cast-iron street sewer manhole cover (`assets/props/tampa_bueiro_esgoto.png`) set flush in cobblestones
        const rx = Math.round(prop.x);
        const ry = Math.round(prop.y);
        const rw = prop.w;
        const rh = prop.h;
        const cx = rx + rw * 0.5;
        const cy = ry + rh * 0.5;
        const img = this.assets.getImage('propTampaBueiroEsgoto');

        if (img && img.naturalWidth > 0) {
          AssetManager.drawCrisp(
            ctx,
            img,
            0,
            0,
            img.naturalWidth,
            img.naturalHeight,
            rx,
            ry,
            rw,
            rh
          );
        } else {
          // Crisp fallback: circular wrought-iron sewer grate flush with the street cobblestones
          ctx.save();
          ctx.fillStyle = '#2B2F38';
          ctx.beginPath();
          ctx.ellipse(cx, cy + 1, rw * 0.46, rh * 0.38, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#6D727D';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rw * 0.42, rh * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#151B1E';
          ctx.beginPath();
          ctx.ellipse(cx, cy, rw * 0.36, rh * 0.28, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cast-iron grate bars over dark emerald sewer depth
          ctx.fillStyle = '#4B525E';
          for (let i = -2; i <= 2; i++) {
            const by = cy + i * 4.5 - 1;
            const halfW = Math.sqrt(Math.max(0, 1 - Math.pow((i * 4.5) / (rh * 0.28), 2))) * (rw * 0.34);
            ctx.fillRect(Math.round(cx - halfW), Math.round(by), Math.round(halfW * 2), 2);
          }
          ctx.fillRect(Math.round(cx - 1), Math.round(cy - rh * 0.26), 2, Math.round(rh * 0.52));
          ctx.restore();
        }

        // Gentle emerald mist glow & rising wisps drifting up from the sewer grate
        ctx.save();
        const mistPulse = 0.5 + 0.5 * Math.sin(time * 3.1);
        const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, rw * 0.55);
        glow.addColorStop(0, `rgba(63, 224, 160, ${(0.28 * (0.7 + 0.3 * mistPulse)).toFixed(2)})`);
        glow.addColorStop(1, 'rgba(63, 224, 160, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rw * 0.54, rh * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 4; i++) {
          const phase = (time * 0.5 + i * 0.25) % 1;
          const mx = cx + Math.sin(time * 2.1 + i * 1.9) * 9 + (i - 1.5) * 3;
          const my = cy + 2 - phase * 26;
          const ma = Math.sin(phase * Math.PI) * 0.42;
          ctx.fillStyle = `rgba(116, 242, 198, ${ma.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(mx, my, 3 + phase * 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'loja-pets':
        this.drawHdBuildingProp(
          ctx,
          'buildingLojaPets',
          prop.x,
          prop.y,
          prop.w,
          prop.h,
          this.currentBuildingLevels?.village_shops ?? 1
        );
        break;
      case 'oficina-engenheiro':
        this.drawHdBuildingProp(
          ctx,
          'buildingOficinaEngenheiro',
          prop.x,
          prop.y,
          prop.w,
          prop.h,
          this.currentBuildingLevels?.workshop ?? 1
        );
        break;
      case 'pet-display-dog': {
        const cx = Math.round(prop.x + prop.w * 0.5);
        const by = Math.round(prop.y + prop.h - 4);
        if (!this.drawAnimatedAnimalSheet(ctx, 'animalCachorroSheet', cx, by, 0, 0, time, 36, { fallbackDir: 'down' })) {
          const dogImg = this.assets.getImage('animalCachorro');
          if (dogImg && dogImg.naturalWidth > 0) {
            AssetManager.drawCrisp(ctx, dogImg, 0, 0, dogImg.naturalWidth, dogImg.naturalHeight, cx - 17, Math.round(by - 30), 34, 34);
          }
        }
        break;
      }
      case 'pet-display-cat': {
        const cx = Math.round(prop.x + prop.w * 0.5);
        const by = Math.round(prop.y + prop.h - 4);
        if (!this.drawAnimatedAnimalSheet(ctx, 'animalGatoSheet', cx, by, 0, 0, time + 0.5, 34, { fallbackDir: 'down' })) {
          const catImg = this.assets.getImage('animalGatoFazenda');
          if (catImg && catImg.naturalWidth > 0) {
            AssetManager.drawCrisp(ctx, catImg, 0, 0, catImg.naturalWidth, catImg.naturalHeight, cx - 16, Math.round(by - 28), 32, 32);
          }
        }
        break;
      }
      case 'pet-display-parrot': {
        const cx = Math.round(prop.x + prop.w * 0.5);
        const by = Math.round(prop.y + prop.h - 2);
        const wingBob = Math.sin(time * 5.2) * 1.4;
        // Wooden perch stand
        ctx.fillStyle = '#5C3A21';
        ctx.fillRect(cx - 2, by - 22, 4, 22);
        ctx.fillRect(cx - 10, by - 22, 20, 3);
        ctx.fillRect(cx - 8, by - 2, 16, 3);
        const birdSheet = this.assets.getImage('animalPassaroAzulPixelSheet');
        if (birdSheet && birdSheet.naturalWidth > 0) {
          const fw = Math.floor(birdSheet.naturalWidth / 4);
          const fh = birdSheet.naturalHeight;
          const frameIdx = Math.floor(time * 2.6) % 2;
          const drawSz = 32;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(
            birdSheet,
            frameIdx * fw,
            0,
            fw,
            fh,
            Math.round(cx - drawSz * 0.5),
            Math.round(by - 22 - drawSz + 7 + wingBob * 0.45),
            drawSz,
            drawSz
          );
          ctx.restore();
        } else {
          // Procedural fallback while spritesheet loads
          ctx.fillStyle = '#2ECC71';
          ctx.beginPath();
          ctx.ellipse(cx, by - 28 + wingBob, 6, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1E9E56';
          ctx.fillRect(cx - 5, by - 28 + Math.round(wingBob), 4, 7);
          ctx.fillStyle = '#F2C94C';
          ctx.fillRect(cx + 3, by - 33 + Math.round(wingBob), 4, 3);
          ctx.fillStyle = '#141B24';
          ctx.fillRect(cx + 1, by - 33 + Math.round(wingBob), 2, 2);
          ctx.fillStyle = '#3FE0A0';
          ctx.fillRect(cx - 3, by - 20 + Math.round(wingBob), 3, 7);
        }
        break;
      }
      case 'marcos': {
        const isWorkingSite = Boolean(npcEntity?.workingOnConstruction);
        const swingCycle = isWorkingSite ? Math.sin(time * 9.5) : 0;
        const workBobY = isWorkingSite ? Math.round(Math.max(0, swingCycle) * 1.6) : 0;
        this.drawNpcSheetSprite(
          ctx,
          'npcMarcosSheet',
          'npcMarcosSheet',
          prop.x,
          prop.y + workBobY,
          time,
          prop.x * 0.04,
          npcEntity
        );
        if (isWorkingSite) {
          const footX = Math.round(prop.x + 18);
          const footY = Math.round(prop.y + 47 + workBobY);
          const dirSign = npcEntity?.dir === 'left' || npcEntity?.facingLeft ? -1 : 1;
          const handX = footX + dirSign * 11;
          const handY = footY - 22;
          // Swinging carpenter mallet synced with hammering cadence
          const angle = dirSign * (-0.55 + swingCycle * 0.85);
          ctx.save();
          ctx.translate(handX, handY);
          ctx.rotate(angle);
          ctx.fillStyle = '#7A4E2A';
          ctx.fillRect(-1.5, -12, 3, 13);
          ctx.fillStyle = '#B8C4D4';
          ctx.strokeStyle = '#3B424E';
          ctx.lineWidth = 0.8;
          ctx.fillRect(-5, -15, 10, 4.5);
          ctx.strokeRect(-5, -15, 10, 4.5);
          ctx.restore();

          // Subtle golden sparks & sawdust motes on each mallet downstroke
          if (swingCycle > 0.65) {
            const spX = footX + dirSign * 20;
            const spY = footY - 18;
            ctx.save();
            ctx.fillStyle = '#FFE082';
            ctx.fillRect(spX - 3, spY - 4, 2, 2);
            ctx.fillRect(spX + 3, spY - 6, 2, 2);
            ctx.fillStyle = '#D9A76A';
            ctx.fillRect(spX + dirSign * 2, spY + 1, 2.5, 2);
            ctx.fillRect(spX - dirSign * 1, spY + 3, 2, 2);
            ctx.restore();
          }

          // Periodic contextual work speech bubble above Engineer Marcos
          const bubbleSlot = Math.floor(time / 5.5) % 3;
          if ((time % 5.5) < 3.6) {
            const linesPt = [
              'Ajustando as vigas!',
              'Fica pronto às 06:00!',
              'Belo projeto, hein!',
            ];
            const linesEn = [
              'Setting the beams!',
              'Ready by 06:00!',
              'Fine structure taking shape!',
            ];
            const msg = this.currentLanguage === 'pt-BR' ? linesPt[bubbleSlot] : linesEn[bubbleSlot];
            ctx.save();
            ctx.font = '700 7.5px "Inter", "Segoe UI", system-ui, sans-serif';
            const tw = ctx.measureText(msg).width;
            const bw = tw + 10;
            const bx = Math.round(footX - bw * 0.5);
            const by = Math.round(footY - 68);
            ctx.fillStyle = 'rgba(26, 20, 15, 0.9)';
            ctx.fillRect(bx, by, bw, 13);
            ctx.strokeStyle = '#E8B849';
            ctx.lineWidth = 0.9;
            ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 12);
            ctx.fillStyle = '#FFE7A3';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(msg, footX, by + 7);
            ctx.restore();
          }
        }
        break;
      }
      case 'valdir':
        this.drawValdirSprite(ctx, prop.x, prop.y, time, npcEntity);
        break;
      case 'heitor': {
        // Prof. Heitor (Museum Archaeologist) — scholarly explorer outfit + signature pith hat & brass loupe
        this.drawNpcSheetSprite(
          ctx,
          'bentoSheet',
          'bentoSheet',
          prop.x,
          prop.y,
          time,
          prop.x * 0.03,
          npcEntity,
          '#8E6D43'
        );
        const footX = Math.round(prop.x + 18);
        const footY = Math.round(prop.y + 47);
        const bob = Math.round(Math.sin(time * 2.2) * 0.6);
        const hatY = footY - (this.currentRenderIsIndoor ? 56 : 44) + bob;
        ctx.save();
        // Explorer pith/fedora hat brim & crown
        ctx.fillStyle = '#6B4F30';
        ctx.beginPath();
        ctx.ellipse(footX, hatY + 3, 12, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#C8A878';
        ctx.beginPath();
        ctx.ellipse(footX, hatY + 2, 11, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#B59362';
        ctx.beginPath();
        ctx.arc(footX, hatY + 1, 7.2, Math.PI, 0);
        ctx.fill();
        // Dark leather hatband with golden relic clasp
        ctx.fillStyle = '#4B321C';
        ctx.fillRect(footX - 7, hatY - 1, 14, 2);
        ctx.fillStyle = '#E8C547';
        ctx.fillRect(footX - 1.5, hatY - 1, 3, 2);
        ctx.restore();
        break;
      }
      // Bloco 4: 6 Residential Families (19 Residents — 8 HD sheets + 11 distinct tinted sprite sheets)
      case 'otavio_alencar':
        this.drawNpcSheetSprite(ctx, 'bentoSheet', 'bentoSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#6E543E');
        break;
      case 'cecilia_alencar':
        this.drawNpcSheetSprite(ctx, 'mariaHelenaSheet', 'mariaHelenaSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#A65E72');
        break;
      case 'marina_alencar':
        this.drawNpcSheetSprite(ctx, 'citizenMarinaSheet', 'citizenMarinaSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'pastor_jonas':
        this.drawNpcSheetSprite(ctx, 'tenorioSheet', 'tenorioSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#3D5A73');
        break;
      case 'ester_nogueira':
        this.drawNpcSheetSprite(ctx, 'liviaSheet', 'liviaSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#4E7A5E');
        break;
      case 'gabriel_nogueira':
        this.drawNpcSheetSprite(ctx, 'citizenGabrielSheet', 'citizenGabrielSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'vitor_vasconcelos':
        this.drawNpcSheetSprite(ctx, 'bartolomeuSheet', 'bartolomeuSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#3B3A4D');
        break;
      case 'monica_vasconcelos': {
        // Identical twins prank: on swap days Mônica borrows Beatriz's coat (leaving a subtle plum brooch glint!)
        const monicaTint = this.currentTwinsSwapped ? undefined : '#7D5482';
        this.drawNpcSheetSprite(ctx, 'beatrizSheet', 'beatrizSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, monicaTint);
        if (this.currentTwinsSwapped) {
          const glint = 0.55 + 0.35 * Math.sin(time * 3.8 + 1.1);
          ctx.save();
          ctx.fillStyle = `rgba(176, 118, 198, ${glint.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(prop.x + 17, prop.y + 18, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'isabela_vasconcelos':
        this.drawNpcSheetSprite(ctx, 'citizenIsabelaSheet', 'citizenIsabelaSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'pedrinho_vasconcelos':
        this.drawNpcSheetSprite(ctx, 'joaoPedroSheet', 'joaoPedroSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'tereza_ferraz':
        this.drawNpcSheetSprite(ctx, 'helenaSheet', 'helenaSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#8C6747');
        break;
      case 'caua_ferraz':
        this.drawNpcSheetSprite(ctx, 'citizenCauaSheet', 'citizenCauaSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'bia_ferraz':
        this.drawNpcSheetSprite(ctx, 'citizenMarinaSheet', 'citizenMarinaSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#D9829C');
        break;
      case 'raimundo_moreira':
        this.drawNpcSheetSprite(ctx, 'mateusSheet', 'mateusSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#3A667A');
        break;
      case 'lucia_moreira':
        this.drawNpcSheetSprite(ctx, 'claraSheet', 'claraSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity, '#3E8078');
        break;
      case 'taina_moreira':
        this.drawNpcSheetSprite(ctx, 'citizenTainaSheet', 'citizenTainaSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'rildo_fernandes':
        this.drawNpcSheetSprite(ctx, 'citizenRildoSheet', 'citizenRildoSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'samuel_fernandes':
        this.drawNpcSheetSprite(ctx, 'citizenSamuelSheet', 'citizenSamuelSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'matheus_henrique':
        this.drawNpcSheetSprite(ctx, 'citizenMatheusHenriqueSheet', 'citizenMatheusHenriqueSheet', prop.x, prop.y, time, prop.x * 0.03, npcEntity);
        break;
      case 'tumba-catacumba': {
        const tombImg = this.assets.getImage('propTumbaCatacumba');
        ctx.fillStyle = 'rgba(10, 16, 24, 0.24)';
        ctx.beginPath();
        ctx.ellipse(
          prop.x + prop.w * 0.5,
          prop.y + prop.h - 2,
          prop.w * 0.42,
          3.6,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        if (tombImg && tombImg.naturalWidth > 0) {
          AssetManager.drawCrisp(
            ctx,
            tombImg,
            0,
            0,
            tombImg.naturalWidth,
            tombImg.naturalHeight,
            Math.round(prop.x),
            Math.round(prop.y),
            prop.w,
            prop.h
          );
        } else {
          ctx.fillStyle = '#53606E';
          ctx.fillRect(prop.x + 8, prop.y + 12, prop.w - 16, prop.h - 20);
          ctx.strokeStyle = '#9AA8B8';
          ctx.strokeRect(prop.x + 12, prop.y + 16, prop.w - 24, prop.h - 28);
        }
        break;
      }
      case 'workshop-away-sign': {
        const bx = Math.round(prop.x);
        const by = Math.round(prop.y);
        const bw = Math.round(prop.w);
        const bh = Math.round(prop.h);
        const cx = Math.round(bx + bw * 0.5);
        ctx.save();
        // Wooden notice easel sitting on Marcos's drafting counter
        ctx.fillStyle = 'rgba(18, 14, 10, 0.42)';
        ctx.beginPath();
        ctx.ellipse(cx, by + bh - 4, bw * 0.36, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4A2F1B';
        ctx.fillRect(bx + 6, by + 8, bw - 12, bh - 16);
        ctx.strokeStyle = '#E8B849';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(bx + 6.5, by + 8.5, bw - 13, bh - 17);
        ctx.fillStyle = '#F6E7C8';
        ctx.fillRect(bx + 10, by + 12, bw - 20, bh - 24);
        ctx.fillStyle = '#3B2314';
        ctx.font = '700 8px "Inter", "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const title =
          this.currentLanguage === 'pt-BR' ? '🔨 MARCOS EM OBRA' : '🔨 MARCOS ON SITE';
        const sub =
          prop.constructionLabel?.[this.currentLanguage] ??
          (this.currentLanguage === 'pt-BR' ? 'Em obra na fazenda/vila' : 'Out on construction site');
        ctx.fillText(title, cx, by + 20);
        ctx.font = '600 6.5px "Inter", "Segoe UI", system-ui, sans-serif';
        const trimmedSub = sub.length > 26 ? `${sub.slice(0, 24)}…` : sub;
        ctx.fillText(trimmedSub, cx, by + 31);
        ctx.restore();
        break;
      }
      case 'construction-site':
      case 'build-plot': {
        const bx = Math.round(prop.x);
        const by = Math.round(prop.y);
        const bw = Math.round(prop.w);
        const bh = Math.round(prop.h);
        const isActiveWork = prop.kind === 'construction-site' || Boolean(prop.underConstruction);
        ctx.save();

        if (isActiveWork) {
          // Active Engineer Marcos Construction Site: dirt pad, wooden hoarding fences, scaffolding, timber stacks & glowing sign!
          ctx.fillStyle = 'rgba(78, 56, 36, 0.34)';
          ctx.fillRect(bx + 2, by + 4, bw - 4, bh - 6);

          // Grounded perimeter shadow & hazard rope border
          ctx.strokeStyle = '#E8B849';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 3]);
          ctx.strokeRect(bx + 3, by + 5, bw - 6, bh - 8);
          ctx.setLineDash([]);

          // Timber scaffolding frame & diagonal cross-braces
          ctx.fillStyle = '#4A2F1B';
          ctx.fillRect(bx + 6, by + 4, 4, bh - 10);
          ctx.fillRect(bx + bw - 10, by + 4, 4, bh - 10);
          ctx.fillRect(bx + 6, by + 12, bw - 12, 3.5);
          ctx.fillRect(bx + 6, by + bh - 14, bw - 12, 4);
          ctx.fillStyle = '#9C6F44';
          ctx.fillRect(bx + 7, by + 5, 2, bh - 12);
          ctx.fillRect(bx + bw - 9, by + 5, 2, bh - 12);
          ctx.fillRect(bx + 7, by + 13, bw - 14, 2);
          ctx.fillRect(bx + 7, by + bh - 13, bw - 14, 2.5);

          // Diagonal wooden scaffolding braces
          ctx.strokeStyle = '#7D5532';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx + 10, by + 15);
          ctx.lineTo(bx + Math.min(bw - 10, 44), by + bh - 14);
          ctx.moveTo(bx + bw - 10, by + 15);
          ctx.lineTo(bx + Math.max(10, bw - 44), by + bh - 14);
          ctx.stroke();

          // Stacked lumber planks + municipal barricade prop
          const barImg = this.assets.getImage('propBarricadaObraPrefeitura');
          const cx = Math.round(bx + bw * 0.5);
          const cy = Math.round(by + bh * 0.62);
          ctx.fillStyle = 'rgba(20, 30, 42, 0.36)';
          ctx.beginPath();
          ctx.ellipse(cx, cy + 12, 20, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          if (barImg && barImg.naturalWidth > 0) {
            const crop = this.getCroppedBounds('propBarricadaObraPrefeitura', barImg);
            const sw = 44;
            const sh = Math.round((crop.sh / Math.max(1, crop.sw)) * sw);
            AssetManager.drawCrisp(
              ctx,
              barImg,
              crop.sx,
              crop.sy,
              crop.sw,
              crop.sh,
              Math.round(cx - sw * 0.5),
              Math.round(cy + 12 - sh),
              sw,
              sh
            );
          } else {
            ctx.fillStyle = '#8C5E3C';
            ctx.fillRect(cx - 18, cy - 2, 36, 10);
            ctx.fillStyle = '#E8B849';
            ctx.fillRect(cx - 16, cy, 8, 6);
            ctx.fillRect(cx + 2, cy, 8, 6);
          }

          // Animated work sparks / hammering bob above construction site
          const hammerBob = Math.sin(time * 5.2 + bx) * 2.2;
          const labelBase =
            prop.constructionLabel?.[this.currentLanguage] ??
            (this.currentLanguage === 'pt-BR' ? 'Em Construção' : 'Under Construction');
          const statusLine =
            this.currentLanguage === 'pt-BR'
              ? `🔨 Em Construção: ${labelBase}`
              : `🔨 Building: ${labelBase}`;
          ctx.font = '700 7.5px "Inter", "Segoe UI", system-ui, sans-serif';
          const tw = ctx.measureText(statusLine).width;
          const pillW = tw + 12;
          const pillX = Math.round(cx - pillW * 0.5);
          const pillY = Math.round(by - 12 + hammerBob);
          ctx.fillStyle = 'rgba(32, 24, 16, 0.9)';
          ctx.fillRect(pillX, pillY, pillW, 13);
          ctx.strokeStyle = '#F2C94C';
          ctx.lineWidth = 1;
          ctx.strokeRect(pillX + 0.5, pillY + 0.5, pillW - 1, 12);
          ctx.fillStyle = '#FFE49E';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(statusLine, cx, pillY + 7);
          ctx.restore();
          break;
        }

        // Pre-3C: HD Reserved Construction Signpost (placa_terreno_reservado.png) + subtle ground perimeter & nameplate
        ctx.fillStyle = 'rgba(74, 53, 40, 0.16)';
        ctx.fillRect(bx + 6, by + 6, bw - 12, bh - 12);
        ctx.strokeStyle = 'rgba(217, 180, 91, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(bx + 6, by + 6, bw - 12, bh - 12);
        ctx.setLineDash([]);

        const signImg = this.assets.getImage('propPlacaTerrenoReservado');
        const cx = Math.round(bx + bw * 0.5);
        const cy = Math.round(by + bh * 0.56);
        // Ground shadow under signpost
        ctx.fillStyle = 'rgba(20, 30, 42, 0.36)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 12, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (signImg && signImg.naturalWidth > 0) {
          const crop = this.getCroppedBounds('propPlacaTerrenoReservado', signImg);
          const sw = 42;
          const sh = Math.round((crop.sh / Math.max(1, crop.sw)) * sw);
          AssetManager.drawCrisp(
            ctx,
            signImg,
            crop.sx,
            crop.sy,
            crop.sw,
            crop.sh,
            Math.round(cx - sw * 0.5),
            Math.round(cy + 12 - sh),
            sw,
            sh
          );
        } else {
          ctx.fillStyle = '#5E3D22';
          ctx.fillRect(cx - 2, cy - 8, 4, 20);
          ctx.fillStyle = '#8C5E3C';
          ctx.fillRect(cx - 14, cy - 22, 28, 16);
          ctx.strokeStyle = '#D9B45B';
          ctx.strokeRect(cx - 14, cy - 22, 28, 16);
        }

        // Subtle readable floating plot nameplate
        const bp = prop.blueprintId ? getBlueprintById(prop.blueprintId) : null;
        if (bp) {
          const shortTitle =
            prop.blueprintId === 'coop'
              ? this.currentLanguage === 'pt-BR'
                ? 'Galinheiro'
                : 'Chicken Coop'
              : prop.blueprintId === 'barn'
              ? this.currentLanguage === 'pt-BR'
                ? 'Celeiro / Estábulo'
                : 'Barn & Stable'
              : prop.blueprintId === 'well_silo'
              ? this.currentLanguage === 'pt-BR'
                ? 'Poço & Silo'
                : 'Well & Silo'
              : this.currentLanguage === 'pt-BR'
              ? 'Estaleiro do Rio'
              : 'River Shipyard';
          ctx.font = '700 7.5px "Inter", "Segoe UI", system-ui, sans-serif';
          const tw = ctx.measureText(shortTitle).width;
          const padX = 5;
          const pillW = tw + padX * 2;
          const pillX = Math.round(cx - pillW * 0.5);
          const pillY = Math.round(cy - 38 + Math.sin(time * 2.4 + bx) * 1.2);
          ctx.fillStyle = 'rgba(36, 30, 28, 0.82)';
          ctx.fillRect(pillX, pillY, pillW, 12);
          ctx.strokeStyle = 'rgba(217, 180, 91, 0.72)';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(pillX + 0.5, pillY + 0.5, pillW - 1, 11);
          ctx.fillStyle = '#EFE4CE';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(shortTitle, cx, pillY + 6.5);
        }
        ctx.restore();
        break;
      }
      case 'shipyard-dock': {
        const dx = Math.round(prop.x);
        const dy = Math.round(prop.y);
        const dw = Math.round(prop.w);
        const dh = Math.round(prop.h);
        const shipyardLvl = this.currentBuildingLevels?.shipyard ?? 1;
        const shipyardImg = this.getEvolvedBuildingImage('buildingEstaleiroRio', shipyardLvl);
        ctx.save();
        if (shipyardImg && shipyardImg.naturalWidth > 0) {
          this.drawBuildingAsset(ctx, shipyardImg, dx - 18, dy - 46, dw + 36, dh + 48);
        } else {
          // Cedar River Shipyard boathouse + timber jetty + warm harbor lantern
          ctx.fillStyle = '#4B3220';
          ctx.fillRect(dx + 6, dy + 6, dw - 12, dh - 12);
          for (let px = dx + 8; px < dx + dw - 10; px += 9) {
            ctx.fillStyle = '#7D5436';
            ctx.fillRect(px, dy + 8, 7, dh - 16);
          }
          // Timber boathouse roof on the north half of the dock
          ctx.fillStyle = '#2B3A42';
          ctx.beginPath();
          ctx.moveTo(dx + 6, dy + 14);
          ctx.lineTo(dx + dw * 0.5, dy - 16);
          ctx.lineTo(dx + dw - 6, dy + 14);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#D9B45B';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          // Corner pilings with warm brass lantern post
          for (const [px, py] of [
            [dx + 6, dy + 6],
            [dx + dw - 14, dy + 6],
            [dx + 6, dy + dh - 14],
            [dx + dw - 14, dy + dh - 14],
          ]) {
            ctx.fillStyle = '#3B2516';
            ctx.fillRect(px, py, 8, 12);
            ctx.fillStyle = '#D9B45B';
            ctx.fillRect(px + 1, py, 6, 3);
          }
          // Glowing shipyard lantern
          const pulse = 0.65 + 0.25 * Math.sin(time * 3.1);
          ctx.fillStyle = `rgba(244, 206, 118, ${pulse.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(dx + dw - 10, dy + 4, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'cogumelo-pantano': {
        if (prop.harvested) break;
        const mushImg = this.assets.getImage('natureCogumeloPantano');
        const pulse = 0.25 + 0.18 * Math.sin(time * 3.1 + prop.x * 0.08);
        // Subtle luminescent swamp spore glow
        const grad = ctx.createRadialGradient(
          prop.x + 15,
          prop.y + 14,
          2,
          prop.x + 15,
          prop.y + 14,
          18
        );
        grad.addColorStop(0, `rgba(92, 245, 182, ${pulse.toFixed(2)})`);
        grad.addColorStop(1, 'rgba(63, 224, 160, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(prop.x + 15, prop.y + 14, 18, 0, Math.PI * 2);
        ctx.fill();

        if (mushImg && mushImg.naturalWidth > 0) {
          AssetManager.drawCrisp(
            ctx,
            mushImg,
            0,
            0,
            mushImg.naturalWidth,
            mushImg.naturalHeight,
            Math.round(prop.x - 2),
            Math.round(prop.y - 4),
            34,
            34
          );
        } else {
          ctx.fillStyle = '#E8DFC8';
          ctx.fillRect(prop.x + 11, prop.y + 15, 6, 10);
          ctx.fillStyle = '#3FE0A0';
          ctx.fillRect(prop.x + 6, prop.y + 8, 16, 8);
        }
        break;
      }
      case 'urban-retaining-wall':
        this.drawLivingCityProp(ctx, 'propMuroArrimoEscada', prop.x, prop.y, prop.w, prop.h, '#6F685E');
        break;
      case 'urban-wood-fence':
        this.drawLivingCityProp(ctx, 'propCercaMadeira', prop.x, prop.y, prop.w, prop.h, '#7A5434');
        break;
      case 'urban-hedge':
        this.drawLivingCityProp(ctx, 'propCercaVivaSebe', prop.x, prop.y, prop.w, prop.h, '#376840');
        break;
      case 'urban-flowerbed':
        this.drawLivingCityProp(ctx, 'propCanteiroJardim', prop.x, prop.y, prop.w, prop.h, '#4B7D4E');
        break;
      case 'urban-mailbox':
        this.drawLivingCityProp(ctx, 'propCaixaCorreioVila', prop.x, prop.y, prop.w, prop.h, '#6B4E3D');
        break;
      case 'urban-pergola':
        this.drawLivingCityProp(ctx, 'propPergoladoBanco', prop.x, prop.y, prop.w, prop.h, '#6E4B32');
        break;
      case 'urban-crates':
        this.drawLivingCityProp(ctx, 'propBarrisCaixotesComercio', prop.x, prop.y, prop.w, prop.h, '#875B36');
        break;
      case 'dance-mat': {
        const matImg = this.assets.getImage('propTapeteDancaRitmo');
        const pulse = 0.25 + 0.2 * Math.sin(time * 4.5);
        ctx.save();
        ctx.fillStyle = `rgba(244, 114, 182, ${(pulse * 0.35).toFixed(2)})`;
        ctx.fillRect(prop.x - 2, prop.y - 2, prop.w + 4, prop.h + 4);
        if (matImg && matImg.naturalWidth > 0) {
          this.configureSpriteSmoothing(ctx, matImg.naturalWidth, prop.w);
          ctx.drawImage(matImg, prop.x, prop.y, prop.w, prop.h);
        } else {
          ctx.fillStyle = '#2B223A';
          ctx.fillRect(prop.x, prop.y, prop.w, prop.h);
          ctx.strokeStyle = '#F472B6';
          ctx.lineWidth = 2;
          ctx.strokeRect(prop.x + 2, prop.y + 2, prop.w - 4, prop.h - 4);
        }
        ctx.restore();
        break;
      }
      case 'arm-wrestle-table': {
        const tblImg = this.assets.getImage('propMesaQuedaBraco');
        ctx.save();
        ctx.fillStyle = 'rgba(18, 12, 10, 0.38)';
        ctx.beginPath();
        ctx.ellipse(
          prop.x + prop.w * 0.5,
          prop.y + prop.h - 4,
          prop.w * 0.44,
          Math.max(6, prop.h * 0.16),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        if (tblImg && tblImg.naturalWidth > 0) {
          this.configureSpriteSmoothing(ctx, tblImg.naturalWidth, prop.w);
          ctx.drawImage(tblImg, prop.x, prop.y, prop.w, prop.h);
        } else {
          ctx.fillStyle = '#5B3A26';
          ctx.fillRect(prop.x + 4, prop.y + 8, prop.w - 8, prop.h - 14);
          ctx.strokeStyle = '#D9B45B';
          ctx.lineWidth = 2;
          ctx.strokeRect(prop.x + 6, prop.y + 10, prop.w - 12, prop.h - 18);
        }
        ctx.restore();
        break;
      }
    }
  }

  private getInteriorUpgradeLevel(
    mapId: MapId,
    levels: BuildingLevels | null | undefined,
    houseUpgraded: boolean
  ): number {
    if (mapId === 'house') {
      return Math.max(levels?.house ?? 1, houseUpgraded ? 2 : 1);
    }
    if (mapId === 'interior_engineer') {
      return levels?.workshop ?? 1;
    }
    if (
      mapId === 'interior_townhall' ||
      mapId === 'interior_clinic' ||
      mapId === 'interior_church' ||
      mapId === 'interior_evangelical_church' ||
      mapId === 'interior_gym' ||
      mapId === 'interior_museum'
    ) {
      return levels?.civic_buildings ?? 1;
    }
    if (
      mapId === 'interior_general' ||
      mapId === 'interior_furniture' ||
      mapId === 'interior_tailor' ||
      mapId === 'interior_bakery' ||
      mapId === 'interior_helena' ||
      mapId === 'interior_tavern' ||
      mapId === 'interior_arcade' ||
      mapId === 'interior_atelier' ||
      mapId === 'interior_salon' ||
      mapId === 'interior_petshop' ||
      mapId === 'interior_silas'
    ) {
      return levels?.village_shops ?? 1;
    }
    return 1;
  }

  private getEvolvedBuildingImage(baseKey: AssetKey, level = 1): HTMLImageElement | null {
    if (level >= 3) {
      const nv3 = this.assets.getImage(getBuildingVariantKey(baseKey, 3));
      if (nv3 && nv3.naturalWidth > 0) return nv3;
    }
    if (level >= 2) {
      const nv2 = this.assets.getImage(getBuildingVariantKey(baseKey, 2));
      if (nv2 && nv2.naturalWidth > 0) return nv2;
    }
    const base = this.assets.getImage(baseKey);
    return base && base.naturalWidth > 0 ? base : null;
  }

  private getEvolvedInteriorImage(
    baseKey: AssetKey,
    level = 1,
    interiorMapId?: string
  ): HTMLImageElement | null {
    if (level >= 3) {
      const k3 = getInteriorVariantKey(baseKey, 3, interiorMapId);
      if (k3 !== baseKey && !this.assets.hasFailed(k3)) {
        const nv3 = this.assets.getImage(k3);
        if (nv3 && nv3.naturalWidth > 0) return nv3;
        if (this.assets.isPending(k3)) return this.assets.peekImage(baseKey);
      }
    }
    if (level >= 2) {
      const k2 = getInteriorVariantKey(baseKey, 2, interiorMapId);
      if (k2 !== baseKey && !this.assets.hasFailed(k2)) {
        const nv2 = this.assets.getImage(k2);
        if (nv2 && nv2.naturalWidth > 0) return nv2;
        if (this.assets.isPending(k2)) return this.assets.peekImage(baseKey);
      }
    }
    return this.assets.getImage(baseKey);
  }

  private drawBuildingAsset(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    dx: number,
    dy: number,
    dw: number,
    dh: number
  ): void {
    ctx.save();
    if (img.naturalWidth >= 512 || img.naturalHeight >= 512) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    } else {
      ctx.imageSmoothingEnabled = false;
    }
    ctx.drawImage(
      img,
      0,
      0,
      img.naturalWidth,
      img.naturalHeight,
      Math.round(dx),
      Math.round(dy),
      Math.round(dw),
      Math.round(dh)
    );
    ctx.restore();
  }

  private drawLivingCityProp(
    ctx: CanvasRenderingContext2D,
    assetKey: AssetKey,
    x: number,
    y: number,
    w: number,
    h: number,
    fallbackColor: string
  ): void {
    const img = this.assets.getImage(assetKey);
    const isHedgeOrFence = assetKey === 'propCercaVivaSebe' || assetKey === 'propCercaMadeira';
    const isRetainingWall = assetKey === 'propMuroArrimoEscada';
    const isSeatedGroundBasin = assetKey === 'propCanteiroJardim';
    const baseY = Math.round(y + h - (isRetainingWall ? 2 : isSeatedGroundBasin ? 4 : 3));

    if (img && img.naturalWidth > 0) {
      // Crop strictly to opaque pixels so large transparent bottom margins NEVER cause floating!
      const crop = this.getCroppedBounds(assetKey, img);
      const aspect = crop.sw / Math.max(1, crop.sh);
      let drawW = w;
      let drawH = drawW / aspect;
      const maxH = isHedgeOrFence ? h * 0.86 : isRetainingWall ? h * 1.02 : h * 1.12;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * aspect;
      }
      if (isHedgeOrFence && drawW < w) {
        drawW = w;
        drawH = Math.min(h * 0.92, drawW / Math.max(1.2, aspect));
      }
      const dx = Math.round(x + (w - drawW) * 0.5);
      // Anchor exact opaque bottom edge directly onto baseY (+contact overlap)
      const contactOverlap = isRetainingWall ? 4 : 2;
      const dy = Math.round(baseY - drawH + contactOverlap);
      // Retaining walls/stairs have their own grounded stonework; other HD props keep only a tight <=2px contact shadow
      if (!isRetainingWall) {
        const shadowRx = Math.round(drawW * (isHedgeOrFence ? 0.44 : 0.4));
        const shadowRy = 2.4;
        const shadowCenterY = baseY - 1;
        ctx.fillStyle = 'rgba(20, 28, 38, 0.22)';
        ctx.beginPath();
        ctx.ellipse(Math.round(x + w * 0.5), shadowCenterY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        dx,
        dy,
        Math.round(drawW),
        Math.round(drawH)
      );
      ctx.restore();
      return;
    }

    ctx.fillStyle = 'rgba(20, 28, 38, 0.22)';
    ctx.beginPath();
    ctx.ellipse(Math.round(x + w * 0.5), baseY - 1, w * 0.4, Math.min(3.5, Math.max(2.2, h * 0.08)), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(Math.round(x + 4), Math.round(y + 8), Math.round(w - 8), Math.round(h - 12));
  }

  private drawHdBuildingProp(
    ctx: CanvasRenderingContext2D,
    assetKey: AssetKey,
    x: number,
    y: number,
    w: number,
    h: number,
    level = 1
  ): void {
    const img = this.getEvolvedBuildingImage(assetKey, level);
    if (img && img.naturalWidth > 0) {
      this.drawBuildingAsset(ctx, img, x, y, w, h);
      return;
    }
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  private drawAlistairCrypt(
    ctx: CanvasRenderingContext2D,
    prop: WorldProp,
    time: number
  ): void {
    const px = Math.round(prop.x);
    const py = Math.round(prop.y);
    const pw = Math.round(prop.w);
    const ph = Math.round(prop.h);
    const cx = px + pw * 0.5;
    const baseY = py + ph;

    // Prefer new HD Crypt sprite (`cripta_alistair_hd.png`) anchored strictly at base (no giant oval shadow!)
    const hdImg = this.assets.getImage('buildingCriptaAlistairHd');
    if (hdImg && hdImg.naturalWidth > 0 && hdImg.naturalHeight > 0) {
      const crop = this.getCroppedBounds('buildingCriptaAlistairHd', hdImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawW = Math.round(pw * 1.06);
      const drawH = Math.max(ph, Math.round(drawW / Math.max(0.65, aspect)));
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(baseY - drawH);
      ctx.save();
      this.configureSpriteSmoothing(ctx, crop.sw, drawW);
      ctx.drawImage(hdImg, crop.sx, crop.sy, crop.sw, crop.sh, drawX, drawY, drawW, drawH);
      ctx.restore();
    } else {
      this.drawHdBuildingProp(ctx, 'buildingCriptaAlistair', px, py, pw, ph);
    }

    // Atmospheric emerald-mist archway highlight & twin stone entrance braziers
    const pulse = 0.72 + 0.28 * Math.sin(time * 2.1);
    const flickerL = 0.8 + 0.2 * Math.sin(time * 7.4 + 0.6);
    const flickerR = 0.8 + 0.2 * Math.sin(time * 6.8 + 2.2);
    this.drawCachedGlow(ctx, cx, py + ph - 26, 44, '63,224,160', 0.24 * pulse, 0.42);
    this.drawCachedGlow(ctx, px + 26, py + ph - 24, 24, '232,168,73', 0.34 * flickerL, 0.45);
    this.drawCachedGlow(ctx, px + pw - 26, py + ph - 24, 24, '232,168,73', 0.34 * flickerR, 0.45);

    ctx.save();
    const drawBrazier = (bx: number, by: number, flk: number) => {
      ctx.fillStyle = '#38414C';
      ctx.fillRect(bx - 5, by, 10, 6);
      ctx.fillStyle = '#53606E';
      ctx.fillRect(bx - 4, by + 6, 8, 5);
      ctx.fillStyle = '#E8A849';
      ctx.beginPath();
      ctx.ellipse(bx, by - 2, 3.2, 4.2 * flk, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF0A8';
      ctx.beginPath();
      ctx.ellipse(bx, by - 1, 1.6, 2.3 * flk, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawBrazier(px + 26, py + ph - 22, flickerL);
    drawBrazier(px + pw - 26, py + ph - 22, flickerR);
    ctx.restore();
  }

  private drawGraveyardIronFence(ctx: CanvasRenderingContext2D, prop: WorldProp): void {
    const px = Math.round(prop.x);
    const py = Math.round(prop.y);
    const pw = Math.round(prop.w);
    const ph = Math.round(prop.h);
    const isVertical = prop.variant === 1;

    ctx.save();
    if (!isVertical) {
      // Low mossy stone plinth
      ctx.fillStyle = '#3A434D';
      ctx.fillRect(px, py + ph - 10, pw, 9);
      ctx.fillStyle = '#525E6B';
      ctx.fillRect(px, py + ph - 11, pw, 2);
      ctx.fillStyle = '#3E5E49';
      ctx.fillRect(px + 6, py + ph - 10, 10, 2);
      ctx.fillRect(px + pw - 20, py + ph - 9, 12, 2);
      // Wrought-iron horizontal rails
      ctx.fillStyle = '#1B2028';
      ctx.fillRect(px, py + 6, pw, 2);
      ctx.fillRect(px, py + ph - 14, pw, 2);
      // Vertical wrought-iron spears with pointed tips
      for (let x = px + 4; x < px + pw - 2; x += 8) {
        ctx.fillStyle = '#1E242E';
        ctx.fillRect(x, py + 2, 2, ph - 12);
        ctx.fillStyle = '#4B5565';
        ctx.fillRect(x, py + 1, 2, 2);
      }
      // Corner stone posts
      ctx.fillStyle = '#47525E';
      ctx.fillRect(px, py + 3, 7, ph - 4);
      ctx.fillStyle = '#62707F';
      ctx.fillRect(px - 1, py + 1, 9, 3);
    } else {
      // Vertical wrought-iron fence segment along East/West perimeter
      ctx.fillStyle = '#3A434D';
      ctx.fillRect(px + 4, py, 8, ph);
      ctx.fillStyle = '#53606E';
      ctx.fillRect(px + 5, py, 2, ph);
      ctx.fillStyle = '#1B2028';
      ctx.fillRect(px + 7, py, 3, ph);
      for (let y = py + 4; y < py + ph; y += 10) {
        ctx.fillStyle = '#242B36';
        ctx.fillRect(px + 5, y, 7, 2);
        ctx.fillStyle = '#586474';
        ctx.fillRect(px + 7, y - 2, 3, 2);
      }
      ctx.fillStyle = '#4D5966';
      ctx.fillRect(px + 3, py, 10, 7);
      ctx.fillStyle = '#687686';
      ctx.fillRect(px + 2, py - 1, 12, 3);
    }
    ctx.restore();
  }

  private drawGraveyardIronGate(
    ctx: CanvasRenderingContext2D,
    prop: WorldProp,
    time: number
  ): void {
    const px = Math.round(prop.x);
    const topY = Math.round(prop.y);
    const botY = Math.round(prop.y + prop.h - 24);
    const flicker = 0.78 + 0.22 * Math.sin(time * 5.8 + 0.4);

    // Prefer HD Graveyard Entrance Gate sprite (`portao_cemiterio_hd.png`) anchored cleanly at base!
    const gateImg = this.assets.getImage('propPortaoCemiterioHd');
    if (gateImg && gateImg.naturalWidth > 0 && gateImg.naturalHeight > 0) {
      const crop = this.getCroppedBounds('propPortaoCemiterioHd', gateImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawH = Math.round(prop.h + 18);
      const drawW = Math.max(54, Math.round(drawH * aspect));
      const drawX = Math.round(px + prop.w * 0.5 - drawW * 0.5);
      const drawY = Math.round(prop.y + prop.h - drawH);
      ctx.save();
      this.configureSpriteSmoothing(ctx, crop.sw, drawW);
      ctx.drawImage(gateImg, crop.sx, crop.sy, crop.sw, crop.sh, drawX, drawY, drawW, drawH);
      ctx.restore();
      this.drawCachedGlow(ctx, px + 10, topY + 6, 22, '232,168,73', 0.3 * flicker, 0.45);
      this.drawCachedGlow(ctx, px + 10, botY + 6, 22, '232,168,73', 0.3 * flicker, 0.45);
      return;
    }

    ctx.save();
    const drawPillar = (py: number) => {
      ctx.fillStyle = '#3B444F';
      ctx.fillRect(px + 2, py - 6, 16, 28);
      ctx.fillStyle = '#566371';
      ctx.fillRect(px + 3, py - 6, 4, 27);
      ctx.fillStyle = '#3D6249';
      ctx.fillRect(px + 4, py + 12, 10, 4);
      ctx.fillStyle = '#657485';
      ctx.fillRect(px, py - 9, 20, 4);
      ctx.fillStyle = '#1E242E';
      ctx.fillRect(px + 6, py - 18, 8, 9);
      ctx.fillStyle = `rgba(255, 214, 122, ${(0.88 * flicker).toFixed(2)})`;
      ctx.fillRect(px + 8, py - 16, 4, 5);
      this.drawCachedGlow(ctx, px + 10, py - 14, 22, '232,168,73', 0.34 * flicker, 0.45);
    };
    drawPillar(topY);
    drawPillar(botY);

    ctx.fillStyle = '#1A2029';
    ctx.fillRect(px + 16, topY + 2, 14, 14);
    ctx.fillRect(px + 16, botY + 2, 14, 14);
    ctx.fillStyle = '#3A4554';
    ctx.fillRect(px + 19, topY + 4, 2, 10);
    ctx.fillRect(px + 24, topY + 4, 2, 10);
    ctx.fillRect(px + 19, botY + 4, 2, 10);
    ctx.fillRect(px + 24, botY + 4, 2, 10);
    ctx.restore();
  }

  private drawGraveyardTombstone(
    ctx: CanvasRenderingContext2D,
    prop: WorldProp,
    time: number
  ): void {
    const px = Math.round(prop.x);
    const py = Math.round(prop.y);
    const pw = Math.round(prop.w);
    const ph = Math.round(prop.h);
    const cx = px + pw * 0.5;
    const baseY = py + ph - 3;
    const variant = ((prop.variant ?? 0) % 4 + 4) % 4;

    // Prefer HD 4x1 Gothic Tombstones spritesheet (`lapides_goticas_sheet.png`) cycling all 4 frames!
    const sheetImg = this.assets.getImage('propLapidesGoticasSheet');
    if (sheetImg && sheetImg.naturalWidth > 0 && sheetImg.naturalHeight > 0) {
      const fw = Math.floor(sheetImg.naturalWidth / 4);
      const fh = sheetImg.naturalHeight;
      const drawH = Math.round(ph + 4);
      const drawW = Math.round(drawH * (fw / Math.max(1, fh)));
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(baseY - drawH);
      ctx.save();
      this.configureSpriteSmoothing(ctx, fw, drawW);
      ctx.drawImage(sheetImg, variant * fw, 0, fw, fh, drawX, drawY, drawW, drawH);
      ctx.restore();
    } else {
      // Fallback: grounded tight shadow + 4 varied gothic styles
      ctx.save();
      ctx.fillStyle = 'rgba(8, 12, 18, 0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY, 15, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const img = this.assets.getImage('buildingLapideQuebrada');
      if (variant === 0 && img && img.naturalWidth > 0) {
        AssetManager.drawCrisp(
          ctx,
          img,
          0,
          0,
          img.naturalWidth,
          img.naturalHeight,
          px,
          py,
          pw,
          ph
        );
      } else if (variant === 1) {
        ctx.save();
        ctx.fillStyle = '#37404B';
        ctx.fillRect(cx - 13, baseY - 6, 26, 7);
        ctx.fillStyle = '#53606E';
        ctx.fillRect(cx - 12, baseY - 7, 24, 2);
        ctx.fillStyle = '#596675';
        ctx.fillRect(cx - 4, py + 7, 8, ph - 18);
        ctx.fillRect(cx - 12, py + 15, 24, 7);
        ctx.fillStyle = '#758496';
        ctx.fillRect(cx - 3, py + 8, 2, ph - 20);
        ctx.fillRect(cx - 11, py + 16, 22, 2);
        ctx.fillStyle = '#3C6447';
        ctx.fillRect(cx + 2, py + 15, 6, 3);
        ctx.fillRect(cx - 9, baseY - 7, 7, 3);
        ctx.restore();
      } else if (variant === 2) {
        ctx.save();
        ctx.fillStyle = '#343D48';
        ctx.fillRect(cx - 12, baseY - 6, 24, 7);
        ctx.fillStyle = '#4E5B69';
        ctx.beginPath();
        ctx.moveTo(cx, py + 4);
        ctx.lineTo(cx + 8, py + 13);
        ctx.lineTo(cx + 9, baseY - 5);
        ctx.lineTo(cx - 9, baseY - 5);
        ctx.lineTo(cx - 8, py + 13);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#6C7A8A';
        ctx.beginPath();
        ctx.moveTo(cx, py + 5);
        ctx.lineTo(cx - 1, baseY - 6);
        ctx.lineTo(cx - 8, baseY - 6);
        ctx.lineTo(cx - 7, py + 13);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2B323C';
        ctx.fillRect(cx - 4, py + 18, 8, 1.5);
        ctx.fillRect(cx - 5, py + 23, 10, 1.5);
        ctx.fillRect(cx - 3, py + 28, 6, 1.5);
        ctx.fillStyle = '#3B6145';
        ctx.fillRect(cx + 3, py + 25, 5, 4);
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = '#333C46';
        ctx.fillRect(cx - 15, baseY - 5, 30, 6);
        ctx.fillStyle = '#515D6B';
        ctx.beginPath();
        ctx.roundRect(cx - 13, py + 10, 26, baseY - py - 14, [12, 12, 2, 2]);
        ctx.fill();
        ctx.strokeStyle = '#28303A';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#707F90';
        ctx.fillRect(cx - 10, py + 15, 20, 2);
        ctx.fillStyle = '#2B333D';
        ctx.fillRect(cx - 8, py + 21, 16, 1.5);
        ctx.fillRect(cx - 6, py + 26, 12, 1.5);
        ctx.fillRect(cx - 7, py + 31, 14, 1.5);
        ctx.fillStyle = '#3E6548';
        ctx.fillRect(cx - 12, baseY - 7, 8, 3);
        ctx.restore();
      }
    }

    const flicker = 0.78 + 0.22 * Math.sin(time * 7.2 + px * 0.13);
    if (prop.restored) {
      ctx.save();
      ctx.fillStyle = '#3E6B48';
      ctx.fillRect(px + 6, py + ph - 10, 32, 6);
      ctx.fillStyle = '#E8A849';
      ctx.fillRect(px + 10, py + ph - 12, 4, 4);
      ctx.fillStyle = '#3FE0A0';
      ctx.fillRect(px + 28, py + ph - 12, 4, 4);
      ctx.fillStyle = '#E06B98';
      ctx.fillRect(px + 19, py + ph - 11, 4, 4);
      ctx.fillStyle = '#EFE4CE';
      ctx.fillRect(px + 4, py + ph - 15, 3, 7);
      ctx.fillRect(px + pw - 8, py + ph - 15, 3, 7);
      ctx.fillStyle = flicker > 0.88 ? '#FFF0A8' : '#E8A849';
      ctx.fillRect(px + 4, py + ph - 18, 3, 3);
      ctx.fillRect(px + pw - 8, py + ph - 18, 3, 3);
      ctx.restore();
      this.drawCachedGlow(ctx, cx, py + ph - 15, 24, '232,168,73', 0.28 * flicker, 0.45);
    } else if (variant % 2 === 0) {
      ctx.save();
      ctx.fillStyle = '#D8CCB6';
      ctx.fillRect(px + pw - 10, py + ph - 12, 3, 5);
      ctx.fillStyle = flicker > 0.86 ? '#FFE27A' : '#E8A849';
      ctx.fillRect(px + pw - 10, py + ph - 15, 3, 3);
      ctx.restore();
      this.drawCachedGlow(ctx, px + pw - 9, py + ph - 13, 14, '232,168,73', 0.2 * flicker, 0.45);
    }
  }

  private drawShadowMerchantProp(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const bob = Math.round(Math.sin(time * 2.4) * 1);
    const pulse = 0.65 + 0.35 * Math.sin(time * 4.5);
    const sheetImg = this.assets.getImage('mercadorSombrasSheet');

    // Grounded soft shadow
    ctx.fillStyle = 'rgba(10, 14, 22, 0.52)';
    ctx.beginPath();
    ctx.ellipse(x + 28, y + 48, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Real unified 1024x1024 4x4 Shadow Merchant spritesheet matching unified adult scale (58px)
    if (sheetImg && sheetImg.naturalWidth > 0) {
      const fw = Math.floor(sheetImg.naturalWidth / 4);
      const fh = Math.floor(sheetImg.naturalHeight / 4);
      const idleCol = Math.floor(time * 1.6) % 2 === 0 ? 0 : 1;
      const drawSize = 58;
      ctx.save();
      this.configureSpriteSmoothing(ctx, fw, drawSize);
      ctx.drawImage(sheetImg, idleCol * fw, 0, fw, fh, Math.round(x - 1), Math.round(y - 16 + bob), drawSize, drawSize);
      ctx.restore();
    } else {
      ctx.fillStyle = '#151B26';
      ctx.fillRect(x + 16, y + 10 + bob, 24, 24);
      ctx.fillStyle = `rgba(63, 224, 160, ${pulse.toFixed(2)})`;
      ctx.fillRect(x + 23, y + 14 + bob, 3, 2);
      ctx.fillRect(x + 30, y + 14 + bob, 3, 2);
    }

    // Wooden smuggler counter & glowing emerald vial lantern in front
    ctx.fillStyle = '#2A1D18';
    ctx.fillRect(x + 2, y + 34, 52, 18);
    ctx.fillStyle = '#4A3528';
    ctx.fillRect(x + 4, y + 36, 48, 12);
    ctx.fillStyle = `rgba(63, 224, 160, ${(0.75 + 0.25 * pulse).toFixed(2)})`;
    ctx.fillRect(x + 9, y + 30, 7, 7);
    ctx.fillStyle = '#B469F5';
    ctx.fillRect(x + 20, y + 31, 6, 6);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(x + 37, y + 31, 8, 6);
  }

  private drawAtelierWallPainting(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    theme: 'mist' | 'valley'
  ): void {
    // Ornate gilded frame
    ctx.fillStyle = '#7A5422';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    // Canvas interior
    ctx.fillStyle = theme === 'mist' ? '#1B2A38' : '#2C4256';
    ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
    if (theme === 'mist') {
      ctx.fillStyle = '#3FE0A0';
      ctx.fillRect(x + 8, y + 18, w - 16, 4);
      ctx.fillStyle = '#E8A849';
      ctx.fillRect(x + 28, y + 9, 6, 6);
      ctx.fillStyle = '#244A3C';
      ctx.fillRect(x + 7, y + 22, w - 14, 7);
    } else {
      ctx.fillStyle = '#E8A849';
      ctx.fillRect(x + 10, y + 9, 8, 8);
      ctx.fillStyle = '#3E6B48';
      ctx.fillRect(x + 6, y + 19, w - 12, 10);
      ctx.fillStyle = '#9D3B46';
      ctx.fillRect(x + 22, y + 14, 10, 8);
    }
  }

  private drawShippingBox(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const boxImg = this.assets.getImage('furnitureCaixaEmbarque');
    if (boxImg) {
      AssetManager.drawCrisp(
        ctx,
        boxImg,
        0,
        0,
        boxImg.naturalWidth,
        boxImg.naturalHeight,
        Math.round(x - 4),
        Math.round(y - 10),
        40,
        40
      );
      return;
    }

    // Wooden Shipping Crate body (#4A3528 / #5C4232)
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 1, y + 4, 26, 22);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(x + 3, y + 11, 22, 13);

    // Horizontal wood plank seams
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 3, y + 15, 22, 1);
    ctx.fillRect(x + 3, y + 20, 22, 1);

    // Hinged beveled lid
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 2, y + 4, 24, 7);
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(x + 3, y + 5, 22, 2);

    // Wrought-iron corner straps (#363D4A)
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 2, y + 4, 3, 22);
    ctx.fillRect(x + 23, y + 4, 3, 22);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 3, y + 6, 1, 18);
    ctx.fillRect(x + 24, y + 6, 1, 18);

    // Civic Gold (#D9B45B) brass latch & coin emblem with gentle glint
    const glint = Math.sin(time * 2.6) > 0.45;
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 11, y + 10, 6, 5);
    ctx.fillStyle = glint ? PALETTE.lampCore : PALETTE.lamp;
    ctx.fillRect(x + 12, y + 11, 4, 3);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 13, y + 12, 2, 1);
  }

  private drawHouse(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    time: number
  ): void {
    const bodyH = 4 * WORLD.TILE_SIZE; // 128
    const houseLvl = this.currentBuildingLevels?.house ?? 1;
    const houseImg = this.getEvolvedBuildingImage('buildingFarmhouse', houseLvl);
    if (houseImg) {
      const drawW = houseLvl >= 3 ? 214 : houseLvl >= 2 ? 206 : 196;
      const drawH = houseLvl >= 3 ? 214 : houseLvl >= 2 ? 206 : 196;
      const drawX = Math.round(x + (w - drawW) * 0.5);
      const drawY = Math.round(y + bodyH + 14 - drawH);
      this.drawBuildingAsset(ctx, houseImg, drawX, drawY, drawW, drawH);
      return;
    }

    // Stone chimney on upper-right roof
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + w - 46, y - 14, 20, 34);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + w - 44, y - 12, 16, 30);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + w - 48, y - 16, 24, 5);

    // Pitched terracotta-crimson gothic shingle roof (#A65238)
    const roofH = 62;
    ctx.fillStyle = PALETTE.roofShadow;
    ctx.fillRect(x - 4, y + 6, w + 8, roofH);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x - 2, y + 4, w + 4, roofH - 4);
    ctx.fillStyle = PALETTE.roofLight;
    ctx.fillRect(x + 2, y + 2, w - 4, 8);

    // Shingle course lines
    for (let sy = y + 12; sy < y + roofH; sy += 8) {
      ctx.fillStyle = PALETTE.roofDark;
      ctx.fillRect(x - 2, sy, w + 4, 2);
      for (let sx = x + ((sy % 16) === 0 ? 4 : 10); sx < x + w - 4; sx += 12) {
        ctx.fillStyle = PALETTE.roofShadow;
        ctx.fillRect(sx, sy - 6, 1, 6);
      }
    }

    // Center gothic gable peak over the porch
    const cx = x + w * 0.5;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 28, y + 26, 56, 38);
    ctx.fillStyle = PALETTE.roofDark;
    for (let i = 0; i < 24; i += 2) {
      ctx.fillRect(cx - 30 + i, y + 42 - i, 60 - i * 2, 3);
    }
    ctx.fillStyle = PALETTE.roofLight;
    for (let i = 0; i < 22; i += 2) {
      ctx.fillRect(cx - 28 + i, y + 40 - i, 4, 2);
      ctx.fillRect(cx + 24 - i, y + 40 - i, 4, 2);
    }
    // Attic round amber window in gable
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 8, y + 36, 16, 16);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(cx - 6, y + 38, 12, 12);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(cx - 4, y + 40, 4, 4);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 1, y + 38, 2, 12);
    ctx.fillRect(cx - 6, y + 43, 12, 2);

    // Cottage walls (timber & dark cozy siding)
    const wallY = y + roofH;
    const wallH = bodyH - roofH;
    ctx.fillStyle = PALETTE.soilDark;
    ctx.fillRect(x + 4, wallY, w - 8, wallH);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(x + 8, wallY + 2, w - 16, wallH - 12);

    // Timber vertical beams
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 6, wallY, 6, wallH - 8);
    ctx.fillRect(x + w - 12, wallY, 6, wallH - 8);
    ctx.fillRect(x + 64, wallY, 5, wallH - 8);
    ctx.fillRect(x + w - 69, wallY, 5, wallH - 8);

    // Stone foundation plinth (#363D4A)
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + bodyH - 12, w - 8, 12);
    ctx.fillStyle = PALETTE.stone;
    for (let sx = x + 6; sx < x + w - 10; sx += 14) {
      ctx.fillRect(sx, y + bodyH - 10, 11, 8);
    }

    // Lit Cozy Windows (#E8A849) on left and right
    const flicker = 0.92 + 0.08 * Math.sin(time * 3.1);
    this.drawLitWindow(ctx, x + 22, wallY + 14, 28, 26, flicker);
    this.drawLitWindow(ctx, x + w - 50, wallY + 14, 28, 26, flicker);

    // Front Door (centered)
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 14, wallY + 16, 28, 42);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(cx - 11, wallY + 19, 22, 38);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 1, wallY + 19, 2, 38);
    // Warm arched door glass
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(cx - 6, wallY + 24, 12, 10);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(cx - 4, wallY + 26, 4, 4);
    // Brass doorknob
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx + 6, wallY + 41, 3, 3);

    // Wooden Porch Deck & Porch Steps (leading down cleanly onto the cobblestone path)
    const porchY = y + bodyH - 8;
    // Porch deck floor
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 26, porchY, w - 52, 16);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 28, porchY + 2, w - 56, 12);
    // Plank seams
    ctx.fillStyle = PALETTE.woodDark;
    for (let px = x + 36; px < x + w - 32; px += 10) {
      ctx.fillRect(px, porchY + 2, 1, 12);
    }

    // Porch left & right railings
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(x + 26, porchY - 8, 40, 3);
    ctx.fillRect(x + w - 66, porchY - 8, 40, 3);
    ctx.fillStyle = PALETTE.woodDark;
    for (let rx = x + 28; rx <= x + 62; rx += 8) {
      ctx.fillRect(rx, porchY - 5, 3, 12);
    }
    for (let rx = x + w - 64; rx <= x + w - 30; rx += 8) {
      ctx.fillRect(rx, porchY - 5, 3, 12);
    }

    // Central Porch Steps (3 crisp descending steps)
    const stepsX = cx - 26;
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(stepsX, porchY + 6, 52, 5);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(stepsX, porchY + 11, 52, 2);

    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(stepsX - 2, porchY + 13, 56, 5);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(stepsX - 2, porchY + 18, 56, 2);

    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(stepsX - 4, porchY + 20, 60, 4);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(stepsX - 4, porchY + 24, 60, 2);

    // Porch Lantern beside the door (#E8A849)
    const lx = cx + 21;
    const ly = wallY + 26;
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(lx, ly - 4, 6, 2);
    ctx.fillRect(lx + 1, ly - 2, 4, 9);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(lx + 2, ly, 2, 5);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(lx + 2, ly + 1, 2, 2);
  }

  private drawLitWindow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    flicker: number
  ): void {
    // Shutters
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 6, y, 5, h);
    ctx.fillRect(x + w + 1, y, 5, h);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x - 5, y + 2, 3, h - 4);
    ctx.fillRect(x + w + 2, y + 2, 3, h - 4);

    // Frame
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y, w, h);

    // Warm golden glass (#E8A849)
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    // Brighter warm core
    ctx.fillStyle = flicker > 0.94 ? PALETTE.lampCore : '#F5C973';
    ctx.fillRect(x + 4, y + 4, w - 10, h - 10);

    // Window mullions
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + Math.floor(w / 2) - 1, y + 2, 2, h - 4);
    ctx.fillRect(x + 2, y + Math.floor(h / 2) - 1, w - 4, 2);

    // Sill
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(x - 2, y + h, w + 4, 3);
  }

  private drawBarn(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    time: number
  ): void {
    const h = 4 * WORLD.TILE_SIZE; // 128
    const cx = x + w * 0.5;
    const pulse = 0.65 + 0.35 * Math.sin(time * 2.2);

    const barnLvl = this.currentBuildingLevels?.barn ?? 1;
    const barnImg = this.getEvolvedBuildingImage('buildingBarn', barnLvl);
    if (barnImg) {
      const drawW = barnLvl >= 3 ? 204 : barnLvl >= 2 ? 196 : 186;
      const drawH = barnLvl >= 3 ? 204 : barnLvl >= 2 ? 196 : 186;
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(y + h + 8 - drawH);
      this.drawBuildingAsset(ctx, barnImg, drawX, drawY, drawW, drawH);
      // Subtle emerald runic glint under the ancient barn door
      ctx.fillStyle = `rgba(63, 224, 160, ${(0.24 + 0.22 * pulse).toFixed(2)})`;
      ctx.fillRect(Math.round(cx - 16), Math.round(y + h - 4), 32, 4);
      return;
    }

    // Gambrel/Gothic pitched barn roof (#A65238)
    const roofH = 56;
    ctx.fillStyle = PALETTE.roofShadow;
    ctx.fillRect(x - 4, y + 10, w + 8, roofH - 4);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x - 2, y + 8, w + 4, roofH - 6);
    // Upper ridge crest
    ctx.fillStyle = PALETTE.roofLight;
    ctx.fillRect(x + 14, y + 2, w - 28, 10);
    ctx.fillStyle = PALETTE.roofDark;
    for (let sy = y + 16; sy < y + roofH + 2; sy += 8) {
      ctx.fillRect(x - 2, sy, w + 4, 2);
    }

    // Center triangular gable facade
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 38, y + 12, 76, 46);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(cx - 34, y + 16, 68, 42);
    // Gable roof trim
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(cx - 40, y + 10, 80, 4);

    // Upper Hayloft Window with subtle runic shimmer (#3FE0A0)
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 11, y + 22, 22, 22);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 9, y + 24, 18, 18);
    ctx.fillStyle = `rgba(63, 224, 160, ${(0.35 + 0.4 * pulse).toFixed(2)})`;
    ctx.fillRect(cx - 7, y + 26, 14, 14);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 1, y + 24, 2, 18);
    ctx.fillRect(cx - 9, y + 32, 18, 2);

    // Barn timber walls
    const wallY = y + roofH;
    const wallH = h - roofH;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, wallY, w - 8, wallH);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(x + 8, wallY + 2, w - 16, wallH - 10);

    // Vertical weathered plank lines
    ctx.fillStyle = PALETTE.soilDark;
    for (let px = x + 16; px < x + w - 10; px += 10) {
      ctx.fillRect(px, wallY + 2, 2, wallH - 10);
    }

    // Stone base
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + h - 10, w - 8, 10);
    ctx.fillStyle = PALETTE.stone;
    for (let sx = x + 6; sx < x + w - 10; sx += 16) {
      ctx.fillRect(sx, y + h - 8, 12, 6);
    }

    // Double Barn Doors with pulsating Runic Glow (#3FE0A0) escaping through the crack!
    const doorW = 54;
    const doorH = 52;
    const doorX = cx - doorW * 0.5;
    const doorY = y + h - doorH - 2;

    // Outer door frame
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(doorX - 4, doorY - 4, doorW + 8, doorH + 4);

    // Radiant runic interior behind the ajar doors
    ctx.fillStyle = PALETTE.runeDark;
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.fillStyle = PALETTE.rune;
    ctx.fillRect(cx - 8, doorY + 2, 16, doorH - 2);

    // Left door leaf (slightly ajar)
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(doorX, doorY, 22, doorH);
    // Right door leaf (slightly ajar)
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(doorX + doorW - 22, doorY, 22, doorH);

    // Cross-bracing on barn doors
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(doorX + 2, doorY + 4, 18, 3);
    ctx.fillRect(doorX + 2, doorY + doorH - 7, 18, 3);
    ctx.fillRect(doorX + 2, doorY + 24, 18, 3);

    ctx.fillRect(doorX + doorW - 20, doorY + 4, 18, 3);
    ctx.fillRect(doorX + doorW - 20, doorY + doorH - 7, 18, 3);
    ctx.fillRect(doorX + doorW - 20, doorY + 24, 18, 3);

    // Iron hinges
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(doorX, doorY + 9, 8, 3);
    ctx.fillRect(doorX, doorY + 36, 8, 3);
    ctx.fillRect(doorX + doorW - 8, doorY + 9, 8, 3);
    ctx.fillRect(doorX + doorW - 8, doorY + 36, 8, 3);

    // Pulsating glowing rune crack between the doors (#3FE0A0 & #A6FFE0)
    const crackW = 10;
    ctx.fillStyle = PALETTE.rune;
    ctx.fillRect(cx - crackW * 0.5, doorY, crackW, doorH);
    ctx.fillStyle = `rgba(166, 255, 224, ${(0.55 + 0.45 * pulse).toFixed(2)})`;
    ctx.fillRect(cx - 3, doorY + 2, 6, doorH - 2);
    // Horizontal glow escaping under the door sill
    ctx.fillStyle = `rgba(63, 224, 160, ${(0.5 + 0.4 * pulse).toFixed(2)})`;
    ctx.fillRect(doorX + 2, doorY + doorH - 2, doorW - 4, 3);

    // Carved tiny glowing rune sigil above the barn lintel
    ctx.fillStyle = `rgba(63, 224, 160, ${(0.45 + 0.45 * pulse).toFixed(2)})`;
    ctx.fillRect(cx - 1, doorY - 12, 2, 6);
    ctx.fillRect(cx - 4, doorY - 10, 8, 2);
  }

  private drawWell(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    const pocoSiloImg = this.assets.getImage('buildingPocoESilo');
    if (pocoSiloImg && pocoSiloImg.naturalWidth > 0) {
      const drawW = 104;
      const drawH = Math.round((drawW * pocoSiloImg.naturalHeight) / pocoSiloImg.naturalWidth);
      const drawX = Math.round(x + 32 - drawW * 0.5);
      const drawY = Math.round(y + 72 - drawH);
      AssetManager.drawCrisp(
        ctx,
        pocoSiloImg,
        0,
        0,
        pocoSiloImg.naturalWidth,
        pocoSiloImg.naturalHeight,
        drawX,
        drawY,
        drawW,
        drawH
      );
      return;
    }

    // Shadow
    ctx.fillStyle = 'rgba(27, 42, 56, 0.45)';
    ctx.fillRect(x + 8, y + 60, 48, 12);

    // Stone masonry base (#363D4A)
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 10, y + 36, 44, 30);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 12, y + 38, 40, 26);

    // Stone bricks pattern
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 14, y + 40, 12, 6);
    ctx.fillRect(x + 28, y + 40, 12, 6);
    ctx.fillRect(x + 42, y + 40, 8, 6);
    ctx.fillRect(x + 18, y + 50, 14, 6);
    ctx.fillRect(x + 34, y + 50, 14, 6);

    // Dark well interior & subtle water glint
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(x + 16, y + 36, 32, 8);
    const shimmer = Math.sin(time * 2.4) > 0.2 ? 1 : 0;
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 22 + shimmer * 3, y + 39, 6, 1);

    // Wooden roof posts
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 12, y + 14, 5, 28);
    ctx.fillRect(x + 47, y + 14, 5, 28);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 13, y + 14, 3, 28);
    ctx.fillRect(x + 48, y + 14, 3, 28);

    // Horizontal windlass & hanging rope
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(x + 12, y + 24, 40, 3);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 31, y + 25, 2, 13);

    // Shingled mini-roof (#A65238)
    ctx.fillStyle = PALETTE.roofShadow;
    ctx.fillRect(x + 4, y + 8, 56, 12);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 6, y + 4, 52, 12);
    ctx.fillStyle = PALETTE.roofLight;
    ctx.fillRect(x + 10, y + 2, 44, 4);
    ctx.fillStyle = PALETTE.roofDark;
    ctx.fillRect(x + 6, y + 11, 52, 2);
  }

  /**
   * Uniform Character Scale Multiplier:
   * - Adults (protagonist & all adult NPCs/residents): 1.00 (identical visual height)
   * - Teens: 0.85
   * - Children: 0.70
   */
  private getCharacterAgeScale(ageGroup?: CharacterAgeGroup): number {
    if (ageGroup === 'child') return 0.70;
    if (ageGroup === 'teen') return 0.90;
    return 1.0;
  }

  /**
   * Calibrates canvas smoothing according to source spritesheet resolution:
   * - >= 200px/frame (1024x1024 HD sheets & 512x512 HD fauna): high-quality crisp downscaling
   * - >= 110px/frame (512x512 4x4 sheets): smooth medium downscaling
   * - <= 96px/frame (classic pixel art): nearest-neighbor pixel-perfect rendering
   */
  private configureSpriteSmoothing(
    ctx: CanvasRenderingContext2D,
    srcFrameSize: number,
    targetDrawSize: number
  ): void {
    if (srcFrameSize >= 200 && targetDrawSize < srcFrameSize * 0.85) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    } else if (srcFrameSize >= 110 && targetDrawSize < srcFrameSize * 0.75) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
    } else {
      ctx.imageSmoothingEnabled = false;
    }
  }

  /**
   * Renders an NPC strictly upright using their real 4x4 HD spritesheet
   * (dynamic frameW = width/4, frameH = height/4: row 0=down, 1=left, 2=right, 3=up)
   * drawn at uniform 58px outdoors / 74px indoors for ALL adults (matching the protagonist!),
   * scaled down only for teens (85%) and children (70%).
   */
  private drawNpcSheetSprite(
    ctx: CanvasRenderingContext2D,
    sheetKey: AssetKey,
    fallbackKey: AssetKey,
    x: number,
    y: number,
    time: number,
    fallbackPhase = 0,
    npc?: NpcEntity,
    tintHex?: string
  ): boolean {
    const rawSheetImg = this.assets.getImage(sheetKey);
    const ageGroup = npc ? NPC_CATALOG[npc.npcId]?.ageGroup : 'adult';
    const ageScale = this.getCharacterAgeScale(ageGroup);
    const drawSize = Math.round((this.currentRenderIsIndoor ? 74 : 58) * ageScale);
    if (rawSheetImg && rawSheetImg.naturalWidth > 0) {
      const sheetSource: HTMLImageElement | HTMLCanvasElement = tintHex
        ? getTintedCitizenSheet(rawSheetImg, tintHex)
        : rawSheetImg;
      const footX = Math.round(x + 18);
      const footY = Math.round(y + 47);

      // Clean fixed elliptical shadow under the NPC's feet scaled proportionally
      const shadowRx = (this.currentRenderIsIndoor ? 15 : 12.5) * ageScale;
      const shadowRy = (this.currentRenderIsIndoor ? 4.8 : 4.2) * ageScale;
      ctx.fillStyle = 'rgba(20, 30, 42, 0.45)';
      ctx.beginPath();
      ctx.ellipse(footX, footY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();

      const dir = npc?.dir ?? 'down';
      // Standard unified 4x4 spritesheet row order: 0=down, 1=left, 2=right, 3=up
      const row = dir === 'left' ? 1 : dir === 'right' ? 2 : dir === 'up' ? 3 : 0;
      const frame = npc?.isMoving ? npc.animFrame % 4 : 0;
      const frameW = Math.floor(rawSheetImg.naturalWidth / 4);
      const frameH = Math.floor(rawSheetImg.naturalHeight / 4);
      const destH = drawSize;
      const destW = Math.round(destH * (frameW / Math.max(1, frameH)));

      const isCultRitual = Boolean(npc?.cultRitualMember);
      const ritualBreathY = isCultRitual
        ? Math.round(Math.sin(time * 2.1 + fallbackPhase) * 1.1)
        : 0;
      const drawX = Math.round(footX - destW * 0.5);
      const drawY = Math.round(footY - destH + 3 + ritualBreathY);

      // Crimson pentagram under-glow beneath Cult Hall ritual members
      if (isCultRitual) {
        ctx.save();
        const pulse = 0.28 + Math.sin(time * 2.8 + fallbackPhase) * 0.08;
        const glow = ctx.createRadialGradient(footX, footY - 4, 2, footX, footY - 4, 26);
        glow.addColorStop(0, `rgba(196, 36, 48, ${pulse.toFixed(2)})`);
        glow.addColorStop(1, 'rgba(196, 36, 48, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(footX, footY - 4, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      this.configureSpriteSmoothing(ctx, frameW, destW);
      ctx.drawImage(
        sheetSource,
        frame * frameW,
        row * frameH,
        frameW,
        frameH,
        drawX,
        drawY,
        destW,
        destH
      );
      // Warm crimson/shadowy altar rim lighting for Cult Hall ritual members
      if (isCultRitual) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(150, 22, 34, 0.24)';
        ctx.fillRect(drawX, drawY, destW, destH);
      }
      ctx.restore();
      return true;
    }

    const fallbackImg = this.assets.getImage(fallbackKey);
    if (fallbackImg) {
      this.drawNpcPngSprite(ctx, fallbackImg, x, y, time, fallbackPhase, npc);
      return true;
    }

    return false;
  }

  private drawNpcPngSprite(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    _time: number,
    _fallbackPhase = 0,
    npc?: NpcEntity
  ): void {
    const facingLeft = npc?.facingLeft ?? false;
    const ageGroup = npc ? NPC_CATALOG[npc.npcId]?.ageGroup : 'adult';
    const ageScale = this.getCharacterAgeScale(ageGroup);
    const drawSize = Math.round((this.currentRenderIsIndoor ? 74 : 58) * ageScale);
    const footX = Math.round(x + 18);
    const footY = Math.round(y + 47);

    // Clean fixed elliptical shadow under the NPC's feet
    ctx.fillStyle = 'rgba(20, 30, 42, 0.45)';
    ctx.beginPath();
    ctx.ellipse(
      footX,
      footY,
      (this.currentRenderIsIndoor ? 15 : 12.5) * ageScale,
      (this.currentRenderIsIndoor ? 4.8 : 4.2) * ageScale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Strictly upright uniform-height PNG fallback matching protagonist & adult NPC scale
    ctx.save();
    this.configureSpriteSmoothing(ctx, img.naturalWidth, drawSize);
    ctx.translate(footX, footY);
    if (facingLeft) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(
      img,
      0,
      0,
      img.naturalWidth,
      img.naturalHeight,
      Math.round(-drawSize * 0.5),
      Math.round(-drawSize + 3),
      drawSize,
      drawSize
    );
    ctx.restore();
  }

  private drawGideon(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    if (this.drawNpcSheetSprite(ctx, 'gideonSheet', 'gideon', x, y, time, 0.2, npc)) {
      return;
    }

    // Gideon ("Gideão"): Gothic scarecrow with tall gray top hat & glowing amber eyes (#E8A849)
    const cx = x + 18;
    const sway = Math.round(Math.sin(time * 1.4) * 1);

    // Ground shadow
    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - 11, y + 44, 22, 7);

    // Wooden stake post
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 2, y + 26, 5, 22);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(cx - 1, y + 26, 3, 21);

    // Crossbar arms + straw cuffs
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 15, y + 24, 30, 4);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 17, y + 23, 4, 6);
    ctx.fillRect(cx + 13, y + 23, 4, 6);

    // Tattered dark gothic coat
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 9, y + 22, 18, 19);
    ctx.fillStyle = PALETTE.cloak;
    ctx.fillRect(cx - 7, y + 23, 14, 16);
    // Sleeves along crossbar
    ctx.fillRect(cx - 14, y + 23, 28, 6);
    // Coat lapels & tattered hem
    ctx.fillStyle = PALETTE.cloakLight;
    ctx.fillRect(cx - 5, y + 24, 3, 10);
    ctx.fillRect(cx + 2, y + 24, 3, 10);
    // Scarf / cravat
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(cx - 5, y + 21, 10, 4);
    ctx.fillRect(cx - 2 + sway, y + 25, 4, 5);

    // Scarecrow burlap head
    ctx.fillStyle = PALETTE.soilDark;
    ctx.fillRect(cx - 6, y + 11, 12, 11);
    ctx.fillStyle = '#9C8365';
    ctx.fillRect(cx - 5, y + 12, 10, 9);
    // Stitched smile
    ctx.fillStyle = PALETTE.soilDark;
    ctx.fillRect(cx - 3, y + 18, 6, 1);

    // Glowing Amber Eyes (#E8A849) with occasional blink
    const blinkCycle = time % 5.4;
    const isBlinking = blinkCycle > 5.25;
    if (!isBlinking) {
      ctx.fillStyle = PALETTE.lamp;
      ctx.fillRect(cx - 4, y + 14, 3, 3);
      ctx.fillRect(cx + 1, y + 14, 3, 3);
      ctx.fillStyle = PALETTE.lampCore;
      ctx.fillRect(cx - 3, y + 15, 1, 1);
      ctx.fillRect(cx + 2, y + 15, 1, 1);
    } else {
      ctx.fillStyle = PALETTE.soilDark;
      ctx.fillRect(cx - 4, y + 15, 3, 1);
      ctx.fillRect(cx + 1, y + 15, 3, 1);
    }

    // Tall Gray Top Hat (Cartola Cinza)
    // Brim
    ctx.fillStyle = PALETTE.hatGrayDark;
    ctx.fillRect(cx - 10, y + 9, 20, 3);
    ctx.fillStyle = PALETTE.hatGrayLight;
    ctx.fillRect(cx - 9, y + 9, 18, 1);
    // Crown
    ctx.fillStyle = PALETTE.hatGrayDark;
    ctx.fillRect(cx - 7, y - 2, 14, 11);
    ctx.fillStyle = PALETTE.hatGray;
    ctx.fillRect(cx - 6, y - 1, 12, 10);
    ctx.fillStyle = PALETTE.hatGrayLight;
    ctx.fillRect(cx - 4, y, 3, 8);
    // Crimson/gold ribbon band
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(cx - 6, y + 6, 12, 2);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx + 2, y + 6, 2, 2);
  }

  private drawTree(ctx: CanvasRenderingContext2D, prop: WorldProp): void {
    const x = prop.x;
    const y = prop.y;
    const variant = prop.variant ?? 0;
    const cx = Math.round(x + 22);
    const trunkBaseY = Math.round(prop.sortY);

    // Chopped tree stump left cleanly on the ground after 4/3/2 axe hits (real HD stump sprite)
    if (prop.stump) {
      ctx.fillStyle = 'rgba(20, 30, 42, 0.38)';
      ctx.beginPath();
      ctx.ellipse(cx, trunkBaseY + 1, 13, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      const stumpImg = this.assets.getImage('natureGalhosTocoFazenda');
      if (stumpImg && stumpImg.naturalWidth > 0) {
        AssetManager.drawCrisp(
          ctx,
          stumpImg,
          0,
          0,
          stumpImg.naturalWidth,
          stumpImg.naturalHeight,
          Math.round(cx - 17),
          Math.round(trunkBaseY - 26),
          34,
          30
        );
        return;
      }
      // Outlined organic stump fallback
      ctx.fillStyle = PALETTE.woodDark;
      ctx.beginPath();
      ctx.roundRect(cx - 9, trunkBaseY - 12, 18, 12, 3);
      ctx.fill();
      ctx.fillStyle = '#C99E68';
      ctx.beginPath();
      ctx.ellipse(cx, trunkBaseY - 11, 8.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E5C392';
      ctx.beginPath();
      ctx.ellipse(cx, trunkBaseY - 11, 5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const shakeX =
      prop.shakeTimer && prop.shakeTimer > 0
        ? Math.round(Math.sin(prop.shakeTimer * 52) * 3)
        : 0;

    const style = prop.treeStyle ?? (variant % 2 === 0 ? 'oak' : 'pine');
    const growthStage = prop.treeGrowthStage ?? 4;
    let treeAssetKey: AssetKey;
    if (growthStage === 1) {
      treeAssetKey = 'natureTreeStage1';
    } else if (growthStage === 2) {
      treeAssetKey = 'natureTreeStage2';
    } else if (growthStage === 3) {
      treeAssetKey = 'natureTreeStage3';
    } else {
      treeAssetKey =
        style === 'willow'
          ? 'natureSalgueiroPantano'
          : style === 'cypress'
          ? 'natureCiprestePantano'
          : style === 'pinecone'
          ? prop.harvested
            ? 'natureTreePine'
            : 'naturePinheiroPinhas'
          : style === 'apple'
          ? prop.harvested
            ? 'natureTreeOak'
            : 'natureTreeStage4Fruit'
          : style === 'oak'
          ? 'natureTreeOak'
          : 'natureTreePine';
    }
    const fallbackTreeKey: AssetKey =
      style === 'apple' && !prop.harvested
        ? 'natureMacieiraFrutos'
        : style === 'oak' || style === 'apple' || style === 'willow'
        ? 'natureTreeOak'
        : 'natureTreePine';
    const primaryTreeImg = this.assets.getImage(treeAssetKey);
    const loadedTreeKey: AssetKey = primaryTreeImg ? treeAssetKey : fallbackTreeKey;
    const treeImg = primaryTreeImg ?? this.assets.getImage(fallbackTreeKey);

    if (treeImg && treeImg.naturalWidth > 0) {
      // Grounded elliptical contact shadow seated directly beneath the tree trunk base
      const isSwampGiant = growthStage >= 4 && (style === 'willow' || style === 'cypress');
      const shadowRx =
        growthStage === 1 ? 11 : growthStage === 2 ? 16 : growthStage === 3 ? 22 : isSwampGiant ? 30 : 26;
      const shadowRy =
        growthStage === 1 ? 4 : growthStage === 2 ? 5.5 : growthStage === 3 ? 7 : 8.5;
      ctx.save();
      ctx.fillStyle = 'rgba(18, 28, 36, 0.30)';
      ctx.beginPath();
      ctx.ellipse(Math.round(cx + shakeX * 0.35), Math.round(trunkBaseY + 1), shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Crop opaque bounds so transparent bottom margins never make trees float above their shadow
      const crop = this.getCroppedBounds(loadedTreeKey, treeImg);
      const targetH =
        growthStage === 1 ? 38 : growthStage === 2 ? 60 : growthStage === 3 ? 84 : isSwampGiant ? 114 : 106;
      const aspect = crop.sw / Math.max(1, crop.sh);
      const maxW =
        growthStage === 1 ? 38 : growthStage === 2 ? 56 : growthStage === 3 ? 76 : isSwampGiant ? 102 : 92;
      let drawH = targetH;
      let drawW = drawH * aspect;
      if (drawW > maxW) {
        drawW = maxW;
        drawH = drawW / Math.max(0.4, aspect);
      }
      const drawX = Math.round(cx - drawW * 0.5 + shakeX);
      const drawY = Math.round(trunkBaseY - drawH + 3);
      AssetManager.drawCrisp(
        ctx,
        treeImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        drawX,
        drawY,
        Math.round(drawW),
        Math.round(drawH)
      );
      return;
    }

    // Procedural fallback tree (grounded flush on terrain)

    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 4 + shakeX, y + 36, 8, 18);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(cx - 2 + shakeX, y + 36, 3, 17);

    const tiers = [
      { ty: y + 26, hw: 19, h: 16 },
      { ty: y + 14, hw: 15, h: 15 },
      { ty: y + 3, hw: 10, h: 13 },
    ];

    for (const tier of tiers) {
      ctx.fillStyle = PALETTE.night;
      ctx.fillRect(cx - tier.hw + shakeX, tier.ty + 2, tier.hw * 2, tier.h);
      ctx.fillStyle = PALETTE.grassDeep;
      ctx.fillRect(cx - tier.hw + 2 + shakeX, tier.ty, tier.hw * 2 - 4, tier.h - 2);
      ctx.fillStyle = PALETTE.grassDark;
      ctx.fillRect(cx - tier.hw + 4 + shakeX, tier.ty - 1, tier.hw * 2 - 8, tier.h - 5);
      ctx.fillStyle = variant === 1 ? PALETTE.grassLight : PALETTE.grass;
      ctx.fillRect(cx - tier.hw + 6 + shakeX, tier.ty, 5, 4);
      ctx.fillRect(cx + 1 + shakeX, tier.ty + 2, 5, 3);
    }

    ctx.fillStyle = PALETTE.grassDark;
    ctx.fillRect(cx - 4 + shakeX, y - 3, 8, 7);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(cx - 2 + shakeX, y - 6, 4, 5);
  }

  private drawFarmWeed(
    ctx: CanvasRenderingContext2D,
    col: number,
    row: number,
    size: 'small' | 'large',
    time: number
  ): void {
    const cx = col * WORLD.TILE_SIZE + 16;
    const baseY = row * WORLD.TILE_SIZE + 27;
    const sway = Math.round(Math.sin(time * 2.4 + col * 1.3 + row * 0.7) * 0.9);
    // Grounded elliptical shadow directly beneath the weed tuft
    ctx.fillStyle = 'rgba(20, 30, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 1, size === 'large' ? 12 : 9, size === 'large' ? 4 : 3, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = this.assets.getImage(size === 'large' ? 'natureWeedLarge' : 'natureWeedSmall');
    if (img && img.naturalWidth > 0) {
      const drawW = size === 'large' ? 34 : 26;
      const drawH = size === 'large' ? 34 : 26;
      AssetManager.drawCrisp(
        ctx,
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        Math.round(cx - drawW * 0.5 + sway),
        Math.round(baseY - drawH + 5),
        drawW,
        drawH
      );
      return;
    }
    // Outlined organic leaf-blade fallback
    ctx.save();
    ctx.strokeStyle = '#1B2A20';
    ctx.lineWidth = 1.4;
    ctx.fillStyle = '#3F6F49';
    ctx.beginPath();
    ctx.moveTo(cx + sway, baseY);
    ctx.quadraticCurveTo(cx - 9 + sway, baseY - 6, cx - 7 + sway, baseY - 12);
    ctx.quadraticCurveTo(cx - 2 + sway, baseY - 8, cx + sway, baseY - 15);
    ctx.quadraticCurveTo(cx + 3 + sway, baseY - 8, cx + 8 + sway, baseY - 11);
    ctx.quadraticCurveTo(cx + 9 + sway, baseY - 5, cx + sway, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawPlantedFarmTree(
    ctx: CanvasRenderingContext2D,
    ptree: PlantedTreeState,
    time: number
  ): void {
    const cx = ptree.col * WORLD.TILE_SIZE + 16;
    const baseY = ptree.row * WORLD.TILE_SIZE + 26;

    if (ptree.stump) {
      ctx.fillStyle = 'rgba(20, 30, 42, 0.36)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 1, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      const stumpImg = this.assets.getImage('natureGalhosTocoFazenda');
      if (stumpImg && stumpImg.naturalWidth > 0) {
        AssetManager.drawCrisp(
          ctx,
          stumpImg,
          0,
          0,
          stumpImg.naturalWidth,
          stumpImg.naturalHeight,
          Math.round(cx - 16),
          Math.round(baseY - 24),
          32,
          28
        );
        return;
      }
      ctx.fillStyle = PALETTE.woodDark;
      ctx.beginPath();
      ctx.roundRect(cx - 8, baseY - 11, 16, 11, 3);
      ctx.fill();
      ctx.fillStyle = '#C99E68';
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 10, 7.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const shakeX =
      ptree.shakeTimer > 0 ? Math.round(Math.sin(ptree.shakeTimer * 52) * 3) : 0;

    // Stage 0 (Day 0): Freshly planted tree seed nestled in a dark soil mound
    if (ptree.stage === 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 30, 42, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx + shakeX, baseY + 1, 9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5B3E28';
      ctx.beginPath();
      ctx.ellipse(cx + shakeX, baseY - 1, 8.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3B2516';
      ctx.beginPath();
      ctx.ellipse(cx + shakeX, baseY - 2, 5.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Acorn / fruit-tree seed peeking out of the soil
      ctx.fillStyle = ptree.treeType === 'fruit' ? '#D98E45' : '#9C6B3D';
      ctx.beginPath();
      ctx.ellipse(cx + shakeX, baseY - 4, 3.4, 4.2, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3D2614';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      // Tiny hopeful green tip
      ctx.fillStyle = '#6AD17B';
      ctx.beginPath();
      ctx.ellipse(cx + 1.5 + shakeX, baseY - 8.5, 2, 1.3, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    let key: AssetKey = 'natureTreeStage1';
    let drawW = 34;
    let drawH = 38;
    if (ptree.stage === 1) {
      // Days 1-2: Sprout / small sapling
      key = 'natureTreeStage1';
      drawW = 34;
      drawH = 38;
    } else if (ptree.stage === 2) {
      // Day 3: Young tree
      key = 'natureTreeStage2';
      drawW = 50;
      drawH = 62;
    } else if (ptree.stage === 3) {
      // Day 4: Growing young tree
      key = 'natureTreeStage3';
      drawW = 68;
      drawH = 84;
    } else {
      // Day 5+ (Stage 4): Mature adult choppable tree (fruit trees bear fruit in Stage 4!)
      key =
        ptree.treeType === 'fruit' && ptree.hasFruit
          ? 'natureTreeStage4Fruit'
          : 'natureTreeOak';
      drawW = 86;
      drawH = 108;
    }

    const img = this.assets.getImage(key) ?? this.assets.getImage('natureTreeOak');
    if (img && img.naturalWidth > 0) {
      AssetManager.drawCrisp(
        ctx,
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        Math.round(cx - drawW * 0.5 + shakeX),
        Math.round(baseY - drawH + (ptree.stage <= 2 ? 4 : 8)),
        drawW,
        drawH
      );
      // Subtle golden sparkle on Stage 4 fruit trees ready for harvest
      if (ptree.stage === 4 && ptree.treeType === 'fruit' && ptree.hasFruit) {
        const pulse = 0.55 + Math.sin(time * 4.2 + ptree.col) * 0.35;
        ctx.save();
        ctx.fillStyle = `rgba(245, 204, 88, ${pulse.toFixed(2)})`;
        ctx.fillRect(cx - 14 + shakeX, baseY - 64, 3, 3);
        ctx.fillRect(cx + 12 + shakeX, baseY - 52, 3, 3);
        ctx.restore();
      }
      return;
    }

    ctx.fillStyle = '#3E6B48';
    ctx.beginPath();
    ctx.arc(cx + shakeX, baseY - 12 * ptree.stage, 6 + ptree.stage * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawHorizontalFence(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    // Shadow
    ctx.fillStyle = 'rgba(27, 42, 56, 0.35)';
    ctx.fillRect(x, y + 22, 32, 5);
    // Rails
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 10, 32, 4);
    ctx.fillRect(x, y + 18, 32, 4);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(x, y + 11, 32, 2);
    ctx.fillRect(x, y + 19, 32, 2);
    // Vertical posts
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 2, y + 5, 6, 20);
    ctx.fillRect(x + 18, y + 5, 6, 20);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 3, y + 6, 4, 17);
    ctx.fillRect(x + 19, y + 6, 4, 17);
    // Iron post cap
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 2, y + 4, 6, 2);
    ctx.fillRect(x + 18, y + 4, 6, 2);
  }

  private drawVerticalFence(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = 'rgba(27, 42, 56, 0.32)';
    ctx.fillRect(x + 10, y + 2, 13, 30);
    // Continuous rails
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 13, y, 6, 32);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(x + 14, y, 4, 32);
    // Post
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 11, y + 4, 10, 16);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 12, y + 5, 8, 13);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 11, y + 3, 10, 2);
  }

  private drawStoneLanternHd(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    lit = true,
    isRune = false
  ): void {
    const lanternImg = this.assets.getImage('propLuminariaPedra');
    const cx = Math.round(x + 16);
    const cy = Math.round(y + 10);
    // Grounded elliptical shadow
    ctx.fillStyle = 'rgba(20, 30, 42, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, y + 36, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm amber (or spectral emerald) radial lantern halo with gentle flame flicker (cached glow sprite)
    if (lit) {
      const flicker = 0.78 + 0.22 * Math.sin(time * 5.2 + x * 0.13 + y * 0.07);
      this.drawCachedGlow(
        ctx,
        cx,
        cy,
        28,
        isRune ? '63,224,160' : '255,222,128',
        (isRune ? 0.52 : 0.56) * flicker,
        0.42
      );
    }

    if (lanternImg && lanternImg.naturalWidth > 0) {
      AssetManager.drawCrisp(
        ctx,
        lanternImg,
        0,
        0,
        lanternImg.naturalWidth,
        lanternImg.naturalHeight,
        Math.round(x - 3),
        Math.round(y - 10),
        38,
        50
      );
      return;
    }

    // Minimal fallback only if image hasn't loaded yet
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 11, y + 12, 10, 24);
    ctx.fillStyle = isRune ? PALETTE.rune : PALETTE.lamp;
    ctx.fillRect(x + 13, y + 4, 6, 8);
  }

  private drawGatePost(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    this.drawStoneLanternHd(ctx, x, y, time, true, false);
  }

  private drawLanternPost(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    this.drawStoneLanternHd(ctx, x, y, time, true, false);
  }

  private drawRock(ctx: CanvasRenderingContext2D, prop: WorldProp, time: number): void {
    const shakeX =
      prop.shakeTimer && prop.shakeTimer > 0
        ? Math.round(Math.sin(prop.shakeTimer * 54) * 2.5)
        : 0;
    const x = prop.x + shakeX;
    const y = prop.y;
    const cx = x + prop.w * 0.5;
    const cy = y + prop.h * 0.5;

    // Subtle golden target highlight when player approaches with a Pickaxe equipped
    const holdingPickaxe = this.currentEquippedItemId === 'iron_pickaxe';
    const isActiveTarget = Boolean(
      prop.breakable && holdingPickaxe && this.currentPickaxeTargetRockId === prop.id
    );
    const distToPlayer = Math.hypot(
      this.currentPlayerWorldX - (prop.x + prop.w * 0.5),
      this.currentPlayerWorldY - (prop.y + prop.h * 0.5)
    );
    const isNearbyMineable = Boolean(
      prop.breakable && holdingPickaxe && (isActiveTarget || distToPlayer <= 88)
    );

    if (isNearbyMineable) {
      this.drawRockTargetHighlight(ctx, cx, cy, prop.w, prop.h, isActiveTarget, time);
    }

    // Hand-painted floor boulders in cenario_pedreira_hd.jpg: avoid duplicate rock sprite,
    // and overlay only target highlight, impact flash, progressive fracture cracks, and HP bar
    if (prop.paintedBgRock) {
      if (prop.shakeTimer && prop.shakeTimer > 0) {
        const flashAlpha = Math.min(0.45, (prop.shakeTimer / 0.24) * 0.42);
        ctx.save();
        ctx.fillStyle = `rgba(255, 244, 210, ${flashAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, prop.w * 0.42, prop.h * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      this.drawRockCracks(ctx, cx, cy, prop.w * 0.82, prop.h * 0.78, prop);
      this.drawRockHpBar(ctx, x, y, prop);
      return;
    }

    const rockImg = this.assets.getImage('naturePedraFazenda');

    // Grounded contact shadow right under rock base
    ctx.fillStyle = 'rgba(20, 30, 42, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x + 12, y + 15, 11.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted natural polygonal boulder silhouette (for marble or fallback) vs cropped HD rock PNG
    if (prop.oreKind === 'marble') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 14);
      ctx.lineTo(x + 4, y + 5);
      ctx.lineTo(x + 11, y + 1);
      ctx.lineTo(x + 19, y + 3);
      ctx.lineTo(x + 23, y + 10);
      ctx.lineTo(x + 21, y + 15);
      ctx.lineTo(x + 6, y + 16);
      ctx.closePath();
      ctx.fillStyle = '#E4E2DB';
      ctx.fill();
      ctx.strokeStyle = isActiveTarget ? '#F5CC58' : '#6D7380';
      ctx.lineWidth = isActiveTarget ? 1.5 : 1.2;
      ctx.stroke();
      // Natural sunlit top facet & delicate diagonal marble veins (no blocky fillRect!)
      ctx.beginPath();
      ctx.moveTo(x + 5, y + 6);
      ctx.lineTo(x + 11, y + 2);
      ctx.lineTo(x + 18, y + 4);
      ctx.lineTo(x + 14, y + 9);
      ctx.closePath();
      ctx.fillStyle = '#F7F6F1';
      ctx.fill();
      ctx.strokeStyle = 'rgba(138, 152, 170, 0.72)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 11);
      ctx.quadraticCurveTo(x + 12, y + 8, x + 19, y + 11);
      ctx.moveTo(x + 9, y + 5);
      ctx.quadraticCurveTo(x + 14, y + 9, x + 16, y + 14);
      ctx.stroke();
      ctx.restore();
      this.drawRockCracks(ctx, x + 12.5, y + 9, 18, 13, prop);
      this.drawRockHpBar(ctx, x, y, prop);
      return;
    }

    if (rockImg && rockImg.naturalWidth > 0) {
      const crop = this.getCroppedBounds('naturePedraFazenda', rockImg);
      const drawW = 26;
      const drawH = Math.round((crop.sh / Math.max(1, crop.sw)) * drawW);
      AssetManager.drawCrisp(
        ctx,
        rockImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(x + 12 - drawW * 0.5),
        Math.round(y + 16 - drawH),
        drawW,
        drawH
      );
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 14);
      ctx.lineTo(x + 5, y + 5);
      ctx.lineTo(x + 12, y + 2);
      ctx.lineTo(x + 20, y + 5);
      ctx.lineTo(x + 22, y + 13);
      ctx.lineTo(x + 16, y + 16);
      ctx.lineTo(x + 5, y + 16);
      ctx.closePath();
      ctx.fillStyle = PALETTE.stone;
      ctx.fill();
      ctx.strokeStyle = isActiveTarget ? '#F5CC58' : PALETTE.stoneDark;
      ctx.lineWidth = isActiveTarget ? 1.5 : 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // Organic contoured mineral veins & faceted ore crystals integrated naturally into the boulder face
    if (prop.oreKind && prop.oreKind !== 'stone') {
      const orePalette: Record<string, { main: string; hi: string; dark: string }> = {
        copper: { main: '#D4763B', hi: '#F5B576', dark: '#6E3416' },
        iron: { main: '#B8C7D9', hi: '#EEF5FF', dark: '#4B596B' },
        gold: { main: '#E8B838', hi: '#FFF5B8', dark: '#7A5410' },
        coal: { main: '#232730', hi: '#545D6E', dark: '#101217' },
      };
      const pal = orePalette[prop.oreKind];
      if (pal) {
        ctx.save();
        // Diagonal rocky mineral seam following the boulder curvature
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + 6, y + 10);
        ctx.quadraticCurveTo(x + 11, y + 7, x + 17, y + 11);
        ctx.stroke();

        ctx.strokeStyle = pal.main;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + 6.5, y + 9.5);
        ctx.quadraticCurveTo(x + 11.5, y + 6.5, x + 17, y + 10.5);
        ctx.stroke();

        // Faceted embedded ore nuggets (diamond/polygon clusters, zero blocky fillRect!)
        const nuggets = [
          { nx: x + 8, ny: y + 7, r: 2.3 },
          { nx: x + 15.5, ny: y + 10.5, r: 2.6 },
          { nx: x + 12, ny: y + 5.5, r: 1.8 },
        ];
        for (const n of nuggets) {
          ctx.beginPath();
          ctx.moveTo(n.nx, n.ny - n.r);
          ctx.lineTo(n.nx + n.r, n.ny);
          ctx.lineTo(n.nx, n.ny + n.r * 0.85);
          ctx.lineTo(n.nx - n.r * 0.9, n.ny + 0.3);
          ctx.closePath();
          ctx.fillStyle = pal.main;
          ctx.fill();
          ctx.strokeStyle = pal.dark;
          ctx.lineWidth = 0.7;
          ctx.stroke();
          // Tiny specular glint dot
          ctx.fillStyle = pal.hi;
          ctx.beginPath();
          ctx.arc(n.nx - n.r * 0.25, n.ny - n.r * 0.25, 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    this.drawRockCracks(ctx, x + 12.5, y + 9.5, 18, 13, prop);
    this.drawRockHpBar(ctx, x, y, prop);
  }

  private drawRockTargetHighlight(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    isActiveTarget: boolean,
    time: number
  ): void {
    const pulse = 0.5 + 0.5 * Math.sin(time * (isActiveTarget ? 5.2 : 3.0));
    const rx = w * 0.54 + (isActiveTarget ? 2.5 : 1.0);
    const ry = h * 0.44 + (isActiveTarget ? 2.0 : 0.8);
    ctx.save();
    // Soft warm amber ground halo under mineable boulder
    ctx.fillStyle = isActiveTarget
      ? `rgba(245, 204, 88, ${(0.16 + pulse * 0.12).toFixed(3)})`
      : `rgba(245, 204, 88, ${(0.07 + pulse * 0.06).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy + h * 0.14, rx + 2, ry + 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp golden rim contour (solid on locked target, dashed on nearby mineable nodes)
    ctx.strokeStyle = isActiveTarget
      ? `rgba(255, 224, 118, ${(0.68 + pulse * 0.26).toFixed(3)})`
      : `rgba(245, 204, 88, ${(0.28 + pulse * 0.16).toFixed(3)})`;
    ctx.lineWidth = isActiveTarget ? 1.6 : 1.0;
    if (!isActiveTarget) {
      ctx.setLineDash([3, 3]);
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy + h * 0.08, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Small golden glint sparkle at top-right of active locked rock
    if (isActiveTarget) {
      const gx = cx + rx * 0.62;
      const gy = cy - ry * 0.58;
      const r = 2.4 + pulse * 1.1;
      ctx.setLineDash([]);
      ctx.fillStyle = `rgba(255, 244, 184, ${(0.75 + pulse * 0.25).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(gx, gy - r);
      ctx.lineTo(gx + r * 0.45, gy - r * 0.45);
      ctx.lineTo(gx + r, gy);
      ctx.lineTo(gx + r * 0.45, gy + r * 0.45);
      ctx.lineTo(gx, gy + r);
      ctx.lineTo(gx - r * 0.45, gy + r * 0.45);
      ctx.lineTo(gx - r, gy);
      ctx.lineTo(gx - r * 0.45, gy - r * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawRockCracks(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spanW: number,
    spanH: number,
    prop: WorldProp
  ): void {
    const maxHp = prop.maxHp ?? 0;
    const hp = prop.hp ?? maxHp;
    if (maxHp <= 0 || hp >= maxHp || hp <= 0) return;

    const damageRatio = (maxHp - hp) / maxHp;
    const hw = spanW * 0.38;
    const hh = spanH * 0.36;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawCrackPath = (pts: Array<[number, number]>) => {
      // Bright bevel edge beside dark fracture line so cracks pop on both dark coal & white marble
      ctx.strokeStyle =
        prop.oreKind === 'marble' ? 'rgba(255, 255, 255, 0.72)' : 'rgba(235, 226, 204, 0.35)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(cx + px + 0.6, cy + py + 0.6);
        else ctx.lineTo(cx + px + 0.6, cy + py + 0.6);
      });
      ctx.stroke();

      ctx.strokeStyle = prop.oreKind === 'coal' ? '#8C96A8' : '#1E222B';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(cx + px, cy + py);
        else ctx.lineTo(cx + px, cy + py);
      });
      ctx.stroke();
    };

    // Stage 1 fracture (any damage)
    drawCrackPath([
      [-hw * 0.55, -hh * 0.5],
      [-hw * 0.1, -hh * 0.05],
      [hw * 0.2, hh * 0.25],
      [hw * 0.55, hh * 0.1],
    ]);

    // Stage 2 branching fracture (>= 45% damaged)
    if (damageRatio >= 0.45) {
      drawCrackPath([
        [hw * 0.42, -hh * 0.55],
        [hw * 0.05, -hh * 0.08],
        [-hw * 0.28, hh * 0.48],
      ]);
    }

    // Stage 3 critical shatter fissure (>= 70% damaged)
    if (damageRatio >= 0.7) {
      drawCrackPath([
        [-hw * 0.72, hh * 0.15],
        [-hw * 0.18, hh * 0.05],
        [hw * 0.18, hh * 0.58],
      ]);
    }
    ctx.restore();
  }

  private drawRockHpBar(ctx: CanvasRenderingContext2D, x: number, y: number, prop: WorldProp): void {
    const maxHp = prop.maxHp ?? 0;
    const hp = prop.hp ?? maxHp;
    if (maxHp <= 0 || hp >= maxHp || hp <= 0) return;
    const ratio = Math.max(0, Math.min(1, hp / maxHp));
    const barW = prop.paintedBgRock ? 28 : 22;
    const barH = 3.5;
    const bx = Math.round(x + prop.w * 0.5 - barW * 0.5);
    const by = Math.round(y - 6);
    ctx.save();
    ctx.fillStyle = 'rgba(14, 18, 24, 0.85)';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    ctx.fillStyle = ratio > 0.5 ? '#F5CC58' : '#E86A58';
    ctx.fillRect(bx, by, Math.round(barW * ratio), barH);
    ctx.restore();
  }

  private drawItemSpriteOrPixelIcon(
    ctx: CanvasRenderingContext2D,
    itemId: ItemId | null | undefined,
    cx: number,
    cy: number,
    size: number,
    isGoldCoin = false
  ): void {
    const drawLoadedAsset = (assetKey: AssetKey | undefined): boolean => {
      if (!assetKey) return false;
      const img = this.assets.getImage(assetKey);
      if (!img || img.naturalWidth <= 0) return false;
      const crop = this.getCroppedBounds(assetKey, img);
      const aspect = crop.sw / Math.max(1, crop.sh);
      let drawW = size;
      let drawH = size;
      if (aspect > 1) {
        drawH = Math.max(8, Math.round(size / aspect));
      } else {
        drawW = Math.max(8, Math.round(size * aspect));
      }
      AssetManager.drawCrisp(
        ctx,
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(cx - drawW * 0.5),
        Math.round(cy - drawH * 0.5),
        drawW,
        drawH
      );
      return true;
    };

    if (itemId) {
      // 1) Primary dedicated PNG sprite from ASSET_MANIFEST
      if (drawLoadedAsset(ITEM_PNG_ASSET_MAP[itemId])) return;

      // 2) Distinct 16x16 pixel-art SVG sprite shared with HotbarIcons (all 23 audited + crafted items)
      const pixelSvgImg = getItemPixelCanvasImage(itemId);
      if (pixelSvgImg && pixelSvgImg.naturalWidth > 0) {
        AssetManager.drawCrisp(
          ctx,
          pixelSvgImg,
          0,
          0,
          pixelSvgImg.naturalWidth,
          pixelSvgImg.naturalHeight,
          Math.round(cx - size * 0.5),
          Math.round(cy - size * 0.5),
          size,
          size
        );
        return;
      }

      // 3) Compatible fallback PNG while SVG image decodes on its first frame
      if (drawLoadedAsset(ITEM_FALLBACK_PNG_MAP[itemId] ?? WORLD_DROP_EXTRA_PNG_MAP[itemId])) {
        return;
      }
    }

    // Crisp multi-pixel handcrafted fallback (never a flat untextured square!)
    const r = Math.max(4, Math.round(size * 0.34));
    if (isGoldCoin) {
      ctx.fillStyle = '#B8862D';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F2C94C';
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF6C8';
      ctx.fillRect(cx - 2, cy - 2, 2, 2);
      return;
    }

    if (itemId && itemId.startsWith('seed_')) {
      // Seed pouch with leafy ribbon
      ctx.fillStyle = '#6E4B32';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, r, r * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B48858';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, r - 1.5, r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#48B56A';
      ctx.fillRect(cx - 2, cy - r + 1, 4, 2);
      return;
    }

    if (itemId === 'wood' || itemId === 'hardwood') {
      ctx.fillStyle = '#4A2F1C';
      ctx.beginPath();
      ctx.roundRect(cx - r, cy - r * 0.65, r * 2, r * 1.3, 2);
      ctx.fill();
      ctx.fillStyle = '#8C5C38';
      ctx.fillRect(cx - r + 1, cy - r * 0.45, r * 2 - 4, r * 0.9);
      ctx.fillStyle = '#D9B182';
      ctx.beginPath();
      ctx.ellipse(cx + r - 2, cy, 2.2, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Faceted mineral / crystal nugget
    const mainColor =
      itemId === 'marble_block'
        ? '#EDEAE2'
        : itemId === 'emerald_crystal'
        ? '#3FE0A0'
        : itemId === 'gold_ore' || itemId === 'bar_gold'
        ? '#F2C94C'
        : itemId === 'copper_ore' || itemId === 'bar_copper'
        ? '#DF8244'
        : itemId === 'iron_ore' || itemId === 'bar_iron'
        ? '#B8C6D6'
        : '#9AA8B8';
    const darkColor =
      itemId === 'marble_block'
        ? '#A8A49A'
        : itemId === 'emerald_crystal'
        ? '#1A7A56'
        : itemId === 'gold_ore' || itemId === 'bar_gold'
        ? '#A6781E'
        : itemId === 'copper_ore' || itemId === 'bar_copper'
        ? '#8A4420'
        : '#556272';
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy - 1);
    ctx.lineTo(cx + r * 0.7, cy + r);
    ctx.lineTo(cx - r * 0.75, cy + r * 0.9);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r + 1.4);
    ctx.lineTo(cx + r - 1.4, cy - 1);
    ctx.lineTo(cx + r * 0.45, cy + r - 1.5);
    ctx.lineTo(cx - r * 0.6, cy + r * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFF9E4';
    ctx.fillRect(cx - 2, cy - r + 2, 2.5, 2);
  }

  private drawWorldGroundDrop(
    ctx: CanvasRenderingContext2D,
    drop: WorldGroundDrop,
    time: number
  ): void {
    const bob = Math.sin(time * 4.4 + drop.x * 0.1) * 2.2;
    const cx = Math.round(drop.x);
    const cy = Math.round(drop.y);
    ctx.save();
    // Grounded contact shadow & soft golden pickup pulse ring
    ctx.fillStyle = 'rgba(18, 24, 34, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 9, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    const ringAlpha = 0.35 + Math.sin(time * 5) * 0.18;
    ctx.strokeStyle = `rgba(245, 204, 88, ${ringAlpha.toFixed(2)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 3, 12, 4.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Real PNG item sprite (with detailed pixel-art icon fallback — zero flat colored boxes!)
    const py = Math.round(cy - 6 + bob);
    this.drawItemSpriteOrPixelIcon(ctx, drop.itemId, cx, py, 20, false);

    // Label + quantity badge
    const itemName = ITEM_CATALOG[drop.itemId]?.names[this.currentLanguage] ?? drop.itemId;
    const label = `${itemName} ×${drop.quantity}`;
    ctx.font = '700 7px "Inter", "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(18, 15, 12, 0.85)';
    ctx.fillRect(Math.round(cx - tw * 0.5 - 4), py - 21, Math.round(tw + 8), 11);
    ctx.fillStyle = '#FFE49E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, py - 15.5);
    ctx.restore();
  }

  private drawFarmTwig(ctx: CanvasRenderingContext2D, prop: WorldProp): void {
    const shakeX =
      prop.shakeTimer && prop.shakeTimer > 0
        ? Math.round(Math.sin(prop.shakeTimer * 54) * 2.5)
        : 0;
    const x = prop.x + shakeX;
    const y = prop.y;
    const twigImg = this.assets.getImage('natureGalhosTocoFazenda');

    ctx.fillStyle = 'rgba(20, 30, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x + 14, y + 18, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (twigImg && twigImg.naturalWidth > 0) {
      AssetManager.drawCrisp(
        ctx,
        twigImg,
        0,
        0,
        twigImg.naturalWidth,
        twigImg.naturalHeight,
        Math.round(x - 3),
        Math.round(y - 6),
        34,
        30
      );
      return;
    }

    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, y + 8, 20, 10);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 6, y + 6, 16, 8);
  }

  private drawHedgeWall(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    // Grounded elliptical shadow directly beneath the stone/ivy base (zero floating gap!)
    ctx.fillStyle = 'rgba(20, 30, 42, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 30, 11, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Low stone wall footing + lush sculpted ivy hedge
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 7, y + 20, 18, 10);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 9, y + 21, 14, 8);
    ctx.fillStyle = PALETTE.grassDeep;
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 13, 10.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.grass;
    ctx.beginPath();
    ctx.ellipse(x + 15.5, y + 11.5, 8.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.grassLight;
    ctx.beginPath();
    ctx.arc(x + 13, y + 8, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 19, y + 13, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawIronStreetLamp(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    lit: boolean
  ): void {
    const primaryLampImg = this.assets.getImage('propLuminariaPedra');
    const lampKey: AssetKey = primaryLampImg ? 'propLuminariaPedra' : 'naturePosteLampiao';
    const lampImg = primaryLampImg ?? this.assets.getImage('naturePosteLampiao');
    if (lampImg && lampImg.naturalWidth > 0) {
      const cx = Math.round(x + 16);
      const baseY = Math.round(y + 45);
      // Grounded elliptical contact shadow directly beneath the lamp base
      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 38, 0.36)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY, 10, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (lit) {
        const pulse = 0.24 + 0.08 * Math.sin(time * 4.2 + x * 0.1);
        this.drawCachedGlow(ctx, cx, y + 10, 28, '255,224,130', pulse * 2.25, 0.42);
      }

      const crop = this.getCroppedBounds(lampKey, lampImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawH = 50;
      const drawW = Math.min(38, Math.round(drawH * aspect));
      AssetManager.drawCrisp(
        ctx,
        lampImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(cx - drawW * 0.5),
        Math.round(baseY - drawH + 2),
        drawW,
        drawH
      );
      return;
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(27, 42, 56, 0.45)';
    ctx.fillRect(x + 9, y + 42, 14, 6);

    // Ornate wrought-iron base & fluted post
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 11, y + 38, 10, 8);
    ctx.fillRect(x + 14, y + 8, 4, 32);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 12, y + 39, 8, 5);
    ctx.fillRect(x + 15, y + 10, 2, 28);

    // Crossbar curls
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 10, y + 14, 12, 2);

    // Glass lantern cage
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 11, y + 1, 10, 11);
    ctx.fillRect(x + 9, y - 1, 14, 2);
    ctx.fillRect(x + 14, y - 4, 4, 3);

    if (lit) {
      const flicker = Math.sin(time * 4.4 + x) > -0.25;
      ctx.fillStyle = PALETTE.lamp;
      ctx.fillRect(x + 12, y + 2, 8, 9);
      ctx.fillStyle = flicker ? PALETTE.lampCore : '#F5C973';
      ctx.fillRect(x + 14, y + 4, 4, 5);
    } else {
      // Unlit misty glass panes in daytime
      ctx.fillStyle = '#4B596B';
      ctx.fillRect(x + 12, y + 2, 8, 9);
      ctx.fillStyle = '#6D7E91';
      ctx.fillRect(x + 13, y + 3, 2, 6);
    }
    // Iron mullion bar
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 15, y + 2, 2, 9);
  }

  private drawTownHall(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    time: number
  ): void {
    const h = 4 * WORLD.TILE_SIZE; // 128
    const cx = x + w * 0.5;
    const flicker = 0.92 + 0.08 * Math.sin(time * 2.6);

    const civicLvl = this.currentBuildingLevels?.civic_buildings ?? 1;
    const townHallImg =
      this.getEvolvedBuildingImage('buildingTownHall', civicLvl) ??
      this.assets.getImage('buildingTownHall');
    if (townHallImg && townHallImg.naturalWidth > 0) {
      const drawW = Math.round(w + 22);
      const drawH = Math.round(h + 44);
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(y + h + 6 - drawH);
      this.drawBuildingAsset(ctx, townHallImg, drawX, drawY, drawW, drawH);
      return;
    }

    // Colonial slate-and-terracotta roof with civic pediment
    const roofH = 54;
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x - 4, y + 8, w + 8, roofH - 4);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x - 2, y + 6, w + 4, roofH - 6);
    // Civic terracotta trim band
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x, y + 4, w, 6);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 6, y + 10, w - 12, 2);

    // Roof dormer ridges
    ctx.fillStyle = PALETTE.stoneDark;
    for (let ry = y + 16; ry < y + roofH; ry += 8) {
      ctx.fillRect(x - 2, ry, w + 4, 2);
    }

    // Center triangular colonial pediment with Civic Gold crest
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(cx - 48, y + 24, 96, 32);
    ctx.fillStyle = '#D5C7AE';
    ctx.fillRect(cx - 44, y + 28, 88, 26);
    for (let i = 0; i < 20; i += 2) {
      ctx.fillStyle = PALETTE.roofDark;
      ctx.fillRect(cx - 50 + i * 2, y + 28 - i, 100 - i * 4, 3);
    }
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 8, y + 32, 16, 12);
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(cx - 6, y + 34, 12, 8);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 2, y + 35, 4, 6);

    // Colonial plaster & stone facade
    const wallY = y + roofH;
    const wallH = h - roofH;
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, wallY, w - 8, wallH);
    ctx.fillStyle = '#B8A992';
    ctx.fillRect(x + 8, wallY + 2, w - 16, wallH - 12);
    ctx.fillStyle = '#9E907C';
    ctx.fillRect(x + 8, wallY + 2, w - 16, 6);

    // Four colonial stone columns framing the entrance
    const colXs = [cx - 46, cx - 26, cx + 18, cx + 38];
    for (const colX of colXs) {
      ctx.fillStyle = PALETTE.stoneDark;
      ctx.fillRect(colX, wallY + 2, 10, wallH - 10);
      ctx.fillStyle = PALETTE.uiText;
      ctx.fillRect(colX + 2, wallY + 4, 6, wallH - 14);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(colX - 1, wallY + 2, 12, 3);
    }

    // Lit arched municipal windows
    this.drawLitWindow(ctx, x + 22, wallY + 14, 28, 28, flicker);
    this.drawLitWindow(ctx, x + w - 50, wallY + 14, 28, 28, flicker);

    // Double Civic Doors
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 16, wallY + 18, 32, 46);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(cx - 13, wallY + 21, 26, 42);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 1, wallY + 21, 2, 42);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 5, wallY + 42, 2, 4);
    ctx.fillRect(cx + 3, wallY + 42, 2, 4);

    // Stone steps
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(cx - 48, y + h - 12, 96, 12);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(cx - 46, y + h - 10, 92, 4);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(cx - 48, y + h - 5, 96, 4);
  }

  private drawNoticeBoard(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const boardImg = this.assets.getImage('propQuadroAvisos');
    if (boardImg && boardImg.naturalWidth > 0) {
      const cx = Math.round(x + 18);
      const baseY = Math.round(y + 33);
      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 38, 0.34)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY, 18, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const crop = this.getCroppedBounds('propQuadroAvisos', boardImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawH = 44;
      const drawW = Math.min(50, Math.round(drawH * aspect));
      AssetManager.drawCrisp(
        ctx,
        boardImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(cx - drawW * 0.5),
        Math.round(baseY - drawH + 2),
        drawW,
        drawH
      );
      return;
    }
    ctx.fillStyle = 'rgba(27, 42, 56, 0.4)';
    ctx.fillRect(x + 3, y + 28, 30, 6);

    // Wooden legs
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 5, y + 18, 5, 14);
    ctx.fillRect(x + 26, y + 18, 5, 14);

    // Shingled little rain hood
    ctx.fillStyle = PALETTE.roofDark;
    ctx.fillRect(x, y, 36, 6);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 2, y + 1, 32, 4);

    // Cork board & frame
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 2, y + 6, 32, 18);
    ctx.fillStyle = PALETTE.soilLight;
    ctx.fillRect(x + 4, y + 8, 28, 14);

    // Pinned parchment decrees
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 6, y + 10, 8, 9);
    ctx.fillRect(x + 16, y + 9, 7, 8);
    ctx.fillRect(x + 24, y + 12, 6, 8);
    // Red wax seal & ink scribbles
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + 9, y + 16, 2, 2);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 19, y + 10, 2, 2);
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 7, y + 12, 5, 1);
    ctx.fillRect(x + 7, y + 14, 4, 1);
    ctx.fillRect(x + 17, y + 13, 5, 1);
  }

  private drawClockTower(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    minutes: number,
    time: number
  ): void {
    const cx = x + w * 0.5;
    const isReformed = (this.currentBuildingLevels?.clock_tower ?? 1) >= 2;
    const towerImg =
      (isReformed ? this.assets.getImage('buildingClockTowerReformed') : null) ??
      this.assets.getImage('buildingClockTower');
    if (towerImg) {
      const drawW = Math.round(w + (isReformed ? 28 : 18));
      const drawH = Math.round(h + (isReformed ? 36 : 26));
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(y + h + 2 - drawH);
      ctx.save();
      this.configureSpriteSmoothing(ctx, towerImg.naturalWidth, drawW);
      ctx.drawImage(
        towerImg,
        0,
        0,
        towerImg.naturalWidth,
        towerImg.naturalHeight,
        drawX,
        drawY,
        drawW,
        drawH
      );
      ctx.restore();
      // Warm gentle lantern pulse on the clock face (richer gilded glow when Lv. 2 Reformed)
      const glow = (isReformed ? 0.20 : 0.14) + 0.06 * Math.sin(time * 2.0);
      ctx.fillStyle = isReformed
        ? `rgba(255, 214, 110, ${glow.toFixed(3)})`
        : `rgba(232, 168, 73, ${glow.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, y + h * 0.36, isReformed ? 20 : 17, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Slight gothic crooked lean on upper tiers (+3px to the right)
    const lean = 3;

    // Broad stone base plinth
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(cx - 42, y + h - 54, 84, 52);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(cx - 38, y + h - 50, 76, 46);
    // Arched stone doorway at tower base
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 12, y + h - 34, 24, 30);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 10, y + h - 32, 20, 28);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 1, y + h - 22, 2, 4);

    // Mid stone shaft (slightly leaning)
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(cx - 32 + 1, y + 52, 64, h - 102);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(cx - 28 + 1, y + 54, 56, h - 106);
    // Masonry stone highlights & creeping moss ivy
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(cx - 24, y + 92, 12, 6);
    ctx.fillRect(cx + 8, y + 106, 14, 6);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(cx - 28, y + 114, 10, 18);
    ctx.fillRect(cx + 20, y + 84, 8, 22);

    // Belfry clock chamber (crooked +lean)
    const faceCx = cx + lean;
    const faceCy = y + 60;
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(faceCx - 30, y + 32, 60, 52);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(faceCx - 26, y + 36, 52, 44);

    // Glowing Clock Dial (#E8A849 / #EFE4CE)
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(faceCx - 17, faceCy - 17, 34, 34);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(faceCx - 15, faceCy - 15, 30, 30);
    const dialGlow = Math.sin(time * 1.6) > 0 ? '#FFF0B8' : PALETTE.uiText;
    ctx.fillStyle = dialGlow;
    ctx.fillRect(faceCx - 12, faceCy - 12, 24, 24);

    // Hour tick marks
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(faceCx - 1, faceCy - 13, 2, 3);
    ctx.fillRect(faceCx - 1, faceCy + 10, 2, 3);
    ctx.fillRect(faceCx - 13, faceCy - 1, 3, 2);
    ctx.fillRect(faceCx + 10, faceCy - 1, 3, 2);

    // Real-time animated clock hands synced to in-game minutes!
    const hourAngle = (((minutes / 60) % 12) / 12) * Math.PI * 2 - Math.PI * 0.5;
    const minAngle = ((minutes % 60) / 60) * Math.PI * 2 - Math.PI * 0.5;
    ctx.strokeStyle = PALETTE.uiBg;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(faceCx, faceCy);
    ctx.lineTo(
      Math.round(faceCx + Math.cos(hourAngle) * 7),
      Math.round(faceCy + Math.sin(hourAngle) * 7)
    );
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(faceCx, faceCy);
    ctx.lineTo(
      Math.round(faceCx + Math.cos(minAngle) * 11),
      Math.round(faceCy + Math.sin(minAngle) * 11)
    );
    ctx.stroke();

    // Crooked gothic terracotta spire roof
    for (let i = 0; i < 34; i += 2) {
      const halfW = Math.max(2, 34 - i);
      const tilt = Math.round((i / 34) * 4);
      ctx.fillStyle = i < 6 ? PALETTE.roofShadow : i % 6 === 0 ? PALETTE.roofDark : PALETTE.roof;
      ctx.fillRect(faceCx - halfW + tilt, y + 32 - i, halfW * 2, 3);
    }
    // Wrought-iron weathervane finial
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(faceCx + 3, y - 10, 2, 12);
    ctx.fillRect(faceCx - 1, y - 6, 10, 2);
  }

  private drawGazebo(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    const cx = x + w * 0.5;
    const baseY = y + h - 46;

    const isReformed = (this.currentBuildingLevels?.bandstand ?? 1) >= 2;
    const gazeboImg =
      (isReformed ? this.assets.getImage('buildingBandstandReformed') : null) ??
      this.assets.getImage('buildingGazebo');
    if (gazeboImg) {
      const drawW = Math.round(w + (isReformed ? 28 : 18));
      const drawH = Math.round(h + (isReformed ? 26 : 16));
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(y + h + 2 - drawH);
      ctx.save();
      this.configureSpriteSmoothing(ctx, gazeboImg.naturalWidth, drawW);
      ctx.drawImage(
        gazeboImg,
        0,
        0,
        gazeboImg.naturalWidth,
        gazeboImg.naturalHeight,
        drawX,
        drawY,
        drawW,
        drawH
      );
      ctx.restore();
      return;
    }

    // Octagonal stone dais floor
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 12, baseY + 8, w - 24, 36);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 16, baseY + 10, w - 32, 30);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 20, baseY + 12, w - 40, 22);
    // Decorative Civic Gold center floor mosaic
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 8, baseY + 19, 16, 8);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(cx - 5, baseY + 21, 10, 4);

    // Front steps & low wrought-iron railings
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 16, baseY + 26, 28, 3);
    ctx.fillRect(x + w - 44, baseY + 26, 28, 3);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(cx - 18, baseY + 34, 36, 10);

    // Timber gazebo pillars
    const pillarXs = [x + 18, x + 44, x + w - 50, x + w - 24];
    for (const px of pillarXs) {
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(px, y + 48, 6, 54);
      ctx.fillStyle = PALETTE.woodPlank;
      ctx.fillRect(px + 1, y + 48, 4, 52);
    }

    // Terracotta pagoda/cupola roof (#A65238)
    for (let i = 0; i < 40; i += 2) {
      const halfW = Math.max(4, 58 - Math.floor(i * 1.35));
      ctx.fillStyle = i < 4 ? PALETTE.roofShadow : i % 8 === 0 ? PALETTE.roofDark : PALETTE.roof;
      ctx.fillRect(cx - halfW, y + 50 - i, halfW * 2, 3);
    }
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 2, y + 4, 4, 9);
    ctx.fillRect(cx - 4, y + 8, 8, 2);

    // Lush cascading moss-green ivy (#3E6B48) draping over the cupola eaves & pillars!
    const ivyVines = [
      { vx: x + 16, vy: y + 46, len: 34 },
      { vx: x + 32, vy: y + 48, len: 18 },
      { vx: x + 46, vy: y + 48, len: 24 },
      { vx: x + w - 52, vy: y + 48, len: 22 },
      { vx: x + w - 26, vy: y + 46, len: 36 },
    ];
    for (const v of ivyVines) {
      ctx.fillStyle = PALETTE.grassDeep;
      ctx.fillRect(v.vx - 1, v.vy, 9, v.len);
      ctx.fillStyle = PALETTE.grass;
      ctx.fillRect(v.vx, v.vy + 1, 7, v.len - 2);
      ctx.fillStyle = PALETTE.grassLight;
      ctx.fillRect(v.vx + 1, v.vy + 3, 3, 4);
      ctx.fillRect(v.vx + 3, v.vy + 11, 3, 4);
    }
    // Roof ivy tufts
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(cx - 38, y + 36, 16, 10);
    ctx.fillRect(cx + 18, y + 32, 18, 12);
    ctx.fillStyle = PALETTE.grassLight;
    ctx.fillRect(cx - 34, y + 38, 6, 4);
    ctx.fillRect(cx + 22, y + 35, 7, 4);
  }

  private drawBakery(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    time: number,
    restored = false
  ): void {
    const h = 4 * WORLD.TILE_SIZE; // 128
    const cx = x + w * 0.5;
    const flicker = 0.92 + 0.08 * Math.sin(time * 3.4);

    const shopLvl = this.currentBuildingLevels?.village_shops ?? 1;
    const bakeryImg = this.getEvolvedBuildingImage('buildingBakery', shopLvl);
    if (bakeryImg) {
      const drawW = 192;
      const drawH = 192;
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(y + h + 8 - drawH);
      this.drawBuildingAsset(ctx, bakeryImg, drawX, drawY, drawW, drawH);
      if (restored) {
        // Warm golden restored-bakery garland lanterns
        for (const lx of [drawX + 34, drawX + 96, drawX + 158]) {
          ctx.fillStyle = flicker > 0.94 ? PALETTE.lampCore : PALETTE.lamp;
          ctx.fillRect(lx - 2, drawY + 94, 4, 4);
        }
      }
      return;
    }

    // Stone oven chimney on right roof
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + w - 42, y - 16, 22, 36);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + w - 40, y - 14, 18, 32);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + w - 44, y - 18, 26, 5);

    // Warm terracotta shingled bakery roof (#A65238)
    const roofH = 56;
    ctx.fillStyle = PALETTE.roofShadow;
    ctx.fillRect(x - 4, y + 6, w + 8, roofH - 2);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x - 2, y + 4, w + 4, roofH - 6);
    ctx.fillStyle = PALETTE.roofLight;
    ctx.fillRect(x + 4, y + 2, w - 8, 8);
    for (let sy = y + 12; sy < y + roofH; sy += 8) {
      ctx.fillStyle = PALETTE.roofDark;
      ctx.fillRect(x - 2, sy, w + 4, 2);
    }

    // Hanging Bread Signboard above eaves
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 30, y + 28, 60, 22);
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(cx - 28, y + 30, 56, 18);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 27, y + 31, 54, 1);
    ctx.fillRect(cx - 27, y + 46, 54, 1);
    // Golden loaf emblem on signboard
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(cx - 12, y + 35, 24, 8);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(cx - 8, y + 36, 14, 3);
    ctx.fillStyle = PALETTE.roofDark;
    ctx.fillRect(cx - 6, y + 36, 2, 5);
    ctx.fillRect(cx + 2, y + 36, 2, 5);

    // Half-timbered warm cream plaster bakery walls
    const wallY = y + roofH;
    const wallH = h - roofH;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, wallY, w - 8, wallH);
    ctx.fillStyle = restored ? '#E6D6BA' : '#D9C7A8';
    ctx.fillRect(x + 8, wallY + 2, w - 16, wallH - 12);

    // Dark oak timber beams
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 6, wallY, 6, wallH - 8);
    ctx.fillRect(x + w - 12, wallY, 6, wallH - 8);
    ctx.fillRect(cx - 22, wallY, 5, wallH - 8);
    ctx.fillRect(cx + 17, wallY, 5, wallH - 8);

    // Striped Bakery Awning (Renewed festive Crimson & Civic Gold trim when Restored!)
    for (let ax = x + 12; ax < x + w - 16; ax += 12) {
      const even = ((ax - x) / 12) % 2 === 0;
      ctx.fillStyle = restored
        ? even
          ? PALETTE.crimson
          : PALETTE.uiGold
        : even
        ? PALETTE.roof
        : PALETTE.uiText;
      ctx.fillRect(ax, wallY + 2, 12, restored ? 12 : 10);
      ctx.fillStyle = restored ? PALETTE.uiText : PALETTE.roofShadow;
      ctx.fillRect(ax, wallY + (restored ? 14 : 12), 12, 2);
    }

    // Extra glowing golden string lights along restored bakery eaves!
    if (restored) {
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(x + 10, wallY + 1, w - 20, 1);
      for (let lx = x + 16; lx < x + w - 16; lx += 18) {
        const twinkle = Math.sin(time * 4.2 + lx) > -0.2;
        ctx.fillStyle = PALETTE.lamp;
        ctx.fillRect(lx, wallY + 2, 4, 4);
        ctx.fillStyle = twinkle ? PALETTE.lampCore : PALETTE.uiGold;
        ctx.fillRect(lx + 1, wallY + 3, 2, 2);
      }
    }

    // Large glowing golden bakery display windows (#E8A849) with loaves visible inside!
    const winW = w >= 220 ? 46 : 38;
    this.drawLitWindow(ctx, x + 18, wallY + 18, winW, 30, flicker);
    this.drawLitWindow(ctx, x + w - 18 - winW, wallY + 18, winW, 30, flicker);
    // Mini loaves on display shelf
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 24, wallY + 38, 10, 6);
    ctx.fillRect(x + 38, wallY + 38, 10, 6);
    ctx.fillRect(x + w - 18 - winW + 6, wallY + 38, 10, 6);
    ctx.fillRect(x + w - 18 - winW + 20, wallY + 38, 10, 6);

    // Stage 07 Restored Bakery: Blooming flower boxes under both windows!
    if (restored) {
      const boxXs = [x + 16, x + w - 20 - winW];
      for (const bx of boxXs) {
        ctx.fillStyle = PALETTE.woodDark;
        ctx.fillRect(bx, wallY + 49, winW + 4, 9);
        ctx.fillStyle = PALETTE.roof;
        ctx.fillRect(bx + 2, wallY + 51, winW, 6);
        ctx.fillStyle = PALETTE.grass;
        ctx.fillRect(bx + 2, wallY + 46, winW, 5);
        // Colorful cozy-gothic blooms (gold, cream, crimson)
        ctx.fillStyle = PALETTE.uiGold;
        ctx.fillRect(bx + 5, wallY + 45, 3, 3);
        ctx.fillRect(bx + winW - 8, wallY + 46, 3, 3);
        ctx.fillStyle = PALETTE.uiText;
        ctx.fillRect(bx + 14, wallY + 44, 3, 3);
        ctx.fillStyle = PALETTE.crimson;
        ctx.fillRect(bx + 23, wallY + 45, 3, 3);
      }
    }

    // Bakery Door
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 14, wallY + 20, 28, 44);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(cx - 11, wallY + 23, 22, 40);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(cx - 7, wallY + 26, 14, 14);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(cx - 5, wallY + 28, 6, 6);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx + 6, wallY + 45, 3, 3);

    // Stone plinth
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + h - 10, w - 8, 10);
    ctx.fillStyle = PALETTE.stone;
    for (let sx = x + 6; sx < x + w - 10; sx += 16) {
      ctx.fillRect(sx, y + h - 8, 12, 6);
    }
  }

  private drawBakeryCounter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    time: number
  ): void {
    const counterImg = this.assets.getImage('furnitureShopCounter');
    if (counterImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 2, y + 26, w - 4, 2);
      AssetManager.drawCrisp(
        ctx,
        counterImg,
        0,
        0,
        counterImg.naturalWidth,
        counterImg.naturalHeight,
        Math.round(x - 2),
        Math.round(y - 10),
        Math.round(w + 4),
        38
      );
      // Warm freshly baked bread aroma wisps
      const steamY = Math.round(y - 6 - ((time * 8) % 6));
      ctx.fillStyle = 'rgba(239, 228, 206, 0.58)';
      ctx.fillRect(x + Math.round(w * 0.65), steamY, 2, 2);
      ctx.fillRect(x + Math.round(w * 0.78), steamY - 2, 2, 2);
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.36)';
    ctx.fillRect(x + 2, y + 26, w - 4, 2);

    // Wooden market stall counter
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 6, w, 18);
    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(x + 2, y + 12, w - 4, 10);
    // Warm cream cloth drape & Civic Gold trim
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 2, y + 6, w - 4, 6);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 2, y + 11, w - 4, 2);

    // Seed pouches on left side of counter
    const pouchColors = [PALETTE.rune, PALETTE.uiGold, '#8C9BA8', PALETTE.roof];
    for (let i = 0; i < pouchColors.length; i++) {
      const px = x + 6 + i * 10;
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(px, y + 1, 8, 7);
      ctx.fillStyle = PALETTE.uiText;
      ctx.fillRect(px + 1, y + 2, 6, 5);
      ctx.fillStyle = pouchColors[i];
      ctx.fillRect(px + 2, y + 3, 4, 3);
    }

    // Warm freshly baked Clara's Herbal Bread loaves on right side
    ctx.fillStyle = PALETTE.roofDark;
    ctx.fillRect(x + 50, y, 14, 8);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 51, y + 1, 12, 6);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(x + 53, y + 2, 6, 2);

    ctx.fillStyle = PALETTE.roofDark;
    ctx.fillRect(x + 67, y + 1, 12, 7);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 68, y + 2, 10, 5);

    // Subtle rising bread steam
    const steamY = Math.round(y - 3 - ((time * 8) % 6));
    ctx.fillStyle = 'rgba(239, 228, 206, 0.55)';
    ctx.fillRect(x + 56, steamY, 2, 2);
    ctx.fillRect(x + 72, steamY - 2, 2, 2);
  }

  private drawFennelPlanter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    t: number
  ): void {
    const sway = Math.round(Math.sin(t * 2.1) * 1);
    ctx.fillStyle = 'rgba(27, 42, 56, 0.38)';
    ctx.fillRect(x + 2, y + 20, 32, 6);

    // Wooden planter box
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 2, y + 11, 32, 12);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 4, y + 13, 28, 8);
    ctx.fillStyle = PALETTE.soilDark;
    ctx.fillRect(x + 4, y + 11, 28, 3);

    // Lush silvery-green ash-fennel stalks & umbels
    for (const ox of [8, 17, 26]) {
      ctx.fillStyle = PALETTE.grassDark;
      ctx.fillRect(x + ox - 2, y + 4, 5, 9);
      ctx.fillStyle = '#6C8478';
      ctx.fillRect(x + ox - 3 + sway, y + 1, 6, 7);
      ctx.fillStyle = PALETTE.hatGrayLight;
      ctx.fillRect(x + ox - 2 + sway, y - 1, 4, 3);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(x + ox - 1 + sway, y - 2, 2, 2);
    }
  }

  /**
   * Shared discreet progress bar (processing) or glowing Civic Gold (#D9B45B) collect bubble (ready)
   * rendered above active crafting benches.
   */
  private drawStationStatusOverlay(
    ctx: CanvasRenderingContext2D,
    cx: number,
    topY: number,
    time: number,
    station?: CraftingStationSnapshot
  ): void {
    if (!station || station.status === 'idle') return;

    if (station.status === 'processing') {
      const barW = 28;
      const bx = Math.round(cx - barW * 0.5);
      const by = Math.round(topY - 8);
      ctx.fillStyle = PALETTE.uiBg;
      ctx.fillRect(bx - 1, by - 1, barW + 2, 6);
      ctx.fillStyle = PALETTE.stoneDark;
      ctx.fillRect(bx, by, barW, 4);
      const fillW = Math.max(2, Math.round(barW * station.progress));
      ctx.fillStyle = PALETTE.lamp;
      ctx.fillRect(bx, by, fillW, 4);
      ctx.fillStyle = PALETTE.lampCore;
      ctx.fillRect(bx, by, fillW, 1);
      return;
    }

    // Ready to collect: glowing Civic Gold (#D9B45B) bobbing bubble!
    const bob = Math.round(Math.sin(time * 4.5) * 2);
    const bx = Math.round(cx - 9);
    const by = Math.round(topY - 19 + bob);
    const pulse = 0.65 + 0.35 * Math.sin(time * 5.2);

    ctx.fillStyle = `rgba(217, 180, 91, ${(0.35 * pulse).toFixed(2)})`;
    ctx.fillRect(bx - 2, by - 2, 22, 18);

    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(bx, by, 18, 14);
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(bx + 1, by + 1, 16, 12);
    // Tail triangle
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 2, by + 14, 4, 2);
    ctx.fillRect(cx - 1, by + 16, 2, 1);

    // Glowing sparkle / star emblem inside bubble
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(cx - 1, by + 3, 2, 8);
    ctx.fillRect(cx - 4, by + 6, 8, 2);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 2, by + 5, 4, 4);
  }

  private drawStoneMill(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    station?: CraftingStationSnapshot
  ): void {
    const busy = station?.status === 'processing';
    const cx = x + 18;

    const millImg = this.assets.getImage('furnitureMoinho');
    if (millImg) {
      AssetManager.drawCrisp(
        ctx,
        millImg,
        0,
        0,
        millImg.naturalWidth,
        millImg.naturalHeight,
        Math.round(x - 8),
        Math.round(y - 14),
        52,
        52
      );
      if (busy) {
        const puffY = Math.round(y - 4 - ((time * 12) % 8));
        ctx.fillStyle = 'rgba(239, 228, 206, 0.78)';
        ctx.fillRect(cx - 4, puffY, 3, 3);
        ctx.fillRect(cx + 3, puffY + 3, 2, 2);
      }
      this.drawStationStatusOverlay(ctx, cx, y - 4, time, station);
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.36)';
    ctx.fillRect(x + 4, y + 36, 28, 2);

    // Heavy timber & stone mill base
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, y + 18, 28, 18);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 6, y + 20, 24, 14);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 25, y + 24, 8, 10);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 26, y + 24, 6, 2);

    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 6, y + 8, 24, 14);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 8, y + 9, 20, 11);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 9, y + 10, 18, 4);

    const spin = busy ? Math.floor(time * 8) % 4 : 0;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 2, y + 4, 4, 10);
    ctx.fillStyle = PALETTE.uiGold;
    const armOffset = spin === 0 ? -7 : spin === 1 ? -2 : spin === 2 ? 3 : -2;
    ctx.fillRect(cx + armOffset, y + 5, 7, 3);

    if (busy) {
      const puffY = Math.round(y + 2 - ((time * 12) % 8));
      ctx.fillStyle = 'rgba(239, 228, 206, 0.72)';
      ctx.fillRect(cx - 4, puffY, 3, 3);
      ctx.fillRect(cx + 3, puffY + 3, 2, 2);
    }

    this.drawStationStatusOverlay(ctx, cx, y + 4, time, station);
  }

  private drawRusticOven(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    station?: CraftingStationSnapshot
  ): void {
    const busy = station?.status === 'processing';
    const cx = x + 19;

    const ovenImg = this.assets.getImage('furnitureForno');
    if (ovenImg) {
      AssetManager.drawCrisp(
        ctx,
        ovenImg,
        0,
        0,
        ovenImg.naturalWidth,
        ovenImg.naturalHeight,
        Math.round(x - 7),
        Math.round(y - 14),
        52,
        52
      );
      if (busy) {
        const pulse = 0.24 + 0.08 * Math.sin(time * 8);
        ctx.fillStyle = `rgba(255, 198, 96, ${pulse.toFixed(2)})`;
        ctx.fillRect(cx - 6, y + 16, 12, 8);
        for (let i = 0; i < 3; i++) {
          const phase = (time * 1.1 + i * 0.35) % 1;
          const sx = Math.round(cx + 6 + Math.sin(time * 2 + i) * 3);
          const sy = Math.round(y - 10 - phase * 14);
          ctx.fillStyle = `rgba(239, 228, 206, ${(0.55 * (1 - phase)).toFixed(2)})`;
          ctx.fillRect(sx, sy, 4, 4);
        }
      }
      this.drawStationStatusOverlay(ctx, cx, y - 4, time, station);
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.36)';
    ctx.fillRect(x + 4, y + 36, 30, 2);

    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 24, y, 8, 14);
    ctx.fillStyle = PALETTE.roofDark;
    ctx.fillRect(x + 25, y + 1, 6, 12);

    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + 20, 30, 16);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 6, y + 22, 26, 12);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 10, y + 27, 18, 6);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 12, y + 29, 5, 3);
    ctx.fillRect(x + 19, y + 29, 6, 3);

    ctx.fillStyle = PALETTE.roofShadow;
    ctx.fillRect(x + 5, y + 10, 28, 14);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 7, y + 8, 24, 14);
    ctx.fillStyle = PALETTE.roofLight;
    ctx.fillRect(x + 10, y + 6, 18, 5);

    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 6, y + 13, 12, 9);
    const emberBright = busy ? Math.sin(time * 9) > -0.2 : Math.sin(time * 3) > 0.3;
    ctx.fillStyle = busy ? PALETTE.lamp : PALETTE.roofDark;
    ctx.fillRect(cx - 4, y + 16, 8, 6);
    ctx.fillStyle = emberBright ? PALETTE.lampCore : PALETTE.lamp;
    ctx.fillRect(cx - 2, y + 17, 4, 4);

    if (busy) {
      for (let i = 0; i < 3; i++) {
        const phase = (time * 1.1 + i * 0.35) % 1;
        const sx = Math.round(x + 26 + Math.sin(time * 2 + i) * 3);
        const sy = Math.round(y - 2 - phase * 16);
        ctx.fillStyle = `rgba(239, 228, 206, ${(0.55 * (1 - phase)).toFixed(2)})`;
        ctx.fillRect(sx, sy, 4, 4);
      }
    }

    this.drawStationStatusOverlay(ctx, cx, y + 4, time, station);
  }

  private drawAlchemyBench(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    station?: CraftingStationSnapshot
  ): void {
    const busy = station?.status === 'processing';
    const cx = x + 20;

    const benchImg = this.assets.getImage('furnitureMesaAlquimica');
    if (benchImg) {
      AssetManager.drawCrisp(
        ctx,
        benchImg,
        0,
        0,
        benchImg.naturalWidth,
        benchImg.naturalHeight,
        Math.round(x - 8),
        Math.round(y - 16),
        56,
        48
      );
      if (busy) {
        for (let i = 0; i < 3; i++) {
          const phase = (time * 1.4 + i * 0.33) % 1;
          const bx = Math.round(cx + Math.sin(time * 4 + i * 2) * 4);
          const by = Math.round(y - 6 - phase * 13);
          ctx.fillStyle = `rgba(63, 224, 160, ${(0.8 * (1 - phase)).toFixed(2)})`;
          ctx.fillRect(bx, by, 3, 3);
        }
      }
      this.drawStationStatusOverlay(ctx, cx, y - 6, time, station);
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.36)';
    ctx.fillRect(x + 3, y + 30, 34, 2);

    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 3, y + 12, 34, 18);
    ctx.fillStyle = PALETTE.woodPlank;
    ctx.fillRect(x + 5, y + 13, 30, 6);
    ctx.fillStyle = PALETTE.soilDark;
    ctx.fillRect(x + 6, y + 20, 12, 8);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 7, y + 21, 5, 3);

    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 9, y + 5, 6, 9);
    ctx.fillStyle = PALETTE.rune;
    ctx.fillRect(x + 10, y + 8, 4, 5);

    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 22, y + 4, 8, 10);
    ctx.fillStyle = busy ? PALETTE.runeCore : PALETTE.grassLight;
    ctx.fillRect(x + 23, y + 7, 6, 6);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 24, y + 3, 4, 2);

    if (busy) {
      for (let i = 0; i < 3; i++) {
        const phase = (time * 1.4 + i * 0.33) % 1;
        const bx = Math.round(x + 24 + Math.sin(time * 4 + i * 2) * 3);
        const by = Math.round(y + 1 - phase * 13);
        ctx.fillStyle = `rgba(63, 224, 160, ${(0.8 * (1 - phase)).toFixed(2)})`;
        ctx.fillRect(bx, by, 3, 3);
      }
    }

    this.drawStationStatusOverlay(ctx, cx, y + 2, time, station);
  }

  /**
   * Stage 07: Helena's Forge Chimney & Scrap Pile in NE Cinzaverde Square (hiding Card #05 behind it).
   */
  private drawHelenaForge(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const shopLvl = this.currentBuildingLevels?.village_shops ?? 1;
    const forgeImg = this.getEvolvedBuildingImage('buildingWeaponsForge', shopLvl);
    if (forgeImg) {
      const cx = x + 34;
      const drawW = 114;
      const drawH = 114;
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(y + 46 - drawH);
      this.drawBuildingAsset(ctx, forgeImg, drawX, drawY, drawW, drawH);
      // Warm forge chimney smoke & ember flicker
      const phase = (time * 0.75) % 1;
      ctx.fillStyle = `rgba(232, 168, 73, ${(0.22 + 0.1 * Math.sin(time * 6)).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, y + 34, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(91, 88, 122, ${(0.45 * (1 - phase)).toFixed(2)})`;
      ctx.fillRect(Math.round(drawX + 26 + phase * 6), Math.round(drawY - 4 - phase * 14), 5, 4);
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.36)';
    ctx.fillRect(x + 4, y + 43, 44, 2);

    // Tall brick forge chimney on left
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y - 14, 18, 52);
    ctx.fillStyle = PALETTE.roofDark;
    ctx.fillRect(x + 6, y - 12, 14, 48);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 7, y - 8, 5, 4);
    ctx.fillRect(x + 13, y, 5, 4);
    ctx.fillRect(x + 7, y + 10, 6, 4);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 2, y - 16, 22, 4);

    // Glowing forge hearth box
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + 18, 24, 22);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(x + 8, y + 22, 14, 10);
    const ember = Math.sin(time * 5.2) > 0;
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 9, y + 26, 12, 5);
    ctx.fillStyle = ember ? PALETTE.lampCore : PALETTE.roofLight;
    ctx.fillRect(x + 11, y + 27, 6, 3);

    // Iron anvil + brass gear scrap pile on right
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 30, y + 28, 16, 10);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 28, y + 26, 18, 4);
    // Brass gears & metal scrap heap
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 32, y + 16, 16, 10);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 35, y + 18, 6, 6);
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 37, y + 20, 2, 2);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 42, y + 21, 5, 4);

    // Subtle rising forge smoke
    const phase = (time * 0.7) % 1;
    ctx.fillStyle = `rgba(91, 88, 122, ${(0.5 * (1 - phase)).toFixed(2)})`;
    ctx.fillRect(Math.round(x + 10 + phase * 6), Math.round(y - 20 - phase * 14), 6, 5);
  }

  /**
   * Stage 07 Civic Work 02: Experimental Mist Distillery in NE Cinzaverde Square.
   * Brass condenser + glass tubes glowing vividly in Emerald Mist (#3FE0A0).
   */
  private drawMistDistillery(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const pulse = 0.65 + 0.35 * Math.sin(time * 3.2);

    // Shadow
    ctx.fillStyle = 'rgba(27, 42, 56, 0.5)';
    ctx.fillRect(x + 3, y + 48, 48, 10);

    // Heavy iron & brass pedestal
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + 32, 46, 22);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 6, y + 34, 42, 18);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 6, y + 32, 42, 3);

    // Left brass boiler tank
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 8, y + 10, 18, 24);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 10, y + 12, 14, 20);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 12, y + 14, 5, 16);
    // Pressure dial
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(x + 14, y + 19, 6, 6);
    ctx.fillStyle = PALETTE.rune;
    ctx.fillRect(x + 16, y + 21, 2, 2);

    // Right glowing Emerald Mist glass condenser tubes (#3FE0A0)
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 30, y + 4, 16, 30);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(x + 32, y + 6, 12, 26);
    ctx.fillStyle = PALETTE.rune;
    ctx.fillRect(x + 33, y + 10, 10, 20);
    ctx.fillStyle = `rgba(166, 255, 224, ${(0.55 + 0.45 * pulse).toFixed(2)})`;
    ctx.fillRect(x + 35, y + 12, 5, 16);

    // Overhead brass conduit pipe connecting boiler -> condenser
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 15, y + 4, 22, 4);
    ctx.fillStyle = PALETTE.runeCore;
    const bubbleX = Math.round(x + 18 + ((time * 16) % 16));
    ctx.fillRect(bubbleX, y + 5, 3, 2);

    // Animated rising emerald mist bubbles above condenser
    for (let i = 0; i < 3; i++) {
      const p = (time * 1.2 + i * 0.34) % 1;
      const mx = Math.round(x + 36 + Math.sin(time * 3 + i) * 3);
      const my = Math.round(y + 2 - p * 14);
      ctx.fillStyle = `rgba(63, 224, 160, ${(0.85 * (1 - p)).toFixed(2)})`;
      ctx.fillRect(mx, my, 3, 3);
    }
  }

  private drawBartolomeu(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    if (this.drawNpcSheetSprite(ctx, 'bartolomeuSheet', 'bartolomeu', x, y, time, 0.8, npc)) {
      return;
    }

    const cx = x + 18;
    const breathe = Math.round(Math.sin(time * 2.0) * 0.6);

    // Shadow
    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - 11, y + 44, 22, 7);

    // Polished shoes
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 7, y + 41, 5, 5);
    ctx.fillRect(cx + 2, y + 41, 5, 5);

    // Pompous navy-slate tailored Mayor's frock coat + Civic Gold sash
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 10, y + 23 + breathe, 20, 19);
    ctx.fillStyle = '#2B3A4E';
    ctx.fillRect(cx - 9, y + 24 + breathe, 18, 17);
    // White cravat & waistcoat
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx - 3, y + 24 + breathe, 6, 8);
    // Diagonal Civic Gold mayoral sash (#D9B45B)
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 7, y + 24 + breathe, 3, 4);
    ctx.fillRect(cx - 4, y + 28 + breathe, 4, 4);
    ctx.fillRect(cx, y + 32 + breathe, 4, 4);
    ctx.fillRect(cx + 4, y + 35 + breathe, 3, 4);
    // Scroll / charter held in hand
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx + 8, y + 29 + breathe, 5, 8);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(cx + 10, y + 32 + breathe, 2, 2);

    // Head with dignified silver mustache & monocle
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 11 + breathe, 12, 12);
    ctx.fillStyle = PALETTE.skin;
    ctx.fillRect(cx - 5, y + 12 + breathe, 10, 10);
    // Silver hair temples & mustache
    ctx.fillStyle = '#C8CFD8';
    ctx.fillRect(cx - 6, y + 12 + breathe, 2, 5);
    ctx.fillRect(cx + 4, y + 12 + breathe, 2, 5);
    ctx.fillRect(cx - 4, y + 18 + breathe, 8, 2);
    // Eyes & gold monocle
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 3, y + 15 + breathe, 2, 2);
    ctx.fillRect(cx + 2, y + 15 + breathe, 2, 2);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx + 1, y + 14 + breathe, 4, 1);
    ctx.fillRect(cx + 1, y + 17 + breathe, 4, 1);

    // Tall navy-black Mayor's Bowler / Top Hat with gold ribbon
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 9, y + 9 + breathe, 18, 3);
    ctx.fillRect(cx - 6, y + 2 + breathe, 12, 8);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(cx - 5, y + 3 + breathe, 10, 6);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 6, y + 7 + breathe, 12, 2);
  }

  private drawClara(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    if (this.drawNpcSheetSprite(ctx, 'claraSheet', 'clara', x, y, time, 1.4, npc)) {
      return;
    }

    const cx = x + 18;
    const bob = Math.round(Math.sin(time * 2.3 + 1) * 0.6);

    // Shadow
    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - 11, y + 44, 22, 7);

    // Boots
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 41, 4, 5);
    ctx.fillRect(cx + 2, y + 41, 4, 5);

    // Warm burgundy-terracotta baker's dress & flour-dusted cream apron
    ctx.fillStyle = PALETTE.roofShadow;
    ctx.fillRect(cx - 10, y + 23 + bob, 20, 19);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(cx - 9, y + 24 + bob, 18, 17);
    // Cozy cream apron (#EFE4CE)
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx - 6, y + 26 + bob, 12, 15);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 7, y + 29 + bob, 14, 2);
    // Warm golden shawl collar
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(cx - 8, y + 22 + bob, 16, 4);

    // Smiling head & auburn/chestnut hair bun
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 10 + bob, 12, 12);
    ctx.fillStyle = PALETTE.skin;
    ctx.fillRect(cx - 5, y + 12 + bob, 10, 9);
    // Rosy cheeks
    ctx.fillStyle = '#D98673';
    ctx.fillRect(cx - 4, y + 17 + bob, 2, 1);
    ctx.fillRect(cx + 2, y + 17 + bob, 2, 1);
    // Kind dark eyes
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 3, y + 15 + bob, 2, 2);
    ctx.fillRect(cx + 1, y + 15 + bob, 2, 2);
    // Warm chestnut hair & neat baker's cap / bun
    ctx.fillStyle = '#5E3829';
    ctx.fillRect(cx - 6, y + 9 + bob, 12, 4);
    ctx.fillRect(cx - 7, y + 12 + bob, 2, 6);
    ctx.fillRect(cx + 5, y + 12 + bob, 2, 6);
    // Cream baker's kerchief cap
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx - 5, y + 5 + bob, 10, 5);
    ctx.fillStyle = PALETTE.roofLight;
    ctx.fillRect(cx - 5, y + 9 + bob, 10, 1);
  }

  private drawHelena(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    if (this.drawNpcSheetSprite(ctx, 'helenaSheet', 'helena', x, y, time, 2.0, npc)) {
      return;
    }

    const cx = x + 18;
    const bob = Math.round(Math.sin(time * 2.1 + 0.4) * 0.6);

    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - 11, y + 44, 22, 7);

    // Heavy iron-toed boots
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 7, y + 41, 5, 5);
    ctx.fillRect(cx + 2, y + 41, 5, 5);

    // Blacksmith leather apron over charcoal tunic
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 10, y + 22 + bob, 20, 20);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(cx - 9, y + 23 + bob, 18, 17);
    ctx.fillStyle = PALETTE.soilDark;
    ctx.fillRect(cx - 6, y + 24 + bob, 12, 16);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 7, y + 30 + bob, 14, 2);
    // Forge hammer slung at belt
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(cx + 8, y + 28 + bob, 2, 10);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(cx + 6, y + 26 + bob, 6, 4);

    // Head & tied-back fiery auburn hair
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 10 + bob, 12, 12);
    ctx.fillStyle = '#E5B994';
    ctx.fillRect(cx - 5, y + 12 + bob, 10, 9);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 3, y + 15 + bob, 2, 2);
    ctx.fillRect(cx + 1, y + 15 + bob, 2, 2);
    ctx.fillStyle = '#8C3825';
    ctx.fillRect(cx - 6, y + 8 + bob, 12, 5);
    ctx.fillRect(cx - 7, y + 11 + bob, 2, 7);
    ctx.fillRect(cx + 5, y + 11 + bob, 2, 7);
    // Forging bandana (#9E2A2B)
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(cx - 6, y + 10 + bob, 12, 2);
  }

  private drawSilas(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    if (this.drawNpcSheetSprite(ctx, 'silasSheet', 'silas', x, y, time, 2.6, npc)) {
      return;
    }

    const cx = x + 18;
    const bob = Math.round(Math.sin(time * 1.9 + 1.5) * 0.6);

    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - 10, y + 44, 20, 7);

    // Tall dark boots
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 6, y + 41, 4, 5);
    ctx.fillRect(cx + 2, y + 41, 4, 5);

    // Long apothecary teal-slate coat + emerald vial sash
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 9, y + 22 + bob, 18, 20);
    ctx.fillStyle = '#263B3D';
    ctx.fillRect(cx - 8, y + 23 + bob, 16, 18);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx - 2, y + 23 + bob, 4, 8);
    // Glowing green alchemical vial at waist
    ctx.fillStyle = PALETTE.rune;
    ctx.fillRect(cx + 5, y + 31 + bob, 3, 5);
    ctx.fillStyle = PALETTE.runeCore;
    ctx.fillRect(cx + 6, y + 32 + bob, 1, 2);

    // Pale scholar face, spectacles & silver-streaked dark hair
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 6, y + 10 + bob, 12, 12);
    ctx.fillStyle = '#F2D2B6';
    ctx.fillRect(cx - 5, y + 12 + bob, 10, 9);
    // Brass spectacles
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 4, y + 14 + bob, 4, 3);
    ctx.fillRect(cx + 1, y + 14 + bob, 4, 3);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 3, y + 15 + bob, 2, 1);
    ctx.fillRect(cx + 2, y + 15 + bob, 2, 1);
    // Neat hair with silver temple
    ctx.fillStyle = '#2B2B36';
    ctx.fillRect(cx - 6, y + 8 + bob, 12, 5);
    ctx.fillStyle = '#C8CFD8';
    ctx.fillRect(cx - 6, y + 11 + bob, 2, 3);
  }

  private drawLivia(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    if (this.drawNpcSheetSprite(ctx, 'liviaSheet', 'livia', x, y, time, 3.2, npc)) {
      return;
    }

    const cx = x + 18;
    const bob = Math.round(Math.sin(time * 2.0 + 2.2) * 0.5);

    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - 10, y + 44, 20, 7);

    // Chapel Keeper robe in midnight slate + cream & gold stole
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 9, y + 22 + bob, 18, 23);
    ctx.fillStyle = '#2A3347';
    ctx.fillRect(cx - 8, y + 23 + bob, 16, 21);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx - 3, y + 23 + bob, 6, 18);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 1, y + 25 + bob, 2, 14);
    ctx.fillRect(cx - 4, y + 28 + bob, 8, 2);

    // Head with soft veil & serene expression
    ctx.fillStyle = '#2A3347';
    ctx.fillRect(cx - 7, y + 8 + bob, 14, 15);
    ctx.fillStyle = '#F2D2B6';
    ctx.fillRect(cx - 5, y + 12 + bob, 10, 9);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 3, y + 15 + bob, 2, 2);
    ctx.fillRect(cx + 1, y + 15 + bob, 2, 2);
    // White veil trim & ivy flower clip
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx - 6, y + 9 + bob, 12, 3);
    ctx.fillStyle = PALETTE.grassLight;
    ctx.fillRect(cx + 4, y + 10 + bob, 3, 3);
  }

  private drawCamila(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    if (this.drawNpcSheetSprite(ctx, 'camilaSheet', 'camila', x, y, time, 3.8, npc)) {
      return;
    }

    const cx = x + 18;
    const bob = Math.round(Math.sin(time * 2.8 + 0.9) * 0.7);

    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - 10, y + 44, 20, 7);

    // Agile training boots
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 40, 4, 6);
    ctx.fillRect(cx + 2, y + 40, 4, 6);

    // Academy crimson-emerald tunic & golden shoulder cape
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 9, y + 22 + bob, 18, 18);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(cx - 8, y + 23 + bob, 16, 16);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx - 4, y + 24 + bob, 8, 9);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 8, y + 32 + bob, 16, 2);
    // Practice foil hilt at left hip
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 10, y + 30 + bob, 3, 5);

    // Head with energetic dark ponytail & warm olive skin
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 10 + bob, 12, 12);
    ctx.fillStyle = '#C9966E';
    ctx.fillRect(cx - 5, y + 12 + bob, 10, 9);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 3, y + 15 + bob, 2, 2);
    ctx.fillRect(cx + 1, y + 15 + bob, 2, 2);
    ctx.fillStyle = '#1D1A21';
    ctx.fillRect(cx - 6, y + 8 + bob, 12, 5);
    ctx.fillRect(cx + 5, y + 10 + bob, 4, 9);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx + 5, y + 11 + bob, 2, 2);
  }

  private drawMateus(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    if (this.drawNpcSheetSprite(ctx, 'mateusSheet', 'mateus', x, y, time, 4.4, npc)) {
      return;
    }

    const cx = x + 18;
    const bob = Math.round(Math.sin(time * 2.2 + 3.1) * 0.6);

    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - 11, y + 44, 22, 7);

    // Dock boots
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 7, y + 41, 5, 5);
    ctx.fillRect(cx + 2, y + 41, 5, 5);

    // Sea-weathered navy pea coat & cream knit sweater
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 10, y + 22 + bob, 20, 19);
    ctx.fillStyle = '#294054';
    ctx.fillRect(cx - 9, y + 23 + bob, 18, 17);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(cx - 4, y + 23 + bob, 8, 11);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(cx - 9, y + 22 + bob, 18, 3);
    // Rope coil at belt
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 10, y + 32 + bob, 4, 6);

    // Head with warm deep skin tone, friendly smile & knit sailor beanie
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 10 + bob, 12, 12);
    ctx.fillStyle = '#8C5B3E';
    ctx.fillRect(cx - 5, y + 12 + bob, 10, 9);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 3, y + 15 + bob, 2, 2);
    ctx.fillRect(cx + 1, y + 15 + bob, 2, 2);
    // Knit dock beanie (#A65238)
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(cx - 6, y + 7 + bob, 12, 5);
    ctx.fillStyle = PALETTE.roofLight;
    ctx.fillRect(cx - 6, y + 10 + bob, 12, 2);
  }

  // ===== STAGE 08B — CHURCH SQUARE, SHOPS, GYM, HOUSE INTERIOR & 8 NEW NPCS =====

  private drawChapel(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    isTwilightOrNight: boolean,
    time: number
  ): void {
    const civicLvl = this.currentBuildingLevels?.civic_buildings ?? 1;
    const churchImg = this.getEvolvedBuildingImage('buildingChurch', civicLvl);
    if (churchImg) {
      const drawW = 208;
      const drawH = 208;
      const drawX = Math.round(x + (w - drawW) * 0.5);
      const drawY = Math.round(y + h + 6 - drawH);
      this.drawBuildingAsset(ctx, churchImg, drawX, drawY, drawW, drawH);
      if (isTwilightOrNight) {
        const glow = 0.22 + 0.08 * Math.sin(time * 2.4);
        const grad = ctx.createRadialGradient(
          x + w * 0.5,
          drawY + 124,
          10,
          x + w * 0.5,
          drawY + 124,
          72
        );
        grad.addColorStop(0, `rgba(232, 168, 73, ${glow.toFixed(2)})`);
        grad.addColorStop(1, 'rgba(232, 168, 73, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x + w * 0.5 - 72, drawY + 52, 144, 144);
      }
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.38)';
    ctx.fillRect(x + 8, y + h - 2, w - 16, 2);
    // Stone nave body
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 6, y + 54, w - 12, h - 56);
    ctx.fillStyle = '#434C5C';
    ctx.fillRect(x + 10, y + 58, w - 20, h - 64);
    // Masonry stone lines
    ctx.fillStyle = PALETTE.stoneDark;
    for (let row = 68; row < y + h - 14 - y; row += 12) {
      ctx.fillRect(x + 10, y + row, w - 20, 1);
    }
    // Steep Cozy-Gothic slate roof & gable
    ctx.fillStyle = '#252D3A';
    ctx.fillRect(x + 2, y + 36, w - 4, 24);
    ctx.fillStyle = '#313B4C';
    ctx.fillRect(x + 18, y + 18, w - 36, 22);
    ctx.fillStyle = '#3C475C';
    ctx.fillRect(x + 42, y + 6, w - 84, 16);
    // Roof gold trim & iron cross on peak
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w * 0.5 - 2, y - 8, 4, 18);
    ctx.fillRect(x + w * 0.5 - 7, y - 3, 14, 3);
    // Illuminated Stained-Glass Rose Window & Side Lancets (#E8A849 at night!)
    const glow = isTwilightOrNight ? 0.85 + 0.15 * Math.sin(time * 2.4) : 0.45;
    const glassMain = isTwilightOrNight ? PALETTE.lamp : '#8F7A4D';
    const glassCore = isTwilightOrNight ? PALETTE.lampCore : '#D9B45B';
    // Central Rose Window
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + w * 0.5 - 16, y + 64, 32, 32);
    ctx.fillStyle = glassMain;
    ctx.fillRect(x + w * 0.5 - 13, y + 67, 26, 26);
    ctx.fillStyle = glassCore;
    ctx.fillRect(x + w * 0.5 - 7, y + 73, 14, 14);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + w * 0.5 - 3, y + 77, 6, 6);
    // Side Stained-Glass Lancet Windows
    for (const ox of [26, w - 50]) {
      ctx.fillStyle = PALETTE.stoneDark;
      ctx.fillRect(x + ox, y + 76, 24, 48);
      ctx.fillStyle = glassMain;
      ctx.fillRect(x + ox + 3, y + 80, 18, 40);
      ctx.fillStyle = glassCore;
      ctx.fillRect(x + ox + 7, y + 86, 10, 26);
      ctx.fillStyle = PALETTE.stoneDark;
      ctx.fillRect(x + ox + 11, y + 80, 2, 40);
      ctx.fillRect(x + ox + 3, y + 100, 18, 2);
      if (isTwilightOrNight) {
        ctx.fillStyle = `rgba(232, 168, 73, ${(0.22 * glow).toFixed(2)})`;
        ctx.fillRect(x + ox - 2, y + 124, 28, 22);
      }
    }
    // Arched oak chapel double doors
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + w * 0.5 - 22, y + h - 52, 44, 50);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + w * 0.5 - 18, y + h - 48, 36, 46);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + w * 0.5 - 1, y + h - 48, 2, 46);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w * 0.5 - 6, y + h - 24, 3, 3);
    ctx.fillRect(x + w * 0.5 + 3, y + h - 24, 3, 3);
    // Climbing ivy accents
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 12, y + h - 36, 10, 30);
    ctx.fillRect(x + w - 22, y + h - 42, 10, 36);
  }

  private drawBellTower(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 6, y + 36, w - 12, h - 36);
    ctx.fillStyle = '#4A5363';
    ctx.fillRect(x + 10, y + 40, w - 20, h - 42);
    // Steep spire roof
    ctx.fillStyle = '#242C38';
    ctx.fillRect(x + 4, y + 26, w - 8, 14);
    ctx.fillRect(x + 12, y + 12, w - 24, 16);
    ctx.fillRect(x + 22, y + 2, w - 44, 12);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w * 0.5 - 1, y - 6, 2, 10);
    // Belfry opening & gently swinging bronze bell
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(x + 16, y + 48, w - 32, 34);
    const swing = Math.round(Math.sin(time * 1.4) * 2);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w * 0.5 - 8 + swing, y + 58, 16, 14);
    ctx.fillRect(x + w * 0.5 - 10 + swing, y + 70, 20, 4);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + w * 0.5 - 2 + swing, y + 74, 4, 4);
    // Stone base arch
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 18, y + h - 38, w - 36, 36);
  }

  private drawStoneBench(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const benchImg = this.assets.getImage('propBancoPraca');
    if (benchImg && benchImg.naturalWidth > 0) {
      AssetManager.drawCrisp(
        ctx,
        benchImg,
        0,
        0,
        benchImg.naturalWidth,
        benchImg.naturalHeight,
        Math.round(x - 2),
        Math.round(y - 8),
        68,
        38
      );
      return;
    }
    ctx.fillStyle = 'rgba(27, 42, 56, 0.4)';
    ctx.fillRect(x + 4, y + 22, 56, 7);
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 8, y + 14, 10, 12);
    ctx.fillRect(x + 46, y + 14, 10, 12);
    ctx.fillStyle = '#5C6575';
    ctx.fillRect(x + 2, y + 6, 60, 10);
    ctx.fillStyle = '#7D8799';
    ctx.fillRect(x + 4, y + 7, 56, 3);
    // Subtle moss corner
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 6, y + 14, 4, 3);
    ctx.fillRect(x + 52, y + 6, 5, 2);
  }

  private drawLilyPlanter(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + 16, 24, 14);
    ctx.fillStyle = '#596373';
    ctx.fillRect(x + 6, y + 18, 20, 10);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 7, y + 8, 18, 10);
    const sway = Math.round(Math.sin(t * 2.2) * 1);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 9 + sway, y + 4, 4, 5);
    ctx.fillRect(x + 18 + sway, y + 5, 4, 5);
    ctx.fillRect(x + 14 + sway, y + 2, 4, 5);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 10 + sway, y + 6, 2, 2);
    ctx.fillRect(x + 19 + sway, y + 7, 2, 2);
  }

  private drawChapelLectern(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    const lecternImg = this.assets.getImage('propAtrilManuscritos');
    if (lecternImg && lecternImg.naturalWidth > 0) {
      AssetManager.drawCrisp(
        ctx,
        lecternImg,
        0,
        0,
        lecternImg.naturalWidth,
        lecternImg.naturalHeight,
        Math.round(x - 4),
        Math.round(y - 6),
        40,
        48
      );
      const flick = Math.sin(time * 7.5) > 0 ? 0.34 : 0.22;
      ctx.fillStyle = `rgba(255, 224, 134, ${flick.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x + 16, y + 8, 9, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.fillStyle = 'rgba(27, 42, 56, 0.45)';
    ctx.fillRect(x + 6, y + 36, 20, 6);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 11, y + 18, 10, 20);
    ctx.fillRect(x + 7, y + 34, 18, 5);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 4, y + 8, 24, 12);
    // Open illuminated manuscript pages
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 6, y + 9, 9, 9);
    ctx.fillRect(x + 17, y + 9, 9, 9);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + 8, y + 11, 3, 3);
    // Tiny candle glow
    const flick = Math.sin(time * 8) > 0 ? PALETTE.lampCore : PALETTE.lamp;
    ctx.fillStyle = flick;
    ctx.fillRect(x + 25, y + 4, 3, 4);
  }

  private drawUrbanShopBuilding(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    awningColor: string,
    accentColor: string,
    kind: 'general' | 'furniture' | 'tailor' | 'beach'
  ): void {
    const assetKeyMap: Record<'general' | 'furniture' | 'tailor' | 'beach', AssetKey> = {
      general: 'buildingGeneralStore',
      furniture: 'buildingCarpenterShop',
      tailor: 'buildingTailorShop',
      beach: 'buildingBeachShack',
    };
    const shopLvl = this.currentBuildingLevels?.village_shops ?? 1;
    const shopImg = this.getEvolvedBuildingImage(assetKeyMap[kind], shopLvl);
    if (shopImg) {
      const drawW = Math.max(146, Math.round(w + 22));
      const drawH = Math.max(146, Math.round(h + 38));
      const drawX = Math.round(x + (w - drawW) * 0.5);
      const drawY = Math.round(y + h + 6 - drawH);
      this.drawBuildingAsset(ctx, shopImg, drawX, drawY, drawW, drawH);
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.38)';
    ctx.fillRect(x + 4, y + h - 2, w - 8, 2);
    // Timber-frame Cozy-Gothic wall
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, y + 26, w - 8, h - 28);
    ctx.fillStyle = kind === 'beach' ? '#364A59' : '#3E332E';
    ctx.fillRect(x + 8, y + 30, w - 16, h - 34);
    // Sloped roof
    ctx.fillStyle = '#242B36';
    ctx.fillRect(x, y + 6, w, 24);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 6, y + 10, w - 12, 16);
    // Striped shop awning
    ctx.fillStyle = awningColor;
    ctx.fillRect(x + 4, y + 34, w - 8, 14);
    for (let sx = x + 8; sx < x + w - 12; sx += 16) {
      ctx.fillStyle = accentColor;
      ctx.fillRect(sx, y + 34, 6, 14);
    }
    // Shop display window & door
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 14, y + 54, 38, 26);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(x + 18, y + 58, 30, 18);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + w - 44, y + 54, 28, h - 56);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + w - 40, y + 58, 20, h - 60);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w - 26, y + 76, 3, 3);
    // Hanging shop emblem sign
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(x + w * 0.5 - 14, y + 14, 28, 14);
    ctx.strokeStyle = PALETTE.uiGold;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + w * 0.5 - 13.5, y + 14.5, 27, 13);
    ctx.fillStyle = accentColor;
    if (kind === 'general') {
      ctx.fillRect(x + w * 0.5 - 5, y + 18, 10, 7);
    } else if (kind === 'furniture') {
      ctx.fillRect(x + w * 0.5 - 5, y + 17, 2, 9);
      ctx.fillRect(x + w * 0.5 - 5, y + 21, 10, 2);
      ctx.fillRect(x + w * 0.5 + 3, y + 21, 2, 5);
    } else if (kind === 'tailor') {
      ctx.fillRect(x + w * 0.5 - 6, y + 20, 12, 2);
      ctx.fillRect(x + w * 0.5 - 2, y + 17, 4, 8);
    } else {
      ctx.fillRect(x + w * 0.5 - 6, y + 22, 12, 2);
      ctx.fillRect(x + w * 0.5 + 2, y + 17, 2, 7);
    }
  }

  private drawGymBuilding(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const civicLvl = this.currentBuildingLevels?.civic_buildings ?? 1;
    const gymImg = this.getEvolvedBuildingImage('buildingGym', civicLvl);
    if (gymImg) {
      this.drawBuildingAsset(ctx, gymImg, x, y, w, h);
      // Warm doorway lantern shimmer
      const pulse = 0.14 + Math.sin(time * 2.6) * 0.04;
      ctx.fillStyle = `rgba(232, 168, 73, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5, y + h - 18, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Procedural Cozy-Gothic fallback for closed Academia Ferro & Vigor
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 12, y + 48, w - 24, h - 56);
    ctx.fillStyle = '#4B3A36';
    ctx.fillRect(x + 18, y + 54, w - 36, h - 64);
    ctx.fillStyle = '#242B36';
    ctx.fillRect(x + 6, y + 28, w - 12, 28);
    ctx.fillStyle = '#313B4C';
    ctx.fillRect(x + 20, y + 14, w - 40, 20);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + w * 0.5 - 26, y + 58, 52, 18);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w * 0.5 - 16, y + 65, 32, 4);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + w * 0.5 - 22, y + h - 62, 44, 54);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + w * 0.5 - 18, y + h - 58, 36, 48);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 30, y + 92, 26, 26);
    ctx.fillRect(x + w - 56, y + 92, 26, 26);
  }

  private drawGymWeights(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const rackImg = this.assets.getImage('furnitureRackHalteres');
    if (rackImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 6, y + 44, 84, 2);
      AssetManager.drawCrisp(
        ctx,
        rackImg,
        0,
        0,
        rackImg.naturalWidth,
        rackImg.naturalHeight,
        Math.round(x + 4),
        Math.round(y - 10),
        88,
        56
      );
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.36)';
    ctx.fillRect(x + 8, y + 42, 80, 2);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 12, y + 26, 72, 14);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + 18, y + 22, 60, 10);
    ctx.fillStyle = '#808A99';
    ctx.fillRect(x + 8, y + 12, 80, 4);
    ctx.fillStyle = '#242B36';
    ctx.fillRect(x + 10, y + 4, 10, 20);
    ctx.fillRect(x + 76, y + 4, 10, 20);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 20, y + 8, 4, 12);
    ctx.fillRect(x + 72, y + 8, 4, 12);
  }

  private drawGymMirror(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    const mirrorImg = this.assets.getImage('furnitureEspelhoChao');
    if (mirrorImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 10, y + 58, 44, 2);
      AssetManager.drawCrisp(
        ctx,
        mirrorImg,
        0,
        0,
        mirrorImg.naturalWidth,
        mirrorImg.naturalHeight,
        Math.round(x + 4),
        Math.round(y - 4),
        56,
        64
      );
      return;
    }

    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 6, y + 2, 52, 58);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 9, y + 5, 46, 52);
    ctx.fillStyle = '#6D889E';
    ctx.fillRect(x + 13, y + 9, 38, 44);
    const gleamX = x + 16 + Math.round((Math.sin(time * 2) * 0.5 + 0.5) * 16);
    ctx.fillStyle = '#CFE4F2';
    ctx.fillRect(gleamX, y + 12, 5, 36);
  }

  private drawGymRopes(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 10, y + 8, 12, 46);
    ctx.fillRect(x + 42, y + 8, 12, 46);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 12, y + 16, 40, 5);
    ctx.fillStyle = '#B8956A';
    ctx.fillRect(x + 14, y + 26, 36, 6);
    ctx.fillRect(x + 18, y + 34, 28, 6);
    ctx.fillRect(x + 12, y + 42, 40, 6);
    ctx.fillStyle = '#856643';
    ctx.fillRect(x + 16, y + 29, 32, 2);
    ctx.fillRect(x + 20, y + 37, 24, 2);
  }

  private drawHouseBed(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const bedImg = this.assets.getImage('furnitureBed');
    if (bedImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 2, y + 63, 60, 2);
      AssetManager.drawCrisp(
        ctx,
        bedImg,
        0,
        0,
        bedImg.naturalWidth,
        bedImg.naturalHeight,
        Math.round(x - 4),
        Math.round(y - 6),
        72,
        72
      );
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.36)';
    ctx.fillRect(x + 4, y + 60, 56, 2);
    // Oak frame & headboard
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, y + 2, 56, 58);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 8, y + 6, 48, 14);
    // Fluffy pillows
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 10, y + 16, 20, 12);
    ctx.fillRect(x + 34, y + 16, 20, 12);
    // Cozy crimson & gold patchwork quilt
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + 8, y + 28, 48, 28);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 8, y + 28, 48, 4);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 14, y + 36, 14, 14);
    ctx.fillRect(x + 36, y + 36, 14, 14);
  }

  private drawHouseHearth(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    const fpImg = this.assets.getImage('furnitureFireplace');
    if (fpImg) {
      // Warm animated hearth firelight spill onto the wooden floorboards
      const pulse = 0.22 + 0.08 * Math.sin(time * 7.5);
      const grad = ctx.createRadialGradient(x + 48, y + 54, 4, x + 48, y + 58, 56);
      grad.addColorStop(0, `rgba(255, 198, 96, ${(pulse * 1.4).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(232, 138, 56, ${(pulse * 0.7).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(232, 138, 56, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 10, y + 14, 116, 90);

      AssetManager.drawCrisp(
        ctx,
        fpImg,
        0,
        0,
        fpImg.naturalWidth,
        fpImg.naturalHeight,
        Math.round(x + 6),
        Math.round(y - 16),
        84,
        82
      );

      // Subtle animated ember flick inside firebox
      const flick = Math.round(Math.sin(time * 11) * 1.5);
      ctx.fillStyle = 'rgba(255, 240, 184, 0.72)';
      ctx.fillRect(Math.round(x + 45 + flick), Math.round(y + 44 - Math.abs(flick)), 6, 6);
      return;
    }

    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + 4, 88, 56);
    ctx.fillStyle = '#535C6E';
    ctx.fillRect(x + 10, y + 8, 76, 48);
    // Mantlepiece
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 18, 96, 8);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 42, y + 10, 12, 8);
    // Firebox & crackling amber flame
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(x + 24, y + 32, 48, 24);
    const flicker = Math.round(Math.sin(time * 9) * 2);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 32, y + 42 - flicker, 32, 12 + flicker);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 38, y + 38 + flicker, 20, 14);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(x + 44, y + 42, 8, 8);
  }

  private drawHouseRug(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    ctx.fillStyle = '#6B2428';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    ctx.fillStyle = '#8F3135';
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + w * 0.5 - 12, y + h * 0.5 - 8, 24, 16);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + w * 0.5 - 6, y + h * 0.5 - 4, 12, 8);
  }

  private drawHouseBookshelf(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, y + 2, 56, 56);
    ctx.fillStyle = '#33241B';
    ctx.fillRect(x + 8, y + 8, 48, 44);
    const bookColors = [PALETTE.crimson, PALETTE.grass, PALETTE.uiGold, '#4E5869', PALETTE.roof];
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = y + 10 + shelf * 14;
      for (let b = 0; b < 7; b++) {
        ctx.fillStyle = bookColors[(shelf * 3 + b) % bookColors.length];
        ctx.fillRect(x + 10 + b * 6, sy, 5, 11);
      }
      ctx.fillStyle = PALETTE.woodMid;
      ctx.fillRect(x + 8, sy + 11, 48, 3);
    }
  }

  private drawHousePainting(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 6, y + 6, 52, 34);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(x + 10, y + 10, 44, 26);
    ctx.fillStyle = PALETTE.fog;
    ctx.fillRect(x + 10, y + 20, 44, 10);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 10, y + 28, 44, 8);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 42, y + 13, 6, 6);
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 24, y + 16, 8, 16);
  }

  private drawHouseTableLamp(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, y + 20, 24, 22);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 2, y + 18, 28, 6);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 13, y + 12, 6, 7);
    const flick = Math.sin(time * 6) > 0 ? PALETTE.lampCore : PALETTE.lamp;
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 9, y + 2, 14, 10);
    ctx.fillStyle = flick;
    ctx.fillRect(x + 12, y + 4, 8, 6);
  }

  private drawHouseCrib(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    hasBaby: boolean,
    time: number
  ): void {
    const cribImg = this.assets.getImage('furnitureCrib');
    if (cribImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 8, y + 50, 48, 2);
      AssetManager.drawCrisp(
        ctx,
        cribImg,
        0,
        0,
        cribImg.naturalWidth,
        cribImg.naturalHeight,
        Math.round(x + 2),
        Math.round(y - 6),
        60,
        58
      );
      if (hasBaby) {
        const breath = Math.round(Math.sin(time * 2.4) * 0.8);
        ctx.fillStyle = '#F0CAA8';
        ctx.fillRect(x + 26, y + 16 + breath, 12, 9);
        ctx.fillStyle = PALETTE.night;
        ctx.fillRect(x + 28, y + 20 + breath, 2, 1);
        ctx.fillRect(x + 34, y + 20 + breath, 2, 1);
        ctx.fillStyle = '#3FE0A0';
        ctx.fillRect(x + 21, y + 24 + breath, 22, 9);
        ctx.fillStyle = PALETTE.lampCore;
        ctx.fillRect(x + 31, y + 3 + breath, 2, 2);
      }
      return;
    }

    ctx.fillStyle = 'rgba(27, 42, 56, 0.36)';
    ctx.fillRect(x + 8, y + 44, 48, 2);
    // Warm handcrafted Rafael oak crib
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 8, y + 8, 48, 36);
    ctx.fillStyle = '#9C734B';
    ctx.fillRect(x + 10, y + 10, 44, 30);
    // Soft cream mattress & gold blanket
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 12, y + 14, 40, 22);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 14, y + 22, 36, 14);
    if (hasBaby) {
      const breath = Math.round(Math.sin(time * 2.4) * 0.6);
      // Baby swaddled peacefully with rosy cheeks & tiny golden heart sparkle
      ctx.fillStyle = '#F0CAA8';
      ctx.fillRect(x + 26, y + 15 + breath, 12, 10);
      ctx.fillStyle = PALETTE.night;
      ctx.fillRect(x + 28, y + 19 + breath, 2, 1);
      ctx.fillRect(x + 34, y + 19 + breath, 2, 1);
      ctx.fillStyle = '#3FE0A0';
      ctx.fillRect(x + 20, y + 24 + breath, 24, 11);
      ctx.fillStyle = PALETTE.lampCore;
      ctx.fillRect(x + 31, y + 4 + breath, 2, 2);
    }
    // Vertical crib railings
    ctx.fillStyle = PALETTE.woodMid;
    for (let bx = x + 12; bx <= x + 50; bx += 8) {
      ctx.fillRect(bx, y + 12, 3, 28);
    }
  }

  private drawPierBollard(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const cx = Math.round(x + 16);
    const baseY = Math.round(y + 29);
    ctx.save();
    // Tight grounded dock contact shadow
    ctx.fillStyle = 'rgba(18, 26, 36, 0.26)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 1, 9.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = this.assets.getImage('propPostePierHd');
    if (img && img.naturalWidth > 0) {
      const crop = this.getCroppedBounds('propPostePierHd', img);
      const aspect = crop.sw / Math.max(1, crop.sh);
      let drawH = 31;
      let drawW = drawH * aspect;
      if (drawW > 28) {
        drawW = 28;
        drawH = drawW / Math.max(0.4, aspect);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(cx - drawW * 0.5),
        Math.round(baseY - drawH + 2),
        Math.round(drawW),
        Math.round(drawH)
      );
    }
    ctx.restore();
  }

  private drawStage08BNpc(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npcId: 'tenorio' | 'maria_helena' | 'bruto' | 'lucas' | 'rafael' | 'beatriz' | 'sofia' | 'arthur',
    npc?: NpcEntity
  ): void {
    const assetMap: Record<
      'tenorio' | 'maria_helena' | 'bruto' | 'lucas' | 'rafael' | 'beatriz' | 'sofia' | 'arthur',
      { sheet: AssetKey; fallback: AssetKey }
    > = {
      tenorio: { sheet: 'tenorioSheet', fallback: 'tenorio' },
      maria_helena: { sheet: 'mariaHelenaSheet', fallback: 'maria_helena' },
      bruto: { sheet: 'brutoSheet', fallback: 'bruto' },
      lucas: { sheet: 'lucasSheet', fallback: 'lucas' },
      rafael: { sheet: 'rafaelSheet', fallback: 'rafael' },
      beatriz: { sheet: 'beatrizSheet', fallback: 'beatriz' },
      sofia: { sheet: 'sofiaSheet', fallback: 'sofia' },
      arthur: { sheet: 'brunoSheet', fallback: 'bruno' },
    };
    const mapped = assetMap[npcId];
    // On twin-swap days Beatriz borrows Mônica's plum #7D5482 tint with a subtle golden-needle lapel glint
    const twinTint = npcId === 'beatriz' && this.currentTwinsSwapped ? '#7D5482' : undefined;
    if (
      this.drawNpcSheetSprite(
        ctx,
        mapped.sheet,
        mapped.fallback,
        x,
        y,
        time,
        x * 0.04 + y * 0.02,
        npc,
        twinTint
      )
    ) {
      if (npcId === 'maria_helena') {
        this.drawMariaHelenaAromaWisps(ctx, x + 18, y + 6, time);
      } else if (npcId === 'beatriz' && this.currentTwinsSwapped) {
        const glint = 0.6 + 0.35 * Math.sin(time * 4.2);
        ctx.save();
        ctx.fillStyle = `rgba(242, 201, 76, ${glint.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x + 17, y + 18, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    const styles = {
      tenorio: { coat: '#24232E', trim: PALETTE.uiText, accent: PALETTE.uiGold, skin: '#DFB692', hair: '#C8CFD8', striped: false, broad: false },
      maria_helena: { coat: '#5B587A', trim: PALETTE.uiText, accent: PALETTE.uiGold, skin: '#E6BEA0', hair: '#C8CFD8', striped: false, broad: false },
      bruto: { coat: PALETTE.crimson, trim: PALETTE.uiText, accent: PALETTE.uiGold, skin: '#D6A17A', hair: '#241E1C', striped: true, broad: true },
      lucas: { coat: PALETTE.grass, trim: PALETTE.uiText, accent: PALETTE.lamp, skin: '#E4BA95', hair: '#6B4229', striped: false, broad: false },
      rafael: { coat: '#5C4232', trim: PALETTE.roof, accent: PALETTE.uiGold, skin: '#BA855E', hair: '#2D211B', striped: false, broad: true },
      beatriz: { coat: '#6B2A3C', trim: PALETTE.uiText, accent: PALETTE.uiGold, skin: '#F0CAA8', hair: '#D9A74A', striped: false, broad: false },
      sofia: { coat: '#295066', trim: PALETTE.uiText, accent: PALETTE.rune, skin: '#C8916A', hair: '#26212B', striped: false, broad: false },
      arthur: { coat: '#262C3D', trim: '#4A3528', accent: PALETTE.uiGold, skin: '#ECD0B6', hair: '#1D1E26', striped: false, broad: false },
    }[npcId];

    const cx = x + 18;
    const bob = Math.round(Math.sin(time * 2.2 + x * 0.03) * 0.6);
    const halfW = styles.broad ? 11 : 9;

    ctx.fillStyle = 'rgba(27, 42, 56, 0.48)';
    ctx.fillRect(cx - halfW, y + 44, halfW * 2, 7);

    // Boots
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 41, 4, 5);
    ctx.fillRect(cx + 2, y + 41, 4, 5);

    // Body / Coat
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - halfW, y + 22 + bob, halfW * 2, 19);
    ctx.fillStyle = styles.coat;
    ctx.fillRect(cx - halfW + 1, y + 23 + bob, halfW * 2 - 2, 17);
    if (styles.striped) {
      ctx.fillStyle = styles.trim;
      ctx.fillRect(cx - 6, y + 23 + bob, 3, 16);
      ctx.fillRect(cx + 3, y + 23 + bob, 3, 16);
    } else {
      ctx.fillStyle = styles.trim;
      ctx.fillRect(cx - 3, y + 23 + bob, 6, 12);
    }
    ctx.fillStyle = styles.accent;
    ctx.fillRect(cx - 2, y + 26 + bob, 4, 4);

    // Head
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 6, y + 10 + bob, 12, 12);
    ctx.fillStyle = styles.skin;
    ctx.fillRect(cx - 5, y + 12 + bob, 10, 9);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 3, y + 15 + bob, 2, 2);
    ctx.fillRect(cx + 1, y + 15 + bob, 2, 2);
    // Hair
    ctx.fillStyle = styles.hair;
    ctx.fillRect(cx - 6, y + 8 + bob, 12, 5);
    if (npcId === 'bruto') {
      // Imposing strongman handlebar mustache
      ctx.fillStyle = '#241E1C';
      ctx.fillRect(cx - 6, y + 18 + bob, 12, 2);
    }
    if (npcId === 'maria_helena') {
      this.drawMariaHelenaAromaWisps(ctx, cx, y + 6, time);
    }
  }

  /**
   * Subtle comic detail for Devout Maria Helena (bath-averse villager):
   * sporadically renders 2-3 delicate translucent wavy wisps rising near her hat/shawl.
   */
  private drawMariaHelenaAromaWisps(
    ctx: CanvasRenderingContext2D,
    cx: number,
    topY: number,
    time: number
  ): void {
    // Sporadic visibility envelope: gently fades in for ~3.5s every ~7.5s so it never clutters
    const cycle = (time * 0.85) % 6.5;
    if (cycle > 3.6) return;
    const envelope = Math.sin((cycle / 3.6) * Math.PI);
    const alpha = Math.min(0.35, 0.35 * envelope);
    if (alpha <= 0.03) return;

    ctx.save();
    ctx.strokeStyle = `rgba(155, 175, 95, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';

    const offsets = [-7, 1, 8];
    for (let i = 0; i < offsets.length; i++) {
      const phase = time * 2.2 + i * 1.9;
      const lift = ((time * 9 + i * 7) % 14);
      const baseX = cx + offsets[i];
      const baseY = topY - lift;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY + 6);
      ctx.bezierCurveTo(
        baseX - 2.6 + Math.sin(phase) * 1.4,
        baseY + 2,
        baseX + 2.6 + Math.cos(phase) * 1.4,
        baseY - 3,
        baseX + Math.sin(phase + 1.2) * 1.8,
        baseY - 7
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Renders the protagonist strictly upright using the 2-layer `ragnarok_hd` spritesheet
   * (`public/assets/sprites/player/ragnarok_hd/`: 1024x1024 body + 1024x256 directional head,
   * 256x256 frames, row 0=south, 1=west, 2=east, 3=north), matching NPC scale (58 outdoor / 74 indoor).
   */
  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    player: Player,
    time: number,
    lanternActive: boolean
  ): void {
    const isMounted = player.isMountedOnHorse && !this.currentRenderIsIndoor;
    const isSeated = player.isSeatedOnBench && !isMounted;
    const isPerformingAction =
      !isMounted && !isSeated && player.actionTool !== null && player.actionTimer > 0;

    // Smooth 3-phase anticipation -> impact -> return body lunge during tool / weapon actions
    const lunge = isMounted || isSeated ? { x: 0, y: 0 } : player.getActionLunge();
    const bridgeArcY = player.isSeatedOnBench ? 0 : player.bridgeArcOffsetY ?? 0;
    const footX = Math.round(player.x + lunge.x);
    const footY = Math.round(player.y - 1 + lunge.y + bridgeArcY);
    const px = Math.round(footX - player.spriteWidth * 0.5);
    const py = Math.round(footY - player.spriteHeight);

    // Ragnarok HD v4 (modular layers: cloak + walk/run/outfit body + base/extra head + head accessory)
    const equippedCosmeticOutfitId = this.currentCosmetics?.equipped.traje ?? null;
    const effectiveOutfitId =
      equippedCosmeticOutfitId && equippedCosmeticOutfitId !== 'traje_classico_vale'
        ? equippedCosmeticOutfitId
        : player.appearance.outfitId && player.appearance.outfitId !== 'farm_default'
        ? player.appearance.outfitId
        : (player.appearance.starterOutfitColor ?? equippedCosmeticOutfitId ?? 'classic');

    const ragnarokAnchors = getRagnarokAnchors();
    loadRagnarokAnchors();
    const activeHairStyle = player.appearance.modularHairStyle ?? player.appearance.hairStyle;
    const isSprintingOnFoot = !isMounted && !isSeated && player.isMoving && player.isSprinting;
    const baseRagnarokKeys = getRagnarokAssetKeys(player.appearance.gender, null, {
      hairStyle: activeHairStyle,
      isRunning: false,
    });
    const outfitRagnarokKeys = getRagnarokAssetKeys(
      player.appearance.gender,
      equippedCosmeticOutfitId ?? player.appearance.outfitId,
      {
        hairStyle: activeHairStyle,
        isRunning: isSprintingOnFoot,
      }
    );
    const dedicatedBodyImg = outfitRagnarokKeys.isDedicatedOutfitBody
      ? this.assets.getImage(outfitRagnarokKeys.bodyKey)
      : null;
    const usingDedicatedOutfitBody = Boolean(
      dedicatedBodyImg && dedicatedBodyImg.naturalWidth > 0
    );
    const runBodyImg =
      !usingDedicatedOutfitBody && outfitRagnarokKeys.isRunBody
        ? this.assets.getImage(outfitRagnarokKeys.bodyKey)
        : null;
    const ragnarokBodyImg =
      (usingDedicatedOutfitBody ? dedicatedBodyImg : null) ??
      (runBodyImg && runBodyImg.naturalWidth > 0 ? runBodyImg : null) ??
      this.assets.getImage(baseRagnarokKeys.bodyKey);
    const primaryHeadImg = this.assets.getImage(outfitRagnarokKeys.headKey);
    const ragnarokHeadImg =
      primaryHeadImg && primaryHeadImg.naturalWidth > 0
        ? primaryHeadImg
        : this.assets.getImage(RAGNAROK_ASSETS_BY_GENDER[player.appearance.gender].headKey);

    // Resolve directional HD v4 cloak / head accessory (cosmetic slot or straw/witch helmet fallback)
    const accIdForHd = this.currentCosmetics?.equipped.acessorio ?? null;
    const eqHelmetForHd = this.currentEquipment?.helmet ?? null;
    const hdAccessorySpec =
      getRagnarokAccessoryAsset(accIdForHd) ??
      (eqHelmetForHd === 'gear_straw_hat' || eqHelmetForHd === 'gear_witch_hat'
        ? getRagnarokAccessoryAsset(eqHelmetForHd)
        : null);
    const hdAccessoryImg = hdAccessorySpec ? this.assets.getImage(hdAccessorySpec.assetKey) : null;
    const hdCloakImg =
      hdAccessorySpec?.layer === 'back_except_down_clasp' &&
      hdAccessoryImg &&
      hdAccessoryImg.naturalWidth > 0
        ? hdAccessoryImg
        : null;
    const hdHeadAccImg =
      hdAccessorySpec?.layer === 'front' && hdAccessoryImg && hdAccessoryImg.naturalWidth > 0
        ? hdAccessoryImg
        : null;
    const hdAccessoryComposedInSheet = Boolean(hdCloakImg || hdHeadAccImg);

    let ragnarokSheet: HTMLCanvasElement | null = null;
    if (
      ragnarokBodyImg &&
      ragnarokBodyImg.naturalWidth > 0 &&
      ragnarokHeadImg &&
      ragnarokHeadImg.naturalWidth > 0
    ) {
      ragnarokSheet = composeRagnarokSheet(
        ragnarokBodyImg,
        ragnarokHeadImg,
        ragnarokAnchors,
        player.appearance.skinTone,
        player.appearance.gender,
        {
          hairColor: player.appearance.hairColor,
          outfitId: effectiveOutfitId,
          starterOutfitColor: player.appearance.starterOutfitColor,
          equippedArmorId: this.currentEquippedArmorId,
          isDedicatedOutfitBody: usingDedicatedOutfitBody,
          cloakImg: hdCloakImg,
          headAccessoryImg: hdHeadAccImg,
        }
      );
    }

    // Emergency fallback while HD layers finish loading
    const fallbackGenderKey: AssetKey =
      player.appearance.gender === 'female'
        ? 'playerFemaleSheet'
        : player.appearance.gender === 'other'
        ? 'playerOtherSheet'
        : 'playerMaleSheet';
    const sheetImg = ragnarokSheet ? null : this.assets.getImage(fallbackGenderKey);

    const facingNorthAction = isPerformingAction && player.actionFacing === 'north';

    // When swinging north, draw the animated tool/weapon cleanly behind the protagonist
    if (facingNorthAction) {
      this.drawPlayerActionTool(ctx, player, footX, footY, time);
    } else if (player.facing === 'north' && !isPerformingAction) {
      this.drawHeldHotbarItemIdle(ctx, player, footX, footY, time);
    }

    const gallopBob = isMounted && player.isMoving ? Math.round(Math.abs(Math.sin(time * 12)) * -2) : 0;

    if (isMounted) {
      const mountDir: 'down' | 'left' | 'right' | 'up' =
        player.facing === 'west'
          ? 'left'
          : player.facing === 'east'
          ? 'right'
          : player.facing === 'north'
          ? 'up'
          : 'down';
      const hvx = player.isMoving ? (mountDir === 'left' ? -1 : mountDir === 'right' ? 1 : 0) : 0;
      const hvy = player.isMoving ? (mountDir === 'up' ? -1 : mountDir === 'down' ? 1 : 0) : 0;
      const drewHorse = this.drawAnimatedAnimalSheet(
        ctx,
        'animalCavaloSheet',
        footX,
        footY,
        hvx,
        hvy,
        time,
        64,
        { fallbackDir: mountDir, walkFps: 9, shadowRx: 21, shadowRy: 6 }
      );
      if (!drewHorse) {
        const horseFallback = this.assets.getImage('animalCavalo');
        ctx.fillStyle = 'rgba(20, 30, 42, 0.46)';
        ctx.beginPath();
        ctx.ellipse(footX, footY, 21, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        if (horseFallback && horseFallback.naturalWidth > 0) {
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.translate(footX, footY + gallopBob);
          if (player.facing === 'west') {
            ctx.scale(-1, 1);
          }
          ctx.drawImage(
            horseFallback,
            0,
            0,
            horseFallback.naturalWidth,
            horseFallback.naturalHeight,
            -30,
            -52,
            60,
            56
          );
          ctx.restore();
        }
      }
    }

    const customSheet =
      ragnarokSheet ??
      (sheetImg && sheetImg.naturalWidth > 0
        ? getCustomizedPlayerSheet(
            sheetImg,
            player.appearance,
            this.currentEquippedArmorId,
            equippedCosmeticOutfitId,
            false
          )
        : null);

    if (customSheet) {
      const bodyScaleX = getBodyScaleX(player.appearance.bodyType);
      const bodyScaleY = getBodyScaleY(player.appearance.bodyType);
      const baseSize = this.currentRenderIsIndoor ? 74 : 58;
      const sheetW = customSheet.width;
      const sheetH = customSheet.height;
      const frameW = Math.floor(sheetW / 4);
      const frameH = Math.floor(sheetH / 4);

      const isWalking = !isMounted && !isSeated && player.isMoving;
      const activeFacing = isPerformingAction ? player.actionFacing : player.facing;

      if (!isMounted && !isSeated) {
        // Stable ground shadow anchored cleanly beneath feet (zero ellipse compression or X wobble)
        const shadowRx = (this.currentRenderIsIndoor ? 15 : 12.5) * bodyScaleX;
        const shadowRy = this.currentRenderIsIndoor ? 4.8 : 4.2;
        ctx.fillStyle = 'rgba(20, 30, 42, 0.46)';
        ctx.beginPath();
        ctx.ellipse(footX, footY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Map cardinal facing direction to exact 4x4 spritesheet row (0=south, 1=west, 2=east, 3=north)
      const row = isSeated
        ? 0
        : activeFacing === 'west'
        ? 1
        : activeFacing === 'east'
        ? 2
        : activeFacing === 'north'
        ? 3
        : 0; // 'south'
      const actionProg = isPerformingAction ? player.getActionProgress() : 0;
      const frameIndex = isMounted || isSeated
        ? 0
        : isWalking
        ? ((Math.floor(player.animTime) % 4) + 4) % 4
        : isPerformingAction && actionProg >= 0.22 && actionProg <= 0.62
        ? 1
        : 0;
      const col = frameIndex;

      // Exact NPC scale (58 outdoor / 74 indoor) with recommendedRenderScale 1.0 from ragnarok_hd/anchors.json
      const ragnarokRenderScale = ragnarokSheet
        ? (ragnarokAnchors.recommendedRenderScale ?? 1.0)
        : 1.0;
      const drawW = Math.round(baseSize * bodyScaleX * ragnarokRenderScale * (isMounted ? 0.88 : 1));
      const drawH = Math.round(baseSize * bodyScaleY * ragnarokRenderScale * (isMounted ? 0.86 : 1));

      if (isMounted) {
        // Seat the protagonist snugly INSIDE the horse saddle:
        // crop the standing lower legs cleanly at 76% height so the rider sits firmly on the saddle!
        const srcSeatedH = Math.floor(frameH * 0.76);
        const dstSeatedH = Math.round(drawH * 0.76);
        const saddleShiftX =
          player.facing === 'west'
            ? 4
            : player.facing === 'east'
            ? -4
            : 0;
        const saddleSeatY = Math.round(footY - 26 + gallopBob);
        const drawX = Math.round(footX - drawW * 0.5 + saddleShiftX);
        const drawY = Math.round(saddleSeatY - dstSeatedH);

        // Subtle dark leather saddle cushion beneath the rider's waist
        ctx.fillStyle = '#4A2E1B';
        ctx.fillRect(Math.round(footX + saddleShiftX - 7), saddleSeatY - 3, 14, 5);
        ctx.fillStyle = '#734B2E';
        ctx.fillRect(Math.round(footX + saddleShiftX - 5), saddleSeatY - 2, 10, 2);

        ctx.save();
        this.configureSpriteSmoothing(ctx, frameW, dstSeatedH);
        ctx.drawImage(
          customSheet,
          col * frameW,
          row * frameH,
          frameW,
          srcSeatedH,
          drawX,
          drawY,
          drawW,
          dstSeatedH
        );
        ctx.restore();

        // Riding boot tucked neatly into the side stirrup when riding East/West
        if (player.facing === 'west' || player.facing === 'east') {
          const bootX = Math.round(footX + saddleShiftX + (player.facing === 'east' ? -1 : -3));
          ctx.fillStyle = '#2A1B12';
          ctx.fillRect(bootX, saddleSeatY + 1, 5, 6);
          ctx.fillStyle = '#C8A252';
          ctx.fillRect(bootX + 1, saddleSeatY + 6, 3, 2);
        }
      } else if (isSeated) {
        // True seated bench posture with smooth sit-down blend, feet planted on ground, and gentle breathing
        const seatEase = Math.max(0.15, Math.min(1, player.sitBlend || 1));
        const breathY = Math.sin(player.idleBreathPhase) * 0.75;
        const srcSeatedH = Math.floor(frameH * 0.73);
        const dstSeatedH = Math.round(drawH * 0.73);
        const seatPlankY = Math.round(footY - 4);
        const settleOffset = Math.round((1 - seatEase) * -4);
        const drawX = Math.round(footX - drawW * 0.5);
        const drawY = Math.round(seatPlankY - dstSeatedH + 4 + settleOffset + breathY * 0.6);

        // Soft seat contact shadow on the wooden bench plank + grounded shoe contact shadows
        ctx.fillStyle = 'rgba(20, 14, 10, 0.24)';
        ctx.beginPath();
        ctx.ellipse(footX, seatPlankY + 1, 11, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(18, 24, 34, 0.28)';
        ctx.beginPath();
        ctx.ellipse(footX - 5, seatPlankY + 9, 4.2, 1.8, 0, 0, Math.PI * 2);
        ctx.ellipse(footX + 5, seatPlankY + 9, 4.2, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Bent knees & boots planted steadily on the ground in front of the bench
        ctx.fillStyle = '#2F3647';
        ctx.fillRect(footX - 7, seatPlankY - 1 + settleOffset, 5, 6);
        ctx.fillRect(footX + 2, seatPlankY - 1 + settleOffset, 5, 6);
        ctx.fillStyle = '#3C2415';
        ctx.fillRect(footX - 8, seatPlankY + 5, 6, 4);
        ctx.fillRect(footX + 2, seatPlankY + 5, 6, 4);

        ctx.save();
        this.configureSpriteSmoothing(ctx, frameW, dstSeatedH);
        ctx.drawImage(
          customSheet,
          0,
          0,
          frameW,
          srcSeatedH,
          drawX,
          drawY,
          drawW,
          Math.round(dstSeatedH - breathY * 0.4)
        );
        ctx.restore();
      } else {
        // Fluid idle breathing only; keep walk & run completely grounded (zero synthetic bounce, squash, or sway)
        const idleBreath = !isPerformingAction && !isWalking ? Math.sin(player.idleBreathPhase) : 0;
        const walkBobAmp = 0;
        const bodyWalkBobY = walkBobAmp;
        const walkScaleX = 1;
        const walkScaleY = 1;
        const walkSwayRad = 0;

        let actionScaleX = 1;
        let actionScaleY = 1;
        let actionLeanRad = 0;
        if (isPerformingAction) {
          const dirSign = activeFacing === 'west' ? -1 : activeFacing === 'east' ? 1 : 0;
          const isGentleTool = player.actionTool === 'watering_can';
          const squashAmp = isGentleTool ? 0.025 : 0.048;
          const stretchAmp = isGentleTool ? 0.022 : 0.052;
          if (actionProg < 0.24) {
            // Anticipation crouch/squash before strike
            const t = Math.sin((actionProg / 0.24) * Math.PI * 0.5);
            actionScaleX = 1 + squashAmp * t;
            actionScaleY = 1 - squashAmp * t;
            actionLeanRad = -0.05 * dirSign * t;
          } else if (actionProg < 0.58) {
            // Snappy strike extension & forward lean
            const t = Math.sin(((actionProg - 0.24) / 0.34) * Math.PI);
            actionScaleX = 1 - stretchAmp * 0.72 * t;
            actionScaleY = 1 + stretchAmp * t;
            actionLeanRad = (isGentleTool ? 0.045 : 0.075) * dirSign * t;
          } else {
            // Smooth settle back to upright stance
            const t = Math.sin(((actionProg - 0.58) / 0.42) * Math.PI);
            actionScaleX = 1 + 0.02 * t;
            actionScaleY = 1 - 0.02 * t;
          }
        }
        const stretchScaleX = (1 - idleBreath * 0.008) * walkScaleX * actionScaleX;
        const stretchScaleY = (1 + idleBreath * 0.015) * walkScaleY * actionScaleY;
        const stretchLiftY = !isPerformingAction && player.sitBlend > 0.02 ? Math.round(player.sitBlend * 2.5) : 0;
        const finalW = Math.round(drawW * stretchScaleX);
        const finalH = Math.round(drawH * stretchScaleY);
        const totalTiltRad = isPerformingAction ? actionLeanRad : walkSwayRad;

        ctx.save();
        this.configureSpriteSmoothing(ctx, frameW, finalH);
        if (Math.abs(totalTiltRad) > 0.001) {
          ctx.translate(footX, footY + 3 + stretchLiftY + bodyWalkBobY);
          ctx.rotate(totalTiltRad);
          ctx.drawImage(
            customSheet,
            col * frameW,
            row * frameH,
            frameW,
            frameH,
            Math.round(-finalW * 0.5),
            Math.round(-finalH),
            finalW,
            finalH
          );
        } else {
          const drawX = Math.round(footX - finalW * 0.5);
          const drawY = Math.round(footY - finalH + 3 + stretchLiftY + bodyWalkBobY);
          ctx.drawImage(
            customSheet,
            col * frameW,
            row * frameH,
            frameW,
            frameH,
            drawX,
            drawY,
            finalW,
            finalH
          );
          if (ragnarokSheet && !isPerformingAction) {
            this.drawPlayerProceduralBlink(
              ctx,
              player,
              activeFacing,
              drawX,
              drawY,
              finalW,
              finalH,
              time
            );
          }
        }
        ctx.restore();
      }
    } else {
      const staticKey: AssetKey =
        player.appearance.gender === 'female'
          ? 'playerFemale'
          : player.appearance.gender === 'other'
          ? 'playerOther'
          : 'playerMale';
      const fallbackImg = this.assets.getImage(staticKey);

      if (fallbackImg) {
        const drawSize = this.currentRenderIsIndoor ? 74 : 58;
        ctx.fillStyle = 'rgba(20, 30, 42, 0.48)';
        ctx.beginPath();
        ctx.ellipse(footX, footY, this.currentRenderIsIndoor ? 15 : 12.5, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        this.configureSpriteSmoothing(ctx, fallbackImg.naturalWidth, drawSize);
        ctx.translate(footX, footY);
        if (player.facing === 'west') {
          ctx.scale(-1, 1);
        }
        ctx.drawImage(
          fallbackImg,
          0,
          0,
          fallbackImg.naturalWidth,
          fallbackImg.naturalHeight,
          Math.round(-drawSize * 0.5),
          Math.round(-drawSize + 3),
          drawSize,
          drawSize
        );
        ctx.restore();
      } else {
        // Subtle golden loading shimmer while complete protagonist spritesheet finishes loading (zero blocky fallback!)
        const shimmer = 0.25 + 0.2 * Math.sin(time * 4.5);
        ctx.fillStyle = `rgba(217, 180, 91, ${shimmer.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(footX, footY - 4, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Render equipped wearable cosmetic accessory (Straw Hat, Witch Hat, Winged Boots, Emerald Amulet, Mist Cloak, Emerald Aura, Solar Crown)
    const accId = this.currentCosmetics?.equipped.acessorio ?? null;
    const accDef = accId ? getCosmeticById(accId) : null;
    const walkBobY = 0;
    const headOffsetY = isMounted
      ? footY - 62 + gallopBob
      : player.isSeatedOnBench
      ? footY - (this.currentRenderIsIndoor ? 54 : 44)
      : footY - (this.currentRenderIsIndoor ? 68 : 54) + walkBobY;
    const drawHatPng = (assetKey: AssetKey, size = 26, yShift = -6) => {
      const hatImg = this.assets.getImage(assetKey);
      if (hatImg && hatImg.naturalWidth > 0) {
        const dir = player.facing;
        const flipX = dir === 'west' ? -1 : 1;
        const dirOffsetX = dir === 'west' ? -1.5 : dir === 'east' ? 1.5 : 0;
        const dirOffsetY = dir === 'north' ? -1 : dir === 'south' ? 0.5 : 0;
        const cx = Math.round(footX + dirOffsetX);
        const cy = Math.round(headOffsetY + yShift + dirOffsetY + size * 0.5);
        ctx.save();
        ctx.translate(cx, cy);
        if (flipX === -1) ctx.scale(-1, 1);
        if (dir === 'north') ctx.globalAlpha = 0.96;
        AssetManager.drawCrisp(
          ctx,
          hatImg,
          0,
          0,
          hatImg.naturalWidth,
          hatImg.naturalHeight,
          Math.round(-size * 0.5),
          Math.round(-size * 0.5),
          size,
          size
        );
        ctx.restore();
        return true;
      }
      return false;
    };

    if (accDef) {
      if (accDef.accessoryKind === 'emerald_aura' || accDef.accessoryKind === 'emerald_shadow_amulet') {
        const pulse = 0.45 + 0.35 * Math.sin(time * 3.8);
        ctx.save();
        this.drawCachedGlow(ctx, footX, footY - 22, 28, '63,224,160', 0.3 * pulse, 0.42);
        ctx.fillStyle = `rgba(180, 255, 225, ${(0.88 * pulse).toFixed(2)})`;
        const orbitX = Math.round(footX + Math.cos(time * 2.8) * 16);
        const orbitY = Math.round(footY - 24 + Math.sin(time * 2.8) * 6);
        ctx.fillRect(orbitX, orbitY, 3, 3);
        ctx.restore();
      } else if (accDef.accessoryKind === 'straw_hat' && !(ragnarokSheet && hdAccessoryComposedInSheet)) {
        if (!drawHatPng('accChapeuPalha', this.currentRenderIsIndoor ? 34 : 26, this.currentRenderIsIndoor ? -10 : -8)) {
          ctx.save();
          ctx.fillStyle = '#D9B15E';
          ctx.beginPath();
          ctx.ellipse(footX, headOffsetY + 6, 13, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#C69742';
          ctx.fillRect(footX - 7, headOffsetY - 1, 14, 7);
          ctx.fillStyle = '#A63A32';
          ctx.fillRect(footX - 7, headOffsetY + 3, 14, 2);
          ctx.restore();
        }
      } else if (accDef.accessoryKind === 'witch_hat' && !(ragnarokSheet && hdAccessoryComposedInSheet)) {
        if (!drawHatPng('accChapeuBruxo', this.currentRenderIsIndoor ? 36 : 28, this.currentRenderIsIndoor ? -16 : -13)) {
          ctx.save();
          ctx.fillStyle = '#2A2344';
          ctx.beginPath();
          ctx.ellipse(footX, headOffsetY + 5, 13, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(footX - 7, headOffsetY + 4);
          ctx.lineTo(footX + 7, headOffsetY + 4);
          ctx.lineTo(footX + 1, headOffsetY - 12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#3FE0A0';
          ctx.fillRect(footX - 6, headOffsetY + 2, 12, 2);
          ctx.restore();
        }
      } else if (accDef.accessoryKind === 'winged_boots' && !isMounted) {
        const flap = Math.sin(time * 8) * 1.4;
        ctx.save();
        ctx.fillStyle = '#7A4E2D';
        ctx.fillRect(footX - 7, footY - 6, 5, 5);
        ctx.fillRect(footX + 2, footY - 6, 5, 5);
        ctx.fillStyle = '#FFF0B8';
        ctx.fillRect(footX - 10, Math.round(footY - 7 + flap), 4, 3);
        ctx.fillRect(footX + 6, Math.round(footY - 7 - flap), 4, 3);
        ctx.restore();
      } else if (accDef.accessoryKind === 'solar_crown' && !(ragnarokSheet && hdAccessoryComposedInSheet)) {
        ctx.save();
        ctx.fillStyle = '#F2C94C';
        ctx.fillRect(footX - 7, headOffsetY + 2, 14, 3);
        ctx.fillRect(footX - 7, headOffsetY - 2, 2, 4);
        ctx.fillRect(footX - 1, headOffsetY - 4, 2, 6);
        ctx.fillRect(footX + 5, headOffsetY - 2, 2, 4);
        ctx.fillStyle = '#3FE0A0';
        ctx.fillRect(footX - 1, headOffsetY + 2, 2, 2);
        ctx.restore();
      } else if (accDef.accessoryKind === 'mist_cloak' && !(ragnarokSheet && hdAccessoryComposedInSheet)) {
        ctx.save();
        ctx.fillStyle = 'rgba(42, 74, 96, 0.72)';
        ctx.beginPath();
        ctx.moveTo(footX - 9, headOffsetY + 18);
        ctx.lineTo(footX + 9, headOffsetY + 18);
        ctx.lineTo(footX + 12, footY - 8);
        ctx.lineTo(footX - 12, footY - 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#D9B45B';
        ctx.fillRect(footX - 3, headOffsetY + 17, 6, 2);
        ctx.restore();
      }
    }

    // Subtle resting sparkle / star indicator while seated on any bench recovering Energy
    if (player.isSeatedOnBench) {
      const restPulse = 0.55 + 0.45 * Math.sin(time * 3.4);
      const starY = Math.round(footY - 56 - Math.sin(time * 2.2) * 3);
      ctx.save();
      ctx.fillStyle = `rgba(217, 180, 91, ${restPulse.toFixed(2)})`;
      ctx.fillRect(footX + 10, starY - 3, 1, 7);
      ctx.fillRect(footX + 7, starY, 7, 1);
      ctx.fillStyle = `rgba(63, 224, 160, ${(0.8 * restPulse).toFixed(2)})`;
      ctx.fillRect(footX + 15, starY - 8, 1, 5);
      ctx.fillRect(footX + 13, starY - 6, 5, 1);
      ctx.restore();
    }

    // Visible 6-slot RPG Equipment overlays directly on the overworld protagonist!
    if (this.currentEquipment) {
      const eq = this.currentEquipment;
      const headY = headOffsetY + 4;
      const torsoY = footY - (this.currentRenderIsIndoor ? 34 : 26) + walkBobY;
      ctx.save();
      // Hide chest amulet when player faces north (back turned to camera)
      if (eq.amulet && player.facing !== 'north') {
        const amOffX = player.facing === 'west' ? -2 : player.facing === 'east' ? 2 : 0;
        const isEmeraldShadow = eq.amulet === 'gear_shadow_emerald_amulet';
        const amColor = isEmeraldShadow
          ? '#3FE0A0'
          : eq.amulet === 'gear_occult_amulet'
          ? '#B469F5'
          : eq.amulet === 'gear_amulet_mist'
          ? '#3FE0A0'
          : '#F2C94C';
        const pulse = 0.55 + 0.4 * Math.sin(time * 4.4);
        if (isEmeraldShadow) {
          this.drawCachedGlow(ctx, footX + amOffX, torsoY + 3, 16, '63,224,160', 0.42 * pulse, 0.42);
        }
        ctx.fillStyle = amColor;
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(footX + amOffX, torsoY + 3, isEmeraldShadow ? 3.2 : 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      // Subtle shoulder/collar accent for armored/gala outfits (spritesheet tunic is already recolored 100%)
      if (eq.armor) {
        const trim =
          eq.armor === 'gear_crystal_armor'
            ? '#7FFFD4'
            : eq.armor === 'gear_royal_gala'
            ? '#F2C94C'
            : eq.armor === 'gear_gothic_coat'
            ? '#C0A464'
            : eq.armor === 'gear_armor_plate'
            ? '#E4EEF7'
            : '#D9B45B';
        ctx.fillStyle = trim;
        if (player.facing === 'west' || player.facing === 'east') {
          const shX = player.facing === 'west' ? footX - 4 : footX;
          ctx.fillRect(shX, torsoY - 1, 5, 2);
        } else {
          ctx.fillRect(footX - 8, torsoY - 1, 4, 2);
          ctx.fillRect(footX + 4, torsoY - 1, 4, 2);
        }
        if (eq.armor === 'gear_crystal_armor') {
          const shimmer = 0.45 + 0.4 * Math.sin(time * 4.5);
          ctx.fillStyle = `rgba(127, 255, 212, ${shimmer.toFixed(2)})`;
          ctx.fillRect(footX - 6, torsoY + 1, 2, 4);
          ctx.fillRect(footX + 4, torsoY + 1, 2, 4);
        }
      }
      if (eq.boots && !isMounted) {
        if (eq.boots === 'gear_winged_boots') {
          const flap = Math.sin(time * 8.5) * 1.5;
          ctx.fillStyle = '#7A4E2D';
          ctx.fillRect(footX - 7, footY - 6, 5, 5);
          ctx.fillRect(footX + 2, footY - 6, 5, 5);
          ctx.fillStyle = '#FFF0B8';
          ctx.fillRect(footX - 10, Math.round(footY - 7 + flap), 4, 3);
          ctx.fillRect(footX + 6, Math.round(footY - 7 - flap), 4, 3);
        } else {
          ctx.fillStyle = eq.boots === 'gear_boots_iron' ? '#70859B' : '#3FE0A0';
          ctx.fillRect(footX - 6, footY - 5, 4, 4);
          ctx.fillRect(footX + 2, footY - 5, 4, 4);
        }
      }
      if (
        eq.helmet &&
        accDef?.accessoryKind !== 'straw_hat' &&
        accDef?.accessoryKind !== 'witch_hat' &&
        accDef?.accessoryKind !== 'solar_crown' &&
        !(
          ragnarokSheet &&
          hdHeadAccImg &&
          (eq.helmet === 'gear_straw_hat' || eq.helmet === 'gear_witch_hat')
        )
      ) {
        const isIronHelmet = eq.helmet === 'gear_helmet_iron';
        const helmet4DirImg = isIronHelmet ? this.assets.getImage('gearCapacete4Dir') : null;
        if (isIronHelmet && helmet4DirImg && helmet4DirImg.naturalWidth >= 128) {
          // 4x1 horizontal strip: 0=down(south), 1=left(west), 2=right(east), 3=up(north)
          const dirIdx =
            player.facing === 'west'
              ? 1
              : player.facing === 'east'
              ? 2
              : player.facing === 'north'
              ? 3
              : 0;
          const srcW = Math.floor(helmet4DirImg.naturalWidth / 4);
          const srcH = helmet4DirImg.naturalHeight;
          const drawSize = this.currentRenderIsIndoor ? 31 : 24;
          const dirOffsetX = player.facing === 'west' ? -1 : player.facing === 'east' ? 1 : 0;
          const dirOffsetY = player.facing === 'north' ? -1 : 0;
          const drawX = Math.round(footX + dirOffsetX - drawSize * 0.5);
          const drawY = Math.round(headOffsetY + (this.currentRenderIsIndoor ? -9 : -7) + dirOffsetY);
          ctx.save();
          this.configureSpriteSmoothing(ctx, srcW, drawSize);
          ctx.drawImage(
            helmet4DirImg,
            dirIdx * srcW,
            0,
            srcW,
            srcH,
            drawX,
            drawY,
            drawSize,
            drawSize
          );
          ctx.restore();
        } else if (isIronHelmet && player.facing === 'north') {
          // Rear view of steel helmet (solid dome + neck guard + brass rim, NO front visor facing backward!)
          const hScale = this.currentRenderIsIndoor ? 1.26 : 1.0;
          const hr = Math.round(8.5 * hScale);
          const hcy = Math.round(headY + 5);
          // Back dome
          ctx.fillStyle = '#6D7F94';
          ctx.beginPath();
          ctx.arc(footX, hcy, hr, Math.PI, 0);
          ctx.lineTo(footX + hr, hcy + Math.round(4 * hScale));
          ctx.lineTo(footX - hr, hcy + Math.round(4 * hScale));
          ctx.closePath();
          ctx.fill();
          // Highlight crest on crown
          ctx.fillStyle = '#B7C8DC';
          ctx.beginPath();
          ctx.arc(footX, hcy - 1, hr * 0.72, Math.PI * 1.15, Math.PI * 1.85);
          ctx.fill();
          // Neck guard plate & brass trim
          ctx.fillStyle = '#546478';
          ctx.fillRect(footX - hr, hcy + Math.round(2 * hScale), hr * 2, Math.round(4 * hScale));
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(footX - hr, hcy + Math.round(1.5 * hScale), hr * 2, 1.8);
          ctx.fillRect(footX - 1.5, hcy - hr, 3, Math.round(hr * 1.1));
        } else if (isIronHelmet && (player.facing === 'west' || player.facing === 'east')) {
          // Side profile of steel helmet with directional visor facing the movement direction
          const hScale = this.currentRenderIsIndoor ? 1.24 : 1.0;
          const hr = Math.round(8.2 * hScale);
          const dirSign = player.facing === 'west' ? -1 : 1;
          const hcx = Math.round(footX + dirSign * 1.2);
          const hcy = Math.round(headY + 4.5);
          ctx.fillStyle = '#7E91A8';
          ctx.beginPath();
          ctx.arc(hcx, hcy, hr, Math.PI, 0);
          ctx.lineTo(hcx + hr, hcy + Math.round(3.5 * hScale));
          ctx.lineTo(hcx - hr, hcy + Math.round(3.5 * hScale));
          ctx.closePath();
          ctx.fill();
          // Steel specular highlight
          ctx.fillStyle = '#C4D5E8';
          ctx.fillRect(hcx - 3, hcy - hr + 2, 6, 2.5);
          // Side visor snout pointing in facing direction
          ctx.fillStyle = '#536478';
          ctx.fillRect(
            dirSign > 0 ? hcx + 2 : hcx - hr - 2,
            hcy - 1,
            Math.round(8 * hScale),
            Math.round(4.5 * hScale)
          );
          // Brass brow rim
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(hcx - hr, hcy + 1, hr * 2, 1.8);
        } else {
          const drawnPngHat =
            eq.helmet === 'gear_straw_hat'
              ? drawHatPng('accChapeuPalha', this.currentRenderIsIndoor ? 34 : 26, this.currentRenderIsIndoor ? -10 : -8)
              : eq.helmet === 'gear_witch_hat'
              ? drawHatPng('accChapeuBruxo', this.currentRenderIsIndoor ? 36 : 28, this.currentRenderIsIndoor ? -16 : -13)
              : isIronHelmet
              ? drawHatPng('gearHelmetIron', this.currentRenderIsIndoor ? 28 : 22, this.currentRenderIsIndoor ? -8 : -6)
              : false;
          if (!drawnPngHat) {
            const hOffX = player.facing === 'west' ? -1.5 : player.facing === 'east' ? 1.5 : 0;
            ctx.fillStyle = isIronHelmet ? '#A4B8CC' : '#7A5434';
            ctx.beginPath();
            ctx.arc(footX + hOffX, headY + 4, 7.5, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#D9B45B';
            ctx.fillRect(footX + hOffX - 7, headY + 3, 14, 1.8);
          }
        }
      }
      ctx.restore();
    }

    // Draw ONLY the currently selected active hotbar weapon/tool in hand (never a lingering sword from eq.weapon!)
    if (player.facing !== 'north' && !isPerformingAction) {
      this.drawHeldHotbarItemIdle(ctx, player, footX, footY, time);
    }

    // Compact circular Attack Cooldown Arc above shoulder while recovering from a swing
    if (this.currentAttackCooldownRatio > 0.02) {
      const cx = footX + 16;
      const cy = footY - 46;
      const r = 6;
      const readyFraction = 1 - Math.max(0, Math.min(1, this.currentAttackCooldownRatio));
      ctx.save();
      ctx.fillStyle = 'rgba(20, 18, 16, 0.8)';
      ctx.beginPath();
      ctx.arc(cx, cy, r + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(239, 228, 206, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = readyFraction > 0.7 ? '#3FE0A0' : '#E8A849';
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * readyFraction);
      ctx.stroke();
      ctx.restore();
    }

    // Always draw animated tool/weapon sprite in hand in front when not facing north
    if (isPerformingAction && !facingNorthAction) {
      this.drawPlayerActionTool(ctx, player, footX, footY, time);
    }

    // Automatically lit personal lantern anchored directly to the protagonist's off-hand
    if (lanternActive) {
      this.drawPlayerHeldLantern(ctx, player, footX, footY, time);
    }
  }

  /**
   * Returns true ONLY when the active hotbar item is an actual held tool or weapon.
   * Empty slots (null/undefined), food, seeds, gifts, and materials render ZERO tool/weapon in hand.
   */
  private isVisualHandToolOrWeapon(item: ItemId | null | undefined): boolean {
    if (!item) return false;
    return (
      item === 'rusty_sword' ||
      item === 'gear_forest_bow' ||
      item === 'gear_shadow_blade' ||
      item === 'gear_solar_sword' ||
      item === 'gear_sword_mist' ||
      item === 'gear_mist_staff' ||
      item === 'gear_war_hammer' ||
      item === 'gear_sword_iron' ||
      item === 'hoe' ||
      item === 'axe' ||
      item === 'iron_pickaxe' ||
      item === 'watering_can' ||
      item === 'scythe' ||
      item === 'fishing_rod_basic' ||
      item === 'fishing_rod_fiber'
    );
  }

  /**
   * Lightweight procedural eye blink (3.2s-5.5s random interval, ~120ms duration)
   * rendered non-destructively over down/left/right Ragnarok HD frames during idle & walking.
   */
  private drawPlayerProceduralBlink(
    ctx: CanvasRenderingContext2D,
    player: Player,
    facing: Direction,
    drawX: number,
    drawY: number,
    drawW: number,
    drawH: number,
    time: number
  ): void {
    if (facing === 'north') return;
    if (this.playerNextBlinkAt <= 0 || time > this.playerNextBlinkAt + 12) {
      this.playerNextBlinkAt = time + 3.2 + Math.random() * 2.3;
      this.playerBlinkEndAt = 0;
    }
    if (time >= this.playerNextBlinkAt) {
      this.playerBlinkEndAt = time + 0.12;
      this.playerNextBlinkAt = time + 3.2 + Math.random() * 2.3;
    }
    if (time > this.playerBlinkEndAt) return;

    const sx = drawW / 256;
    const sy = drawH / 256;
    const skinPal =
      SKIN_TONE_PALETTES.find((p) => p.id === player.appearance.skinTone) ?? SKIN_TONE_PALETTES[1];

    ctx.save();
    if (facing === 'south') {
      // Cover left & right eye bands (256px composite coords: x 110..121 & 135..146, y 76..83)
      const ey = Math.round(drawY + 76 * sy);
      const eh = Math.max(2, Math.round(6.5 * sy));
      const ew = Math.max(2, Math.round(11 * sx));
      const lx = Math.round(drawX + 110 * sx);
      const rx = Math.round(drawX + 135 * sx);
      ctx.fillStyle = skinPal.base;
      ctx.fillRect(lx, ey, ew, eh);
      ctx.fillRect(rx, ey, ew, eh);
      ctx.fillStyle = '#2B2226';
      ctx.fillRect(lx, ey + eh - 1, ew, 1);
      ctx.fillRect(rx, ey + eh - 1, ew, 1);
    } else if (facing === 'west') {
      const ey = Math.round(drawY + 75 * sy);
      const eh = Math.max(2, Math.round(6.5 * sy));
      const ew = Math.max(2, Math.round(10 * sx));
      const ex = Math.round(drawX + 102 * sx);
      ctx.fillStyle = skinPal.base;
      ctx.fillRect(ex, ey, ew, eh);
      ctx.fillStyle = '#2B2226';
      ctx.fillRect(ex, ey + eh - 1, ew, 1);
    } else if (facing === 'east') {
      const ey = Math.round(drawY + 75 * sy);
      const eh = Math.max(2, Math.round(6.5 * sy));
      const ew = Math.max(2, Math.round(10 * sx));
      const ex = Math.round(drawX + 144 * sx);
      ctx.fillStyle = skinPal.base;
      ctx.fillRect(ex, ey, ew, eh);
      ctx.fillStyle = '#2B2226';
      ctx.fillRect(ex, ey + eh - 1, ew, 1);
    }
    ctx.restore();
  }

  /**
   * Calibrated protagonist hand-anchor lookup per facing direction (`south`, `west`, `east`, `north`)
   * using `handAnchors` from `ragnarok_hd/anchors.json` (`down: [156,178]`, `left: [104,172]`,
   * `right: [152,172]`, `up: [156,170]`) mapped directly to the active 58px/74px sprite scale.
   */
  private getPlayerHandAnchor(
    player: Player,
    footX: number,
    footY: number,
    dir: Direction,
    hand: 'primary' | 'lantern'
  ): { x: number; y: number; flipX: 1 | -1; rotDelta: number } {
    const baseSize = this.currentRenderIsIndoor ? 74 : 58;
    const scale = this.currentRenderIsIndoor ? 74 / 58 : 1;
    const frame = player.isMoving && !player.isSeatedOnBench ? player.animFrame % 4 : 0;
    const breathDy = !player.isMoving ? Math.sin(player.idleBreathPhase) * 0.55 : 0;
    const seatShiftY = player.isSeatedOnBench ? 4 : 0;

    if (hand === 'primary') {
      const anchors = getRagnarokAnchors();
      const renderScale = anchors.recommendedRenderScale ?? 1.0;
      const drawSize = Math.round(baseSize * renderScale);
      const ragDir: RagnarokDirection =
        dir === 'west' ? 'left' : dir === 'east' ? 'right' : dir === 'north' ? 'up' : 'down';
      const handPt = anchors.handAnchors?.[ragDir] ?? [156, 178];
      const swingRotByFrame = [0.02, 0.08, 0.02, -0.05];
      const swingDxByFrame = [0, 0.8, 0, -0.8];
      const ax = footX - drawSize * 0.5 + (handPt[0] / 256) * drawSize;
      const ay = footY - drawSize + 3 + (handPt[1] / 256) * drawSize;
      const dirSwingX = dir === 'west' ? -swingDxByFrame[frame] : dir === 'east' ? swingDxByFrame[frame] : 0;
      return {
        x: ax + dirSwingX * scale,
        y: ay + seatShiftY * scale + breathDy,
        flipX: dir === 'west' ? -1 : 1,
        rotDelta: swingRotByFrame[frame] ?? 0,
      };
    }

    const lanternTable: Record<Direction, Array<[number, number, number]>> = {
      south: [
        [-8.2, -16.2, 0],
        [-8.8, -17.2, -0.05],
        [-8.2, -16.4, 0],
        [-7.6, -15.2, 0.05],
      ],
      north: [
        [-7.4, -19.0, 0],
        [-8.0, -19.8, -0.05],
        [-7.4, -19.2, 0],
        [-6.8, -18.2, 0.05],
      ],
      east: [
        [7.2, -16.2, 0],
        [5.2, -15.4, -0.06],
        [7.2, -16.4, 0],
        [9.2, -17.2, 0.06],
      ],
      west: [
        [-7.2, -16.2, 0],
        [-5.2, -15.4, 0.06],
        [-7.2, -16.4, 0],
        [-9.2, -17.2, -0.06],
      ],
    };

    const [dx, dy, rotDelta] = lanternTable[dir][frame];
    return {
      x: footX + dx * scale,
      y: footY + (dy + seatShiftY) * scale + breathDy,
      flipX: dir === 'west' ? -1 : 1,
      rotDelta,
    };
  }

  /**
   * Draws ONLY the active hotbar weapon/tool held in the player's hand while idle/walking,
   * anchored cleanly to the directional per-frame hand table.
   */
  private drawHeldHotbarItemIdle(
    ctx: CanvasRenderingContext2D,
    player: Player,
    footX: number,
    footY: number,
    _time: number
  ): void {
    const item = this.currentEquippedItemId;
    if (!item || !this.isVisualHandToolOrWeapon(item) || player.isSeatedOnBench) return;
    const lvMap = this.currentToolLevels;

    let key: AssetKey | null = null;
    let filter = 'none';
    if (item === 'rusty_sword') {
      key = (lvMap?.rusty_sword ?? 1) <= 1 ? 'weaponEspadaMadeira' : 'uiSword';
    } else if (item === 'gear_forest_bow') {
      key = 'weaponArcoBosque';
    } else if (item === 'gear_shadow_blade') {
      key = 'weaponAdagaSombras';
    } else if (item === 'gear_solar_sword') {
      key = 'weaponEspadaSolarMitica';
    } else if (item === 'gear_sword_mist') {
      key = 'gearSwordMist';
    } else if (item === 'gear_mist_staff') {
      key = 'gearCajadoBruma';
    } else if (item === 'gear_war_hammer') {
      key = 'gearMarteloGuerra';
    } else if (item === 'gear_sword_iron') {
      key = 'uiSword';
    } else if (item === 'hoe') {
      const lv = lvMap?.hoe ?? 1;
      key = lv <= 1 ? 'toolEnxadaMadeira' : 'toolEnxadaFerro';
      filter =
        lv === 2 ? 'saturate(0.35) brightness(0.92)'
        : lv === 3 ? 'sepia(0.75) hue-rotate(-14deg) saturate(1.85)'
        : lv === 5 ? 'sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(115deg) saturate(2.0) brightness(1.12)'
        : 'none';
    } else if (item === 'axe') {
      const lv = lvMap?.axe ?? 1;
      key = lv <= 1 ? 'toolMachadoMadeira' : 'toolMachadoFerro';
      filter =
        lv === 2 ? 'saturate(0.35) brightness(0.92)'
        : lv === 3 ? 'sepia(0.75) hue-rotate(-14deg) saturate(1.85)'
        : lv === 5 ? 'sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(235deg) saturate(1.5) brightness(0.84) contrast(1.25)'
        : 'none';
    } else if (item === 'iron_pickaxe') {
      const lv = lvMap?.iron_pickaxe ?? 1;
      key = lv <= 1 ? 'toolPicaretaMadeira' : 'toolPicaretaFerro';
      filter =
        lv === 2 ? 'saturate(0.35) brightness(0.92)'
        : lv === 3 ? 'sepia(0.75) hue-rotate(-14deg) saturate(1.85)'
        : lv === 5 ? 'sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(115deg) saturate(2.1) brightness(1.14)'
        : 'none';
    } else if (item === 'watering_can') {
      const lv = lvMap?.watering_can ?? 1;
      key = lv <= 1 ? 'toolRegadorMadeira' : 'toolRegadorCobre';
      filter =
        lv === 2 ? 'saturate(0.3) brightness(0.94)'
        : lv === 4 ? 'saturate(0.25) brightness(1.12)'
        : lv === 5 ? 'sepia(0.85) hue-rotate(12deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(100deg) saturate(2.0) brightness(1.08)'
        : 'none';
    } else if (item === 'scythe') {
      const lv = lvMap?.scythe ?? 1;
      key = 'uiFoice';
      filter =
        lv === 2 ? 'saturate(0.35) brightness(0.94)'
        : lv === 3 ? 'sepia(0.75) hue-rotate(-14deg) saturate(1.85)'
        : lv === 5 ? 'sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(115deg) saturate(2.0) brightness(1.12)'
        : 'none';
    } else if (item === 'fishing_rod_basic' || item === 'fishing_rod_fiber') {
      key = 'uiFishingRod';
    }

    const dir = player.facing;
    const isSwingTool =
      item === 'hoe' || item === 'axe' || item === 'iron_pickaxe' || item === 'scythe';
    const isWaterCan = item === 'watering_can';
    const wSize = this.currentRenderIsIndoor ? (isSwingTool ? 25 : 23) : isSwingTool ? 20 : 18;
    const anchor = this.getPlayerHandAnchor(player, footX, footY, dir, 'primary');
    const baseRot = isWaterCan
      ? dir === 'north'
        ? -0.06
        : 0.04
      : isSwingTool
      ? dir === 'north'
        ? -0.1
        : 0.06
      : dir === 'north'
      ? -0.14
      : 0.14;
    const rot = baseRot + anchor.rotDelta;

    // Prefer Ragnarok HD v4 `tools_held_sheet.png` (4x2 1024x512, gripPivotNormalized: [0.16, 0.84])
    const hdToolCellIdx = getRagnarokHeldToolCellIndex(item);
    const hdToolsSheet =
      hdToolCellIdx >= 0 ? this.assets.getImage(RAGNAROK_TOOLS_SHEET_KEY) : null;
    if (hdToolCellIdx >= 0 && hdToolsSheet && hdToolsSheet.naturalWidth > 0) {
      const anchors = getRagnarokAnchors();
      const gridCols = anchors.toolsSheet?.grid?.[0] ?? 4;
      const cellW = anchors.toolsSheet?.cellSize?.[0] ?? 256;
      const cellH = anchors.toolsSheet?.cellSize?.[1] ?? 256;
      const grip = anchors.toolsSheet?.gripPivotNormalized ?? [0.16, 0.84];
      const cellCol = hdToolCellIdx % gridCols;
      const cellRow = Math.floor(hdToolCellIdx / gridCols);
      const hdDrawable = this.getCachedTintedTool(
        `${RAGNAROK_TOOLS_SHEET_KEY}` as AssetKey,
        hdToolsSheet,
        filter
      );
      const drawOffsetX = -Math.round(wSize * grip[0]);
      const drawOffsetY = -Math.round(wSize * grip[1]);
      ctx.save();
      ctx.translate(Math.round(anchor.x), Math.round(anchor.y));
      if (anchor.flipX === -1) ctx.scale(-1, 1);
      ctx.rotate(rot);
      AssetManager.drawCrisp(
        ctx,
        hdDrawable,
        cellCol * cellW,
        cellRow * cellH,
        cellW,
        cellH,
        drawOffsetX,
        drawOffsetY,
        wSize,
        wSize
      );
      ctx.restore();
      return;
    }

    if (!key) return;
    const img = this.assets.getImage(key);
    if (!img || img.naturalWidth <= 0) return;

    const toolDrawable = this.getCachedTintedTool(key, img, filter);
    const drawOffsetX = isSwingTool
      ? Math.round(-wSize * 0.22)
      : isWaterCan
      ? Math.round(-wSize * 0.34)
      : Math.round(-wSize * 0.32);
    const drawOffsetY = isSwingTool
      ? Math.round(-wSize * 0.78)
      : isWaterCan
      ? Math.round(-wSize * 0.42)
      : Math.round(-wSize * 0.72);
    ctx.save();
    ctx.translate(Math.round(anchor.x), Math.round(anchor.y));
    if (anchor.flipX === -1) ctx.scale(-1, 1);
    ctx.rotate(rot);
    AssetManager.drawCrisp(
      ctx,
      toolDrawable,
      0,
      0,
      img.naturalWidth,
      img.naturalHeight,
      drawOffsetX,
      drawOffsetY,
      wSize,
      wSize
    );
    ctx.restore();
  }

  /**
   * Renders the real PNG icon of the equipped tool/weapon attached to the protagonist's hand,
   * swinging through a smooth 3-phase curve (anticipation -> impact -> return) aligned to the target tile.
   */
  private drawPlayerActionTool(
    ctx: CanvasRenderingContext2D,
    player: Player,
    footX: number,
    footY: number,
    _time: number
  ): void {
    const tool = player.actionTool;
    if (!tool || tool === 'unarmed' || player.actionTimer <= 0) return;

    // Ensure the swinging tool strictly matches a real tool/weapon currently in the active hotbar slot
    // (never render any tool or weapon when hands are empty or holding food/seeds/gifts!)
    const activeHand = this.currentEquippedItemId;
    if (!activeHand || !this.isVisualHandToolOrWeapon(activeHand)) return;
    if (tool === 'hoe' && activeHand !== 'hoe') return;
    if (tool === 'axe' && activeHand !== 'axe') return;
    if (tool === 'iron_pickaxe' && activeHand !== 'iron_pickaxe') return;
    if (tool === 'watering_can' && activeHand !== 'watering_can') return;
    if (tool === 'fishing_rod' && activeHand !== 'fishing_rod_basic' && activeHand !== 'fishing_rod_fiber') return;

    const lvMap = this.currentToolLevels;
    let resolvedKey: AssetKey = 'uiSword';
    let materialFilter = 'none';
    let isBowAction = false;
    let isScytheAction = false;
    let activeWeaponId: string | null = null;

    if (tool === 'hoe') {
      const lv = lvMap?.hoe ?? 1;
      resolvedKey = lv <= 1 ? 'toolEnxadaMadeira' : 'toolEnxadaFerro';
      materialFilter =
        lv === 2 ? 'saturate(0.35) brightness(0.92)'
        : lv === 3 ? 'sepia(0.75) hue-rotate(-14deg) saturate(1.85)'
        : lv === 5 ? 'sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(115deg) saturate(2.0) brightness(1.12)'
        : 'none';
    } else if (tool === 'axe') {
      const lv = lvMap?.axe ?? 1;
      resolvedKey = lv <= 1 ? 'toolMachadoMadeira' : 'toolMachadoFerro';
      materialFilter =
        lv === 2 ? 'saturate(0.35) brightness(0.92)'
        : lv === 3 ? 'sepia(0.75) hue-rotate(-14deg) saturate(1.85)'
        : lv === 5 ? 'sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(235deg) saturate(1.5) brightness(0.84) contrast(1.25)'
        : 'none';
    } else if (tool === 'iron_pickaxe') {
      const lv = lvMap?.iron_pickaxe ?? 1;
      resolvedKey = lv <= 1 ? 'toolPicaretaMadeira' : 'toolPicaretaFerro';
      materialFilter =
        lv === 2 ? 'saturate(0.35) brightness(0.92)'
        : lv === 3 ? 'sepia(0.75) hue-rotate(-14deg) saturate(1.85)'
        : lv === 5 ? 'sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(115deg) saturate(2.1) brightness(1.14)'
        : 'none';
    } else if (tool === 'watering_can') {
      const lv = lvMap?.watering_can ?? 1;
      resolvedKey = lv <= 1 ? 'toolRegadorMadeira' : 'toolRegadorCobre';
      materialFilter =
        lv === 2 ? 'saturate(0.3) brightness(0.94)'
        : lv === 4 ? 'saturate(0.25) brightness(1.12)'
        : lv === 5 ? 'sepia(0.85) hue-rotate(12deg) saturate(2.2) brightness(1.12)'
        : lv >= 6 ? 'hue-rotate(100deg) saturate(2.0) brightness(1.08)'
        : 'none';
    } else if (tool === 'fishing_rod') {
      resolvedKey = 'uiFishingRod';
    } else if (tool === 'rusty_sword') {
      // Strictly render ONLY the weapon or scythe currently selected in the active hotbar hand slot
      const eqItem = this.currentEquippedItemId;
      if (eqItem === 'scythe') {
        isScytheAction = true;
        const lv = lvMap?.scythe ?? 1;
        resolvedKey = 'uiFoice';
        materialFilter =
          lv === 2 ? 'saturate(0.35) brightness(0.94)'
          : lv === 3 ? 'sepia(0.75) hue-rotate(-14deg) saturate(1.85)'
          : lv === 5 ? 'sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.12)'
          : lv >= 6 ? 'hue-rotate(115deg) saturate(2.0) brightness(1.12)'
          : 'none';
      } else {
        if (
          eqItem !== 'rusty_sword' &&
          eqItem !== 'gear_forest_bow' &&
          eqItem !== 'gear_shadow_blade' &&
          eqItem !== 'gear_solar_sword' &&
          eqItem !== 'gear_sword_mist' &&
          eqItem !== 'gear_mist_staff' &&
          eqItem !== 'gear_war_hammer' &&
          eqItem !== 'gear_sword_iron'
        ) {
          return;
        }
        activeWeaponId = eqItem;
        isBowAction = activeWeaponId === 'gear_forest_bow';
        if (activeWeaponId === 'gear_forest_bow') {
          resolvedKey = 'weaponArcoBosque';
        } else if (activeWeaponId === 'gear_shadow_blade') {
          resolvedKey = 'weaponAdagaSombras';
        } else if (activeWeaponId === 'gear_solar_sword') {
          resolvedKey = 'weaponEspadaSolarMitica';
        } else if (activeWeaponId === 'gear_sword_mist') {
          resolvedKey = 'gearSwordMist';
        } else if (activeWeaponId === 'gear_mist_staff') {
          resolvedKey = 'gearCajadoBruma';
        } else if (activeWeaponId === 'gear_war_hammer') {
          resolvedKey = 'gearMarteloGuerra';
        } else if (activeWeaponId === 'gear_sword_iron') {
          resolvedKey = 'uiSword';
        } else {
          const swordLv = lvMap?.rusty_sword ?? 1;
          resolvedKey = swordLv <= 1 ? 'weaponEspadaMadeira' : 'uiSword';
        }
      }
    }

    const img =
      this.assets.getImage(resolvedKey) ??
      this.assets.getImage(
        isScytheAction
          ? 'uiFoice'
          : tool === 'hoe'
          ? 'uiHoe'
          : tool === 'watering_can'
          ? 'uiWateringCan'
          : tool === 'axe'
          ? 'uiAxe'
          : tool === 'iron_pickaxe'
          ? 'uiPickaxe'
          : tool === 'fishing_rod'
          ? 'uiFishingRod'
          : 'uiSword'
      );
    if (!img) return;

    const p = player.getActionProgress();
    const dir = player.actionFacing;
    const anchor = this.getPlayerHandAnchor(player, footX, footY, dir, 'primary');
    const isLeft = anchor.flipX === -1;

    const weaponSkinId = this.currentCosmetics?.equipped.armamento_visual ?? null;
    const weaponGlowHex = weaponSkinId ? getCosmeticById(weaponSkinId)?.weaponGlowHex : undefined;

    // 3-phase anticipation (0..0.24) -> impact (0.24..0.56) -> smooth return (0.56..1.0)
    const toolSize = this.currentRenderIsIndoor
      ? tool === 'rusty_sword' || tool === 'fishing_rod'
        ? 27
        : 24
      : tool === 'rusty_sword' || tool === 'fishing_rod'
      ? 23
      : 21;

    let angleDeg = 0;
    let handLiftY = 0;
    let handReach = 0;

    if (isBowAction) {
      angleDeg = -10 + 14 * Math.sin(p * Math.PI);
    } else if (isScytheAction) {
      // Wide sweeping scythe reaping arc
      if (p < 0.22) {
        const t = p / 0.22;
        angleDeg = 8 - 84 * Math.sin(t * Math.PI * 0.5);
        handLiftY = -2.2 * t;
      } else if (p < 0.58) {
        const t = (p - 0.22) / 0.36;
        const eased = 1 - Math.pow(1 - t, 2.7);
        angleDeg = -76 + 172 * eased;
        handReach = Math.sin(t * Math.PI) * 3.4;
        handLiftY = -2.2 * (1 - eased) + 1.4 * eased;
      } else {
        const t = (p - 0.58) / 0.42;
        const eased = t * t * (3 - 2 * t);
        angleDeg = 96 + (8 - 96) * eased;
        handLiftY = 1.4 * (1 - eased);
      }
    } else if (tool === 'rusty_sword') {
      if (p < 0.2) {
        const t = p / 0.2;
        angleDeg = 10 - 78 * Math.sin(t * Math.PI * 0.5);
      } else if (p < 0.56) {
        const t = (p - 0.2) / 0.36;
        const eased = 1 - Math.pow(1 - t, 2.8);
        angleDeg = -68 + 148 * eased;
        handReach = Math.sin(t * Math.PI) * 2.8;
      } else {
        const t = (p - 0.56) / 0.44;
        const eased = t * t * (3 - 2 * t);
        angleDeg = 80 + (10 - 80) * eased;
      }
    } else if (tool === 'hoe' || tool === 'axe' || tool === 'iron_pickaxe') {
      if (p < 0.24) {
        // Phase 1: crisp overhead windup anticipation
        const t = p / 0.24;
        const eased = Math.sin(t * Math.PI * 0.5);
        angleDeg = 6 - 72 * eased;
        handLiftY = -2.8 * eased;
      } else if (p < 0.56) {
        // Phase 2: snappy downward strike aligning tool head onto target tile
        const t = (p - 0.24) / 0.32;
        const eased = 1 - Math.pow(1 - t, 3);
        angleDeg = -66 + 138 * eased;
        handLiftY = -2.8 * (1 - eased) + 1.8 * eased;
        handReach = 3.0 * eased;
      } else {
        // Phase 3: smooth ease-in-out return to idle grip angle (+6°)
        const t = (p - 0.56) / 0.44;
        const eased = t * t * (3 - 2 * t);
        angleDeg = 72 + (6 - 72) * eased;
        handLiftY = 1.8 * (1 - eased);
        handReach = 3.0 * (1 - eased);
      }
    } else if (tool === 'watering_can') {
      const tiltCurve =
        p < 0.24
          ? p / 0.24
          : p < 0.72
          ? 1
          : 1 - (p - 0.72) / 0.28;
      angleDeg = 36 * Math.sin(tiltCurve * Math.PI * 0.5);
      handLiftY = -1.2 * Math.sin(tiltCurve * Math.PI);
      handReach = 2.6 * tiltCurve;
    } else if (tool === 'fishing_rod') {
      if (p < 0.28) {
        const t = p / 0.28;
        angleDeg = -48 * Math.sin(t * Math.PI * 0.5);
        handLiftY = -2.0 * t;
      } else if (p < 0.64) {
        const t = (p - 0.28) / 0.36;
        const eased = 1 - Math.pow(1 - t, 2.6);
        angleDeg = -48 + 102 * eased;
        handReach = 2.4 * eased;
        handLiftY = -2.0 * (1 - eased);
      } else {
        const t = (p - 0.64) / 0.36;
        const eased = t * t * (3 - 2 * t);
        angleDeg = 54 + (6 - 54) * eased;
        handReach = 2.4 * (1 - eased);
      }
    }

    // Subtle directional alignment toward explicit target tile impact point during strike phase
    let targetBiasRad = 0;
    if (
      player.actionImpactX !== null &&
      player.actionImpactY !== null &&
      p >= 0.24 &&
      p <= 0.78
    ) {
      const dx = (player.actionImpactX - anchor.x) * (isLeft ? -1 : 1);
      const dy = player.actionImpactY - anchor.y;
      const aimAngle = Math.atan2(dy, Math.max(8, Math.abs(dx)));
      const weight = Math.sin(Math.min(1, (p - 0.24) / 0.54) * Math.PI);
      targetBiasRad = Math.max(-0.24, Math.min(0.24, aimAngle * 0.32)) * weight;
    }

    const dirVec = player.getDirectionVector(dir);
    const handX = Math.round(anchor.x + dirVec.x * handReach);
    const handY = Math.round(anchor.y + handLiftY + dirVec.y * handReach * 0.6);
    const angle = angleDeg * (Math.PI / 180) + targetBiasRad;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(handX, handY);
    if (isLeft) {
      ctx.scale(-1, 1);
    }
    if (dir === 'south' && tool === 'rusty_sword' && !isBowAction) {
      ctx.rotate(Math.PI * 0.35 + angle);
    } else if (dir === 'north' && tool === 'rusty_sword' && !isBowAction) {
      ctx.rotate(-Math.PI * 0.55 + angle);
    } else {
      ctx.rotate(angle);
    }

    // Luminous swing motion smear arc for swords, scythe, and heavy farm/mining tools (with cosmetic weaponGlowHex!)
    if (tool === 'rusty_sword' && !isBowAction && p > 0.16 && p < 0.78) {
      const trailAlpha = Math.sin(((p - 0.16) / 0.62) * Math.PI) * 0.68;
      const useCosmeticGlow = Boolean(weaponGlowHex && !isScytheAction);
      ctx.save();
      if (useCosmeticGlow && weaponGlowHex) {
        ctx.strokeStyle = weaponGlowHex;
        ctx.globalAlpha = trailAlpha;
      } else if (isScytheAction) {
        ctx.strokeStyle = `rgba(146, 240, 198, ${trailAlpha.toFixed(2)})`;
      } else if (activeWeaponId === 'gear_shadow_blade') {
        ctx.strokeStyle = `rgba(192, 132, 252, ${trailAlpha.toFixed(2)})`;
      } else if (activeWeaponId === 'gear_solar_sword') {
        ctx.strokeStyle = `rgba(255, 226, 122, ${trailAlpha.toFixed(2)})`;
      } else {
        ctx.strokeStyle = `rgba(255, 240, 184, ${trailAlpha.toFixed(2)})`;
      }
      ctx.lineWidth = isScytheAction ? 3.5 : activeWeaponId === 'gear_solar_sword' ? 4.5 : 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, toolSize * (isScytheAction ? 0.94 : 0.86), -1.12, -0.1);
      ctx.stroke();

      // Bright crisp inner glint arc when cosmetic weaponGlowHex is active
      if (useCosmeticGlow && weaponGlowHex) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = trailAlpha * 0.72;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, toolSize * 0.92, -0.95, -0.18);
        ctx.stroke();
      }
      ctx.restore();
    } else if (
      (tool === 'axe' || tool === 'hoe' || tool === 'iron_pickaxe') &&
      p > 0.24 &&
      p < 0.68
    ) {
      const swingAlpha = Math.sin(((p - 0.24) / 0.44) * Math.PI) * 0.46;
      ctx.save();
      ctx.strokeStyle = weaponGlowHex
        ? weaponGlowHex
        : tool === 'iron_pickaxe'
        ? `rgba(255, 244, 180, ${swingAlpha.toFixed(2)})`
        : `rgba(239, 228, 206, ${swingAlpha.toFixed(2)})`;
      if (weaponGlowHex) ctx.globalAlpha = swingAlpha;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, toolSize * 0.82, -1.0, -0.18);
      ctx.stroke();
      ctx.restore();
    } else if (tool === 'fishing_rod' && p > 0.28 && p < 0.82) {
      // Crisp cast arc shimmer trailing from the fishing rod tip
      const castAlpha = Math.sin(((p - 0.28) / 0.54) * Math.PI) * 0.62;
      ctx.save();
      ctx.strokeStyle = `rgba(180, 232, 255, ${castAlpha.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.round(toolSize * 0.66), Math.round(-toolSize * 0.68));
      ctx.quadraticCurveTo(
        Math.round(toolSize * 1.1),
        Math.round(-toolSize * 0.35),
        Math.round(toolSize * 0.95),
        Math.round(toolSize * 0.22)
      );
      ctx.stroke();
      ctx.restore();
    }

    // Soft cosmetic weaponGlowHex blade aura when swinging a weapon with an active visual glow
    if (weaponGlowHex && tool === 'rusty_sword' && !isScytheAction && p > 0.1 && p < 0.88) {
      const glowAlpha = Math.sin(((p - 0.1) / 0.78) * Math.PI) * 0.36;
      ctx.save();
      ctx.fillStyle = weaponGlowHex;
      ctx.globalAlpha = glowAlpha;
      ctx.beginPath();
      ctx.arc(Math.round(toolSize * 0.34), Math.round(-toolSize * 0.48), toolSize * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw real tool PNG anchored cleanly at handle grip (preferring Ragnarok HD v4 tools_held_sheet.png)
    const hdActionToolCell = getRagnarokHeldToolCellIndex(activeHand);
    const hdActionToolsSheet =
      hdActionToolCell >= 0 ? this.assets.getImage(RAGNAROK_TOOLS_SHEET_KEY) : null;
    if (hdActionToolCell >= 0 && hdActionToolsSheet && hdActionToolsSheet.naturalWidth > 0) {
      const anchors = getRagnarokAnchors();
      const gridCols = anchors.toolsSheet?.grid?.[0] ?? 4;
      const cellW = anchors.toolsSheet?.cellSize?.[0] ?? 256;
      const cellH = anchors.toolsSheet?.cellSize?.[1] ?? 256;
      const grip = anchors.toolsSheet?.gripPivotNormalized ?? [0.16, 0.84];
      const cellCol = hdActionToolCell % gridCols;
      const cellRow = Math.floor(hdActionToolCell / gridCols);
      const hdDrawable = this.getCachedTintedTool(
        `${RAGNAROK_TOOLS_SHEET_KEY}` as AssetKey,
        hdActionToolsSheet,
        materialFilter
      );
      ctx.drawImage(
        hdDrawable,
        cellCol * cellW,
        cellRow * cellH,
        cellW,
        cellH,
        -Math.round(toolSize * grip[0]),
        -Math.round(toolSize * grip[1]),
        toolSize,
        toolSize
      );
    } else {
      const toolDrawable = this.getCachedTintedTool(resolvedKey, img, materialFilter);
      ctx.drawImage(
        toolDrawable,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        Math.round(-toolSize * 0.22),
        Math.round(-toolSize * 0.8),
        toolSize,
        toolSize
      );
    }

    // Crisp impact glint/dust flash right at the tool tip during peak impact window
    if (
      (tool === 'iron_pickaxe' || tool === 'axe' || tool === 'hoe' || isScytheAction) &&
      p >= 0.44 &&
      p <= 0.66
    ) {
      const sparkAlpha = Math.sin(((p - 0.44) / 0.22) * Math.PI) * 0.9;
      const tipX = Math.round(toolSize * 0.62);
      const tipY = Math.round(-toolSize * 0.62);
      ctx.fillStyle = isScytheAction
        ? `rgba(146, 240, 198, ${sparkAlpha.toFixed(2)})`
        : tool === 'iron_pickaxe'
        ? `rgba(255, 244, 180, ${sparkAlpha.toFixed(2)})`
        : tool === 'axe'
        ? `rgba(239, 228, 206, ${sparkAlpha.toFixed(2)})`
        : `rgba(217, 180, 91, ${sparkAlpha.toFixed(2)})`;
      ctx.fillRect(tipX - 3, tipY, 7, 1.5);
      ctx.fillRect(tipX, tipY - 3, 1.5, 7);
    }

    // Animated water stream droplets pouring directly from watering can spout
    if (tool === 'watering_can' && p > 0.18 && p < 0.86) {
      ctx.fillStyle = '#6CCFF6';
      for (let i = 0; i < 3; i++) {
        const dropPhase = (p * 4.5 + i * 0.33) % 1;
        const dx = toolSize * 0.72 + dropPhase * 7;
        const dy = -toolSize * 0.34 + dropPhase * 12;
        ctx.fillRect(Math.round(dx), Math.round(dy), 2, 2);
      }
    }

    ctx.restore();
  }

  private drawPlayerHeldLantern(
    ctx: CanvasRenderingContext2D,
    player: Player,
    footX: number,
    footY: number,
    time: number
  ): void {
    const anchor = this.getPlayerHandAnchor(player, footX, footY, player.facing, 'lantern');
    const swingX = Math.sin(time * 2.8) * 0.6 + (player.isMoving ? anchor.rotDelta * 8 : 0);
    const lx = Math.round(anchor.x - 3 + swingX);
    const ly = Math.round(anchor.y - 2 + Math.sin(time * 2.5) * 0.5);
    const glowPulse = 0.78 + 0.22 * Math.sin(time * 4.2);
    const flicker = Math.sin(time * 7.2) > -0.2;

    // Warm oscillating amber halo around the lantern (cached glow sprite)
    this.drawCachedGlow(ctx, lx + 3, ly + 4, 13 * glowPulse, '255,232,164', 0.36 * glowPulse, 0.42);

    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(lx, ly, 6, 8);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(lx + 1, ly - 1, 4, 1);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(lx + 1, ly + 2, 4, 5);
    ctx.fillStyle = flicker ? PALETTE.lampCore : '#F5C973';
    ctx.fillRect(lx + 2, ly + 3, 2, 3);
  }

  private drawChimneySmoke(ctx: CanvasRenderingContext2D, map: GameMap, time: number): void {
    // House chimney on Farm, or Bakery oven chimney in Cinzaverde Square
    const baseX =
      map.id === 'farm'
        ? 8 * WORLD.TILE_SIZE + 6 * WORLD.TILE_SIZE - 36
        : 20 * WORLD.TILE_SIZE + 7 * WORLD.TILE_SIZE - 32;
    const baseY =
      map.id === 'farm' ? 3 * WORLD.TILE_SIZE - 18 : 5 * WORLD.TILE_SIZE - 20;

    for (let i = 0; i < 4; i++) {
      const cycle = (time * 0.45 + i * 0.25) % 1;
      const sx = Math.round(baseX + Math.sin(cycle * 5 + i) * 6 + cycle * 12);
      const sy = Math.round(baseY - cycle * 34);
      const size = Math.round(4 + cycle * 6);
      const alpha = (1 - cycle) * 0.28;
      ctx.fillStyle = `rgba(239, 228, 206, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, size, size);
    }
  }

  private drawFireflies(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    time: number,
    season: TimeSnapshot['season'] = 'spring'
  ): void {
    const isSwamp = map.id === 'swamp';
    const summerBoost = season === 'summer' ? 1.28 : 1.0;
    for (const f of this.fireflies) {
      // Barn runic motes only belong on Deep-Root Farm & Mist Swamp
      if (f.isRune && map.id !== 'farm' && !isSwamp) continue;
      // Winter suppresses warm meadow fireflies (keeps swamp/barn runes magical)
      if (season === 'winter' && !f.isRune && !isSwamp) continue;
      const x = Math.round(f.baseX + Math.cos(time * f.speed + f.phase) * f.radiusX);
      const y = Math.round(f.baseY + Math.sin(time * f.speed * 1.3 + f.phase) * f.radiusY);
      const glow = Math.min(1, (0.35 + 0.65 * Math.abs(Math.sin(time * 2.1 + f.phase))) * summerBoost);

      if (f.isRune || isSwamp) {
        ctx.fillStyle = `rgba(63, 224, 160, ${(glow * 0.42).toFixed(2)})`;
        ctx.fillRect(x - 1, y - 1, 5, 5);
        ctx.fillStyle = `rgba(182, 255, 210, ${glow.toFixed(2)})`;
        ctx.fillRect(x, y, 2, 2);
      } else {
        ctx.fillStyle = `rgba(232, 168, 73, ${(glow * 0.34).toFixed(2)})`;
        ctx.fillRect(x - 1, y - 1, 4, 4);
        ctx.fillStyle = `rgba(255, 240, 184, ${glow.toFixed(2)})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  /**
   * Smooth Cozy-Gothic Dynamic Lighting across the full 06:00–02:00 day cycle:
   * - Morning (06:00–11:00): clean soft daylight
   * - Afternoon (11:00–17:00): subtle golden warmth (#E8A849)
   * - Twilight (17:00–20:00): amber-to-violet (#5B587A) dusk transition
   * - Night (20:00–02:00): Petroleum Blue (#1B2A38) darkness with radial light cutouts
   *   around house windows, Gideon's amber eyes, player's auto-lantern (18:30+),
   *   gate/yard lanterns, Ancient Barn runic door (#3FE0A0), and nocturnal Card #02.
   */
  private drawDynamicLighting(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    player: Player,
    cards: CardCollectionSystem,
    timeSnap: TimeSnapshot,
    gameState: GameState,
    time: number,
    hasMagnetRing = false
  ): void {
    const interiorDef = getInteriorDefinition(map.id);
    const isIndoor = interiorDef !== null;
    const isMines = map.id === 'mines';
    const minutes = gameState !== 'PLAYING' ? 19 * 60 + 20 : timeSnap.minutes;

    // 1. Compute smooth tint & darkness overlay for the current minute
    let tintR = 27;
    let tintG = 42;
    let tintB = 56;
    let darknessAlpha = 0;

    if (isMines) {
      // Subterranean Cozy-Gothic catacomb gloom always illuminated by torches & lantern
      tintR = 19;
      tintG = 28;
      tintB = 40;
      darknessAlpha = 0.58;
    } else if (interiorDef) {
      // Outdoor night NEVER darkens dedicated interiors — each room has cozy ambient lighting!
      tintR = interiorDef.ambientR;
      tintG = interiorDef.ambientG;
      tintB = interiorDef.ambientB;
      darknessAlpha = interiorDef.ambientAlpha;
    } else if (minutes < 11 * 60) {
      // Morning (06:00–11:00): crisp clean light with subtle dawn coolness at 06:00
      const t = Math.max(0, Math.min(1, (minutes - 360) / 180));
      tintR = 239;
      tintG = 228;
      tintB = 206;
      darknessAlpha = 0.05 * (1 - t);
    } else if (minutes < 17 * 60) {
      // Afternoon (11:00–17:00): very subtle golden warmth (#E8A849)
      const t = (minutes - 11 * 60) / (6 * 60);
      tintR = 232;
      tintG = 168;
      tintB = 73;
      darknessAlpha = 0.04 + 0.07 * Math.sin(t * Math.PI * 0.85);
    } else if (minutes < 20 * 60) {
      // Twilight (17:00–20:00): smooth amber -> violet (#5B587A) -> night blue (#1B2A38)
      const t = (minutes - 17 * 60) / (3 * 60);
      if (t < 0.5) {
        const k = t * 2;
        tintR = Math.round(232 + (91 - 232) * k);
        tintG = Math.round(168 + (88 - 168) * k);
        tintB = Math.round(73 + (122 - 73) * k);
        darknessAlpha = 0.1 + 0.22 * k;
      } else {
        const k = (t - 0.5) * 2;
        tintR = Math.round(91 + (27 - 91) * k);
        tintG = Math.round(88 + (42 - 88) * k);
        tintB = Math.round(122 + (56 - 122) * k);
        darknessAlpha = 0.32 + 0.28 * k;
      }
    } else {
      // Night (20:00–02:00): Deep Petroleum Blue (#1B2A38)
      const t = Math.min(1, (minutes - 20 * 60) / (4 * 60));
      tintR = 27;
      tintG = 42;
      tintB = 56;
      darknessAlpha = 0.6 + 0.12 * t;
    }

    // Stage 3A: Seasonal Daylight Atmosphere & Cloudy Rain/Storm Tint (outdoors only)
    if (!isMines && !interiorDef && minutes < 18 * 60) {
      if (timeSnap.season === 'summer') {
        tintR = 248;
        tintG = 198;
        tintB = 96;
        darknessAlpha = Math.max(darknessAlpha, 0.08);
      } else if (timeSnap.season === 'autumn') {
        tintR = 214;
        tintG = 128;
        tintB = 64;
        darknessAlpha = Math.max(darknessAlpha, 0.12);
      } else if (timeSnap.season === 'winter') {
        tintR = 144;
        tintG = 186;
        tintB = 228;
        darknessAlpha = Math.max(darknessAlpha, 0.14);
      }

      if (timeSnap.weather === 'rain') {
        tintR = Math.round(tintR * 0.55 + 48 * 0.45);
        tintG = Math.round(tintG * 0.55 + 66 * 0.45);
        tintB = Math.round(tintB * 0.55 + 92 * 0.45);
        darknessAlpha = Math.max(darknessAlpha, 0.22);
      } else if (timeSnap.weather === 'storm') {
        tintR = 34;
        tintG = 48;
        tintB = 72;
        darknessAlpha = Math.max(darknessAlpha, 0.34);
      }
    }

    // Collect active dynamic light sources in screen space
    interface ScreenLight {
      sx: number;
      sy: number;
      radius: number;
      color: 'lamp' | 'rune';
      intensity: number;
    }

    const activeLights: ScreenLight[] = [];
    const nightBoost = isMines
      ? 0.92
      : minutes >= 17 * 60
      ? Math.min(1, (minutes - 17 * 60) / 180)
      : 0;

    for (const light of map.lights) {
      if (light.nightOnly && !isMines && minutes < 17 * 60) {
        continue;
      }
      const sx = light.x - this.camX;
      const sy = light.y - this.camY;
      const pulse =
        light.color === 'rune'
          ? 0.65 + 0.35 * Math.sin(time * light.flickerSpeed + light.phase)
          : 0.88 + 0.12 * Math.sin(time * light.flickerSpeed + light.phase);

      // Boost Gideon's amber eyes & barn runic light cleanly at twilight/night
      const boostScale = light.color === 'rune' ? 1.15 : 0.9 + 0.28 * nightBoost;
      const r = light.radius * boostScale * (0.95 + 0.05 * pulse);

      if (sx + r < 0 || sx - r > this.viewW || sy + r < 0 || sy - r > this.viewH) {
        continue;
      }
      activeLights.push({
        sx,
        sy,
        radius: r,
        color: light.color,
        intensity: light.intensity * pulse,
      });
    }

    // Dynamic warm lights for player-placed Farm Campfires (when lit) & Smelting/Baking Stations
    if (map.id === 'farm' && this.currentPlacedMachines.length > 0) {
      for (const m of this.currentPlacedMachines) {
        const isLitCampfire = m.kind === 'campfire' && m.lit !== false;
        const isActiveWarmStation =
          m.kind === 'station_oven' ||
          m.kind === 'station_furnace' ||
          (m.kind === 'ore_furnace' && m.status === 'processing');
        if (!isLitCampfire && !isActiveWarmStation) continue;
        const wx = m.col * WORLD.TILE_SIZE + 16;
        const wy = m.row * WORLD.TILE_SIZE + 18;
        const sx = wx - this.camX;
        const sy = wy - this.camY;
        const flicker = 0.88 + 0.12 * Math.sin(time * 9.5 + m.col * 1.7 + m.row);
        const r = (isLitCampfire ? 105 : 74) * (0.94 + 0.06 * flicker);
        if (sx + r < 0 || sx - r > this.viewW || sy + r < 0 || sy - r > this.viewH) {
          continue;
        }
        activeLights.push({
          sx,
          sy,
          radius: r,
          color: 'lamp',
          intensity: (isLitCampfire ? 0.96 : 0.72) * flicker,
        });
      }
    }

    // Protagonist's personal lantern (automatically lit from 18:30 onwards or inside the Mines)
    if (gameState === 'PLAYING' && (timeSnap.lanternActive || isMines)) {
      const pulse = 0.91 + 0.06 * Math.sin(time * 3.4) + 0.03 * Math.sin(time * 8.6);
      const ringBonus = hasMagnetRing ? 28 : 0;
      activeLights.push({
        sx: player.x - this.camX,
        sy: player.y - 18 - this.camY,
        radius: ((isMines ? 114 : 98) + ringBonus) * pulse,
        color: 'lamp',
        intensity: 0.95 * pulse,
      });
    }

    // Magnet Ring passive soft emerald-golden night aura around protagonist
    if (gameState === 'PLAYING' && hasMagnetRing && (minutes >= 17 * 60 || isMines)) {
      const ringPulse = 0.85 + 0.15 * Math.sin(time * 4.2);
      activeLights.push({
        sx: player.x - this.camX,
        sy: player.y - 14 - this.camY,
        radius: 78 * ringPulse,
        color: 'rune',
        intensity: 0.65 * ringPulse,
      });
    }

    // Nocturnal / Evening glowing Card pickups
    const isEveningWin = minutes >= 17 * 60;
    for (const pickup of cards.worldPickups) {
      if (
        !cards.isPickupVisible(
          pickup,
          map.id,
          timeSnap.nightCardWindow,
          player.x,
          player.y,
          isEveningWin,
          timeSnap.season
        )
      ) {
        continue;
      }
      if (!pickup.nightOnly && !pickup.eveningOnly) continue;
      const pulse = 0.68 + 0.32 * Math.sin(time * 3.1);
      activeLights.push({
        sx: pickup.x - this.camX,
        sy: pickup.y - 8 - this.camY,
        radius: 56 * pulse,
        color: 'rune',
        intensity: 0.92 * pulse,
      });
    }

    // 2. Render offscreen lightmap: fill darkness/tint, carve warm/runic cutouts via destination-out
    const lCtx = this.lightCtx;
    lCtx.save();
    lCtx.clearRect(0, 0, this.lightCanvas.width, this.lightCanvas.height);

    if (darknessAlpha > 0.005) {
      lCtx.globalCompositeOperation = 'source-over';
      lCtx.fillStyle = `rgba(${tintR}, ${tintG}, ${tintB}, ${darknessAlpha.toFixed(3)})`;
      lCtx.fillRect(0, 0, this.lightCanvas.width, this.lightCanvas.height);

      // Carve soft light holes through twilight, night, or subterranean mines darkness (cached sprite)
      if (minutes >= 17 * 60 || isMines) {
        lCtx.globalCompositeOperation = 'destination-out';
        const cutoutSprite = this.getGlowSprite('0,0,0', 0.45);
        lCtx.imageSmoothingEnabled = true;
        for (const sl of activeLights) {
          const punch = Math.min(0.92, 0.55 + 0.37 * nightBoost) * sl.intensity;
          lCtx.globalAlpha = punch;
          const d = Math.round(sl.radius * 2);
          lCtx.drawImage(cutoutSprite, Math.round(sl.sx - sl.radius), Math.round(sl.sy - sl.radius), d, d);
        }
        lCtx.globalAlpha = 1;
        lCtx.imageSmoothingEnabled = false;
      }
    }
    lCtx.restore();

    // Blit lightmap onto main canvas
    if (darknessAlpha > 0.005) {
      ctx.drawImage(this.lightCanvas, 0, 0);
    }

    // 3. Soft additive warm (#E8A849) & runic emerald (#3FE0A0) blooms (cached glow sprites)
    const bloomStrength = minutes >= 17 * 60 ? 0.42 + 0.58 * nightBoost : 0.25;
    const runeGlow = this.getGlowSprite('63,224,160', 0.38);
    const warmGlow = this.getGlowSprite('232,168,73', 0.38);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    for (const sl of activeLights) {
      const a0 = (sl.color === 'rune' ? 0.36 : 0.3) * sl.intensity * bloomStrength;
      if (a0 <= 0.004) continue;
      ctx.globalAlpha = Math.min(1, a0);
      const d = Math.round(sl.radius * 2);
      ctx.drawImage(
        sl.color === 'rune' ? runeGlow : warmGlow,
        Math.round(sl.sx - sl.radius),
        Math.round(sl.sy - sl.radius),
        d,
        d
      );
    }
    ctx.restore();
  }

  private drawEdgeFog(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    time: number,
    fogMultiplier: number
  ): void {
    // Low drifting Cozy-Gothic fog (#5B587A) using cached glow sprite (zero per-frame gradients)
    ctx.save();
    for (const band of this.fogBands) {
      const span = map.width + band.w;
      let bx = (band.x + time * band.speed) % span;
      if (bx < -band.w) bx += span;
      const by = band.y + Math.sin(time * 0.45 + band.phase) * 5;
      const alpha = Math.min(0.46, band.alpha * fogMultiplier);
      this.drawCachedGlowRect(ctx, bx, by, band.w, band.h, '91,88,122', alpha, 0.45);
    }
    // Extra subtle low drifting ground mist hugging the Graveyard burial lawns (cached glow = zero FPS hit)
    if (map.id === 'graveyard') {
      const graveAlpha = Math.min(0.28, 0.1 + 0.09 * fogMultiplier);
      const ribbons = [
        { y: 185, w: 300, h: 52, speed: 7.5, phase: 0.4 },
        { y: 295, w: 340, h: 58, speed: -6.2, phase: 1.7 },
        { y: 410, w: 310, h: 54, speed: 8.4, phase: 3.1 },
        { y: 515, w: 280, h: 48, speed: -5.4, phase: 4.5 },
      ];
      for (const r of ribbons) {
        const span = map.width + r.w;
        let rx = ((r.phase * 190 + time * r.speed) % span + span) % span - r.w * 0.5;
        const ry = r.y + Math.sin(time * 0.55 + r.phase) * 6;
        this.drawCachedGlowRect(ctx, rx, ry, r.w, r.h, '142,158,184', graveAlpha, 0.48);
      }
    }
    ctx.restore();
  }

  private drawNocturnalCard02Shimmer(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    time: number
  ): void {
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const mx = ((i * 83 + time * (6 + (i % 4) * 2)) % (map.width - 64)) + 32;
      const my = 120 + ((i * 59) % (map.height - 190)) + Math.sin(time * 1.4 + i) * 10;
      const pulse = 0.25 + 0.55 * Math.abs(Math.sin(time * 1.9 + i * 1.3));
      ctx.fillStyle = `rgba(63, 224, 160, ${(pulse * 0.45).toFixed(2)})`;
      ctx.fillRect(Math.round(mx) - 1, Math.round(my) - 1, 4, 4);
      ctx.fillStyle = `rgba(166, 255, 224, ${(pulse * 0.85).toFixed(2)})`;
      ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
    }
    ctx.restore();
  }

  private drawNpcNameplate(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    label: string
  ): void {
    ctx.save();
    ctx.font = '700 24px "Inter", "Segoe UI", system-ui, sans-serif';
    const textW = Math.ceil(ctx.measureText(label).width);
    const padX = 18;
    const boxW = textW + padX * 2;
    const boxH = 40;
    const bx = Math.round(cx - boxW * 0.5);
    const by = Math.round(cy - boxH);

    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = PALETTE.uiGold;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 1.5, by + 1.5, boxW - 3, boxH - 3);

    ctx.fillStyle = PALETTE.uiText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, by + boxH * 0.5 + 1);
    ctx.restore();
  }

  private drawNpcSpeechBalloon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    label: string
  ): void {
    ctx.save();
    ctx.font = '700 25px "Inter", "Segoe UI", system-ui, sans-serif';
    const textW = Math.ceil(ctx.measureText(label).width);
    const padX = 20;
    const boxW = textW + padX * 2;
    const boxH = 42;
    const bx = Math.round(cx - boxW * 0.5);
    const by = Math.round(cy - boxH - 9);

    // Speech balloon box in native 1080p HD vector quality
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = PALETTE.uiGold;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 1.5, by + 1.5, boxW - 3, boxH - 3);

    // Crisp speech pointer tail
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 9, by + boxH, 18, 6);
    ctx.fillRect(cx - 3, by + boxH + 6, 6, 6);
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(cx - 6, by + boxH - 3, 12, 6);

    ctx.fillStyle = PALETTE.uiText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, by + boxH * 0.5 + 1);
    ctx.restore();
  }

  private drawVignette(ctx: CanvasRenderingContext2D): void {
    const key = `${this.viewW}x${this.viewH}`;
    if (!this.vignetteGrad || this.vignetteGradKey !== key) {
      const grad = ctx.createRadialGradient(
        this.viewW * 0.5,
        this.viewH * 0.5,
        this.viewH * 0.42,
        this.viewW * 0.5,
        this.viewH * 0.5,
        this.viewW * 0.62
      );
      grad.addColorStop(0, 'rgba(27, 42, 56, 0)');
      grad.addColorStop(1, 'rgba(27, 42, 56, 0.34)');
      this.vignetteGrad = grad;
      this.vignetteGradKey = key;
    }
    ctx.fillStyle = this.vignetteGrad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);
  }

  private drawSafeAreaGuide(ctx: CanvasRenderingContext2D, debugAssetsText: string): void {
    const WIDTH = this.viewW;
    const HEIGHT = this.viewH;
    const SAFE_X = Math.round(WIDTH * 0.05);
    const SAFE_Y = Math.round(HEIGHT * 0.05);
    const SAFE_W = Math.round(WIDTH * 0.9);
    const SAFE_H = Math.round(HEIGHT * 0.9);

    ctx.save();
    // Subtle dark shade in the outer 5% TV overscan zone
    ctx.fillStyle = 'rgba(27, 42, 56, 0.32)';
    ctx.fillRect(0, 0, WIDTH, SAFE_Y);
    ctx.fillRect(0, SAFE_Y + SAFE_H, WIDTH, HEIGHT - (SAFE_Y + SAFE_H));
    ctx.fillRect(0, SAFE_Y, SAFE_X, SAFE_H);
    ctx.fillRect(SAFE_X + SAFE_W, SAFE_Y, WIDTH - (SAFE_X + SAFE_W), SAFE_H);

    // Crisp dashed gold Title-Safe Area 90% border (#D9B45B)
    ctx.strokeStyle = PALETTE.uiGold;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(SAFE_X + 0.5, SAFE_Y + 0.5, SAFE_W - 1, SAFE_H - 1);
    ctx.setLineDash([]);

    // Corner L-brackets for TV calibration clarity
    const b = 8;
    ctx.fillStyle = PALETTE.uiGold;
    // Top-left
    ctx.fillRect(SAFE_X, SAFE_Y, b, 2);
    ctx.fillRect(SAFE_X, SAFE_Y, 2, b);
    // Top-right
    ctx.fillRect(SAFE_X + SAFE_W - b, SAFE_Y, b, 2);
    ctx.fillRect(SAFE_X + SAFE_W - 2, SAFE_Y, 2, b);
    // Bottom-left
    ctx.fillRect(SAFE_X, SAFE_Y + SAFE_H - 2, b, 2);
    ctx.fillRect(SAFE_X, SAFE_Y + SAFE_H - b, 2, b);
    // Bottom-right
    ctx.fillRect(SAFE_X + SAFE_W - b, SAFE_Y + SAFE_H - 2, b, 2);
    ctx.fillRect(SAFE_X + SAFE_W - 2, SAFE_Y + SAFE_H - b, 2, b);

    // Bottom-center safe area measurement tag inside the guide
    ctx.font = '700 8px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(WIDTH / 2 - 64, SAFE_Y + SAFE_H - 13, 128, 11);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`90% TITLE-SAFE (${this.canvas.width}x${this.canvas.height})`, WIDTH / 2, SAFE_Y + SAFE_H - 7);

    // Discreet bottom-right external asset counter (only visible in [F1] debug mode)
    const assetTextW = Math.ceil(ctx.measureText(debugAssetsText).width);
    const assetBoxW = assetTextW + 10;
    const assetBoxX = SAFE_X + SAFE_W - assetBoxW - 4;
    const assetBoxY = SAFE_Y + SAFE_H - 15;
    ctx.fillStyle = PALETTE.uiBg;
    ctx.fillRect(assetBoxX, assetBoxY, assetBoxW, 12);
    ctx.strokeStyle = PALETTE.uiGold;
    ctx.lineWidth = 1;
    ctx.strokeRect(assetBoxX + 0.5, assetBoxY + 0.5, assetBoxW - 1, 11);
    ctx.fillStyle = PALETTE.uiText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(debugAssetsText, assetBoxX + assetBoxW * 0.5, assetBoxY + 6.5);

    ctx.restore();
  }

  // ===== STAGE 08C PROCEDURAL DRAW HELPERS (BEACH, WOODS, MINES) =====

  private drawBeachWaterAnimation(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    time: number,
    showGhostShipShimmer: boolean
  ): void {
    const T = map.tileSize;
    const seaImg = this.assets.getImage('tileMarAgua');
    const waterY0 = 14 * T;
    const waterH = Math.max(1, map.height - waterY0);
    ctx.save();

    // 0. Offscreen masked ocean rendering: ZERO per-frame ctx.clip(), cached seaPattern & seaDepthGrad!
    const maskKey = `${map.id}:${map.width}x${map.height}`;
    if (!this.seaMaskCanvas || this.seaMaskMapKey !== maskKey) {
      const mask = document.createElement('canvas');
      mask.width = Math.max(1, map.width);
      mask.height = waterH;
      const mCtx = mask.getContext('2d');
      if (mCtx) {
        mCtx.fillStyle = '#FFFFFF';
        for (let r = 14; r < map.rows; r++) {
          for (let c = 0; c < map.cols; c++) {
            if (map.tiles[r]?.[c] === TileType.Water) {
              mCtx.fillRect(c * T, (r - 14) * T, T, T);
            }
          }
        }
      }
      this.seaMaskCanvas = mask;
      this.seaMaskMapKey = maskKey;
    }

    const drawX = Math.max(0, Math.floor(this.camX));
    const drawY = Math.max(waterY0, Math.floor(this.camY));
    const drawRight = Math.min(map.width, Math.ceil(this.camX + this.viewW));
    const drawBottom = Math.min(map.height, Math.ceil(this.camY + this.viewH));
    const drawW = drawRight - drawX;
    const drawH = drawBottom - drawY;

    if (drawW > 0 && drawH > 0) {
      if (
        !this.seaLayerCanvas ||
        this.seaLayerCanvas.width < drawW ||
        this.seaLayerCanvas.height < drawH
      ) {
        const layer = document.createElement('canvas');
        layer.width = Math.max(drawW, Math.ceil(this.viewW) + 4);
        layer.height = Math.max(drawH, Math.ceil(this.viewH) + 4);
        this.seaLayerCanvas = layer;
        this.seaLayerCtx = layer.getContext('2d');
        this.seaPattern = null;
        this.seaPatternImg = null;
        this.seaDepthGrad = null;
        this.seaDepthGradKey = '';
      }

      const slCtx = this.seaLayerCtx;
      if (slCtx && this.seaLayerCanvas && this.seaMaskCanvas) {
        slCtx.save();
        slCtx.globalCompositeOperation = 'source-over';
        slCtx.clearRect(0, 0, drawW, drawH);

        // Cached repeating ocean pattern
        if (seaImg && seaImg.naturalWidth > 0) {
          if (this.seaPatternImg !== seaImg || !this.seaPattern) {
            this.seaPattern = slCtx.createPattern(seaImg, 'repeat');
            this.seaPatternImg = seaImg;
          }
          if (this.seaPattern) {
            const texScale = 0.65;
            const swayX = Math.sin(time * 0.85) * 10 + ((time * 6) % (seaImg.naturalWidth * texScale));
            const swayY = Math.cos(time * 0.72) * 4.5;
            slCtx.save();
            slCtx.imageSmoothingEnabled = true;
            slCtx.translate(swayX - drawX, swayY - drawY);
            slCtx.scale(texScale, texScale);
            slCtx.fillStyle = this.seaPattern;
            const pad = 64;
            slCtx.fillRect(
              (drawX - pad - swayX) / texScale,
              (drawY - pad - swayY) / texScale,
              (drawW + pad * 2) / texScale,
              (drawH + pad * 2) / texScale
            );
            slCtx.restore();
          }
        }

        // Cached continuous vertical ocean depth gradient
        const depthKey = `${waterY0}:${map.height}`;
        if (!this.seaDepthGrad || this.seaDepthGradKey !== depthKey) {
          const depthGrad = slCtx.createLinearGradient(0, 0, 0, waterH);
          depthGrad.addColorStop(0, 'rgba(92, 188, 200, 0.16)');
          depthGrad.addColorStop(0.35, 'rgba(24, 86, 112, 0.10)');
          depthGrad.addColorStop(1, 'rgba(10, 32, 52, 0.36)');
          this.seaDepthGrad = depthGrad;
          this.seaDepthGradKey = depthKey;
        }
        slCtx.save();
        slCtx.translate(0, waterY0 - drawY);
        slCtx.fillStyle = this.seaDepthGrad;
        slCtx.fillRect(0, drawY - waterY0, drawW, drawH);
        slCtx.restore();

        // Single GPU composite mask against cached ocean silhouette
        slCtx.globalCompositeOperation = 'destination-in';
        slCtx.drawImage(this.seaMaskCanvas, drawX, drawY - waterY0, drawW, drawH, 0, 0, drawW, drawH);
        slCtx.restore();

        // Single blit to main canvas
        ctx.drawImage(this.seaLayerCanvas, 0, 0, drawW, drawH, drawX, drawY, drawW, drawH);
      }
    }

    // 1. Animated white shoreline wave foam advancing & receding smoothly along row 14 (batched fillStyle)
    const minC = Math.max(0, Math.floor(this.camX / T) - 1);
    const maxC = Math.min(map.cols - 1, Math.ceil((this.camX + this.viewW) / T) + 1);
    const shoreY = waterY0;
    const shoreItems: Array<{ sx: number; fy: number; alpha: number }> = [];
    for (let c = minC; c <= maxC; c++) {
      if (map.tiles[14]?.[c] !== TileType.Water) continue;
      const wave = Math.sin(time * 1.9 + c * 0.65);
      shoreItems.push({
        sx: c * T,
        fy: Math.round(shoreY + wave * 3.8),
        alpha: 0.52 + 0.24 * wave,
      });
    }
    if (shoreItems.length > 0) {
      ctx.fillStyle = '#74C6D2';
      for (const s of shoreItems) {
        ctx.globalAlpha = s.alpha * 0.4;
        ctx.fillRect(s.sx, s.fy - 2, T, 6);
      }
      ctx.fillStyle = '#F4F8F5';
      for (const s of shoreItems) {
        ctx.globalAlpha = s.alpha;
        ctx.fillRect(s.sx, s.fy, T, 3);
      }
      ctx.fillStyle = '#FFFFFF';
      for (const s of shoreItems) {
        ctx.globalAlpha = s.alpha * 0.85;
        ctx.fillRect(s.sx + 5, s.fy - 1, 10, 2);
        ctx.fillRect(s.sx + 19, s.fy, 8, 2);
      }
      ctx.globalAlpha = 1;
    }

    // 2. Sturdy weathered timber pilings supporting the four jetties in the water
    const pilingCols = [5, 7, 12, 14, 15, 17, 22, 24, 26, 35, 37, 40];
    for (const pc of pilingCols) {
      const py = pc >= 35 ? 18 * T : pc >= 12 && pc <= 17 ? 17 * T : 16 * T;
      const px = pc * T + 10;
      ctx.fillStyle = '#2A201A';
      ctx.fillRect(px, py - 2, 10, 14);
      ctx.fillStyle = '#4A382B';
      ctx.fillRect(px + 2, py - 2, 5, 12);
      const ringW = 14 + Math.round(Math.sin(time * 2.4 + pc) * 2);
      ctx.fillStyle = 'rgba(215, 240, 244, 0.48)';
      ctx.fillRect(Math.round(px + 5 - ringW * 0.5), py + 9, ringW, 2);
    }

    // 3. Soft sunlit/moonlit wave glints scattered organically across the sea (single fillStyle)
    ctx.fillStyle = '#DCF6FA';
    for (let i = 0; i < 24; i++) {
      const band = i % 3;
      const speed = band === 0 ? 10 : band === 1 ? 7 : 5;
      const wx = ((i * 59 + Math.round(time * speed)) % (map.width - 48)) + 16;
      const wy = shoreY + 18 + band * 56 + ((i * 23) % 38) + Math.round(Math.sin(time * 1.8 + i) * 2.5);
      const tileCol = Math.floor(wx / T);
      const tileRow = Math.floor(wy / T);
      if (map.tiles[tileRow]?.[tileCol] !== TileType.Water) continue;

      ctx.globalAlpha = 0.24 + 0.22 * Math.sin(time * 2.4 + i * 1.3);
      ctx.beginPath();
      ctx.ellipse(wx, wy, 7 - band, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 4. Ghost Ship Card #10 emerald shimmer in water off the main pier (cached glow sprite)
    if (showGhostShipShimmer && map.ghostShipWaterSpot) {
      const gx = Math.round(map.ghostShipWaterSpot.x);
      const gy = Math.round(map.ghostShipWaterSpot.y);
      const pulse = 0.6 + 0.4 * Math.sin(time * 3.4);
      this.drawCachedGlow(ctx, gx, gy, 24, '63,224,160', 0.65 * pulse, 0.52);

      // Rippling spectral rings
      ctx.strokeStyle = `rgba(166, 255, 224, ${(0.7 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1;
      const r1 = 6 + ((time * 9) % 12);
      ctx.beginPath();
      ctx.ellipse(gx, gy, r1, r1 * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawGnarledTree(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    // Ancient hollow tree in Whispering Woods (houses Card #06) — prioritize HD tree PNG
    const treeKey: AssetKey | null =
      this.assets.getImage('natureSalgueiroPantano')?.naturalWidth
        ? 'natureSalgueiroPantano'
        : this.assets.getImage('natureTreeOak')?.naturalWidth
        ? 'natureTreeOak'
        : this.assets.getImage('natureCiprestePantano')?.naturalWidth
        ? 'natureCiprestePantano'
        : null;
    const treeImg = treeKey ? this.assets.getImage(treeKey) : null;
    const pulse = 0.55 + 0.45 * Math.sin(time * 2.4);

    if (treeKey && treeImg && treeImg.naturalWidth > 0) {
      const crop = this.getCroppedBounds(treeKey, treeImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawH = 112;
      const drawW = Math.min(108, Math.round(drawH * aspect));
      const baseX = Math.round(x + 40);
      const baseY = Math.round(y + 74);

      ctx.save();
      ctx.fillStyle = 'rgba(18, 26, 36, 0.24)';
      ctx.beginPath();
      ctx.ellipse(baseX, baseY - 1, 24, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        treeImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(baseX - drawW * 0.5),
        Math.round(baseY - drawH + 5),
        drawW,
        drawH
      );

      // Subtle pulsing emerald glint inside the ancient root hollow (Card #06 cue)
      this.drawCachedGlow(ctx, baseX, baseY - 18, 15, '63,224,160', 0.42 * pulse, 0.42);
      ctx.fillStyle = `rgba(166, 255, 224, ${(0.55 * pulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(baseX, baseY - 18, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Procedural fallback only while HD sprite has not yet loaded
    ctx.fillStyle = 'rgba(27, 42, 56, 0.32)';
    ctx.beginPath();
    ctx.ellipse(x + 40, y + 72, 30, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 22, y + 28, 36, 42);
    ctx.fillRect(x + 12, y + 58, 16, 12);
    ctx.fillRect(x + 52, y + 58, 16, 12);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 26, y + 32, 28, 34);

    ctx.fillStyle = '#151B24';
    ctx.fillRect(x + 33, y + 46, 14, 16);
    ctx.fillStyle = `rgba(63, 224, 160, ${(0.5 * pulse).toFixed(2)})`;
    ctx.fillRect(x + 37, y + 51, 6, 6);

    ctx.fillStyle = PALETTE.grassDeep;
    ctx.fillRect(x + 4, y + 6, 72, 30);
    ctx.fillStyle = PALETTE.grassDark;
    ctx.fillRect(x + 10, y + 2, 60, 24);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 18, y + 6, 44, 14);
  }

  private drawMenhirStone(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    variant: number
  ): void {
    // Ancient standing runestone in the Whispering Woods circle — prioritize HD monolith PNG
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.5 + variant * 1.1);
    const stoneKey: AssetKey | null =
      this.assets.getImage('buildingLapideQuebrada')?.naturalWidth
        ? 'buildingLapideQuebrada'
        : this.assets.getImage('natureRochedoMontanha')?.naturalWidth
        ? 'natureRochedoMontanha'
        : null;
    const stoneImg = stoneKey ? this.assets.getImage(stoneKey) : null;

    if (stoneKey && stoneImg && stoneImg.naturalWidth > 0) {
      const crop = this.getCroppedBounds(stoneKey, stoneImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawH = 48;
      const drawW = Math.min(40, Math.max(24, Math.round(drawH * aspect)));
      const baseX = Math.round(x + 16);
      const baseY = Math.round(y + 46);

      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 38, 0.26)';
      ctx.beginPath();
      ctx.ellipse(baseX, baseY - 1, 13, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        stoneImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(baseX - drawW * 0.5),
        Math.round(baseY - drawH + 4),
        drawW,
        drawH
      );

      // Pulsing emerald carved rune sigil on the standing monolith
      this.drawCachedGlow(ctx, baseX, baseY - 22, 13, '63,224,160', 0.36 * pulse, 0.45);
      ctx.strokeStyle = `rgba(110, 245, 195, ${(0.55 + 0.4 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(baseX, baseY - 30);
      ctx.lineTo(baseX, baseY - 14);
      ctx.moveTo(baseX - 4, baseY - 25);
      ctx.lineTo(baseX + 4, baseY - 25);
      ctx.moveTo(baseX - 3, baseY - 19);
      ctx.lineTo(baseX + 3, baseY - 19);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Procedural fallback only while HD sprite has not yet loaded
    ctx.fillStyle = 'rgba(27, 42, 56, 0.32)';
    ctx.fillRect(x + 2, y + 42, 28, 8);
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 5, y + 8, 22, 36);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(x + 7, y + 6, 18, 36);
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x + 9, y + 4, 14, 5);
    ctx.fillRect(x + 8, y + 10, 3, 26);

    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 7, y + 36, 18, 6);
    ctx.fillStyle = `rgba(63, 224, 160, ${(0.45 + 0.5 * pulse).toFixed(2)})`;
    ctx.fillRect(x + 15, y + 14, 2, 16);
    ctx.fillRect(x + 12, y + 18, 8, 2);
    ctx.fillRect(x + 13, y + 24, 6, 2);
  }

  private drawForageNode(
    ctx: CanvasRenderingContext2D,
    node: ForageNode,
    time: number
  ): void {
    const cx = Math.round(node.x);
    const cy = Math.round(node.y);
    const sway = Math.round(Math.sin(time * 2.2 + cx * 0.08) * 0.8);

    // Grounded elliptical base shadow
    ctx.fillStyle = 'rgba(20, 30, 42, 0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (node.itemId === 'hardwood') {
      const woodImg =
        this.assets.getImage('uiWood') ?? this.assets.getImage('natureGalhosTocoFazenda');
      if (woodImg && woodImg.naturalWidth > 0) {
        AssetManager.drawCrisp(
          ctx,
          woodImg,
          0,
          0,
          woodImg.naturalWidth,
          woodImg.naturalHeight,
          cx - 14,
          cy - 18,
          28,
          26
        );
        return;
      }
      // Outlined fallen log fallback
      ctx.save();
      ctx.strokeStyle = '#1B1410';
      ctx.lineWidth = 1.5;
      ctx.fillStyle = PALETTE.woodMid;
      ctx.beginPath();
      ctx.roundRect(cx - 10, cy - 4, 20, 9, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.woodTrim;
      ctx.beginPath();
      ctx.ellipse(cx + 8, cy + 0.5, 3, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (node.itemId === 'ancient_bone') {
      const pulse = 0.65 + 0.35 * Math.sin(time * 2.5 + cx * 0.1);
      this.drawCachedGlow(ctx, cx, cy - 3, 15, '196,216,232', 0.22 * pulse, 0.42);
      ctx.save();
      // Tight grounded shadow under relic bone
      ctx.fillStyle = 'rgba(8, 12, 18, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 10, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Crisp ancient ivory bone relic resting on mossy ground
      ctx.strokeStyle = '#2A2521';
      ctx.lineWidth = 1.4;
      ctx.fillStyle = '#E6DEC8';
      ctx.beginPath();
      ctx.roundRect(cx - 8, cy - 3, 16, 5, 2);
      ctx.fill();
      ctx.stroke();
      const knobs: Array<[number, number]> = [
        [cx - 8, cy - 3],
        [cx - 8, cy + 1],
        [cx + 8, cy - 3],
        [cx + 8, cy + 1],
      ];
      for (const [kx, ky] of knobs) {
        ctx.beginPath();
        ctx.arc(kx, ky, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Subtle turquoise rune thread wrapped around center of relic
      ctx.fillStyle = '#3FE0A0';
      ctx.fillRect(cx - 2, cy - 3, 4, 5);
      ctx.restore();
      return;
    }

    if (node.itemId === 'phosphor_mushroom') {
      const pulse = 0.65 + 0.35 * Math.sin(time * 3.2 + cx);
      this.drawCachedGlow(ctx, cx, cy - 5, 18, '63,224,160', 0.48 * pulse, 0.42);

      const mushImg = this.assets.getImage('natureCogumeloPantano');
      if (mushImg && mushImg.naturalWidth > 0) {
        AssetManager.drawCrisp(
          ctx,
          mushImg,
          0,
          0,
          mushImg.naturalWidth,
          mushImg.naturalHeight,
          cx - 15,
          cy - 22,
          30,
          30
        );
        return;
      }
      // Outlined glowing mushroom cap fallback
      ctx.save();
      ctx.strokeStyle = '#142622';
      ctx.lineWidth = 1.4;
      ctx.fillStyle = PALETTE.uiText;
      ctx.beginPath();
      ctx.roundRect(cx - 3, cy - 2, 6, 8, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.rune;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 5, 9, 5.5, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(cx + 9, cy - 3);
      ctx.lineTo(cx - 9, cy - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Rare Herb (real HD mystical lily-herb sprite with soft dewdrop glint)
    const herbPulse = 0.65 + 0.35 * Math.sin(time * 2.8 + cy);
    this.drawCachedGlow(ctx, cx, cy - 6, 15, '63,224,160', 0.24 * herbPulse, 0.42);
    const herbImg =
      this.assets.getImage('flowerLirioBruma') ?? this.assets.getImage('cropAshFennel');
    if (herbImg && herbImg.naturalWidth > 0) {
      AssetManager.drawCrisp(
        ctx,
        herbImg,
        0,
        0,
        herbImg.naturalWidth,
        herbImg.naturalHeight,
        cx - 14 + sway,
        cy - 21,
        28,
        28
      );
      return;
    }
    // Outlined herb cluster fallback
    ctx.save();
    ctx.strokeStyle = '#162820';
    ctx.lineWidth = 1.4;
    ctx.fillStyle = '#3E7A56';
    ctx.beginPath();
    ctx.ellipse(cx - 4 + sway, cy - 3, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 4 + sway, cy - 3, 5, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.runeCore;
    ctx.beginPath();
    ctx.arc(cx + sway, cy - 9, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawMineTorch(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    variant: number
  ): void {
    const isRune = variant === 1;
    this.drawStoneLanternHd(ctx, x - 8, y - 8, time, true, isRune);
  }

  private drawMineFloorGroundFeatures(
    ctx: CanvasRenderingContext2D,
    floor: MineFloorState,
    time: number
  ): void {
    // Twinkling cavern crystals along perimeter walls (intensifying with depth)
    const T = WORLD.TILE_SIZE;
    const crystalColor =
      floor.floor >= 9
        ? '#3FE0A0'
        : floor.floor >= 7
        ? '#E8C55A'
        : floor.floor >= 4
        ? '#9AB4D6'
        : '#D97B48';
    const wallCrystals = [
      { x: 3.5 * T, y: 2.3 * T },
      { x: 8.5 * T, y: 2.2 * T },
      { x: 21.5 * T, y: 2.3 * T },
      { x: 26.2 * T, y: 2.4 * T },
      { x: 2.3 * T, y: 9.5 * T },
      { x: 27.6 * T, y: 11.2 * T },
      { x: 4.5 * T, y: 17.6 * T },
      { x: 25.0 * T, y: 17.4 * T },
    ];
    for (let i = 0; i < wallCrystals.length; i++) {
      const c = wallCrystals[i];
      const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.8 + i * 1.4 + floor.floor));
      ctx.save();
      const grad = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, 18);
      grad.addColorStop(0, crystalColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.34 * pulse;
      ctx.fillStyle = grad;
      ctx.fillRect(c.x - 18, c.y - 18, 36, 36);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = crystalColor;
      ctx.fillRect(Math.round(c.x - 3), Math.round(c.y - 6), 3, 9);
      ctx.fillRect(Math.round(c.x + 1), Math.round(c.y - 9), 3, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = pulse;
      ctx.fillRect(Math.round(c.x + 2), Math.round(c.y - 7), 1, 3);
      ctx.restore();
    }

    // Up Ladder (wooden escape ladder back to Quarry / Deep-Root Farm)
    const ux = Math.round(floor.upLadder.x) - 12;
    const uy = Math.round(floor.upLadder.y) - 16;
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(ux, uy, 24, 26);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(ux + 2, uy, 3, 26);
    ctx.fillRect(ux + 19, uy, 3, 26);
    ctx.fillStyle = PALETTE.uiGold;
    for (let r = 0; r < 5; r++) {
      ctx.fillRect(ux + 4, uy + 3 + r * 5, 16, 2);
    }

    // Working Mine Elevator (propElevadorMina — ONLY in the Mines, floors 1..5!)
    if (floor.elevatorZone) {
      const elevImg = this.assets.getImage('propElevadorMina');
      const ex = Math.round(floor.elevatorZone.x);
      const ey = Math.round(floor.elevatorZone.y);
      if (elevImg && elevImg.naturalWidth > 0) {
        AssetManager.drawCrisp(
          ctx,
          elevImg,
          0,
          0,
          elevImg.naturalWidth,
          elevImg.naturalHeight,
          ex - 30,
          ey - 44,
          60,
          60
        );
      } else {
        ctx.fillStyle = PALETTE.stoneDark;
        ctx.fillRect(ex - 16, ey - 18, 32, 28);
        ctx.fillStyle = PALETTE.uiGold;
        ctx.fillRect(ex - 14, ey - 16, 28, 2);
      }
      const glow = 0.65 + 0.35 * Math.sin(time * 3);
      ctx.fillStyle = `rgba(63, 224, 160, ${glow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey - 38, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boss Floor Broken / Repairable Elevator Shaft (Floors 10, 20, 30)
    if (floor.brokenElevatorZone) {
      const brokenImg = this.assets.getImage('propElevadorMinaQuebrado');
      const bx = Math.round(floor.brokenElevatorZone.x);
      const by = Math.round(floor.brokenElevatorZone.y);
      const canRepair = floor.brokenElevatorZone.canRepair;
      if (brokenImg && brokenImg.naturalWidth > 0) {
        AssetManager.drawCrisp(
          ctx,
          brokenImg,
          0,
          0,
          brokenImg.naturalWidth,
          brokenImg.naturalHeight,
          bx - 34,
          by - 48,
          68,
          68
        );
      } else {
        ctx.fillStyle = '#3B2E2A';
        ctx.fillRect(bx - 20, by - 22, 40, 34);
        ctx.fillStyle = canRepair ? '#3FE0A0' : '#D95B5B';
        ctx.fillRect(bx - 16, by - 8, 32, 4);
      }
      const pulse = 0.5 + 0.45 * Math.sin(time * (canRepair ? 6.0 : 4.2));
      if (canRepair) {
        // Green beacon halo signaling that the Boss is defeated and Elevator can be repaired!
        this.drawCachedGlow(ctx, bx, by - 22, 34, '63, 224, 160', 0.42 * pulse, 0.4);
      }
      ctx.fillStyle = canRepair
        ? `rgba(63, 224, 160, ${pulse.toFixed(2)})`
        : `rgba(232, 138, 73, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx, by - 42, canRepair ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Down Ladder (revealed once floor challenge or Boss is defeated on Floors 1..29)
    if (floor.downLadder && floor.floor < MINE_CONFIG.MAX_FLOOR) {
      const dx = Math.round(floor.downLadder.x) - 12;
      const dy = Math.round(floor.downLadder.y) - 12;
      ctx.fillStyle = '#0E141C';
      ctx.fillRect(dx, dy, 24, 24);
      ctx.strokeStyle = PALETTE.uiGold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(dx + 0.5, dy + 0.5, 23, 23);
      ctx.fillStyle = PALETTE.woodTrim;
      ctx.fillRect(dx + 4, dy + 2, 3, 20);
      ctx.fillRect(dx + 17, dy + 2, 3, 20);
      for (let r = 0; r < 4; r++) {
        ctx.fillRect(dx + 6, dy + 4 + r * 5, 12, 2);
      }
    }
  }

  private drawCatacombExitStairs(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const sx = Math.round(x) - 24;
    const sy = Math.round(y) - 20;
    ctx.save();
    ctx.fillStyle = '#18212C';
    ctx.fillRect(sx, sy, 48, 34);
    ctx.strokeStyle = '#9AA8B8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 0.5, sy + 0.5, 47, 33);
    for (let step = 0; step < 5; step++) {
      ctx.fillStyle = step % 2 === 0 ? '#5C6B7C' : '#4A5766';
      ctx.fillRect(sx + 5, sy + 4 + step * 5, 38, 4);
    }
    const glow = 0.4 + 0.3 * Math.sin(time * 2.5);
    ctx.fillStyle = `rgba(232, 198, 122, ${glow.toFixed(2)})`;
    ctx.fillRect(sx + 8, sy - 3, 32, 3);
    ctx.restore();
  }

  private drawMineMechanism(
    ctx: CanvasRenderingContext2D,
    mech: MineMechanismEntity,
    time: number
  ): void {
    const mx = Math.round(mech.x);
    const my = Math.round(mech.y);
    const pulse = 0.55 + 0.45 * Math.sin(time * 4.2);
    ctx.save();
    // Base pedestal shadow
    ctx.fillStyle = 'rgba(10, 14, 22, 0.52)';
    ctx.beginPath();
    ctx.ellipse(mx, my + 8, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (mech.kind === 'rune') {
      // Glowing Cavern Rune Stone
      const auraColor = mech.activated
        ? `rgba(63, 224, 160, ${(0.45 * pulse).toFixed(2)})`
        : `rgba(110, 178, 255, ${(0.38 * pulse).toFixed(2)})`;
      const grad = ctx.createRadialGradient(mx, my - 4, 2, mx, my - 4, 26);
      grad.addColorStop(0, auraColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my - 4, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#3A4656';
      ctx.fillRect(mx - 10, my - 18, 20, 24);
      ctx.strokeStyle = mech.activated ? '#3FE0A0' : '#7BC4FF';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mx - 9.5, my - 17.5, 19, 23);
      ctx.fillStyle = mech.activated ? '#3FE0A0' : '#A9DCFF';
      ctx.fillRect(mx - 2, my - 13, 4, 14);
      ctx.fillRect(mx - 6, my - 8, 12, 3);
    } else {
      // Sealed Mine Lever
      ctx.fillStyle = '#4B5563';
      ctx.fillRect(mx - 10, my - 4, 20, 10);
      ctx.strokeStyle = '#9CA3AF';
      ctx.strokeRect(mx - 10, my - 4, 20, 10);
      // Lever handle leans left if inactive, right if activated
      ctx.strokeStyle = mech.activated ? '#3FE0A0' : '#E8A849';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(mx, my - 2);
      ctx.lineTo(mx + (mech.activated ? 9 : -9), my - 16);
      ctx.stroke();
      ctx.fillStyle = mech.activated ? '#3FE0A0' : '#F2C94C';
      ctx.beginPath();
      ctx.arc(mx + (mech.activated ? 9 : -9), my - 16, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawMineRock(
    ctx: CanvasRenderingContext2D,
    rock: MineRockEntity,
    time: number
  ): void {
    const cx = Math.round(rock.x);
    const cy = Math.round(rock.y);
    const flash = rock.hitFlash > 0;

    // Ground shadow anchored flush under stone base
    ctx.fillStyle = 'rgba(12, 18, 28, 0.56)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 13, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Colored ore glow halo according to mineral vein
    const glowSpec =
      rock.kind === 'obsidian'
        ? { rgba: '168, 85, 247', rad: 22, base: 0.46 }
        : rock.kind === 'card11' || rock.kind === 'emerald'
        ? { rgba: '63, 224, 160', rad: 22, base: 0.45 }
        : rock.kind === 'gold'
        ? { rgba: '232, 184, 73', rad: 19, base: 0.34 }
        : rock.kind === 'iron'
        ? { rgba: '164, 196, 232', rad: 17, base: 0.24 }
        : rock.kind === 'copper'
        ? { rgba: '224, 124, 68', rad: 17, base: 0.28 }
        : rock.kind === 'quartz'
        ? { rgba: '148, 212, 236', rad: 17, base: 0.26 }
        : null;

    if (glowSpec) {
      const pulse = 0.65 + 0.35 * Math.sin(time * 3.6 + cx * 0.1 + cy * 0.05);
      this.drawCachedGlow(ctx, cx, cy - 2, glowSpec.rad, glowSpec.rgba, glowSpec.base * pulse, 0.42);
    }

    // Use HD pedra_fazenda.png cropped to opaque base so rock touches its shadow with zero gap
    const rockImg = this.assets.getImage('naturePedraFazenda');
    if (rockImg && rockImg.naturalWidth > 0) {
      const crop = this.getCroppedBounds('naturePedraFazenda', rockImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawW = 26;
      const drawH = Math.min(24, Math.max(16, Math.round(drawW / Math.max(0.6, aspect))));
      const drawX = Math.round(cx - drawW * 0.5);
      const drawY = Math.round(cy + 10 - drawH);
      ctx.save();
      AssetManager.drawCrisp(
        ctx,
        rockImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        drawX,
        drawY,
        drawW,
        drawH
      );
      if (flash) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.85;
        AssetManager.drawCrisp(
          ctx,
          rockImg,
          crop.sx,
          crop.sy,
          crop.sw,
          crop.sh,
          drawX,
          drawY,
          drawW,
          drawH
        );
      }
      ctx.restore();
    } else {
      ctx.fillStyle = flash ? PALETTE.uiText : PALETTE.stoneDark;
      ctx.fillRect(cx - 12, cy - 10, 24, 18);
      ctx.fillStyle = flash ? PALETTE.lampCore : PALETTE.stone;
      ctx.fillRect(cx - 10, cy - 12, 20, 17);
      ctx.fillStyle = flash ? '#FFFFFF' : PALETTE.stoneLight;
      ctx.fillRect(cx - 8, cy - 11, 14, 5);
    }

    // Luminous Ore / Mist Crystal veins layered cleanly over the stone
    if (!flash) {
      const sparkle = Math.sin(time * 5.2 + cx) > 0.55;
      if (rock.kind === 'copper') {
        ctx.fillStyle = '#B85D34';
        ctx.fillRect(cx - 6, cy - 6, 5, 4);
        ctx.fillStyle = '#F29A52';
        ctx.fillRect(cx + 2, cy - 4, 5, 4);
        if (sparkle) {
          ctx.fillStyle = '#FFE4B8';
          ctx.fillRect(cx + 3, cy - 3, 2, 2);
        }
      } else if (rock.kind === 'iron') {
        ctx.fillStyle = '#9FB3CC';
        ctx.fillRect(cx - 6, cy - 7, 5, 4);
        ctx.fillStyle = '#DCE8F7';
        ctx.fillRect(cx + 2, cy - 4, 5, 4);
      } else if (rock.kind === 'gold') {
        ctx.fillStyle = '#D9A73E';
        ctx.fillRect(cx - 6, cy - 7, 5, 5);
        ctx.fillRect(cx + 2, cy - 5, 5, 4);
        ctx.fillStyle = '#FFF3BD';
        ctx.fillRect(cx - 5, cy - 6, 2, 2);
        if (sparkle) ctx.fillRect(cx + 3, cy - 4, 2, 2);
      } else if (rock.kind === 'quartz') {
        ctx.fillStyle = '#7FB2C4';
        ctx.fillRect(cx - 5, cy - 9, 4, 8);
        ctx.fillStyle = '#EFE4CE';
        ctx.fillRect(cx + 1, cy - 10, 4, 9);
      } else if (rock.kind === 'obsidian') {
        // Volcanic dark glass obsidian crystals with bright violet-magenta facets
        ctx.fillStyle = '#1E1133';
        ctx.fillRect(cx - 8, cy - 11, 6, 11);
        ctx.fillRect(cx + 1, cy - 13, 6, 12);
        ctx.fillStyle = '#7E22CE';
        ctx.fillRect(cx - 7, cy - 9, 4, 8);
        ctx.fillRect(cx + 2, cy - 11, 4, 9);
        ctx.fillStyle = '#E879F9';
        ctx.fillRect(cx + 3, cy - 10, 2, 5);
        if (sparkle) {
          ctx.fillStyle = '#FDF4FF';
          ctx.fillRect(cx - 6, cy - 8, 2, 2);
        }
      } else if (rock.kind === 'emerald' || rock.kind === 'card11') {
        ctx.fillStyle = PALETTE.rune;
        ctx.fillRect(cx - 6, cy - 10, 4, 9);
        ctx.fillRect(cx + 1, cy - 12, 5, 11);
        ctx.fillStyle = PALETTE.runeCore;
        ctx.fillRect(cx + 2, cy - 10, 2, 6);
        if (sparkle) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cx - 5, cy - 9, 2, 2);
        }
      }
    }

    // Small damage bar if partially mined
    if (rock.hp < rock.maxHp) {
      const ratio = Math.max(0, rock.hp / rock.maxHp);
      ctx.fillStyle = PALETTE.night;
      ctx.fillRect(cx - 10, cy - 18, 20, 3);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(cx - 9, cy - 17, Math.round(18 * ratio), 1);
    }
  }

  private drawMineVaultChest(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    opened: boolean,
    time: number
  ): void {
    this.drawTreasureChestSprite(ctx, x, y, opened, time, 'gold', 34);
  }

  /**
   * Unified 2x1 HD Treasure Chest renderer (`bau_tesouro_sheet.png`: frame 0 closed, frame 1 opened with coins/glow)
   * Shared across Waterfall secret chest, Mines vault chests, and Catacombs chests (eliminating all fillRect chests).
   */
  private drawTreasureChestSprite(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    opened: boolean,
    time: number,
    glowTone: 'emerald' | 'gold',
    targetW = 32
  ): void {
    const cx = Math.round(x);
    const cy = Math.round(y);
    const glowRgb = glowTone === 'gold' ? '217,180,91' : '63,224,160';
    if (!opened) {
      const pulse = 0.62 + 0.38 * Math.sin(time * 3.6 + cx * 0.07);
      this.drawCachedGlow(ctx, cx, cy - 4, 24, glowRgb, 0.45 * pulse, 0.45);
    } else {
      const glint = 0.55 + 0.45 * Math.sin(time * 4.2 + cy * 0.05);
      this.drawCachedGlow(ctx, cx, cy - 6, 18, '255,220,120', 0.24 * glint, 0.45);
    }

    const bauSheet = this.assets.getImage('propBauTesouroSheet');
    if (bauSheet && bauSheet.naturalWidth > 0 && bauSheet.naturalHeight > 0) {
      const fw = Math.floor(bauSheet.naturalWidth / 2);
      const fh = bauSheet.naturalHeight;
      const frame = opened ? 1 : 0;
      const drawW = targetW;
      const drawH = Math.max(22, Math.round(drawW / Math.max(0.65, fw / Math.max(1, fh))));
      ctx.save();
      this.configureSpriteSmoothing(ctx, fw, drawW);
      ctx.drawImage(
        bauSheet,
        frame * fw,
        0,
        fw,
        fh,
        Math.round(cx - drawW * 0.5),
        Math.round(cy + 8 - drawH),
        drawW,
        drawH
      );
      ctx.restore();
      return;
    }

    // Fallback to existing HD crate sprite while `bau_tesouro_sheet.png` is not yet loaded
    const chestImg = this.assets.getImage('furnitureCaixaEmbarque');
    if (chestImg && chestImg.naturalWidth > 0) {
      const crop = this.getCroppedBounds('furnitureCaixaEmbarque', chestImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawW = targetW;
      const drawH = Math.max(20, Math.round(drawW / Math.max(0.65, aspect)));
      ctx.save();
      if (opened) ctx.globalAlpha = 0.72;
      this.configureSpriteSmoothing(ctx, crop.sw, drawW);
      ctx.drawImage(
        chestImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(cx - drawW * 0.5),
        Math.round(cy + 8 - drawH),
        drawW,
        drawH
      );
      ctx.globalAlpha = 1;
      ctx.fillStyle = opened ? '#7A6848' : glowTone === 'gold' ? PALETTE.uiGold : '#3FE0A0';
      ctx.beginPath();
      ctx.arc(cx, cy - 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Minimal outline fallback only if neither image loaded
    ctx.save();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(cx - 14, cy - 10, 28, 18);
    ctx.fillStyle = opened ? '#1A1514' : PALETTE.woodMid;
    ctx.fillRect(cx - 12, cy - 8, 24, 14);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(cx - 14, cy - 10, 28, 3);
    ctx.fillRect(cx - 3, cy - 3, 6, 5);
    ctx.restore();
  }

  /**
   * Full-screen Night Sky -> Dawn sleep transition cutscene:
   * 1. Smooth fade into deep indigo starry night sky with crescent moon, twinkling stars & "Dia X -> Dia Y"
   * 2. Mid-transition advanceDay() runs cleanly behind the night sky
   * 3. Warm golden-orange sunrise fade revealing the 06:00 morning inside the farmhouse
   */
  private drawSleepNightToDawnOverlay(
    ctx: CanvasRenderingContext2D,
    cutscene: {
      phase: 'night_fade_in' | 'night_hold' | 'dawn_fade_out';
      progress: number;
      fromDay: number;
      toDay: number;
      exhausted?: boolean;
    },
    time: number
  ): void {
    const W = this.viewW;
    const H = this.viewH;
    const p = Math.max(0, Math.min(1, cutscene.progress));
    const smooth = p * p * (3 - 2 * p);

    let overlayAlpha = 1;
    let dawnMix = 0; // 0 = deep night sky, 1 = warm golden-orange dawn
    let textAlpha = 1;

    if (cutscene.phase === 'night_fade_in') {
      overlayAlpha = smooth;
      dawnMix = 0;
      textAlpha = Math.max(0, (smooth - 0.35) / 0.65);
    } else if (cutscene.phase === 'night_hold') {
      overlayAlpha = 1;
      dawnMix = Math.max(0, (p - 0.68) / 0.32) * 0.25;
      textAlpha = 1;
    } else {
      // dawn_fade_out: warm sunrise glow brightening into 06:00 morning
      dawnMix = 0.25 + smooth * 0.75;
      overlayAlpha = Math.max(0, 1 - Math.pow(smooth, 1.35));
      textAlpha = Math.max(0, 1 - smooth * 2.4);
    }

    if (overlayAlpha <= 0.005) return;

    ctx.save();
    ctx.globalAlpha = overlayAlpha;

    // 1. Sky gradient blending smoothly from deep indigo night (#070C20 -> #17234B) to warm dawn (#5E3D5E -> #E68A47 -> #FBD488)
    const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
    const topR = lerp(7, 56, dawnMix);
    const topG = lerp(11, 46, dawnMix);
    const topB = lerp(30, 88, dawnMix);
    const midR = lerp(18, 198, dawnMix);
    const midG = lerp(29, 102, dawnMix);
    const midB = lerp(66, 68, dawnMix);
    const botR = lerp(28, 248, dawnMix);
    const botG = lerp(42, 196, dawnMix);
    const botB = lerp(82, 118, dawnMix);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, `rgb(${topR},${topG},${topB})`);
    skyGrad.addColorStop(0.6, `rgb(${midR},${midG},${midB})`);
    skyGrad.addColorStop(1, `rgb(${botR},${botG},${botB})`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Rising golden sunrise horizon bloom during dawn phase
    if (dawnMix > 0.05) {
      const sunY = H * (0.96 - dawnMix * 0.22);
      const sunRad = Math.max(W, H) * (0.35 + dawnMix * 0.25);
      const sunGrad = ctx.createRadialGradient(W * 0.5, sunY, 8, W * 0.5, sunY, sunRad);
      sunGrad.addColorStop(0, `rgba(255, 242, 186, ${(0.85 * dawnMix).toFixed(3)})`);
      sunGrad.addColorStop(0.35, `rgba(244, 168, 86, ${(0.55 * dawnMix).toFixed(3)})`);
      sunGrad.addColorStop(1, 'rgba(232, 120, 64, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, W, H);
    }

    // 3. Twinkling starfield fading naturally as dawn brightens
    const starVis = Math.max(0, 1 - dawnMix * 1.45);
    if (starVis > 0.02) {
      for (let i = 0; i < 48; i++) {
        const sx = ((i * 137.5 + 31) % 100) * 0.01 * W;
        const sy = ((i * 73.1 + 17) % 68) * 0.01 * H + 12;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * (2.2 + (i % 5) * 0.55) + i * 1.7));
        const r = i % 7 === 0 ? 1.8 : i % 3 === 0 ? 1.3 : 0.95;
        ctx.fillStyle = `rgba(236, 242, 255, ${(twinkle * starVis * 0.92).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Glowing Crescent Moon gently drifting across upper-right night sky
    const moonVis = Math.max(0, 1 - dawnMix * 1.25);
    if (moonVis > 0.02) {
      const mx = W * 0.72 + dawnMix * 18;
      const my = H * 0.26 - (cutscene.phase === 'night_hold' ? p * 6 : 0) + dawnMix * 24;
      const moonR = 24;
      const halo = ctx.createRadialGradient(mx, my, moonR * 0.4, mx, my, moonR * 3.1);
      halo.addColorStop(0, `rgba(232, 240, 255, ${(0.32 * moonVis).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(130, 160, 230, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(mx, my, moonR * 3.1, 0, Math.PI * 2);
      ctx.fill();

      // Crescent silhouette using smooth arc + sky-toned shadow bite
      ctx.save();
      ctx.globalAlpha = overlayAlpha * moonVis;
      ctx.fillStyle = '#F5EED8';
      ctx.beginPath();
      ctx.arc(mx, my, moonR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgb(${topR + 6},${topG + 9},${topB + 18})`;
      ctx.beginPath();
      ctx.arc(mx + 9, my - 5, moonR * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Distant valley pine silhouette along the lower horizon
    ctx.fillStyle = `rgba(${lerp(10, 42, dawnMix)}, ${lerp(15, 28, dawnMix)}, ${lerp(32, 40, dawnMix)}, 0.72)`;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 24; x += 24) {
      const hill = H - 30 - Math.sin(x * 0.012) * 14 - Math.cos(x * 0.028) * 7;
      ctx.lineTo(x, hill);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // 6. Subtle bilingual Day transition text ("Dia X → Dia Y" / "Day X → Day Y")
    if (textAlpha > 0.02) {
      const isPt = this.currentLanguage === 'pt-BR';
      const titleText = isPt
        ? `Dia ${cutscene.fromDay} → Dia ${cutscene.toDay}`
        : `Day ${cutscene.fromDay} → Day ${cutscene.toDay}`;
      const subText = cutscene.exhausted
        ? isPt
          ? 'O sono chegou tarde da noite... Um novo amanhecer se aproxima.'
          : 'Sleep caught up late at night... A new dawn approaches.'
        : isPt
        ? 'O vale descansa sob as estrelas...'
        : 'The valley rests beneath the stars...';

      ctx.save();
      ctx.globalAlpha = overlayAlpha * textAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 22px Georgia, "Times New Roman", serif';
      ctx.fillStyle = 'rgba(7, 10, 24, 0.65)';
      ctx.fillText(titleText, W * 0.5 + 1.5, H * 0.48 + 1.5);
      ctx.fillStyle = '#F6ECD4';
      ctx.fillText(titleText, W * 0.5, H * 0.48);

      ctx.font = '400 12px "Inter", "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(218, 228, 246, 0.82)';
      ctx.fillText(subText, W * 0.5, H * 0.48 + 26);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawTitleHeroBackdrop(
    ctx: CanvasRenderingContext2D,
    heroImg: HTMLImageElement,
    time: number
  ): void {
    // Aspect-cover draw of public/assets/ui/hero_art_16x9.jpg with subtle atmospheric drift
    const scale = Math.max(
      this.viewW / heroImg.naturalWidth,
      this.viewH / heroImg.naturalHeight
    ) * 1.03;
    const dw = heroImg.naturalWidth * scale;
    const dh = heroImg.naturalHeight * scale;
    const driftX = Math.sin(time * 0.22) * 5;
    const driftY = Math.cos(time * 0.17) * 3;
    const dx = Math.round((this.viewW - dw) * 0.5 + driftX);
    const dy = Math.round((this.viewH - dh) * 0.5 + driftY);

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(heroImg, dx, dy, Math.round(dw), Math.round(dh));
    ctx.imageSmoothingEnabled = false;

    // Cozy-Gothic darkened veil so title typography & parchment frame stand out sharply
    const grad = ctx.createLinearGradient(0, 0, 0, this.viewH);
    grad.addColorStop(0, 'rgba(27, 42, 56, 0.56)');
    grad.addColorStop(0.5, 'rgba(27, 42, 56, 0.44)');
    grad.addColorStop(1, 'rgba(27, 42, 56, 0.78)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Animated drifting fog ribbons (#5B587A) sweeping across the hero artwork
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const bandW = 240 + (i % 3) * 70;
      const bandH = 34 + (i % 2) * 14;
      const speed = 10 + i * 2.8;
      const rawX = ((time * speed + i * 135) % (this.viewW + bandW)) - bandW;
      const rawY = 232 + (i % 3) * 38 + Math.sin(time * 0.7 + i * 1.4) * 6;
      const alpha = 0.16 + 0.05 * Math.sin(time * 0.6 + i);

      this.drawCachedGlowRect(ctx, rawX, rawY, bandW, bandH, '91,88,122', alpha, 0.45);
    }

    // Gentle floating amber & emerald fireflies over the mist
    for (let i = 0; i < 10; i++) {
      const fx =
        ((i * 71 + 40 + Math.sin(time * (0.45 + (i % 3) * 0.15) + i * 1.7) * 34) % this.viewW +
          this.viewW) %
        this.viewW;
      const fy = 60 + (i * 29) % 240 + Math.cos(time * (0.6 + (i % 2) * 0.2) + i) * 14;
      const pulse = 0.4 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.4 + i * 2.1));
      const isRune = i % 3 === 0;
      ctx.fillStyle = isRune
        ? `rgba(63, 224, 160, ${(pulse * 0.28).toFixed(2)})`
        : `rgba(232, 168, 73, ${(pulse * 0.28).toFixed(2)})`;
      ctx.fillRect(Math.round(fx - 2), Math.round(fy - 2), 6, 6);
      ctx.fillStyle = isRune
        ? `rgba(166, 255, 224, ${pulse.toFixed(2)})`
        : `rgba(255, 240, 184, ${pulse.toFixed(2)})`;
      ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
    }
    ctx.restore();
  }

  private drawMineEnemy(
    ctx: CanvasRenderingContext2D,
    enemy: MineEnemyEntity,
    time: number
  ): void {
    const cx = Math.round(enemy.x);
    const footY = Math.round(enemy.y + 7);
    const cy = Math.round(enemy.y);
    const flash = enemy.hitFlash > 0;
    const isGolem = enemy.kind === 'golem';
    const isBoss = Boolean(enemy.isBoss);
    const catalog = MINE_ENEMY_CATALOG[enemy.kind];
    const isSlimeLike = enemy.kind === 'slime' || enemy.kind === 'magma_slime';
    const isFlying =
      enemy.kind === 'bat' ||
      enemy.kind === 'ember_wraith' ||
      enemy.kind === 'slate_gargoyle' ||
      enemy.kind === 'mist_herald';
    const isHeavy = isGolem || isBoss || enemy.kind === 'obsidian_knight' || enemy.kind === 'iron_beetle';

    // Distinct physical animation personality per enemy species
    let hop = 0;
    let tilt = 0;
    let scaleX = 1;
    let scaleY = 1;
    let shadowScale = 1;

    if (isSlimeLike) {
      const s = Math.sin(enemy.hopPhase);
      if (s > 0) {
        const lift = Math.pow(s, 0.85);
        hop = lift * 10.5;
        scaleX = 1 - lift * 0.16;
        scaleY = 1 + lift * 0.22;
        shadowScale = 1 - lift * 0.34;
      } else {
        const compress = Math.abs(s);
        hop = 0;
        scaleX = 1 + compress * 0.24;
        scaleY = 1 - compress * 0.2;
        shadowScale = 1 + compress * 0.16;
      }
      tilt = (enemy.moveVx / 45) * 0.08;
    } else if (isFlying) {
      const flutter = Math.sin(time * 12.5 + enemy.hopPhase);
      hop = (enemy.kind === 'bat' ? 10 : 7) + flutter * 4.2;
      tilt = Math.max(-0.22, Math.min(0.22, (enemy.moveVx / 82) * 0.2));
      scaleX = 1 + flutter * 0.06;
      scaleY = 1 - flutter * 0.05;
      shadowScale = 0.72 - flutter * 0.14;
    } else if (isHeavy) {
      if (enemy.isMoving) {
        const stride = Math.abs(Math.sin(enemy.walkTimer));
        hop = stride * (isBoss ? 3.2 : 2.6);
        tilt = Math.sin(enemy.walkTimer) * (isBoss ? 0.05 : 0.065);
        const stompImpact = stride < 0.28 ? (0.28 - stride) / 0.28 : 0;
        scaleX = 1 + stompImpact * 0.09 - stride * 0.02;
        scaleY = 1 - stompImpact * 0.08 + stride * 0.03;
        shadowScale = 1 + stompImpact * 0.14 - stride * 0.1;
      } else {
        const breathe = Math.sin(time * 2.0 + enemy.hopPhase);
        scaleY = 1 + breathe * 0.025;
        scaleX = 1 - breathe * 0.015;
      }
    } else {
      if (enemy.isMoving) {
        hop = Math.abs(Math.sin(enemy.walkTimer)) * 3.6;
        tilt = Math.sin(enemy.walkTimer) * 0.1;
        const sq = Math.sin(enemy.walkTimer * 2);
        scaleX = 1 + sq * 0.04;
        scaleY = 1 - sq * 0.04;
        shadowScale = 1 - (hop / 3.6) * 0.2;
      } else {
        const breathe = Math.sin(time * 2.4 + enemy.hopPhase);
        scaleY = 1 + breathe * 0.016;
        scaleX = 1 - breathe * 0.008;
      }
    }

    // Elite Golem & Floor 10/20/30 Boss telegraphed seismic shockwave warning ring
    if ((isGolem || isBoss) && (enemy.shockwaveChargeTimer ?? 0) > 0) {
      const maxT = Math.max(0.1, enemy.shockwaveChargeMax ?? 0.85);
      const chargePct = 1 - Math.max(0, (enemy.shockwaveChargeTimer ?? 0) / maxT);
      const pulse = 0.55 + Math.sin(time * 26) * 0.3;
      const warnR = enemy.shockwaveMaxRadius ?? 120;
      const fillRgb =
        enemy.kind === 'boss_obsidian_sentinel'
          ? '168, 85, 247'
          : enemy.kind === 'boss_mist_sovereign'
          ? '45, 212, 191'
          : '232, 72, 48';
      const strokeRgb =
        enemy.kind === 'boss_obsidian_sentinel'
          ? '232, 168, 255'
          : enemy.kind === 'boss_mist_sovereign'
          ? '153, 246, 228'
          : '255, 168, 72';
      ctx.save();
      ctx.fillStyle = `rgba(${fillRgb}, ${0.12 + chargePct * 0.24})`;
      ctx.beginPath();
      ctx.ellipse(cx, footY, warnR * chargePct, warnR * 0.66 * chargePct, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${strokeRgb}, ${pulse})`;
      ctx.lineWidth = isBoss ? 3 : 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.ellipse(cx, footY, warnR, warnR * 0.66, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Reactive elliptical ground shadow anchored at enemy feet
    ctx.fillStyle = isBoss ? 'rgba(8, 12, 20, 0.68)' : 'rgba(15, 22, 32, 0.52)';
    ctx.beginPath();
    ctx.ellipse(
      cx,
      footY,
      (isBoss ? 28 : isGolem ? 14 : 11) * Math.max(0.45, shadowScale),
      (isBoss ? 9.5 : isGolem ? 4.6 : 3.8) * Math.max(0.45, shadowScale),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Aura glow for Slimes, Elite Golem, spectral deep enemies & Floor 10/20/30 Bosses
    if (
      isSlimeLike ||
      enemy.isElite ||
      isBoss ||
      enemy.kind === 'ember_wraith' ||
      enemy.kind === 'mist_herald' ||
      enemy.kind === 'obsidian_knight'
    ) {
      const pulse = 0.55 + 0.45 * Math.sin(time * (isBoss ? 5.2 : 4.5) + enemy.hopPhase);
      const auraR = isBoss ? 52 : enemy.isElite ? 32 : 24;
      const auraRgb =
        enemy.kind === 'boss_ember_golem' || enemy.kind === 'ember_wraith' || enemy.kind === 'magma_slime'
          ? '249, 115, 22'
          : enemy.kind === 'boss_obsidian_sentinel' || enemy.kind === 'obsidian_knight'
          ? '192, 132, 252'
          : enemy.kind === 'boss_mist_sovereign' || enemy.kind === 'mist_herald'
          ? '45, 212, 191'
          : enemy.isElite
          ? '242, 201, 76'
          : '63, 224, 160';
      this.drawCachedGlow(
        ctx,
        cx,
        footY - (isBoss ? 34 : 14) - hop,
        auraR,
        auraRgb,
        (isBoss ? 0.52 : enemy.isElite ? 0.42 : 0.34) * pulse,
        0.42
      );
    }

    // Lookup animated spritesheet (4x4 legacy sheets OR 1024x256 4x1 horizontal strips for the 10 new enemies/bosses)
    const sheetKey = (catalog?.assetKey ?? null) as AssetKey | null;
    const animSheet = sheetKey ? this.assets.getImage(sheetKey) : null;

    if (animSheet && animSheet.naturalWidth >= 128 && animSheet.naturalHeight >= 128) {
      const is4x1 = catalog?.grid === '4x1' || animSheet.naturalWidth >= animSheet.naturalHeight * 3;
      const fw = Math.floor(animSheet.naturalWidth / 4);
      const fh = is4x1 ? animSheet.naturalHeight : Math.floor(animSheet.naturalHeight / 4);
      const col = isFlying
        ? Math.floor(time * 9.5 + enemy.hopPhase) % 4
        : isBoss
        ? Math.floor(time * (enemy.isMoving ? 6.8 : 4.2) + enemy.hopPhase) % 4
        : enemy.isMoving
        ? Math.floor(enemy.walkTimer * 1.4) % 4
        : Math.floor(time * 3.2 + enemy.hopPhase) % 4;
      const row = is4x1 ? 0 : enemy.facingDir ?? 0;

      const size = is4x1
        ? catalog.renderSize
        : enemy.kind === 'golem'
        ? enemy.isElite
          ? 60
          : 52
        : enemy.kind === 'bat'
        ? 40
        : 38;

      ctx.save();
      ctx.imageSmoothingEnabled = is4x1;
      ctx.translate(cx, footY - hop);
      ctx.rotate(tilt);
      // 4x1 horizontal enemy/boss sheets flip smoothly left/right to face their target
      const flipX = is4x1 && enemy.facingLeft ? -1 : 1;
      ctx.scale(flipX * scaleX, scaleY);
      ctx.drawImage(
        animSheet,
        col * fw,
        row * fh,
        fw,
        fh,
        -size * 0.5,
        -size + (isBoss ? 10 : 5),
        size,
        size
      );
      if (flash) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.85;
        ctx.drawImage(
          animSheet,
          col * fw,
          row * fh,
          fw,
          fh,
          -size * 0.5,
          -size + (isBoss ? 10 : 5),
          size,
          size
        );
      }
      ctx.restore();

      // Overhead HP bar (regular/elite enemies show overhead bar; Bosses also have the giant HUD Boss HP Bar!)
      const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
      const barW = isBoss ? 58 : enemy.isElite ? 34 : 26;
      const barH = isBoss ? 5 : 4;
      const barY = Math.round(footY - hop - size + (isBoss ? 2 : -2));
      ctx.fillStyle = PALETTE.night;
      ctx.fillRect(cx - barW * 0.5, barY, barW, barH);
      ctx.fillStyle = catalog?.auraColor ?? (enemy.isElite ? '#F2C94C' : '#3FE0A0');
      ctx.fillRect(cx - barW * 0.5 + 1, barY + 1, Math.round((barW - 2) * hpRatio), barH - 2);

      // Orbiting golden Stun Stars when stunned by the War Hammer
      if (enemy.stunTimer > 0) {
        for (let s = 0; s < 3; s++) {
          const ang = time * 6.5 + (s * Math.PI * 2) / 3;
          const sx = Math.round(cx + Math.cos(ang) * (isBoss ? 18 : 11));
          const sy = Math.round(barY - 5 + Math.sin(ang) * 3.5);
          ctx.fillStyle = '#FFF0B8';
          ctx.fillRect(sx - 1, sy - 1, 3, 3);
          ctx.fillStyle = '#E8A849';
          ctx.fillRect(sx, sy, 1, 1);
        }
      }
      return;
    }

    const enemyAssetKey: AssetKey =
      enemy.kind === 'golem'
        ? 'enemyGolem'
        : enemy.kind === 'skeleton'
        ? 'enemySkeleton'
        : enemy.kind === 'bat'
        ? 'enemyBat'
        : 'enemySlime';
    const enemyImg = this.assets.getImage(enemyAssetKey);

    if (enemyImg) {
      const size = isGolem ? 44 : 36;
      const flipLeft = enemy.facingLeft;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(cx, footY - hop);
      ctx.rotate(tilt);
      ctx.scale((flipLeft ? -1 : 1) * scaleX, scaleY);
      ctx.drawImage(
        enemyImg,
        0,
        0,
        enemyImg.naturalWidth,
        enemyImg.naturalHeight,
        -size * 0.5,
        -size + 3,
        size,
        size
      );
      if (flash) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.88;
        ctx.drawImage(
          enemyImg,
          0,
          0,
          enemyImg.naturalWidth,
          enemyImg.naturalHeight,
          -size * 0.5,
          -size + 3,
          size,
          size
        );
      }
      ctx.restore();

      // Crisp enemy HP bar floating smoothly above head
      const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
      const barY = Math.round(footY - hop - size - 2);
      ctx.fillStyle = PALETTE.night;
      ctx.fillRect(cx - 12, barY, 24, 4);
      ctx.fillStyle = enemy.kind === 'slime' ? '#3FE0A0' : '#9E2A2B';
      ctx.fillRect(cx - 11, barY + 1, Math.round(22 * hpRatio), 2);

      // Orbiting golden Stun Stars when stunned by the War Hammer
      if (enemy.stunTimer > 0) {
        for (let s = 0; s < 3; s++) {
          const ang = time * 6.5 + (s * Math.PI * 2) / 3;
          const sx = Math.round(cx + Math.cos(ang) * 11);
          const sy = Math.round(barY - 5 + Math.sin(ang) * 3.2);
          ctx.fillStyle = '#FFF0B8';
          ctx.fillRect(sx - 1, sy - 1, 3, 3);
          ctx.fillStyle = '#E8A849';
          ctx.fillRect(sx, sy, 1, 1);
        }
      }
      return;
    }

    const bob = -Math.round(hop);

    if (enemy.kind === 'golem') {
      ctx.fillStyle = flash ? '#FFFFFF' : '#363D4A';
      ctx.fillRect(cx - 12, cy - 18 + bob, 24, 24);
      ctx.fillStyle = flash ? PALETTE.lampCore : '#4E5869';
      ctx.fillRect(cx - 10, cy - 16 + bob, 20, 14);
      ctx.fillStyle = '#3FE0A0';
      ctx.fillRect(cx - 5, cy - 12 + bob, 3, 3);
      ctx.fillRect(cx + 2, cy - 12 + bob, 3, 3);
      ctx.fillRect(cx - 2, cy - 6 + bob, 4, 4);
    } else if (enemy.kind === 'slime') {
      ctx.fillStyle = flash ? '#FFFFFF' : '#2E6F5E';
      ctx.fillRect(cx - 10, cy - 7 + bob, 20, 13 - bob);
      ctx.fillStyle = flash ? PALETTE.lampCore : PALETTE.rune;
      ctx.fillRect(cx - 8, cy - 9 + bob, 16, 12 - bob);
      ctx.fillStyle = flash ? '#FFFFFF' : PALETTE.runeCore;
      ctx.fillRect(cx - 5, cy - 7 + bob, 5, 3);
      ctx.fillStyle = PALETTE.night;
      ctx.fillRect(cx - 4, cy - 2 + bob, 2, 2);
      ctx.fillRect(cx + 2, cy - 2 + bob, 2, 2);
    } else if (enemy.kind === 'bat') {
      const wingUp = Math.sin(time * 14 + enemy.hopPhase) > 0;
      const by = cy - 12 + bob;
      ctx.fillStyle = flash ? '#FFFFFF' : '#241E1C';
      ctx.fillRect(cx - 5, by, 10, 8);
      ctx.fillStyle = flash ? PALETTE.lampCore : '#5B587A';
      if (wingUp) {
        ctx.fillRect(cx - 14, by - 4, 9, 6);
        ctx.fillRect(cx + 5, by - 4, 9, 6);
      } else {
        ctx.fillRect(cx - 14, by + 3, 9, 6);
        ctx.fillRect(cx + 5, by + 3, 9, 6);
      }
      ctx.fillStyle = '#E8A849';
      ctx.fillRect(cx - 3, by + 3, 2, 2);
      ctx.fillRect(cx + 1, by + 3, 2, 2);
    } else {
      ctx.fillStyle = flash ? '#FFFFFF' : '#2D3846';
      ctx.fillRect(cx - 7, cy - 8, 14, 14);
      ctx.fillStyle = flash ? PALETTE.lampCore : '#9E2A2B';
      ctx.fillRect(cx - 1, cy - 7, 2, 7);
      ctx.fillStyle = flash ? '#FFFFFF' : PALETTE.uiText;
      ctx.fillRect(cx - 6, cy - 19 + Math.min(0, bob), 12, 11);
      ctx.fillStyle = PALETTE.night;
      ctx.fillRect(cx - 4, cy - 15 + Math.min(0, bob), 3, 3);
      ctx.fillRect(cx + 1, cy - 15 + Math.min(0, bob), 3, 3);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(cx - 5, cy - 16 + Math.min(0, bob), 10, 1);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(cx + 6, cy - 5, 5, 7);
    }

    // Crisp enemy HP bar above head
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = PALETTE.night;
    ctx.fillRect(cx - 11, cy - 24, 22, 4);
    ctx.fillStyle = '#9E2A2B';
    ctx.fillRect(cx - 10, cy - 23, Math.round(20 * hpRatio), 2);

    if (enemy.stunTimer > 0) {
      for (let s = 0; s < 3; s++) {
        const ang = time * 6.5 + (s * Math.PI * 2) / 3;
        const sx = Math.round(cx + Math.cos(ang) * 10);
        const sy = Math.round(cy - 29 + Math.sin(ang) * 3);
        ctx.fillStyle = '#FFF0B8';
        ctx.fillRect(sx - 1, sy - 1, 3, 3);
      }
    }
  }

  private drawSwordSlashArc(
    ctx: CanvasRenderingContext2D,
    slash: SwordSlashEffect
  ): void {
    const progress = 1 - slash.timer / slash.duration;
    const alpha = Math.max(0, 1 - progress * 0.9);
    const angle =
      slash.facing === 'east'
        ? 0
        : slash.facing === 'west'
        ? Math.PI
        : slash.facing === 'south'
        ? Math.PI * 0.5
        : -Math.PI * 0.5;

    ctx.save();
    ctx.translate(Math.round(slash.x), Math.round(slash.y - 10));

    if (slash.style === 'punch') {
      // Discreet short-range unarmed impact puff & tiny radial shock ring (zero weapon trail)
      const r = 4 + progress * 11;
      ctx.strokeStyle = `rgba(239, 228, 206, ${(alpha * 0.72).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 245, 224, ${(alpha * 0.85).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        const a = angle + i * 0.55;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r * 0.6), Math.sin(a) * (r * 0.6));
        ctx.lineTo(Math.cos(a) * (r + 4), Math.sin(a) * (r + 4));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (slash.style === 'hammer') {
      // Heavy War Hammer 360-degree golden-amber stun shockwave ring
      const radius = 16 + progress * 44;
      ctx.strokeStyle = `rgba(232, 168, 73, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 4, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 240, 184, ${(alpha * 0.75).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 4, radius * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const weaponSkinId = this.currentCosmetics?.equipped.armamento_visual ?? null;
    const weaponGlowHex = weaponSkinId ? getCosmeticById(weaponSkinId)?.weaponGlowHex : undefined;

    const isDagger = slash.style === 'dagger';
    const isSolar = slash.style === 'solar';
    const arcRadius = isSolar ? 31 : isDagger ? 22 : 26;

    ctx.strokeStyle = isDagger
      ? `rgba(192, 132, 252, ${alpha.toFixed(2)})`
      : isSolar
      ? `rgba(255, 226, 122, ${alpha.toFixed(2)})`
      : weaponGlowHex
      ? weaponGlowHex
      : slash.isCrit
      ? `rgba(232, 168, 73, ${alpha.toFixed(2)})`
      : `rgba(255, 240, 184, ${alpha.toFixed(2)})`;
    ctx.globalAlpha = !isDagger && !isSolar && weaponGlowHex ? alpha : 1;
    ctx.lineWidth = isSolar ? 6 : slash.isCrit ? 5 : isDagger ? 3 : 4;
    ctx.beginPath();
    ctx.arc(0, 0, arcRadius, angle - 0.95 + progress * 0.35, angle + 0.95 + progress * 0.35);
    ctx.stroke();

    ctx.strokeStyle = isDagger
      ? `rgba(235, 210, 255, ${(alpha * 0.85).toFixed(2)})`
      : isSolar
      ? `rgba(255, 250, 220, ${(alpha * 0.9).toFixed(2)})`
      : weaponGlowHex
      ? '#FFFFFF'
      : `rgba(63, 224, 160, ${(alpha * 0.75).toFixed(2)})`;
    ctx.globalAlpha = alpha * 0.82;
    ctx.lineWidth = isSolar ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, arcRadius + 5, angle - 0.8 + progress * 0.35, angle + 0.8 + progress * 0.35);
    ctx.stroke();
    ctx.restore();
  }

  private drawMineBomb(
    ctx: CanvasRenderingContext2D,
    bomb: ActiveMineBomb,
    time: number
  ): void {
    const cx = Math.round(bomb.x);
    const cy = Math.round(bomb.y);
    const urgency = 1 - Math.max(0, bomb.timer / bomb.maxTimer);
    const blink = Math.sin(time * (10 + urgency * 28)) > 0;

    // Subtle blast radius preview ring intensifying before detonation
    ctx.save();
    ctx.strokeStyle = blink
      ? `rgba(232, 122, 68, ${(0.28 + urgency * 0.55).toFixed(2)})`
      : `rgba(217, 180, 91, ${(0.18 + urgency * 0.25).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, bomb.radius * (0.65 + urgency * 0.35), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 22, 32, 0.55)';
    ctx.fillRect(cx - 8, cy + 5, 16, 4);

    const bombImg = this.assets.getImage('gearBomba');
    const scale = 1 + urgency * 0.18 * (blink ? 1 : -0.35);
    if (bombImg) {
      const size = Math.round(26 * scale);
      const bx = Math.round(cx - size * 0.5);
      const by = Math.round(cy - size + 6);
      AssetManager.drawCrisp(
        ctx,
        bombImg,
        0,
        0,
        bombImg.naturalWidth,
        bombImg.naturalHeight,
        bx,
        by,
        size,
        size
      );
      if (blink && urgency > 0.55) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.72;
        AssetManager.drawCrisp(
          ctx,
          bombImg,
          0,
          0,
          bombImg.naturalWidth,
          bombImg.naturalHeight,
          bx,
          by,
          size,
          size
        );
        ctx.restore();
      }
    } else {
      ctx.fillStyle = blink ? '#D9534F' : '#2A2F3A';
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 8 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fuse spark dancing above the bomb
    const sx = cx + Math.round(Math.sin(time * 32) * 3);
    const sy = cy - 16 + Math.round(Math.cos(time * 28) * 2);
    ctx.fillStyle = blink ? '#FFF0B8' : '#E87A35';
    ctx.fillRect(sx - 2, sy - 2, 4, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 1, sy - 1, 2, 2);
    ctx.restore();
  }

  private drawMistProjectile(
    ctx: CanvasRenderingContext2D,
    proj: MistProjectileEntity,
    time: number
  ): void {
    if (proj.kind === 'forest_arrow') {
      this.drawForestArrow(ctx, proj.x, proj.y, proj.vx, proj.vy, time);
      return;
    }
    const cx = Math.round(proj.x);
    const cy = Math.round(proj.y - 8);
    const pulse = 0.8 + 0.2 * Math.sin(time * 24);
    ctx.save();
    this.drawCachedGlow(ctx, cx, cy, 13 * pulse, '63,224,160', 0.92, 0.58);

    // Core bolt + brief tail
    ctx.fillStyle = '#A6FFE0';
    ctx.fillRect(cx - 3, cy - 3, 6, 6);
    ctx.fillStyle = '#3FE0A0';
    ctx.fillRect(Math.round(cx - proj.vx * 0.025) - 2, Math.round(cy - proj.vy * 0.025) - 2, 4, 4);
    ctx.restore();
  }

  private drawForestArrow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    vx: number,
    vy: number,
    time: number
  ): void {
    const cx = Math.round(x);
    const cy = Math.round(y - 10);
    const ang = Math.atan2(vy, vx);
    const pulse = 0.85 + 0.15 * Math.sin(time * 28);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);

    // Emerald wind streak glow
    const grad = ctx.createLinearGradient(-16, 0, 10, 0);
    grad.addColorStop(0, 'rgba(63, 224, 160, 0)');
    grad.addColorStop(0.65, `rgba(63, 224, 160, ${(0.55 * pulse).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(210, 255, 234, 0.95)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(8, 0);
    ctx.stroke();

    // Wooden-emerald shaft
    ctx.fillStyle = '#8F6338';
    ctx.fillRect(-10, -1, 15, 2);

    // Emerald fletching feathers
    ctx.fillStyle = '#3FE0A0';
    ctx.fillRect(-11, -3, 4, 2);
    ctx.fillRect(-11, 1, 4, 2);

    // Luminous emerald arrowhead
    ctx.fillStyle = '#B8FFE5';
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(4, -3.5);
    ctx.lineTo(5.5, 0);
    ctx.lineTo(4, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawMineDrop(
    ctx: CanvasRenderingContext2D,
    drop: MineDropEntity,
    time: number
  ): void {
    const cx = Math.round(drop.x);
    const bob = Math.sin(time * 5.2 + drop.id) * 2.5;
    const cy = Math.round(drop.y - 5 + bob);

    ctx.fillStyle = 'rgba(15, 22, 32, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, Math.round(drop.y + 3), 6.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    if (drop.itemId && drop.itemId.startsWith('flower_')) {
      const aura = ctx.createRadialGradient(cx, cy, 1, cx, cy, 12);
      aura.addColorStop(0, 'rgba(232, 168, 245, 0.55)');
      aura.addColorStop(1, 'rgba(232, 168, 245, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    this.drawItemSpriteOrPixelIcon(ctx, drop.itemId ?? null, cx, cy, 16, drop.gold > 0 && !drop.itemId);
  }

  // ================= STAGE 11B-2: AUTOMATION MACHINES, TALL GRASS, DIG SPOTS & CHARGE HIGHLIGHT =================

  private drawSmeltingFurnace(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    station?: CraftingStationSnapshot
  ): void {
    const busy = station?.status === 'processing';
    const cx = x + 20;
    const furnaceImg = this.assets.getImage('machineFornalha');

    if (furnaceImg) {
      AssetManager.drawCrisp(
        ctx,
        furnaceImg,
        0,
        0,
        furnaceImg.naturalWidth,
        furnaceImg.naturalHeight,
        Math.round(x - 6),
        Math.round(y - 18),
        52,
        52
      );
      if (busy) {
        const flicker = 0.65 + 0.35 * Math.sin(time * 14);
        ctx.save();
        const grad = ctx.createRadialGradient(cx, y + 18, 2, cx, y + 18, 22);
        grad.addColorStop(0, `rgba(232, 122, 53, ${(0.55 * flicker).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(232, 122, 53, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(cx - 22, y - 4, 44, 44);
        ctx.restore();

        // Rising warm embers from chimney
        for (let i = 0; i < 3; i++) {
          const phase = (time * 1.3 + i * 0.33) % 1;
          const ex = Math.round(cx + Math.sin(time * 5 + i * 2) * 3);
          const ey = Math.round(y - 14 - phase * 16);
          ctx.fillStyle = `rgba(255, 200, 110, ${(0.85 * (1 - phase)).toFixed(2)})`;
          ctx.fillRect(ex, ey, 2, 2);
        }
      }
      this.drawStationStatusOverlay(ctx, cx, y - 10, time, station);
      return;
    }

    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 4, y + 4, 32, 28);
    ctx.fillStyle = busy ? '#E87A35' : '#2C2522';
    ctx.fillRect(x + 12, y + 18, 16, 12);
    this.drawStationStatusOverlay(ctx, cx, y - 4, time, station);
  }

  private drawBeehive(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const cx = x + 18;
    const hiveImg = this.assets.getImage('machineColmeia');

    if (hiveImg) {
      AssetManager.drawCrisp(
        ctx,
        hiveImg,
        0,
        0,
        hiveImg.naturalWidth,
        hiveImg.naturalHeight,
        Math.round(x - 6),
        Math.round(y - 16),
        48,
        48
      );
    } else {
      ctx.fillStyle = PALETTE.woodMid;
      ctx.fillRect(x + 6, y + 4, 24, 28);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(x + 8, y + 10, 20, 4);
      ctx.fillRect(x + 8, y + 18, 20, 4);
    }

    // Two tiny golden honeybees gently orbiting the hive
    for (let i = 0; i < 2; i++) {
      const ang = time * (2.8 + i * 0.9) + i * Math.PI;
      const bx = Math.round(cx + Math.cos(ang) * (14 + i * 4));
      const by = Math.round(y + 4 + Math.sin(ang * 1.5) * 6);
      ctx.fillStyle = '#E8A849';
      ctx.fillRect(bx, by, 2, 2);
      ctx.fillStyle = '#1D1816';
      ctx.fillRect(bx + 1, by, 1, 2);
    }

    // Crisp pixel-art Honey Jar / Honey Droplet icon floating gently when harvestable (no generic square!)
    if (this.currentBeehiveReady) {
      const bob = Math.round(Math.sin(time * 4.2) * 1.8);
      const honeyMain = this.currentBeehiveMagical ? '#3FE0A0' : '#F4B63F';
      const honeyDeep = this.currentBeehiveMagical ? '#1C8E68' : '#B86E18';
      const honeyShine = this.currentBeehiveMagical ? '#C9FFF0' : '#FFF4C2';
      const jy = Math.round(y - 20 + bob);

      // Subtle soft halo behind the honey jar
      ctx.save();
      ctx.fillStyle = this.currentBeehiveMagical
        ? 'rgba(63, 224, 160, 0.24)'
        : 'rgba(244, 182, 63, 0.24)';
      ctx.beginPath();
      ctx.arc(cx, jy + 1, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Cork/cloth jar lid
      ctx.fillStyle = '#2B1F1B';
      ctx.fillRect(cx - 4, jy - 7, 8, 2);
      ctx.fillStyle = '#D9B45B';
      ctx.fillRect(cx - 3, jy - 6, 6, 2);
      // Jar neck + rounded pixel pot silhouette
      ctx.fillStyle = '#2B1F1B';
      ctx.fillRect(cx - 5, jy - 4, 10, 10);
      ctx.fillRect(cx - 4, jy + 6, 8, 1);
      // Glowing honey body inside jar
      ctx.fillStyle = honeyDeep;
      ctx.fillRect(cx - 4, jy - 3, 8, 8);
      ctx.fillStyle = honeyMain;
      ctx.fillRect(cx - 4, jy - 3, 7, 6);
      // Glass specular highlight & honey drip
      ctx.fillStyle = honeyShine;
      ctx.fillRect(cx - 3, jy - 2, 2, 4);
      ctx.fillRect(cx + 2, jy - 3, 1, 2);
      // Little golden honey droplet hanging from the rim
      ctx.fillStyle = honeyMain;
      ctx.fillRect(cx + 3, jy - 2, 2, 3);
    }
  }

  private drawPlacedSprinkler(
    ctx: CanvasRenderingContext2D,
    sp: PlacedSprinkler,
    sprayTimer: number,
    time: number
  ): void {
    const cx = sp.col * WORLD.TILE_SIZE + 16;
    const cy = sp.row * WORLD.TILE_SIZE + 16;
    const accent =
      sp.tier === 'mist' ? '#3FE0A0' : sp.tier === 'quality' ? '#E8A849' : '#6EC6E6';

    // Crisp grounded tier collar flush with the soil (zero floating dark rect)
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 8.5, cy + 1.5, 17, 6);

    const img =
      this.assets.getImage('machineAspersorAutomatico') ??
      this.assets.getImage('machineAspersor');
    if (img) {
      AssetManager.drawCrisp(
        ctx,
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        cx - 14,
        cy - 18,
        28,
        28
      );
    } else {
      ctx.fillStyle = PALETTE.stoneLight;
      ctx.fillRect(cx - 6, cy - 6, 12, 12);
      ctx.fillStyle = accent;
      ctx.fillRect(cx - 3, cy - 9, 6, 5);
    }

    // Animated morning droplet spray jets (plus gentle periodic mist shimmer)
    const showJets = sprayTimer > 0 || Math.sin(time * 0.9 + sp.col + sp.row) > 0.72;
    if (showJets) {
      const spread =
        sprayTimer > 0
          ? sp.tier === 'mist'
            ? 38
            : sp.tier === 'quality'
            ? 28
            : 22
          : 15;
      const dirs = sprayTimer > 0 ? 8 : 4;
      ctx.save();
      for (let i = 0; i < dirs; i++) {
        const ang = (i * Math.PI * 2) / dirs + time * 4.5;
        const r = ((time * 36 + i * 7) % spread) + 4;
        const dx = Math.round(cx + Math.cos(ang) * r);
        const dy = Math.round(cy - 4 + Math.sin(ang) * r * 0.72);
        ctx.fillStyle = sp.tier === 'mist' ? '#A6FFE0' : '#8AD8F5';
        ctx.fillRect(dx, dy, 2, 2);
      }
      ctx.restore();
    }
  }

  /**
   * Stage 3B: Northern Mountain Mine Entrance arch in Quarry with timbered beams,
   * minecart rails, and glowing emerald crystal lanterns.
   */
  private drawMountainMineEntrance(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    // Quarry already renders the hand-painted mine cave mouth inside cenario_pedreira_hd.jpg;
    // keep only the interactive [E] Entrar na Mina zone without stamping procedural rectangles over it.
    if (this.lastCameraMapId === 'quarry') return;
    const cx = Math.round(x + w * 0.5);
    const baseY = Math.round(y + h);

    // Rock mound backing
    ctx.fillStyle = '#2B313C';
    ctx.fillRect(x + 4, y + 10, w - 8, h - 12);
    ctx.fillStyle = '#3C4452';
    ctx.fillRect(x + 12, y + 4, w - 24, h - 14);
    ctx.fillStyle = '#505B6E';
    ctx.fillRect(x + 20, y + 6, w - 40, 12);

    // Dark cavern mouth
    ctx.fillStyle = '#0D131C';
    ctx.fillRect(cx - 26, baseY - 50, 52, 48);

    // Heavy timbered mine frame
    ctx.fillStyle = '#4A3122';
    ctx.fillRect(cx - 32, baseY - 56, 8, 54);
    ctx.fillRect(cx + 24, baseY - 56, 8, 54);
    ctx.fillRect(cx - 36, baseY - 60, 72, 9);
    ctx.fillStyle = '#6E4B35';
    ctx.fillRect(cx - 34, baseY - 59, 68, 3);

    // Minecart tracks leading out of the entrance
    ctx.fillStyle = '#7C8798';
    ctx.fillRect(cx - 11, baseY - 24, 3, 28);
    ctx.fillRect(cx + 8, baseY - 24, 3, 28);
    ctx.fillStyle = '#523A2B';
    for (let ty = baseY - 20; ty <= baseY; ty += 6) {
      ctx.fillRect(cx - 14, ty, 28, 2);
    }

    // Glowing hanging emerald crystal lantern & warm sconce (cached glow sprite)
    const pulse = 0.65 + 0.35 * Math.sin(time * 3.4);
    this.drawCachedGlow(ctx, cx, baseY - 46, 32, '63,224,160', 0.5 * pulse, 0.42);

    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(cx - 3, baseY - 51, 6, 2);
    ctx.fillStyle = '#3FE0A0';
    ctx.fillRect(cx - 3, baseY - 49, 6, 7);
    ctx.fillStyle = '#A6FFE0';
    ctx.fillRect(cx - 1, baseY - 48, 2, 4);
  }

  /**
   * Stage 3B: Player-placed Automation Machines on the Farm with HD sprites, animated
   * furnace embers & rising smoke, floating progress bar, and luminous ready indicator.
   */
  private drawPlacedFarmMachine(
    ctx: CanvasRenderingContext2D,
    machine: PlacedFarmMachine,
    time: number,
    stationMap?: Map<string, CraftingStationSnapshot>
  ): void {
    const cx = machine.col * WORLD.TILE_SIZE + 16;
    const cy = machine.row * WORLD.TILE_SIZE + 22;

    // Movable Farm Crafting Stations (bought/crafted & placed freely on the Farm!)
    if (machine.kind === 'station_mill') {
      this.drawStoneMill(ctx, machine.col * WORLD.TILE_SIZE - 4, machine.row * WORLD.TILE_SIZE - 16, time, stationMap?.get('mill'));
      return;
    }
    if (machine.kind === 'station_oven') {
      this.drawRusticOven(ctx, machine.col * WORLD.TILE_SIZE - 4, machine.row * WORLD.TILE_SIZE - 16, time, stationMap?.get('oven'));
      return;
    }
    if (machine.kind === 'station_alchemy') {
      this.drawAlchemyBench(ctx, machine.col * WORLD.TILE_SIZE - 4, machine.row * WORLD.TILE_SIZE - 12, time, stationMap?.get('alchemy'));
      return;
    }
    if (machine.kind === 'station_furnace') {
      this.drawSmeltingFurnace(ctx, machine.col * WORLD.TILE_SIZE - 4, machine.row * WORLD.TILE_SIZE - 16, time, stationMap?.get('furnace'));
      return;
    }

    // Outdoor Campfire (4x1 animated HD fire strip + warm glow when lit, HD extinguished logs + wisps when rained out!)
    if (machine.kind === 'campfire') {
      const isLit = machine.lit !== false;
      ctx.save();
      // Ground scorch & shadow
      ctx.fillStyle = 'rgba(18, 16, 16, 0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 16, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const litSheet = isLit ? this.assets.getImage('propFogueiraSheet') : null;
      const outImg = !isLit ? this.assets.getImage('propFogueiraApagada') : null;

      if (isLit && litSheet && litSheet.naturalWidth >= 128) {
        const frameW = Math.floor(litSheet.naturalWidth / 4);
        const frameH = litSheet.naturalHeight;
        const frameIdx = Math.floor(time * 8 + machine.col * 1.7 + machine.row) % 4;
        const drawSize = 44;
        // Warm radial ground & air glow
        this.drawCachedGlow(ctx, cx, cy - 6, 46, '255,148,54', 0.45 + Math.sin(time * 9) * 0.08, 0.42);
        this.configureSpriteSmoothing(ctx, frameW, drawSize);
        ctx.drawImage(
          litSheet,
          frameIdx * frameW,
          0,
          frameW,
          frameH,
          Math.round(cx - drawSize * 0.5),
          Math.round(cy - drawSize + 10),
          drawSize,
          drawSize
        );
        // Subtle rising glowing embers
        for (let i = 0; i < 3; i++) {
          const ph = (time * 1.15 + i * 0.34 + machine.col * 0.2) % 1;
          const ex = Math.round(cx + Math.sin(time * 4 + i * 2.5) * 5);
          const ey = Math.round(cy - 14 - ph * 18);
          ctx.fillStyle = `rgba(255, 224, 118, ${(1 - ph).toFixed(2)})`;
          ctx.fillRect(ex, ey, 2, 2);
        }
        ctx.restore();
        return;
      }

      if (!isLit && outImg && outImg.naturalWidth > 0) {
        const drawSize = 42;
        this.configureSpriteSmoothing(ctx, outImg.naturalWidth, drawSize);
        ctx.drawImage(
          outImg,
          0,
          0,
          outImg.naturalWidth,
          outImg.naturalHeight,
          Math.round(cx - drawSize * 0.5),
          Math.round(cy - drawSize + 10),
          drawSize,
          drawSize
        );
        // Damp extinguished smoke wisps
        for (let i = 0; i < 2; i++) {
          const ph = (time * 0.65 + i * 0.5 + machine.col * 0.13) % 1;
          const sx = Math.round(cx + Math.sin(time * 2.4 + i * 3) * 3.5);
          const sy = Math.round(cy - 6 - ph * 14);
          ctx.fillStyle = `rgba(176, 188, 198, ${((1 - ph) * 0.45).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 2 + ph * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      // Procedural fallback if campfire sprites are still loading
      const stones = [
        [-11, 2], [-7, 5], [0, 6], [7, 5],
        [11, 2], [8, -3], [0, -5], [-8, -3],
      ];
      for (let i = 0; i < stones.length; i++) {
        const [ox, oy] = stones[i];
        ctx.fillStyle = i % 2 === 0 ? '#5C646E' : '#4A515B';
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, 3.8, 2.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#87919E';
        ctx.fillRect(cx + ox - 1.5, cy + oy - 1.5, 2.2, 1.2);
      }

      ctx.fillStyle = isLit ? '#3E2318' : '#2A2C30';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 8, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isLit ? '#5E3820' : '#352A24';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 3);
      ctx.lineTo(cx + 8, cy - 3);
      ctx.moveTo(cx + 8, cy + 3);
      ctx.lineTo(cx - 8, cy - 3);
      ctx.stroke();

      if (isLit) {
        const flicker = Math.sin(time * 14 + machine.col) * 1.8;
        const flicker2 = Math.cos(time * 18 + machine.row) * 1.4;
        this.drawCachedGlow(ctx, cx, cy - 6, 42, '255,148,54', 0.42 + Math.sin(time * 9) * 0.08, 0.42);
        ctx.fillStyle = '#E8531E';
        ctx.beginPath();
        ctx.moveTo(cx - 7, cy + 1);
        ctx.quadraticCurveTo(cx - 6, cy - 12 + flicker, cx + flicker2 * 0.6, cy - 18 + flicker);
        ctx.quadraticCurveTo(cx + 7, cy - 11 - flicker * 0.5, cx + 7, cy + 1);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FF9C2E';
        ctx.beginPath();
        ctx.moveTo(cx - 4.5, cy + 1);
        ctx.quadraticCurveTo(cx - 3.5, cy - 9 - flicker2, cx - flicker * 0.4, cy - 14 - flicker2);
        ctx.quadraticCurveTo(cx + 4.5, cy - 8, cx + 4.5, cy + 1);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFF094';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 3, 2.8, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // Grounded shadow
    ctx.fillStyle = 'rgba(15, 22, 32, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    const wobble =
      machine.status === 'processing' ? Math.sin(time * 14 + machine.col) * 0.9 : 0;

    let sprite: HTMLImageElement | null = null;
    if (machine.kind === 'ore_furnace') {
      sprite =
        this.assets.getImage('machineFornalhaMinerios') ??
        this.assets.getImage('machineFornalha');
    } else if (machine.kind === 'cheese_jam_press') {
      sprite = this.assets.getImage('machinePrensaQueijoGeleia');
    } else {
      sprite = this.assets.getImage('machineBarrilHidromel');
    }

    if (sprite && sprite.naturalWidth > 0) {
      AssetManager.drawCrisp(
        ctx,
        sprite,
        0,
        0,
        sprite.naturalWidth,
        sprite.naturalHeight,
        Math.round(cx - 17 + wobble * 0.4),
        Math.round(cy - 30),
        34,
        36
      );
    } else if (machine.kind === 'ore_furnace') {
      // Handcrafted Cozy-Gothic Ore Furnace fallback
      ctx.fillStyle = '#2B303A';
      ctx.fillRect(cx - 12, cy - 22, 24, 26);
      ctx.fillStyle = '#4B5566';
      ctx.fillRect(cx - 10, cy - 26, 20, 6);
      ctx.fillStyle = '#363D4A';
      ctx.fillRect(cx - 6, cy - 32, 12, 8);
      // Firebox
      ctx.fillStyle = machine.status === 'processing' ? '#FF7B29' : '#181414';
      ctx.fillRect(cx - 6, cy - 10, 12, 10);
      if (machine.status === 'processing') {
        ctx.fillStyle = '#FFE37A';
        ctx.fillRect(cx - 4, cy - 7, 8, 6);
      }
    } else if (machine.kind === 'cheese_jam_press') {
      // Handcrafted Cheese & Jam Press fallback
      ctx.fillStyle = '#4A3122';
      ctx.fillRect(cx - 12, cy - 22, 24, 26);
      ctx.fillStyle = '#755640';
      ctx.fillRect(cx - 10, cy - 20, 20, 22);
      ctx.fillStyle = '#D9B45B';
      ctx.fillRect(cx - 2, cy - 30, 4, 14);
      ctx.fillRect(cx - 9, cy - 30, 18, 3);
      ctx.fillStyle = '#EFE4CE';
      ctx.fillRect(cx - 7, cy - 12, 14, 7);
    } else {
      // Handcrafted Mead Barrel fallback
      ctx.fillStyle = '#4A3122';
      ctx.fillRect(cx - 11, cy - 24, 22, 27);
      ctx.fillStyle = '#6E4B35';
      ctx.fillRect(cx - 9, cy - 22, 18, 23);
      ctx.fillStyle = '#D9B45B';
      ctx.fillRect(cx - 11, cy - 18, 22, 3);
      ctx.fillRect(cx - 11, cy - 7, 22, 3);
      ctx.fillStyle = '#E8A849';
      ctx.fillRect(cx - 2, cy - 13, 4, 4);
    }

    // Active Furnace embers + rising smoke / artisan steam when processing
    if (machine.status === 'processing') {
      if (machine.kind === 'ore_furnace') {
        const pulse = 0.55 + 0.45 * Math.sin(time * 10 + machine.col);
        this.drawCachedGlow(ctx, cx, cy - 6, 18, '255,148,56', 0.55 * pulse, 0.42);
      }
      // Rising smoke / fermentation puffs
      for (let i = 0; i < 3; i++) {
        const phase = (time * 0.9 + i * 0.33 + machine.col * 0.17) % 1;
        const sx = Math.round(cx + Math.sin(time * 3 + i * 2) * 3);
        const sy = Math.round(cy - 30 - phase * 18);
        ctx.save();
        ctx.globalAlpha = (1 - phase) * 0.65;
        ctx.fillStyle = machine.kind === 'ore_furnace' ? '#C4B7AA' : '#EFE4CE';
        ctx.fillRect(sx - 2, sy - 2, 4 + Math.round(phase * 3), 4 + Math.round(phase * 2));
        ctx.restore();
      }

      // Floating progress bar above machine
      const pct =
        machine.totalMinutes > 0
          ? Math.max(0, Math.min(1, machine.elapsedMinutes / machine.totalMinutes))
          : 0;
      ctx.fillStyle = 'rgba(20, 18, 24, 0.86)';
      ctx.fillRect(cx - 13, cy - 39, 26, 5);
      ctx.fillStyle = '#D9B45B';
      ctx.fillRect(cx - 12, cy - 38, Math.round(24 * pct), 3);
    } else if (machine.status === 'ready') {
      // Luminous pulsing ready beacon above machine!
      const bob = Math.round(Math.sin(time * 5.2 + machine.col) * 2.5);
      const by = cy - 42 + bob;
      this.drawCachedGlow(ctx, cx, by, 14, '63,224,160', 0.75, 0.42);

      ctx.fillStyle = '#1B2A38';
      ctx.fillRect(cx - 7, by - 7, 14, 14);
      ctx.strokeStyle = '#3FE0A0';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - 7, by - 7, 14, 14);
      ctx.fillStyle = '#FFE488';
      ctx.fillRect(cx - 3, by - 3, 6, 6);
    }
  }

  /**
   * Stage 3B: Autonomous Moss Golem Farm Helper (4x4 golem_musgo_sheet.png or
   * handcrafted stone-and-moss runic fallback) with floating task glyph.
   */
  private drawMossGolem(
    ctx: CanvasRenderingContext2D,
    golem: MossGolemEntity,
    time: number
  ): void {
    const cx = Math.round(golem.x);
    const footY = Math.round(golem.y + 4);
    const bob = golem.isMoving ? Math.abs(Math.sin(golem.animTime)) * 2.6 : Math.sin(time * 2.2) * 1;

    // Soft shadow + faint runic aura
    ctx.fillStyle = 'rgba(15, 22, 32, 0.44)';
    ctx.beginPath();
    ctx.ellipse(cx, footY, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    const pulse = 0.55 + 0.45 * Math.sin(time * 3.4);
    this.drawCachedGlow(ctx, cx, footY - 14, 20, '63,224,160', 0.28 * pulse, 0.42);

    const sheet = this.assets.getImage('helperGolemMusgoSheet');
    if (sheet && sheet.naturalWidth >= 128 && sheet.naturalHeight >= 128) {
      const fw = Math.floor(sheet.naturalWidth / 4);
      const fh = Math.floor(sheet.naturalHeight / 4);
      const col = golem.isMoving ? Math.floor(golem.animTime) % 4 : 0;
      const row = golem.facingDir;
      const size = 44;
      AssetManager.drawCrisp(
        ctx,
        sheet,
        col * fw,
        row * fh,
        fw,
        fh,
        Math.round(cx - size * 0.5),
        Math.round(footY - size + 4 - bob),
        size,
        size
      );
    } else {
      // Handcrafted Cozy-Gothic Moss Stone Golem fallback
      const gy = Math.round(footY - bob);
      // Legs
      const step = golem.isMoving ? Math.round(Math.sin(golem.animTime) * 2.5) : 0;
      ctx.fillStyle = '#3A424E';
      ctx.fillRect(cx - 7, gy - 8 + step, 5, 8);
      ctx.fillRect(cx + 2, gy - 8 - step, 5, 8);
      // Rounded mossy boulder torso
      ctx.fillStyle = '#4B5565';
      ctx.fillRect(cx - 11, gy - 26, 22, 19);
      ctx.fillStyle = '#627084';
      ctx.fillRect(cx - 9, gy - 24, 18, 13);
      // Lush emerald moss cap & shoulder vines
      ctx.fillStyle = '#3E6B48';
      ctx.fillRect(cx - 11, gy - 28, 22, 7);
      ctx.fillStyle = '#5CA064';
      ctx.fillRect(cx - 9, gy - 29, 14, 4);
      // Tiny sprout on head
      ctx.fillStyle = '#3FE0A0';
      ctx.fillRect(cx - 1, gy - 33, 2, 5);
      ctx.fillRect(cx + 1, gy - 32, 3, 2);
      // Glowing runic eyes (hidden when facing north/back)
      if (golem.facingDir !== 3) {
        const eyeShift = golem.facingDir === 1 ? -3 : golem.facingDir === 2 ? 3 : 0;
        ctx.fillStyle = '#A6FFE0';
        ctx.fillRect(cx - 4 + eyeShift, gy - 19, 3, 3);
        ctx.fillRect(cx + 2 + eyeShift, gy - 19, 3, 3);
      }
      // Stone arms
      ctx.fillStyle = '#3E4756';
      ctx.fillRect(cx - 14, gy - 21 - step, 4, 11);
      ctx.fillRect(cx + 10, gy - 21 + step, 4, 11);
    }

    // Subtle floating task badge above Golem head
    const badgeY = Math.round(footY - 40 - bob);
    const badgeColor =
      golem.task === 'water'
        ? '#6EC6E6'
        : golem.task === 'harvest'
        ? '#D9B45B'
        : '#E8A849';
    ctx.fillStyle = 'rgba(20, 26, 34, 0.85)';
    ctx.fillRect(cx - 5, badgeY - 5, 10, 10);
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 5, badgeY - 5, 10, 10);
    ctx.fillStyle = badgeColor;
    ctx.fillRect(cx - 2, badgeY - 2, 4, 4);
  }

  private drawTallGrassTuft(
    ctx: CanvasRenderingContext2D,
    node: TallGrassNode,
    time: number
  ): void {
    const cx = Math.round(node.x);
    const cy = Math.round(node.y);
    const sway = Math.round(Math.sin(time * 2.4 + node.seed * 0.7) * 1.5);
    const variant = Math.abs(Math.floor(node.seed)) % 3;

    ctx.fillStyle = 'rgba(20, 30, 42, 0.28)';
    ctx.fillRect(cx - 9, cy + 5, 18, 3);

    const cDark = variant === 1 ? '#294933' : '#2D5236';
    const cMid = variant === 1 ? '#3F6E47' : '#467B4C';
    const cTip = variant === 2 ? '#8AB864' : '#6EA057';

    // Clustered swaying grass blades
    const blades = [-7, -4, -1, 2, 5, 7];
    for (let i = 0; i < blades.length; i++) {
      const bx = cx + blades[i];
      const h = 9 + ((i + variant) % 3) * 3;
      ctx.fillStyle = i % 2 === 0 ? cDark : cMid;
      ctx.fillRect(bx, cy + 5 - h, 2, h);
      ctx.fillStyle = cTip;
      ctx.fillRect(bx + sway, cy + 4 - h, 2, 3);
    }
  }

  private drawDigSpot(
    ctx: CanvasRenderingContext2D,
    spot: DigSpotNode,
    time: number
  ): void {
    const cx = Math.round(spot.x);
    const cy = Math.round(spot.y);
    const sway = Math.sin(time * 4.2 + spot.phase) * 1.4;

    ctx.save();
    // Soft organic upturned earth patch (rounded ellipses + pebbles — zero blocky fillRect steps!)
    ctx.fillStyle = 'rgba(34, 24, 18, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5B402D';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 0.5, 9, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#74543B';
    ctx.beginPath();
    ctx.ellipse(cx - 1.5, cy - 0.5, 5.5, 2.3, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Scattered natural soil pebbles around mound rim
    ctx.fillStyle = '#8F877B';
    ctx.beginPath();
    ctx.arc(cx - 7, cy + 2, 1.5, 0, Math.PI * 2);
    ctx.arc(cx + 6.5, cy + 1.5, 1.3, 0, Math.PI * 2);
    ctx.arc(cx + 2, cy + 3.2, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // 3 curved botanical root-stems poking gently through the loose soil
    ctx.strokeStyle = '#4B6B38';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy);
    ctx.quadraticCurveTo(cx - 5 + sway, cy - 5, cx - 3 + sway * 1.2, cy - 8);
    ctx.moveTo(cx, cy - 1);
    ctx.quadraticCurveTo(cx - sway, cy - 6, cx + 0.5 - sway, cy - 10);
    ctx.moveTo(cx + 4, cy);
    ctx.quadraticCurveTo(cx + 5 + sway, cy - 4, cx + 6 + sway, cy - 7);
    ctx.stroke();

    // Soft golden relic sparkle pulsing above the buried treasure
    const glint = 0.5 + 0.5 * Math.sin(time * 3.8 + spot.phase * 1.9);
    if (glint > 0.62) {
      const a = ((glint - 0.62) / 0.38) * 0.92;
      ctx.fillStyle = `rgba(255, 238, 170, ${a.toFixed(2)})`;
      ctx.fillRect(cx - 0.5, cy - 7.5, 1.5, 5);
      ctx.fillRect(cx - 2.2, cy - 5.8, 5, 1.5);
    }
    ctx.restore();
  }

  private drawChargeTileHighlights(
    ctx: CanvasRenderingContext2D,
    tiles: Array<{ col: number; row: number }>,
    tierColor: string,
    time: number
  ): void {
    const pulse = 0.7 + 0.3 * Math.sin(time * 8.5);
    ctx.save();
    for (const tile of tiles) {
      const x = tile.col * WORLD.TILE_SIZE;
      const y = tile.row * WORLD.TILE_SIZE;
      ctx.globalAlpha = 0.24 * pulse;
      ctx.fillStyle = tierColor;
      ctx.fillRect(x + 2, y + 2, WORLD.TILE_SIZE - 4, WORLD.TILE_SIZE - 4);
      ctx.globalAlpha = 0.92 * pulse;
      ctx.strokeStyle = tierColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, WORLD.TILE_SIZE - 4, WORLD.TILE_SIZE - 4);
    }
    ctx.restore();
  }

  // ================= STAGE 11B: EXTERIOR DISPENSARY & 11 DEDICATED INTERIOR PROPS =================

  private drawSilasDispensaryExterior(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const shopLvl = this.currentBuildingLevels?.village_shops ?? 1;
    const apothImg = this.getEvolvedBuildingImage('buildingApothecary', shopLvl);
    if (apothImg) {
      const drawW = Math.max(146, Math.round(w + 22));
      const drawH = Math.max(146, Math.round(h + 36));
      const drawX = Math.round(x + (w - drawW) * 0.5);
      const drawY = Math.round(y + h + 6 - drawH);
      this.drawBuildingAsset(ctx, apothImg, drawX, drawY, drawW, drawH);
      const pulse = 0.14 + 0.06 * Math.sin(time * 2.5);
      ctx.fillStyle = `rgba(63, 224, 160, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5, y + h - 10, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Stone & moss-timber apothecary cottage walls
    ctx.fillStyle = '#242E36';
    ctx.fillRect(x + 8, y + 32, w - 16, h - 34);
    ctx.fillStyle = '#33424B';
    ctx.fillRect(x + 12, y + 36, w - 24, h - 40);

    // Steep mossy Cozy-Gothic roof
    ctx.fillStyle = '#1E2A30';
    ctx.fillRect(x + 2, y + 20, w - 4, 18);
    ctx.fillStyle = '#2B3E44';
    ctx.fillRect(x + 12, y + 8, w - 24, 16);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 18, y + 10, 26, 5);
    ctx.fillRect(x + w - 40, y + 18, 22, 4);

    // Emerald Mist glowing apothecary windows (#3FE0A0)
    const glow = 0.75 + 0.25 * Math.sin(time * 2.6);
    for (const wx of [x + 18, x + w - 38]) {
      ctx.fillStyle = '#192229';
      ctx.fillRect(wx, y + 48, 20, 22);
      ctx.fillStyle = `rgba(63, 224, 160, ${glow.toFixed(2)})`;
      ctx.fillRect(wx + 2, y + 50, 16, 18);
      ctx.fillStyle = PALETTE.runeCore;
      ctx.fillRect(wx + 5, y + 54, 6, 8);
      ctx.fillStyle = '#192229';
      ctx.fillRect(wx + 9, y + 50, 2, 18);
    }

    // Center arched oak door with glowing emerald lantern
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + w * 0.5 - 14, y + h - 40, 28, 38);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + w * 0.5 - 11, y + h - 37, 22, 35);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w * 0.5 + 5, y + h - 20, 3, 3);
    ctx.fillStyle = PALETTE.rune;
    ctx.fillRect(x + w * 0.5 - 3, y + h - 46, 6, 5);
  }

  private drawInteriorExitMat(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    // Cozy woven exit doormat at south door threshold
    ctx.fillStyle = '#522021';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    ctx.strokeStyle = PALETTE.uiGold;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
    // Gentle pulsing down-chevron indicator
    const pulse = 0.55 + 0.35 * Math.sin(time * 3.4);
    ctx.fillStyle = `rgba(239, 228, 206, ${pulse.toFixed(2)})`;
    const cx = Math.round(x + w * 0.5);
    const cy = Math.round(y + h * 0.5);
    ctx.fillRect(cx - 5, cy - 2, 10, 2);
    ctx.fillRect(cx - 3, cy, 6, 2);
    ctx.fillRect(cx - 1, cy + 2, 2, 2);
  }

  private drawHouseTimeWindow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    minutes: number,
    time: number
  ): void {
    // Frame
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y, w, h);
    // Sky color reacting dynamically to external time of day!
    let skyTop = '#6FA7C7';
    let skyBot = '#B7D9E6';
    if (minutes < 8 * 60) {
      skyTop = '#9E7BB5';
      skyBot = '#E8A849';
    } else if (minutes >= 17 * 60 && minutes < 20 * 60) {
      skyTop = '#5B587A';
      skyBot = '#E8A849';
    } else if (minutes >= 20 * 60) {
      skyTop = '#121E2A';
      skyBot = '#1B2A38';
    }
    ctx.fillStyle = skyTop;
    ctx.fillRect(x + 3, y + 3, w - 6, Math.floor((h - 6) * 0.55));
    ctx.fillStyle = skyBot;
    ctx.fillRect(x + 3, y + 3 + Math.floor((h - 6) * 0.55), w - 6, Math.ceil((h - 6) * 0.45));
    // Twinkling stars at night
    if (minutes >= 20 * 60) {
      const tw = Math.sin(time * 3.5) > 0 ? '#EFE4CE' : '#D9B45B';
      ctx.fillStyle = tw;
      ctx.fillRect(x + 9, y + 8, 2, 2);
      ctx.fillRect(x + w - 14, y + 11, 2, 2);
      ctx.fillRect(x + 18, y + 15, 1, 1);
    }
    // Mullions & curtains
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + Math.floor(w * 0.5) - 1, y + 3, 2, h - 6);
    ctx.fillRect(x + 3, y + Math.floor(h * 0.5) - 1, w - 6, 2);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 2, y + 2, 5, h - 4);
    ctx.fillRect(x + w - 7, y + 2, 5, h - 4);
  }

  private drawChurchFloorLightBeams(ctx: CanvasRenderingContext2D, time: number): void {
    const T = WORLD.TILE_SIZE;
    const pulse = 0.14 + 0.04 * Math.sin(time * 1.4);
    const beams = [
      { x: 10 * T + 8, color: `rgba(232, 168, 73, ${pulse.toFixed(3)})` },
      { x: 14 * T + 8, color: `rgba(63, 224, 160, ${(pulse * 0.85).toFixed(3)})` },
      { x: 18 * T + 8, color: `rgba(217, 130, 148, ${pulse.toFixed(3)})` },
    ];
    for (const b of beams) {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.moveTo(b.x, 5 * T + 20);
      ctx.lineTo(b.x + 44, 5 * T + 20);
      ctx.lineTo(b.x + 62, 11 * T);
      ctx.lineTo(b.x - 14, 11 * T);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawChurchStainedWindow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    variant: number,
    time: number
  ): void {
    ctx.fillStyle = '#1E2430';
    ctx.fillRect(x, y, w, h);
    const glow = 0.82 + 0.18 * Math.sin(time * 2.1 + variant);
    ctx.fillStyle = variant === 1 ? `rgba(63, 224, 160, ${glow.toFixed(2)})` : `rgba(232, 168, 73, ${glow.toFixed(2)})`;
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + Math.floor(w * 0.5) - 7, y + 10, 14, 14);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(x + Math.floor(w * 0.5) - 3, y + 14, 6, 6);
    ctx.fillStyle = '#1E2430';
    ctx.fillRect(x + Math.floor(w * 0.5) - 1, y + 4, 2, h - 8);
    ctx.fillRect(x + 4, y + Math.floor(h * 0.5) - 1, w - 8, 2);
  }

  private drawChurchAltar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    ctx.fillStyle = 'rgba(20, 26, 36, 0.45)';
    ctx.fillRect(x + 4, y + h - 4, w - 8, 8);
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x + 2, y + 10, w - 4, h - 10);
    ctx.fillStyle = '#566074';
    ctx.fillRect(x + 6, y + 14, w - 12, h - 18);
    // White & crimson altar cloth with gold cross
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 8, y + 8, w - 16, 12);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + w * 0.5 - 12, y + 12, 24, 22);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w * 0.5 - 2, y + 15, 4, 14);
    ctx.fillRect(x + w * 0.5 - 6, y + 19, 12, 3);
    // Lit candles on left & right
    const flick = Math.sin(time * 7) > 0 ? PALETTE.lampCore : PALETTE.lamp;
    for (const cx of [x + 18, x + 28, x + w - 22, x + w - 32]) {
      ctx.fillStyle = PALETTE.uiText;
      ctx.fillRect(cx, y + 2, 4, 9);
      ctx.fillStyle = flick;
      ctx.fillRect(cx + 1, y - 3, 2, 5);
    }
  }

  private drawChurchPew(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = 'rgba(20, 26, 36, 0.35)';
    ctx.fillRect(x + 2, y + h - 4, w - 4, 6);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 4, w, h - 6);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 3, y + 6, w - 6, 8);
    ctx.fillStyle = PALETTE.woodTrim;
    ctx.fillRect(x + 3, y + 14, w - 6, 5);
  }

  private drawBakeryOven(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    ctx.fillStyle = 'rgba(27, 42, 56, 0.42)';
    ctx.fillRect(x + 4, y + h - 6, w - 8, 9);
    // Brick dome oven body
    ctx.fillStyle = '#5E3427';
    ctx.fillRect(x + 4, y + 8, w - 8, h - 10);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 8, y + 12, w - 16, h - 18);
    ctx.fillStyle = '#3A281E';
    ctx.fillRect(x + w * 0.5 - 12, y - 6, 24, 18);
    // Glowing animated firebox embers
    ctx.fillStyle = '#1D1412';
    ctx.fillRect(x + 18, y + 26, w - 36, 20);
    const pulse = Math.sin(time * 9) > 0;
    ctx.fillStyle = '#D95B26';
    ctx.fillRect(x + 22, y + 32, w - 44, 12);
    ctx.fillStyle = pulse ? PALETTE.lampCore : PALETTE.lamp;
    ctx.fillRect(x + 26, y + 34, w - 52, 8);
  }

  private drawBakeryHerbShelf(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 3, y + 14, w - 6, 3);
    ctx.fillRect(x + 3, y + 27, w - 6, 3);
    // Hanging dried herb bundles & bread jars
    const colors = [PALETTE.grassLight, '#D9B45B', PALETTE.grass, '#EFE4CE', '#A65238'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x + 6 + i * 10, y + 6, 7, 8);
      ctx.fillRect(x + 7 + i * 10, y + 19, 6, 8);
    }
  }

  private drawBakeryTable(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    // 2 wooden stools + round café table with bread & tea
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 2, y + 12, 10, 14);
    ctx.fillRect(x + w - 12, y + 12, 10, 14);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 12, y + 6, w - 24, h - 10);
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(x + 16, y + 8, w - 32, 14);
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(x + 22, y + 11, 10, 7);
  }

  private drawTownHallBanner(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    variant: number
  ): void {
    if (variant === 1) {
      // Framed antique portrait of Cinzaverde
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(x, y, w, h - 8);
      ctx.fillStyle = '#242B36';
      ctx.fillRect(x + 3, y + 3, w - 6, h - 14);
      ctx.fillStyle = PALETTE.fog;
      ctx.fillRect(x + 5, y + 5, w - 10, 12);
      ctx.fillStyle = PALETTE.lamp;
      ctx.fillRect(x + w * 0.5 - 3, y + 12, 6, 6);
    } else {
      // Hanging crimson & gold municipal banner
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(x + 4, y, w - 8, 4);
      ctx.fillStyle = PALETTE.crimson;
      ctx.fillRect(x + 8, y + 4, w - 16, h - 10);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(x + w * 0.5 - 5, y + 12, 10, 10);
    }
  }

  private drawTownHallDesk(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = 'rgba(20, 26, 36, 0.45)';
    ctx.fillRect(x + 4, y + h - 4, w - 8, 8);
    ctx.fillStyle = '#2B1B15';
    ctx.fillRect(x, y + 6, w, h - 8);
    ctx.fillStyle = '#4A2E22';
    ctx.fillRect(x + 4, y + 8, w - 8, 16);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 6, y + 26, w - 12, 2);
    // Tall stacks of municipal papers & Bartolomeu's brass seal stamp!
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 14, y + 2, 18, 14);
    ctx.fillRect(x + 38, y + 5, 16, 12);
    ctx.fillRect(x + w - 36, y + 1, 20, 15);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w * 0.5 - 5, y + 6, 10, 9);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + w * 0.5 - 3, y + 4, 6, 3);
  }

  private drawTownHallDecreesStand(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, y + 6, w - 8, h - 8);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 8, y + 10, w - 16, 20);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 11, y + 12, 10, 14);
    ctx.fillRect(x + 23, y + 12, 10, 14);
    const pulse = Math.sin(time * 3) > 0 ? PALETTE.lampCore : PALETTE.uiGold;
    ctx.fillStyle = pulse;
    ctx.fillRect(x + w * 0.5 - 3, y + 2, 6, 4);
  }

  private drawInteriorShopCounter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    variant: number
  ): void {
    const counterImg = this.assets.getImage('furnitureShopCounter');
    if (counterImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 4, y + h + 2, w - 8, 2);
      AssetManager.drawCrisp(
        ctx,
        counterImg,
        0,
        0,
        counterImg.naturalWidth,
        counterImg.naturalHeight,
        Math.round(x - 2),
        Math.round(y - 10),
        Math.round(w + 4),
        Math.round(h + 14)
      );
      return;
    }

    const accents = ['#3E6B48', '#A67246', '#6B2A3C', '#295066'];
    const accent = accents[variant % accents.length];
    ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
    ctx.fillRect(x + 4, y + h - 1, w - 8, 2);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 4, w, h - 6);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 3, y + 6, w - 6, 12);
    ctx.fillStyle = accent;
    ctx.fillRect(x + 6, y + 18, w - 12, 9);
    // Brass cash register / ledger book on counter
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w - 28, y + 1, 16, 11);
    ctx.fillStyle = PALETTE.uiText;
    ctx.fillRect(x + 16, y + 6, 18, 9);
  }

  private drawGeneralSeedShelf(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    variant: number
  ): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 3, y + 15, w - 6, 3);
    ctx.fillRect(x + 3, y + 28, w - 6, 3);
    // Colorful seed bags
    const bagColors = ['#3FE0A0', '#E8A849', '#9E2A2B', '#6FA7C7', '#D9B45B'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = bagColors[(i + variant) % bagColors.length];
      ctx.fillRect(x + 6 + i * 10, y + 6, 8, 9);
      ctx.fillStyle = bagColors[(i + variant + 2) % bagColors.length];
      ctx.fillRect(x + 6 + i * 10, y + 19, 8, 9);
    }
  }

  private drawGeneralCrate(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 4, w, h - 4);
    ctx.fillStyle = '#755640';
    ctx.fillRect(x + 3, y + 7, w - 6, h - 10);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 3, y + 15, w - 6, 2);
    // Fresh produce peeking out
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 7, y + 2, 7, 6);
    ctx.fillStyle = PALETTE.grassLight;
    ctx.fillRect(x + 17, y + 1, 8, 7);
  }

  private drawGeneralPottedPlant(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = PALETTE.roofDark;
    ctx.fillRect(x + 5, y + 18, 16, 12);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 3, y + 16, 20, 4);
    ctx.fillStyle = PALETTE.grassDark;
    ctx.fillRect(x + 4, y + 4, 18, 13);
    ctx.fillStyle = PALETTE.grassLight;
    ctx.fillRect(x + 7, y + 2, 12, 10);
  }

  private drawCarpentryBench(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 8, w, h - 8);
    ctx.fillStyle = '#9C734B';
    ctx.fillRect(x + 3, y + 10, w - 6, 14);
    // Saw, hammer & wood shavings
    ctx.fillStyle = '#9BA5B4';
    ctx.fillRect(x + 12, y + 13, 22, 4);
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 32, y + 12, 7, 6);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 52, y + 14, 18, 5);
  }

  private drawCarpentryLumber(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#7D5838' : '#966C46';
      ctx.fillRect(x + 2, y + 6 + i * 7, w - 4, 6);
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(x + 2, y + 11 + i * 7, w - 4, 1);
    }
  }

  private drawCarpentryDisplayChair(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 8, y + 4, 34, 34);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + 12, y + 8, 26, 22);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 12, y + 6, 26, 2);
  }

  private drawTailorMannequin(ctx: CanvasRenderingContext2D, x: number, y: number, variant: number): void {
    const manImg = this.assets.getImage('furnitureManequim');
    if (manImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 6, y + 48, 22, 2);
      AssetManager.drawCrisp(
        ctx,
        manImg,
        0,
        0,
        manImg.naturalWidth,
        manImg.naturalHeight,
        Math.round(x - 6),
        Math.round(y - 6),
        46,
        56
      );
      return;
    }

    // Wooden stand
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 12, y + 34, 6, 12);
    ctx.fillRect(x + 7, y + 44, 16, 4);
    const coats = ['#1E3444', '#6E2430', '#1B3C5A'];
    const scarves = ['#9E2A2B', '#D9B45B', '#3FE0A0'];
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(x + 11, y + 4, 8, 8);
    ctx.fillStyle = coats[variant % 3];
    ctx.fillRect(x + 6, y + 12, 18, 24);
    ctx.fillStyle = scarves[variant % 3];
    ctx.fillRect(x + 7, y + 12, 16, 5);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 14, y + 19, 2, 12);
  }

  private drawTailorFabricRack(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const rackImg = this.assets.getImage('furnitureEstanteTecidos');
    if (rackImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 4, y + h - 1, w - 8, 2);
      AssetManager.drawCrisp(
        ctx,
        rackImg,
        0,
        0,
        rackImg.naturalWidth,
        rackImg.naturalHeight,
        Math.round(x - 2),
        Math.round(y - 10),
        Math.round(w + 4),
        Math.round(h + 12)
      );
      return;
    }

    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    const rolls = ['#9E2A2B', '#1B3C5A', '#3E6B48', '#D9B45B', '#5B587A', '#3FE0A0'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = rolls[i];
      ctx.fillRect(x + 6 + i * 12, y + 6, 9, 13);
      ctx.fillStyle = rolls[(i + 3) % rolls.length];
      ctx.fillRect(x + 6 + i * 12, y + 23, 9, 13);
    }
  }

  private drawBeachNetWall(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.strokeStyle = '#C6B08E';
    ctx.lineWidth = 1;
    for (let gx = x + 4; gx < x + w - 4; gx += 10) {
      ctx.beginPath();
      ctx.moveTo(gx, y + 4);
      ctx.lineTo(gx + 6, y + h - 8);
      ctx.stroke();
    }
    for (let gy = y + 8; gy < y + h - 6; gy += 8) {
      ctx.beginPath();
      ctx.moveTo(x + 4, gy);
      ctx.lineTo(x + w - 4, gy + 3);
      ctx.stroke();
    }
    // Cork floats
    ctx.fillStyle = PALETTE.roof;
    ctx.fillRect(x + 14, y + 6, 6, 4);
    ctx.fillRect(x + 46, y + 8, 6, 4);
  }

  private drawBeachChartTable(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 6, w, h - 8);
    ctx.fillStyle = '#6E5E4F';
    ctx.fillRect(x + 3, y + 8, w - 6, 20);
    // Nautical chart parchment & compass
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(x + 10, y + 10, w - 24, 16);
    ctx.fillStyle = '#295066';
    ctx.fillRect(x + 16, y + 14, 18, 8);
    ctx.fillStyle = PALETTE.crimson;
    ctx.fillRect(x + 38, y + 16, 4, 4);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w - 12, y + 12, 6, 6);
  }

  private drawBeachRodRack(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 4, y + 10, w - 8, h - 12);
    // 4 Displayed Fishing Rods leaning upright
    const rodColors = ['#8F6A43', '#3FE0A0', '#D9B45B', '#6FA7C7'];
    for (let i = 0; i < 4; i++) {
      const rx = x + 12 + i * 14;
      ctx.fillStyle = rodColors[i];
      ctx.fillRect(rx, y + 2, 3, h - 8);
      ctx.fillStyle = '#EFE4CE';
      ctx.fillRect(rx + 3, y + 4, 1, 20);
    }
  }

  private drawForgeFurnace(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    ctx.fillStyle = '#1D2028';
    ctx.fillRect(x + 4, y + 6, w - 8, h - 8);
    ctx.fillStyle = '#383F4C';
    ctx.fillRect(x + 8, y + 10, w - 16, h - 16);
    // Roaring forge fire mouth
    ctx.fillStyle = '#141110';
    ctx.fillRect(x + 16, y + 28, w - 32, 22);
    const flicker = Math.sin(time * 12) > 0;
    ctx.fillStyle = '#D95B26';
    ctx.fillRect(x + 19, y + 34, w - 38, 14);
    ctx.fillStyle = flicker ? PALETTE.lampCore : PALETTE.lamp;
    ctx.fillRect(x + 24, y + 36, w - 48, 10);
    // Rising hot sparks
    const spY = Math.floor((time * 28) % 18);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.fillRect(x + 28, y + 32 - spY, 2, 2);
    ctx.fillRect(x + w - 30, y + 38 - ((spY + 9) % 18), 2, 2);
  }

  private drawForgeAnvil(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = 'rgba(20, 26, 36, 0.45)';
    ctx.fillRect(x + 4, y + h - 4, w - 8, 6);
    ctx.fillStyle = '#242933';
    ctx.fillRect(x + 8, y + 16, w - 16, 12);
    ctx.fillStyle = '#4B5566';
    ctx.fillRect(x + 2, y + 8, w - 4, 10);
    ctx.fillStyle = '#7D8799';
    ctx.fillRect(x + 6, y + 8, w - 12, 3);
  }

  private drawForgeGearsWall(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const drawGear = (cx: number, cy: number, r: number, phase: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(phase);
      ctx.fillStyle = '#B8843B';
      ctx.fillRect(-r, -3, r * 2, 6);
      ctx.fillRect(-3, -r, 6, r * 2);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.beginPath();
      ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2B2B33';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawGear(x + 20, y + 18, 12, time * 0.5);
    drawGear(x + 44, y + 22, 10, -time * 0.65);
  }

  private drawForgeBlueprintDesk(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x, y + 6, w, h - 8);
    ctx.fillStyle = PALETTE.woodMid;
    ctx.fillRect(x + 3, y + 8, w - 6, 20);
    // Blue Automaton blueprint sheet with bright white/gold schematic lines
    ctx.fillStyle = '#21486B';
    ctx.fillRect(x + 10, y + 10, w - 20, 16);
    ctx.strokeStyle = '#EFE4CE';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 15.5, y + 13.5, 16, 9);
    ctx.strokeRect(x + 36.5, y + 12.5, 12, 11);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + w - 22, y + 15, 6, 6);
  }

  private drawLabFlaskShelf(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number,
    variant: number
  ): void {
    ctx.fillStyle = '#1E272C';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#2C3840';
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = '#1E272C';
    ctx.fillRect(x + 3, y + 16, w - 6, 3);
    ctx.fillRect(x + 3, y + 29, w - 6, 3);
    // Glowing Emerald Mist (#3FE0A0) flasks!
    const pulse = 0.72 + 0.28 * Math.sin(time * 2.8 + variant);
    for (let i = 0; i < 5; i++) {
      const fx = x + 7 + i * 12;
      ctx.fillStyle = i % 2 === 0 ? `rgba(63, 224, 160, ${pulse.toFixed(2)})` : '#8CC8E8';
      ctx.fillRect(fx, y + 8, 7, 8);
      ctx.fillStyle = i % 2 === 1 ? `rgba(63, 224, 160, ${pulse.toFixed(2)})` : '#D9B45B';
      ctx.fillRect(fx, y + 21, 7, 8);
    }
  }

  private drawLabAlchemyTable(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const benchImg = this.assets.getImage('furnitureMesaAlquimica');
    if (benchImg) {
      ctx.fillStyle = 'rgba(20, 26, 36, 0.34)';
      ctx.fillRect(x + 4, y + h - 1, w - 8, 2);
      AssetManager.drawCrisp(
        ctx,
        benchImg,
        0,
        0,
        benchImg.naturalWidth,
        benchImg.naturalHeight,
        Math.round(x - 2),
        Math.round(y - 12),
        Math.round(w + 4),
        Math.round(h + 14)
      );
      const b1 = Math.floor((time * 16) % 10);
      ctx.fillStyle = PALETTE.runeCore;
      ctx.fillRect(x + 22, y - 2 - (b1 % 5), 2, 2);
      ctx.fillRect(x + w - 26, y - 4 - ((b1 + 3) % 6), 2, 2);
      return;
    }

    ctx.fillStyle = '#232C33';
    ctx.fillRect(x, y + 10, w, h - 10);
    ctx.fillStyle = '#38464F';
    ctx.fillRect(x + 3, y + 12, w - 6, 16);
    const b1 = Math.floor((time * 16) % 10);
    ctx.fillStyle = PALETTE.rune;
    ctx.fillRect(x + 14, y + 4, 14, 14);
    ctx.fillRect(x + 42, y + 2, 16, 16);
    ctx.fillStyle = PALETTE.runeCore;
    ctx.fillRect(x + 18, y + 6 - (b1 % 5), 3, 3);
    ctx.fillRect(x + 47, y + 4 - ((b1 + 3) % 6), 3, 3);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 28, y + 6, 14, 3);
    ctx.fillRect(x + 68, y + 8, 12, 10);
  }

  private drawLabMedCot(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = '#242C36';
    ctx.fillRect(x, y + 6, w, h - 8);
    ctx.fillStyle = '#DCE4E8';
    ctx.fillRect(x + 4, y + 10, w - 8, h - 16);
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(x + 6, y + 12, 14, h - 20);
    ctx.fillStyle = '#3E6B48';
    ctx.fillRect(x + 22, y + 10, w - 26, h - 16);
  }

  private drawMunicipalBarricadeHd(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const barImg = this.assets.getImage('propBarricadaObraPrefeitura');
    const cx = Math.round(x + w * 0.5);
    const cy = Math.round(y + h * 0.54);
    // Tight grounded contact shadow under barricade base
    ctx.fillStyle = 'rgba(20, 30, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, y + h - 3, w * 0.4, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm amber municipal warning lantern halo
    const pulse = 0.65 + 0.35 * Math.sin(time * 4.2 + x * 0.05);
    const grad = ctx.createRadialGradient(cx, cy - 8, 3, cx, cy - 8, 32);
    grad.addColorStop(0, `rgba(232, 168, 73, ${(0.44 * pulse).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(232, 168, 73, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 32, 0, Math.PI * 2);
    ctx.fill();

    if (barImg && barImg.naturalWidth > 0) {
      const drawW = Math.max(w, 76);
      const drawH = Math.max(h, 66);
      AssetManager.drawCrisp(
        ctx,
        barImg,
        0,
        0,
        barImg.naturalWidth,
        barImg.naturalHeight,
        Math.round(cx - drawW * 0.5),
        Math.round(y + h - drawH),
        drawW,
        drawH
      );
      return;
    }

    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 8, y + h - 34, w - 16, 12);
    ctx.fillStyle = PALETTE.uiGold;
    ctx.fillRect(x + 12, y + h - 32, w - 24, 6);
  }

  /**
   * Expansion Blockade #1: Capital Bridge Municipal Works Barricade (East-South Bridge of Central Square).
   */
  private drawBlockadeBridge(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    this.drawMunicipalBarricadeHd(ctx, x, y, w, h, time);
  }

  /**
   * Expansion Blockade #2: Sanctuary Passage Municipal Works Barricade (Extreme North of Whispering Woods).
   */
  private drawBlockadeGate(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    this.drawMunicipalBarricadeHd(ctx, x, y, w, h, time);
  }

  /**
   * Expansion Blockade #3: Moored Mist Boat & Municipal Pier Barricade (East tip of Mist Pier).
   */
  private drawBlockadeBoat(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const bob = Math.sin(time * 2.1) * 1.8;
    const boatImg = this.assets.getImage('vehicleBarcoLeste');

    // 1. Municipal Pier Works Barricade (barricada_obra_prefeitura.png)
    this.drawMunicipalBarricadeHd(ctx, x - 24, y - 10, 56, 52, time);

    // 2. Moored East Boat (cropped HD PNG barco_leste.png with zero floating gap above its water reflection!)
    const bx = Math.round(x + 18);
    const by = Math.round(y + 10 + bob);
    if (boatImg && boatImg.naturalWidth > 0) {
      const crop = this.getCroppedBounds('vehicleBarcoLeste', boatImg);
      const drawW = 72;
      const drawH = Math.round((crop.sh / Math.max(1, crop.sw)) * drawW);
      const hullCx = Math.round(bx + drawW * 0.48);
      const hullBottomY = Math.round(by + drawH * 0.56);

      // Subtle keel contact shadow + delicate water ripple hugging the boat hull
      ctx.save();
      ctx.fillStyle = 'rgba(12, 28, 40, 0.24)';
      ctx.beginPath();
      ctx.ellipse(hullCx, hullBottomY - 2, drawW * 0.42, Math.min(4.5, Math.max(3, drawH * 0.12)), 0, 0, Math.PI * 2);
      ctx.fill();
      const wakeAlpha = 0.26 + 0.1 * Math.sin(time * 2.2);
      ctx.strokeStyle = `rgba(196, 245, 240, ${wakeAlpha.toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(hullCx, hullBottomY - 1, drawW * 0.46, Math.min(5.5, Math.max(3.5, drawH * 0.14)), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      AssetManager.drawCrisp(
        ctx,
        boatImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(hullCx - drawW * 0.5),
        Math.round(hullBottomY - drawH * 0.86),
        drawW,
        drawH
      );
      return;
    }

    // Sculpted curved wooden sloop (no crude blocky rectangles) with gentle bobbing & bow lantern
    ctx.save();
    // Rippling water reflection beneath hull
    ctx.strokeStyle = 'rgba(215, 242, 246, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(bx + 26, by + 35, 30, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Curved timber hull silhouette
    ctx.fillStyle = '#3B281E';
    ctx.beginPath();
    ctx.moveTo(bx + 2, by + 20);
    ctx.quadraticCurveTo(bx + 26, by + 16, bx + 54, by + 18);
    ctx.quadraticCurveTo(bx + 48, by + 36, bx + 26, by + 36);
    ctx.quadraticCurveTo(bx + 6, by + 35, bx + 2, by + 20);
    ctx.closePath();
    ctx.fill();

    // Inner deck planking & benches
    ctx.fillStyle = '#6A4A35';
    ctx.beginPath();
    ctx.moveTo(bx + 6, by + 21);
    ctx.quadraticCurveTo(bx + 26, by + 18, bx + 48, by + 20);
    ctx.quadraticCurveTo(bx + 42, by + 31, bx + 26, by + 31);
    ctx.quadraticCurveTo(bx + 10, by + 30, bx + 6, by + 21);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#8F6A4A';
    ctx.fillRect(bx + 16, by + 20, 4, 10);
    ctx.fillRect(bx + 32, by + 20, 4, 10);

    // Tapered mast & billowing furled cream canvas sail
    ctx.fillStyle = '#3B281E';
    ctx.fillRect(bx + 24, by - 10, 3, 30);
    ctx.fillStyle = '#EFE4CE';
    ctx.beginPath();
    ctx.moveTo(bx + 27, by - 7);
    ctx.quadraticCurveTo(bx + 46, by + 1, bx + 42, by + 15);
    ctx.quadraticCurveTo(bx + 34, by + 13, bx + 27, by + 15);
    ctx.closePath();
    ctx.fill();

    // Warm brass bow lantern
    const flick = Math.sin(time * 5.2) > 0 ? PALETTE.lampCore : PALETTE.lamp;
    ctx.fillStyle = flick;
    ctx.beginPath();
    ctx.arc(bx + 51, by + 17, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Natural Victorian / rustic stone perimeter wall used to seal non-exit edges cleanly.
   */
  private drawBorderStoneWall(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    variant: number
  ): void {
    // 2px grounded base line
    ctx.fillStyle = 'rgba(20, 30, 42, 0.36)';
    ctx.fillRect(x, y + h - 2, w, 2);
    // Masonry body
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(x, y + 2, w, h - 4);
    ctx.fillStyle = variant === 1 ? '#576070' : '#4C5564';
    ctx.fillRect(x + 2, y + 4, w - 4, h - 8);
    // Stone capstones
    ctx.fillStyle = PALETTE.stoneLight;
    ctx.fillRect(x, y + 1, w, 4);
    // Stone mortar seams & ivy tufts
    ctx.fillStyle = PALETTE.stoneDark;
    if (w >= h) {
      for (let bx = x + 12; bx < x + w - 4; bx += 14) {
        ctx.fillRect(bx, y + 5, 1, h - 9);
      }
      ctx.fillRect(x + 2, y + Math.floor(h * 0.52), w - 4, 1);
      // Moss/ivy details
      ctx.fillStyle = PALETTE.grass;
      for (let ix = x + 8; ix < x + w - 12; ix += 44) {
        ctx.fillRect(ix, y + 2, 10, 5);
        ctx.fillStyle = PALETTE.grassLight;
        ctx.fillRect(ix + 2, y + 3, 4, 2);
        ctx.fillStyle = PALETTE.grass;
      }
    } else {
      for (let by = y + 10; by < y + h - 4; by += 12) {
        ctx.fillRect(x + 2, by, w - 4, 1);
      }
      ctx.fillStyle = PALETTE.grass;
      for (let iy = y + 10; iy < y + h - 14; iy += 40) {
        ctx.fillRect(x + 2, iy, 6, 8);
      }
    }
  }

  /**
   * Natural rocky mountain cliff ridge sealing outer wild edges of Square, Church, Woods & Beach.
   */
  private drawBorderCliff(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    variant: number
  ): void {
    // 2px grounded contact base
    ctx.fillStyle = 'rgba(20, 30, 42, 0.42)';
    ctx.fillRect(x, y + h - 2, w, 2);
    // Cliff face strata
    ctx.fillStyle = '#2B313C';
    ctx.fillRect(x, y + 6, w, h - 8);
    ctx.fillStyle = variant === 1 ? '#454E5E' : '#3C4452';
    ctx.fillRect(x + 2, y + 8, w - 4, h - 12);
    // Stratified rock crevices
    ctx.fillStyle = '#242933';
    for (let sx = x + 14; sx < x + w - 8; sx += 22) {
      ctx.fillRect(sx, y + 10, 2, h - 14);
      ctx.fillRect(sx + 6, y + 18, 8, 2);
    }
    // Mossy grass overhang along top ridge
    ctx.fillStyle = PALETTE.grassDeep;
    ctx.fillRect(x, y, w, 9);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(x + 1, y + 1, w - 2, 6);
    ctx.fillStyle = PALETTE.grassLight;
    for (let gx = x + 4; gx < x + w - 8; gx += 16) {
      ctx.fillRect(gx, y + 2, 6, 2);
    }
  }

  /**
   * Organic pixel-art mountain boulder/crag (`rochedo_montanha.png`) used to form natural map borders.
   */
  private drawMountainRock(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    const img = this.assets.getImage('natureRochedoMontanha');
    if (img) {
      AssetManager.drawCrisp(
        ctx,
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        Math.round(x - 4),
        Math.round(y - 8),
        Math.round(w + 8),
        Math.round(h + 8)
      );
      return;
    }
    this.drawBorderCliff(ctx, x, y, w, h, 0);
  }

  /**
   * Lush wild hedge & harvestable berry bush (`arbusto_denso.png` -> `arbusto_colhido.png`).
   */
  private drawDenseBush(
    ctx: CanvasRenderingContext2D,
    prop: WorldProp,
    time: number
  ): void {
    const { x, y, w, h } = prop;
    const shakeX =
      prop.shakeTimer && prop.shakeTimer > 0
        ? Math.round(Math.sin(prop.shakeTimer * 48) * 2.5)
        : 0;
    const imgKey: AssetKey = prop.harvested ? 'natureArbustoSemFrutas' : 'natureArbustoComFrutas';
    const fallbackKey: AssetKey = prop.harvested ? 'natureArbustoColhido' : 'natureArbustoDenso';
    const loadedKey: AssetKey = this.assets.getImage(imgKey) ? imgKey : fallbackKey;
    const img = this.assets.getImage(loadedKey);
    const baseY = Math.round(y + h - 2);
    if (img && img.naturalWidth > 0) {
      const crop = this.getCroppedBounds(loadedKey, img);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawW = Math.round(w + 6);
      const drawH = Math.min(Math.round(h + 8), Math.max(22, Math.round(drawW / Math.max(0.7, aspect))));
      const dx = Math.round(x + (w - drawW) * 0.5 + shakeX);
      const dy = Math.round(baseY - drawH + 2);

      // Tight grounded contact shadow directly beneath foliage base
      ctx.fillStyle = 'rgba(20, 30, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(Math.round(x + w * 0.5 + shakeX), baseY - 1, Math.round(drawW * 0.4), Math.min(3.4, Math.max(2.4, Math.round(drawH * 0.1))), 0, 0, Math.PI * 2);
      ctx.fill();

      AssetManager.drawCrisp(
        ctx,
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        dx,
        dy,
        drawW,
        drawH
      );
      // Subtle sparkling berry glint on unharvested forageable berry bushes
      if (prop.harvestKind === 'berries' && !prop.harvested) {
        const pulse = Math.sin(time * 3.4 + x * 0.13);
        if (pulse > 0.35) {
          ctx.fillStyle = '#FFF0C9';
          ctx.fillRect(Math.round(x + w * 0.35 + shakeX), Math.round(dy + drawH * 0.32), 2, 2);
          ctx.fillStyle = '#E04868';
          ctx.fillRect(Math.round(x + w * 0.62 + shakeX), Math.round(dy + drawH * 0.45), 2, 2);
        }
      }
      return;
    }
    this.drawHedgeWall(ctx, x, y);
  }

  /**
   * Rustic decorative ceramic/stone flower urn (`vaso_flores.png`) planted flush on the cobblestones.
   */
  private drawFlowerVase(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    const img = this.assets.getImage('natureVasoFlores');
    if (img && img.naturalWidth > 0) {
      const cx = Math.round(x + w * 0.5);
      const baseY = Math.round(y + h - 2);
      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 38, 0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 1, Math.max(9, w * 0.34), 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const crop = this.getCroppedBounds('natureVasoFlores', img);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawH = Math.round(h + 6);
      const drawW = Math.min(Math.round(w + 10), Math.round(drawH * aspect));
      AssetManager.drawCrisp(
        ctx,
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(cx - drawW * 0.5),
        Math.round(baseY - drawH + 2),
        drawW,
        drawH
      );
      return;
    }
    this.drawFennelPlanter(ctx, x, y, 0);
  }

  /**
   * Harvestable wild valley flower (4 unique 96x96 pixel-art PNGs) swaying gently with a faint botanical glint.
   */
  private drawWildFlower(
    ctx: CanvasRenderingContext2D,
    fl: WildFlowerNode,
    time: number
  ): void {
    const cx = Math.round(fl.x);
    const cy = Math.round(fl.y);
    const sway = Math.round(Math.sin(time * 2.2 + fl.phase) * 1.2);
    const img = this.assets.getImage(fl.assetKey);

    if (img) {
      const size = 28;
      AssetManager.drawCrisp(
        ctx,
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        Math.round(cx - size * 0.5 + sway),
        Math.round(cy - size + 5),
        size,
        size
      );
    } else {
      ctx.fillStyle = PALETTE.grass;
      ctx.fillRect(cx - 2, cy - 10, 4, 10);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(cx - 4 + sway, cy - 15, 8, 6);
    }

    // Gentle twinkling sparkle so wild flowers read cleanly as interactive harvestables
    const glint = Math.sin(time * 3.1 + fl.phase * 1.7);
    if (glint > 0.62) {
      ctx.fillStyle = '#EFE4CE';
      ctx.fillRect(cx + 6 + sway, cy - 18, 2, 2);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(cx + 7 + sway, cy - 20, 1, 6);
      ctx.fillRect(cx + 4 + sway, cy - 17, 7, 1);
    }
  }

  /**
   * Renders any of the 13 live valley animals (Farm Pets, Mountable Horse, 6 Corral Livestock, 4 Wildlife)
   * with grounded shadow, horizontal flip, subtle walking hop, and daily-ready heart/sparkle cue.
   */
  private drawParrotSprite(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    facingLeft: boolean,
    time: number,
    isFlying = false
  ): void {
    const wingBeat = isFlying ? Math.sin(time * 15.5) : Math.sin(time * 4.2) * 0.18;
    const bodyBob = isFlying ? -wingBeat * 1.4 : Math.sin(time * 3.1) * 0.5;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy + bodyBob));
    if (facingLeft) ctx.scale(-1, 1);
    ctx.scale(scale, scale);

    // Far flapping wing behind body when airborne (mirrors valley birds)
    if (isFlying) {
      const farTipY = -12 - wingBeat * 10.5;
      ctx.fillStyle = '#195D8A';
      ctx.beginPath();
      ctx.moveTo(1, -10);
      ctx.quadraticCurveTo(4, farTipY - 2, -6, farTipY);
      ctx.quadraticCurveTo(-4, -10, 1, -7);
      ctx.closePath();
      ctx.fill();
    }

    // Fanned scarlet & gold curved tail feathers
    ctx.fillStyle = '#C93838';
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.quadraticCurveTo(-11, -5, -14, -1.5);
    ctx.quadraticCurveTo(-9.5, -1, -5, -3.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#E8A849';
    ctx.beginPath();
    ctx.moveTo(-5, -4.5);
    ctx.quadraticCurveTo(-12, -2.5, -15, 0.8);
    ctx.quadraticCurveTo(-9.5, 0.8, -5.5, -2.4);
    ctx.closePath();
    ctx.fill();

    // Emerald green plump body with soft chest highlight
    ctx.fillStyle = '#1E7A48';
    ctx.beginPath();
    ctx.ellipse(0, -8, 8, 6.8, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#36B86C';
    ctx.beginPath();
    ctx.ellipse(1.2, -9, 6, 4.8, -0.18, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping animated tropical wing (curved feathers with cobalt & gold trim)
    const tipY = isFlying ? -10 - wingBeat * 12.5 : -7.5 + wingBeat * 2.5;
    const tipX = isFlying ? -9.5 : -7.8;
    ctx.fillStyle = '#2574A9';
    ctx.beginPath();
    ctx.moveTo(2, -10);
    ctx.quadraticCurveTo(-2, tipY - (isFlying ? 3.5 : 1), tipX, tipY);
    ctx.quadraticCurveTo(-5.5, -5.5, 2, -6.2);
    ctx.closePath();
    ctx.fill();

    // Golden covert feather accent curving along the wing arch
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0.8, -9.2);
    ctx.quadraticCurveTo(-2.5, (tipY - 9.2) * 0.55 - 4.5, tipX * 0.72, tipY * 0.88 - 1);
    ctx.stroke();

    // Head + curved tropical scarlet/gold crest plumes
    ctx.fillStyle = '#36B86C';
    ctx.beginPath();
    ctx.arc(5.2, -13.8, 4.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E84A4A';
    ctx.beginPath();
    ctx.moveTo(3.5, -18.2);
    ctx.quadraticCurveTo(1.5, -21.8, 5.2, -20.5);
    ctx.quadraticCurveTo(6.2, -18.8, 5, -17.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F2C94C';
    ctx.beginPath();
    ctx.moveTo(5.6, -18);
    ctx.quadraticCurveTo(7.4, -21, 8.2, -18.6);
    ctx.quadraticCurveTo(7, -17.4, 5.8, -17.2);
    ctx.closePath();
    ctx.fill();

    // Curved hooked golden beak & bright circular eye
    ctx.fillStyle = '#F2C94C';
    ctx.beginPath();
    ctx.moveTo(8.8, -15.2);
    ctx.quadraticCurveTo(13.8, -14.2, 11.4, -10.2);
    ctx.quadraticCurveTo(9.4, -11.4, 8.8, -12.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(6.8, -14.4, 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1D1816';
    ctx.beginPath();
    ctx.arc(7.1, -14.3, 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Curved golden perched claws when resting
    if (!isFlying) {
      ctx.strokeStyle = '#D9B45B';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-1.2, -2.4);
      ctx.lineTo(-1.2, 0.5);
      ctx.moveTo(-2.6, 0.4);
      ctx.lineTo(0.2, 0.6);
      ctx.moveTo(2.4, -2.4);
      ctx.lineTo(2.4, 0.5);
      ctx.moveTo(1.1, 0.6);
      ctx.lineTo(3.8, 0.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAdultParrotCompanion(
    ctx: CanvasRenderingContext2D,
    playerX: number,
    playerY: number,
    time: number,
    alertX: number | null,
    alertY: number | null
  ): void {
    const px = Math.round(playerX - 18 + Math.sin(time * 2.4) * 5);
    const py = Math.round(playerY - 26 + Math.cos(time * 3.8) * 3.5);
    const facingLeft = alertX !== null ? alertX < px : Math.cos(time * 2.4) < 0;

    // Soft floating shadow beneath flying parrot
    ctx.fillStyle = 'rgba(20, 30, 42, 0.24)';
    ctx.beginPath();
    ctx.ellipse(px, playerY - 2, 6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    this.drawParrotSprite(ctx, px, py + 8, 0.92, facingLeft, time, true);

    // Emerald-gold alert pulse when a Legend Card or rare resource is nearby on this map!
    if (alertX !== null && alertY !== null) {
      const pulse = (time * 1.4) % 1;
      const alpha = (1 - pulse) * 0.72;
      ctx.save();
      ctx.strokeStyle = `rgba(63, 224, 160, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px, py - 6, 6 + pulse * 18, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny golden arrow pointing toward the nearby discovery
      const ang = Math.atan2(alertY - py, alertX - px);
      const ax = px + Math.cos(ang) * 14;
      const ay = py - 6 + Math.sin(ang) * 14;
      ctx.fillStyle = '#D9B45B';
      ctx.beginPath();
      ctx.arc(ax, ay, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawHostileCreature(
    ctx: CanvasRenderingContext2D,
    hostile: HostileCreatureEntity,
    time: number
  ): void {
    const footX = Math.round(hostile.x);
    const footY = Math.round(hostile.y);
    const sheetImg = this.assets.getImage(hostile.sheetAssetKey);
    const isGraveyardSpirit = hostile.kind === 'graveyard_spirit';
    const isSpecter = hostile.kind === 'espectro' || isGraveyardSpirit;
    const fadeAlpha = hostile.fadeAlpha ?? 1;
    if (fadeAlpha <= 0.01) return;
    const floatBob = isSpecter ? Math.sin(time * 3.8 + hostile.homeX) * (isGraveyardSpirit ? 4.4 : 3.2) : 0;

    ctx.save();
    ctx.globalAlpha = fadeAlpha;

    // Grounded elliptical shadow + crimson telegraph windup ring before enemy strike
    ctx.fillStyle = isGraveyardSpirit
      ? 'rgba(30, 82, 92, 0.36)'
      : isSpecter
        ? 'rgba(20, 48, 46, 0.48)'
        : 'rgba(16, 28, 36, 0.48)';
    ctx.beginPath();
    ctx.ellipse(footX, footY, Math.round(hostile.size * 0.34), Math.round(hostile.size * 0.11), 0, 0, Math.PI * 2);
    ctx.fill();

    if (hostile.telegraphTimer > 0 && !hostile.fadingOut) {
      const tPulse = 0.55 + 0.45 * Math.sin(time * 28);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 86, 86, ${tPulse.toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(
        footX,
        footY,
        Math.round(hostile.size * 0.46),
        Math.round(hostile.size * 0.18),
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }

    // Subtle spectral aura for Catacomb Specters & Nighttime Graveyard Spirits
    if (isGraveyardSpirit) {
      this.drawCachedGlow(ctx, footX, footY - 26 + floatBob, 38, '120,238,230', 0.42 * fadeAlpha, 0.45);
    } else if (isSpecter) {
      this.drawCachedGlow(ctx, footX, footY - 24 + floatBob, 32, '63,224,160', 0.34, 0.42);
    }

    const drawSize = Math.round(hostile.size * (isGraveyardSpirit ? 1.24 : 1.12));
    if (isGraveyardSpirit && sheetImg && sheetImg.naturalWidth > 0) {
      // 4x1 horizontal strip (1024x256 -> 4 frames of 256x256)
      const fw = Math.floor(sheetImg.naturalWidth / 4);
      const fh = sheetImg.naturalHeight;
      const frameSpeed = hostile.isMoving ? 6.5 : 4.2;
      const col = Math.floor(time * frameSpeed + hostile.homeX * 0.05) % 4;
      const dx = Math.round(footX - drawSize * 0.5);
      const dy = Math.round(footY - drawSize + Math.round(drawSize * 0.12) + floatBob);
      const ectoAlpha = (0.76 + 0.14 * Math.sin(time * 4.4 + hostile.homeY)) * fadeAlpha;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ectoAlpha));
      this.configureSpriteSmoothing(ctx, fw, drawSize);
      if (hostile.dir === 'left') {
        ctx.translate(footX, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(sheetImg, col * fw, 0, fw, fh, Math.round(-drawSize * 0.5), dy, drawSize, drawSize);
        if (hostile.hitFlashTimer > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.85 * fadeAlpha;
          ctx.drawImage(sheetImg, col * fw, 0, fw, fh, Math.round(-drawSize * 0.5), dy, drawSize, drawSize);
        }
      } else {
        ctx.drawImage(sheetImg, col * fw, 0, fw, fh, dx, dy, drawSize, drawSize);
        if (hostile.hitFlashTimer > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.85 * fadeAlpha;
          ctx.drawImage(sheetImg, col * fw, 0, fw, fh, dx, dy, drawSize, drawSize);
        }
      }
      ctx.restore();
    } else if (!isSpecter && hostile.sheetAssetKey === 'animalJacareSheet') {
      const drewAlligator = this.drawAnimatedAnimalSheet(
        ctx,
        'animalJacareSheet',
        footX,
        footY,
        hostile.isMoving ? hostile.vx : 0,
        hostile.isMoving ? hostile.vy : 0,
        time + hostile.homeX * 0.01,
        drawSize,
        {
          fallbackDir: hostile.dir,
          skipShadow: true,
          flash: hostile.hitFlashTimer > 0,
        }
      );
      if (!drewAlligator) {
        ctx.fillStyle = '#3E6B48';
        ctx.fillRect(footX - 14, footY - 32, 28, 28);
      }
    } else if (sheetImg && sheetImg.naturalWidth > 0) {
      const fw = Math.floor(sheetImg.naturalWidth / 4);
      const fh = Math.floor(sheetImg.naturalHeight / 4);
      const row =
        hostile.dir === 'left' ? 1 : hostile.dir === 'right' ? 2 : hostile.dir === 'up' ? 3 : 0;
      const col = hostile.isMoving ? Math.floor(time * 7) % 4 : Math.floor(time * 2) % 2;
      const dx = Math.round(footX - drawSize * 0.5);
      const dy = Math.round(footY - drawSize + Math.round(drawSize * 0.14) + floatBob);
      ctx.save();
      this.configureSpriteSmoothing(ctx, fw, drawSize);
      ctx.drawImage(sheetImg, col * fw, row * fh, fw, fh, dx, dy, drawSize, drawSize);
      if (hostile.hitFlashTimer > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.85;
        ctx.drawImage(sheetImg, col * fw, row * fh, fw, fh, dx, dy, drawSize, drawSize);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = isSpecter ? '#3FE0A0' : '#3E6B48';
      ctx.fillRect(footX - 14, footY - 32 + floatBob, 28, 28);
    }

    // Crimson "!" aggro warning telegraph when pursuing player
    if (hostile.alertTimer > 0.12 && !hostile.fadingOut) {
      const ay = Math.round(footY - drawSize - 4 + floatBob);
      ctx.save();
      ctx.fillStyle = 'rgba(29, 24, 22, 0.88)';
      ctx.beginPath();
      ctx.arc(footX, ay, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#E84A4A';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#FFE88A';
      ctx.font = '800 10px "Inter", "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', footX, ay + 0.5);
      ctx.restore();
    }

    // Crisp HP bar whenever creature has taken damage
    if (hostile.hp < hostile.maxHp && !hostile.fadingOut) {
      const bw = 34;
      const bx = Math.round(footX - bw * 0.5);
      const by = Math.round(footY - drawSize + 4 + floatBob);
      const ratio = Math.max(0, Math.min(1, hostile.hp / hostile.maxHp));
      ctx.fillStyle = 'rgba(20, 18, 18, 0.85)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
      ctx.fillStyle = '#9E2A2B';
      ctx.fillRect(bx, by, Math.round(bw * ratio), 3);
      ctx.fillStyle = '#F28B82';
      ctx.fillRect(bx, by, Math.round(bw * ratio), 1);
    }
    ctx.restore();
  }

  /**
   * Unified 4x4 animated animal spritesheet renderer (512x512, 128x128/frame).
   * Row order: 0 = down, 1 = left, 2 = right, 3 = up.
   * Walking (|vx| + |vy| > 0.01): cycles smoothly through all 4 frames at 7 FPS.
   * Idle: subtle breathing/motion alternating frames 0 and 1 at 2 FPS without sliding.
   * Aligns elliptical shadow directly to foot base (by) with zero floating gap.
   */
  private drawAnimatedAnimalSheet(
    ctx: CanvasRenderingContext2D,
    sheetKey: AssetKey,
    x: number,
    y: number,
    vx: number,
    vy: number,
    time: number,
    size: number,
    opts?: {
      fallbackDir?: 'down' | 'left' | 'right' | 'up';
      yOffset?: number;
      walkFps?: number;
      shadowRx?: number;
      shadowRy?: number;
      shadowAlpha?: number;
      skipShadow?: boolean;
      flash?: boolean;
    }
  ): boolean {
    const sheetDrawable = this.assets.getDrawable(sheetKey);
    if (!sheetDrawable) return false;
    const sheetW =
      sheetDrawable instanceof HTMLImageElement ? sheetDrawable.naturalWidth : sheetDrawable.width;
    const sheetH =
      sheetDrawable instanceof HTMLImageElement ? sheetDrawable.naturalHeight : sheetDrawable.height;
    if (sheetW <= 0 || sheetH <= 0) return false;

    const footX = Math.round(x);
    const by = Math.round(y);
    const drawSize = Math.max(20, Math.round(size));
    const speedMag = Math.abs(vx) + Math.abs(vy);
    const isMoving = speedMag > 0.01;

    let row = 0;
    if (isMoving) {
      if (Math.abs(vx) >= Math.abs(vy)) {
        row = vx < 0 ? 1 : 2;
      } else {
        row = vy < 0 ? 3 : 0;
      }
    } else if (opts?.fallbackDir) {
      row =
        opts.fallbackDir === 'left'
          ? 1
          : opts.fallbackDir === 'right'
          ? 2
          : opts.fallbackDir === 'up'
          ? 3
          : 0;
    }

    const walkFps = opts?.walkFps ?? 7;
    const col = isMoving ? Math.floor(time * walkFps) % 4 : Math.floor(time * 2) % 2;

    if (!opts?.skipShadow) {
      const shadowRx = opts?.shadowRx ?? Math.max(7, Math.round(drawSize * 0.25));
      const shadowRy = opts?.shadowRy ?? Math.max(2.6, Math.round(drawSize * 0.085));
      const shadowAlpha = opts?.shadowAlpha ?? 0.4;
      ctx.fillStyle = `rgba(20, 30, 42, ${shadowAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(footX, by, shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const fw = Math.floor(sheetW / 4);
    const fh = Math.floor(sheetH / 4);
    // Embed sprite bottom past `by` to compensate for standard 128x128 frame foot margin so paws/feet touch shadow directly
    const footPadSink = Math.round(drawSize * 0.16);
    const drawX = Math.round(footX - drawSize * 0.5);
    const drawY = Math.round(by - drawSize + footPadSink + (opts?.yOffset ?? 0));

    ctx.save();
    this.configureSpriteSmoothing(ctx, fw, drawSize);
    ctx.drawImage(sheetDrawable, col * fw, row * fh, fw, fh, drawX, drawY, drawSize, drawSize);
    if (opts?.flash) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.85;
      ctx.drawImage(sheetDrawable, col * fw, row * fh, fw, fh, drawX, drawY, drawSize, drawSize);
    }
    ctx.restore();
    return true;
  }

  /**
   * Generates & caches a 4-frame offscreen walking cycle from any single-frame wildlife PNG
   * (such as `fauna_raposa.png` or `fauna_esquilo.png`), articulating alternating front/hind legs,
   * gentle body stride bob, and subtle tail sway so single-frame animals walk organically instead of sliding!
   */
  private getSynthesizedAnimalWalkFrames(
    assetKey: AssetKey,
    img: HTMLImageElement
  ): HTMLCanvasElement[] {
    const cached = this.synthesizedWalkCache.get(assetKey);
    if (cached) return cached;

    const crop = this.getCroppedBounds(assetKey, img);
    const padX = Math.max(6, Math.round(crop.sw * 0.14));
    const padY = Math.max(6, Math.round(crop.sh * 0.12));
    const fw = Math.min(160, Math.max(48, Math.round(crop.sw * 0.32))) + padX * 2;
    const scale = (fw - padX * 2) / Math.max(1, crop.sw);
    const fh = Math.max(48, Math.round(crop.sh * scale)) + padY * 2;
    const dw = Math.round(crop.sw * scale);
    const dh = Math.round(crop.sh * scale);

    // Normalize source crop once onto a clean canvas
    const base = document.createElement('canvas');
    base.width = dw;
    base.height = dh;
    const bctx = base.getContext('2d');
    if (bctx) {
      bctx.imageSmoothingEnabled = true;
      bctx.imageSmoothingQuality = 'high';
      bctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, dw, dh);
    }

    const legSplitY = Math.round(dh * 0.68);
    const legH = dh - legSplitY;
    const midX = Math.round(dw * 0.5);
    const tailW = Math.round(dw * 0.28);

    // 4-frame stride phases: [bodyBobY, frontLegDx, frontLegDy, hindLegDx, hindLegDy, tailTiltY]
    const phases: Array<[number, number, number, number, number, number]> = [
      [0, 0, 0, 0, 0, 0],
      [-2.2, 3.6, -2.0, -3.4, 0.8, -1.8],
      [-0.6, 0.4, 0.4, -0.4, -0.4, 0.8],
      [-2.2, -3.4, 0.8, 3.6, -2.0, 2.0],
    ];

    const frames: HTMLCanvasElement[] = phases.map(([bobY, fDx, fDy, hDx, hDy, tailDy]) => {
      const fc = document.createElement('canvas');
      fc.width = fw;
      fc.height = fh;
      const fctx = fc.getContext('2d');
      if (!fctx) return fc;
      fctx.imageSmoothingEnabled = true;
      fctx.imageSmoothingQuality = 'high';

      // 1. Rear/hind legs strip (bottom 32%, left half)
      fctx.drawImage(
        base,
        0,
        legSplitY,
        midX,
        legH,
        Math.round(padX + hDx),
        Math.round(padY + legSplitY + hDy),
        midX,
        legH
      );
      // 2. Front legs strip (bottom 32%, right half)
      fctx.drawImage(
        base,
        midX,
        legSplitY,
        dw - midX,
        legH,
        Math.round(padX + midX + fDx),
        Math.round(padY + legSplitY + fDy),
        dw - midX,
        legH
      );
      // 3. Upper body & head (top 72%, slight stride overlap for seamless joint)
      const bodyH = Math.min(dh, legSplitY + Math.round(dh * 0.06));
      fctx.drawImage(
        base,
        tailW,
        0,
        dw - tailW,
        bodyH,
        Math.round(padX + tailW),
        Math.round(padY + bobY),
        dw - tailW,
        bodyH
      );
      // 4. Tail zone (left 28% upper section with soft vertical wag)
      fctx.drawImage(
        base,
        0,
        0,
        tailW,
        bodyH,
        padX,
        Math.round(padY + bobY + tailDy),
        tailW,
        bodyH
      );
      return fc;
    });

    this.synthesizedWalkCache.set(assetKey, frames);
    return frames;
  }

  private drawWorldAnimal(
    ctx: CanvasRenderingContext2D,
    animal: WorldAnimalEntity,
    time: number
  ): void {
    const footX = Math.round(animal.x);
    const footY = Math.round(animal.y);
    const isBabyPet = animal.role === 'pet' && animal.petStage === 'baby';
    const isParrot = animal.species === 'papagaio';
    const isFlyingBird =
      animal.species === 'gaivota' ||
      animal.species === 'corvo' ||
      animal.species === 'passaro_azul' ||
      isParrot;
    const altitude = isFlyingBird ? Math.max(0, animal.altitude ?? 0) : 0;
    const airborne = isFlyingBird && (Boolean(animal.isFlying) || altitude > 0.6);
    const babyHop = isBabyPet && animal.isMoving ? Math.abs(Math.sin(animal.animTime * 7.8 + animal.homeX)) * 2.4 : 0;
    const wingBob = airborne ? Math.sin(time * 13.5 + animal.homeX) * 2.2 : 0;
    const flightLift = Math.round(altitude + (airborne ? wingBob : 0));
    // Shadow stays strictly anchored on ground at footY; only shrinks & softens when bird is actually airborne!
    const shadowScale = airborne ? Math.max(0.45, 1 - altitude / 42) : 1;
    const shadowAlpha = airborne ? Math.max(0.16, 0.38 - altitude / 95) : 0.4;
    const drawSize = Math.round(animal.size * 1.15);
    const phaseTime = time + (animal.homeX * 0.013 + animal.homeY * 0.007);

    // Real 4x1 horizontal flight spritesheets for airborne Bluebird, Seagull & Crow!
    const flightSheetKey: AssetKey | null =
      airborne && animal.species === 'passaro_azul'
        ? 'animalPassaroAzulVoandoSheet'
        : airborne && animal.species === 'gaivota'
        ? 'animalGaivotaVoandoSheet'
        : airborne && animal.species === 'corvo'
        ? 'animalCorvoVoandoSheet'
        : null;
    const flightSheetImg = flightSheetKey ? this.assets.getImage(flightSheetKey) : null;

    // Unified horizontal direction: always follow true horizontal velocity (vx > 0 => right, vx < 0 => left)
    const movingLeft = Math.abs(animal.vx) > 0.2 ? animal.vx < 0 : animal.facingLeft;
    const unifiedFlipX = animal.spriteFacesLeft ? !movingLeft : movingLeft;

    if (flightSheetImg && flightSheetImg.naturalWidth >= 4) {
      const shadowRx = Math.max(4.5, Math.round(animal.size * 0.25 * shadowScale));
      const shadowRy = Math.max(1.8, Math.round(animal.size * 0.085 * shadowScale));
      ctx.fillStyle = `rgba(20, 30, 42, ${shadowAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(footX, footY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();

      const frameCount = 4;
      const fw = Math.floor(flightSheetImg.naturalWidth / frameCount);
      const fh = flightSheetImg.naturalHeight;
      const frameIdx = Math.floor(time * 10.5 + animal.homeX * 0.1) % frameCount;
      const wingSpanSize = Math.round(animal.size * 1.38);

      ctx.save();
      this.configureSpriteSmoothing(ctx, fw, wingSpanSize);
      ctx.translate(footX, Math.round(footY - flightLift - Math.round(wingSpanSize * 0.36)));
      if (unifiedFlipX) ctx.scale(-1, 1);
      ctx.drawImage(
        flightSheetImg,
        frameIdx * fw,
        0,
        fw,
        fh,
        Math.round(-wingSpanSize * 0.5),
        Math.round(-wingSpanSize * 0.5),
        wingSpanSize,
        wingSpanSize
      );
      ctx.restore();
    } else if (isParrot) {
      const shadowRx = Math.max(4, Math.round(animal.size * 0.24 * shadowScale));
      const shadowRy = Math.max(1.8, Math.round(animal.size * 0.08 * shadowScale));
      ctx.fillStyle = `rgba(20, 30, 42, ${shadowAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(footX, footY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();
      const birdSheet = this.assets.getImage('animalPassaroAzulPixelSheet');
      if (birdSheet && birdSheet.naturalWidth > 0) {
        const fw = Math.floor(birdSheet.naturalWidth / 4);
        const fh = birdSheet.naturalHeight;
        const activeFlight = animal.isMoving || airborne;
        const frameIdx = activeFlight
          ? Math.floor(phaseTime * 10.5) % 4
          : Math.floor(phaseTime * 2.2) % 2;
        const birdDrawSize = isBabyPet ? 24 : 34;
        const bobY = activeFlight
          ? Math.round(Math.sin(phaseTime * 11) * 1.4)
          : Math.round(Math.sin(phaseTime * 3.2) * 0.6);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(
          footX,
          Math.round(footY - Math.round(babyHop) - flightLift - Math.round(birdDrawSize * 0.42) + bobY)
        );
        // passaro_azul_pixel_sheet.png frames already face right (spriteFacesLeft: false)
        if (movingLeft) ctx.scale(-1, 1);
        ctx.drawImage(
          birdSheet,
          frameIdx * fw,
          0,
          fw,
          fh,
          Math.round(-birdDrawSize * 0.5),
          Math.round(-birdDrawSize * 0.5),
          birdDrawSize,
          birdDrawSize
        );
        ctx.restore();
      } else {
        const parrotScale = isBabyPet ? 0.72 : 1.05;
        this.drawParrotSprite(
          ctx,
          footX,
          footY - Math.round(babyHop) - flightLift,
          parrotScale,
          movingLeft,
          time + animal.homeX,
          animal.isMoving || airborne
        );
      }
    } else if (animal.sheetAssetKey) {
      const vx = animal.isMoving
        ? animal.vx !== 0 || animal.vy !== 0
          ? animal.vx
          : animal.dir === 'left'
          ? -1
          : animal.dir === 'right'
          ? 1
          : 0
        : 0;
      const vy = animal.isMoving
        ? animal.vx !== 0 || animal.vy !== 0
          ? animal.vy
          : animal.dir === 'up'
          ? -1
          : animal.dir === 'down'
          ? 1
          : 0
        : 0;
      const yOffset = -flightLift - Math.round(babyHop);
      const drewSheet = this.drawAnimatedAnimalSheet(
        ctx,
        animal.sheetAssetKey,
        footX,
        footY,
        vx,
        vy,
        phaseTime,
        drawSize,
        {
          fallbackDir: animal.dir,
          yOffset,
          walkFps: airborne ? 11 : 7,
          shadowRx: Math.max(4.5, Math.round(drawSize * 0.24 * shadowScale)),
          shadowRy: Math.max(1.8, Math.round(drawSize * 0.082 * shadowScale)),
          shadowAlpha,
        }
      );
      if (!drewSheet) {
        const img = this.assets.getImage(animal.assetKey);
        const shadowRx = Math.max(4.5, Math.round(animal.size * 0.24 * shadowScale));
        const shadowRy = Math.max(1.8, Math.round(animal.size * 0.082 * shadowScale));
        ctx.fillStyle = `rgba(20, 30, 42, ${shadowAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(footX, footY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
        ctx.fill();
        if (img && img.naturalWidth > 0) {
          ctx.save();
          this.configureSpriteSmoothing(ctx, img.naturalWidth, animal.size);
          ctx.translate(footX, footY - flightLift);
          if (unifiedFlipX) ctx.scale(-1, 1);
          ctx.drawImage(
            img,
            0,
            0,
            img.naturalWidth,
            img.naturalHeight,
            Math.round(-animal.size * 0.5),
            Math.round(-animal.size + Math.round(animal.size * 0.16)),
            animal.size,
            animal.size
          );
          ctx.restore();
        }
      }
    } else {
      const img = this.assets.getImage(animal.assetKey);
      const shadowRx = Math.max(4.5, Math.round(animal.size * 0.24 * shadowScale));
      const shadowRy = Math.max(1.8, Math.round(animal.size * 0.082 * shadowScale));
      ctx.fillStyle = `rgba(20, 30, 42, ${shadowAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(footX, footY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
      ctx.fill();
      if (img && img.naturalWidth > 0) {
        const frames = !airborne ? this.getSynthesizedAnimalWalkFrames(animal.assetKey, img) : null;
        const frameIdx =
          frames && animal.isMoving ? Math.floor(animal.animTime * 8.5) % frames.length : 0;
        const activeFrame = frames ? frames[frameIdx] : null;
        const idleBreath = !animal.isMoving && !airborne ? Math.sin(phaseTime * 2.6) * 0.025 : 0;
        ctx.save();
        if (activeFrame) {
          const drawW = Math.round(animal.size * 1.18);
          const drawH = Math.round((activeFrame.height / Math.max(1, activeFrame.width)) * drawW);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.translate(footX, Math.round(footY - flightLift));
          if (unifiedFlipX) ctx.scale(-1, 1);
          if (idleBreath !== 0) ctx.scale(1 + idleBreath, 1 - idleBreath);
          ctx.drawImage(
            activeFrame,
            Math.round(-drawW * 0.5),
            Math.round(-drawH + Math.round(drawH * 0.12)),
            drawW,
            drawH
          );
        } else {
          const crop = this.getCroppedBounds(animal.assetKey, img);
          const drawW = animal.size;
          const drawH = Math.round((crop.sh / Math.max(1, crop.sw)) * drawW);
          this.configureSpriteSmoothing(ctx, crop.sw, drawW);
          ctx.translate(footX, Math.round(footY - flightLift));
          if (unifiedFlipX) ctx.scale(-1, 1);
          ctx.drawImage(
            img,
            crop.sx,
            crop.sy,
            crop.sw,
            crop.sh,
            Math.round(-drawW * 0.5),
            Math.round(-drawH + 2),
            drawW,
            drawH
          );
        }
        ctx.restore();
      } else {
        ctx.fillStyle = PALETTE.uiText;
        ctx.fillRect(footX - 10, Math.round(footY - 22 - flightLift), 20, 18);
      }
    }
    const hop = babyHop + flightLift;

    // Subtle visual cue when livestock has daily produce ready OR farm pet hasn't been petted yet today
    const pulse = 0.6 + 0.4 * Math.sin(time * 4.2 + animal.homeY);
    if (animal.role === 'livestock' && !animal.collectedToday && pulse > 0.72) {
      const iy = Math.round(footY - animal.size + 4 - hop);
      ctx.fillStyle = PALETTE.uiGold;
      ctx.fillRect(footX - 1, iy - 4, 2, 6);
      ctx.fillRect(footX - 3, iy - 2, 6, 2);
      ctx.fillStyle = '#FFF7D6';
      ctx.fillRect(footX - 1, iy - 2, 2, 2);
    } else if (animal.role === 'pet' && !animal.pettedToday && pulse > 0.76) {
      const iy = Math.round(footY - animal.size + 2 - hop);
      ctx.fillStyle = isBabyPet ? '#FF8FA3' : '#D65A6D';
      ctx.fillRect(footX - 3, iy - 3, 2, 2);
      ctx.fillRect(footX + 1, iy - 3, 2, 2);
      ctx.fillRect(footX - 3, iy - 1, 6, 2);
      ctx.fillRect(footX - 1, iy + 1, 2, 1);
    }

    // Brief crimson hit flash when struck while hunting
    if (animal.hitFlashTimer > 0) {
      const flashAlpha = Math.min(0.62, animal.hitFlashTimer * 3.1);
      ctx.save();
      ctx.fillStyle = `rgba(218, 48, 62, ${flashAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(
        footX,
        footY - animal.size * 0.42,
        Math.max(10, animal.size * 0.42),
        Math.max(8, animal.size * 0.36),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }
  }

  /**
   * Renders ambient Town Citizens strolling Square, Church & Beach (including 1024x1024 HD sheets)
   * at uniform adult scale (58px outdoors / 74px indoors), with 85% teen / 70% child scaling.
   */
  private drawTownCitizen(
    ctx: CanvasRenderingContext2D,
    citizen: TownCitizenEntity
  ): void {
    const baseImg = this.assets.getImage(citizen.sheetKey);
    if (!baseImg || baseImg.naturalWidth <= 0) return;

    const sourceSheet: HTMLImageElement | HTMLCanvasElement =
      citizen.tintHex && citizen.tintHex.trim().length > 0
        ? getTintedCitizenSheet(baseImg, citizen.tintHex)
        : baseImg;
    const ageScale = this.getCharacterAgeScale(citizen.ageGroup);
    const drawSize = Math.round((this.currentRenderIsIndoor ? 74 : 58) * ageScale);
    const footX = Math.round(citizen.x);
    const footY = Math.round(citizen.y);

    // Grounded elliptical shadow under citizen's feet scaled by ageGroup
    ctx.fillStyle = 'rgba(20, 30, 42, 0.44)';
    ctx.beginPath();
    ctx.ellipse(
      footX,
      footY,
      (this.currentRenderIsIndoor ? 15 : 12.5) * ageScale,
      (this.currentRenderIsIndoor ? 4.8 : 4.2) * ageScale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    const row =
      citizen.dir === 'left'
        ? 1
        : citizen.dir === 'right'
        ? 2
        : citizen.dir === 'up'
        ? 3
        : 0;
    const frame = citizen.isMoving ? citizen.animFrame % 4 : 0;
    const sheetW = sourceSheet instanceof HTMLImageElement ? sourceSheet.naturalWidth : sourceSheet.width;
    const sheetH = sourceSheet instanceof HTMLImageElement ? sourceSheet.naturalHeight : sourceSheet.height;
    const frameW = Math.floor(sheetW / 4);
    const frameH = Math.floor(sheetH / 4);

    const drawX = Math.round(footX - drawSize * 0.5);
    const drawY = Math.round(footY - drawSize + 3);

    ctx.save();
    this.configureSpriteSmoothing(ctx, frameW, drawSize);
    ctx.drawImage(
      sourceSheet,
      frame * frameW,
      row * frameH,
      frameW,
      frameH,
      drawX,
      drawY,
      drawSize,
      drawSize
    );
    ctx.restore();
  }

  private drawSamiraFallbackSprite(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    npc?: NpcEntity
  ): void {
    const baseImg = this.assets.getImage('beatrizSheet');
    const drawSize = this.currentRenderIsIndoor ? 74 : 58;
    const footX = Math.round(x + 18);
    const footY = Math.round(y + 47);

    ctx.fillStyle = 'rgba(20, 30, 42, 0.45)';
    ctx.beginPath();
    ctx.ellipse(footX, footY, this.currentRenderIsIndoor ? 15 : 12.5, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (baseImg && baseImg.naturalWidth > 0) {
      const tinted = getTintedCitizenSheet(baseImg, '#1F8B6B');
      const dir = npc?.dir ?? 'down';
      const row = dir === 'left' ? 1 : dir === 'right' ? 2 : dir === 'up' ? 3 : 0;
      const frame = npc?.isMoving ? npc.animFrame % 4 : 0;
      const fw = Math.floor(tinted.width / 4);
      const fh = Math.floor(tinted.height / 4);
      ctx.save();
      this.configureSpriteSmoothing(ctx, fw, drawSize);
      ctx.drawImage(
        tinted,
        frame * fw,
        row * fh,
        fw,
        fh,
        Math.round(footX - drawSize * 0.5),
        Math.round(footY - drawSize + 3),
        drawSize,
        drawSize
      );
      ctx.restore();
    }
  }

  private drawSalonBuildingProp(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const shopLvl = this.currentBuildingLevels?.village_shops ?? 1;
    const img = this.getEvolvedBuildingImage('buildingSalao', shopLvl);
    if (img && img.naturalWidth > 0) {
      this.drawBuildingAsset(ctx, img, x, y, w, h);
      return;
    }
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    // Emerald & cream boutique wall
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(rx + 10, ry + 42, rw - 20, rh - 44);
    ctx.fillStyle = '#1E5B47';
    ctx.fillRect(rx + 10, ry + 42, rw - 20, 14);
    // Mansard gothic slate roof with golden filigree trim
    ctx.fillStyle = '#253D3B';
    ctx.fillRect(rx + 4, ry + 8, rw - 8, 36);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(rx + 6, ry + 40, rw - 12, 3);
    ctx.fillRect(rx + 28, ry + 18, rw - 56, 14);
    ctx.fillStyle = '#1A2D28';
    ctx.fillRect(rx + 30, ry + 20, rw - 60, 10);
    // Warm sunlit boutique windows
    const glow = 0.78 + 0.12 * Math.sin(time * 2.4);
    ctx.fillStyle = `rgba(247, 212, 120, ${glow.toFixed(2)})`;
    ctx.fillRect(rx + 22, ry + 68, 28, 30);
    ctx.fillRect(rx + rw - 50, ry + 68, 28, 30);
    ctx.strokeStyle = '#3E2723';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx + 22, ry + 68, 28, 30);
    ctx.strokeRect(rx + rw - 50, ry + 68, 28, 30);
    // Double emerald salon door
    ctx.fillStyle = '#184A3B';
    ctx.fillRect(rx + Math.floor(rw / 2) - 16, ry + rh - 42, 32, 40);
    ctx.strokeStyle = '#D9B45B';
    ctx.strokeRect(rx + Math.floor(rw / 2) - 16, ry + rh - 42, 32, 40);
  }

  private drawArcadeBuildingProp(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const shopLvl = this.currentBuildingLevels?.village_shops ?? 1;
    const img = this.getEvolvedBuildingImage('buildingFliperama', shopLvl);
    if (img && img.naturalWidth > 0) {
      // Preserve natural 2D frontal orthographic aspect ratio (1024x768 = 4:3) anchored cleanly to doorway baseline
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const drawW = Math.round(w + 10);
      const drawH = Math.round(drawW / aspect);
      const drawX = Math.round(x + (w - drawW) * 0.5);
      const drawY = Math.round(y + h - drawH + 4);
      this.drawBuildingAsset(ctx, img, drawX, drawY, drawW, drawH);
      return;
    }
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    // Retro timber & dark indigo arcade facade
    ctx.fillStyle = '#2B2F4A';
    ctx.fillRect(rx + 10, ry + 40, rw - 20, rh - 42);
    ctx.fillStyle = '#1C1E33';
    ctx.fillRect(rx + 4, ry + 8, rw - 8, 34);
    // Glowing neon marquee sign
    const pulse = Math.sin(time * 4.5) > 0;
    ctx.fillStyle = pulse ? '#E39CF7' : '#56CFE1';
    ctx.fillRect(rx + 22, ry + 16, rw - 44, 16);
    ctx.fillStyle = '#121526';
    ctx.fillRect(rx + 25, ry + 19, rw - 50, 10);
    ctx.fillStyle = '#F7C948';
    ctx.fillRect(rx + 36, ry + 22, rw - 72, 4);
    // Arcade cabinet glow windows
    ctx.fillStyle = '#56CFE1';
    ctx.fillRect(rx + 22, ry + 68, 28, 28);
    ctx.fillStyle = '#E39CF7';
    ctx.fillRect(rx + rw - 50, ry + 68, 28, 28);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx + 22, ry + 68, 28, 28);
    ctx.strokeRect(rx + rw - 50, ry + 68, 28, 28);
    // Entrance double doors
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(rx + Math.floor(rw / 2) - 16, ry + rh - 42, 32, 40);
    ctx.strokeStyle = '#E8A849';
    ctx.strokeRect(rx + Math.floor(rw / 2) - 16, ry + rh - 42, 32, 40);
  }

  private drawSalonInteriorFallback(ctx: CanvasRenderingContext2D, time: number): void {
    // Cozy-Gothic Emerald Velvet Beauty Salon 640x360
    ctx.fillStyle = '#152321';
    ctx.fillRect(0, 0, SCREEN.WIDTH, SCREEN.HEIGHT);
    // Wall paneling
    ctx.fillStyle = '#25423B';
    ctx.fillRect(54, 42, 532, 106);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(54, 144, 532, 4);
    // Warm herringbone salon wood floor
    ctx.fillStyle = '#5A4132';
    ctx.fillRect(54, 148, 532, 164);
    ctx.fillStyle = '#6A4D3B';
    for (let fy = 152; fy < 308; fy += 16) {
      for (let fx = 58 + ((fy / 16) % 2) * 24; fx < 580; fx += 48) {
        ctx.fillRect(fx, fy, 24, 14);
      }
    }
    // Emerald runner rug down center
    ctx.fillStyle = '#165E46';
    ctx.fillRect(272, 152, 96, 154);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 2;
    ctx.strokeRect(276, 156, 88, 146);

    // Reception desk
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(262, 108, 116, 40);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(264, 108, 112, 4);

    // 4 Golden Wall Mirrors + 4 Emerald Velvet Styling Chairs
    const stations = [
      { x: 96, y: 168 },
      { x: 96, y: 228 },
      { x: 476, y: 168 },
      { x: 476, y: 228 },
    ];
    const sparkle = 0.65 + 0.35 * Math.sin(time * 3.2);
    for (const st of stations) {
      // Vanity & golden mirror
      ctx.fillStyle = '#D9B45B';
      ctx.fillRect(st.x + 2, st.y - 14, 30, 26);
      ctx.fillStyle = `rgba(182, 232, 224, ${sparkle.toFixed(2)})`;
      ctx.fillRect(st.x + 5, st.y - 11, 24, 20);
      // Emerald velvet swivel chair
      ctx.fillStyle = '#197856';
      ctx.fillRect(st.x + 36, st.y + 4, 26, 24);
      ctx.strokeStyle = '#D9B45B';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(st.x + 36, st.y + 4, 26, 24);
    }

    // Exit Mat
    ctx.fillStyle = '#8F3142';
    ctx.fillRect(286, 298, 68, 22);
    ctx.strokeStyle = '#D9B45B';
    ctx.strokeRect(288, 300, 64, 18);
  }

  private drawArcadeInteriorFallback(ctx: CanvasRenderingContext2D, time: number): void {
    // Cozy-Retro "Pixel & Vapor" Arcade Hall 640x360
    ctx.fillStyle = '#121524';
    ctx.fillRect(0, 0, SCREEN.WIDTH, SCREEN.HEIGHT);
    // Dark indigo wall + neon trim
    ctx.fillStyle = '#202642';
    ctx.fillRect(54, 42, 532, 106);
    ctx.fillStyle = '#E39CF7';
    ctx.fillRect(54, 144, 532, 3);
    // Retro patterned arcade carpet
    ctx.fillStyle = '#1A1E36';
    ctx.fillRect(54, 148, 532, 164);
    ctx.fillStyle = 'rgba(86, 207, 225, 0.14)';
    for (let cy = 160; cy < 304; cy += 24) {
      for (let cx = 72; cx < 568; cx += 36) {
        ctx.fillRect(cx, cy, 6, 6);
        ctx.fillStyle = 'rgba(227, 156, 247, 0.14)';
        ctx.fillRect(cx + 16, cy + 10, 5, 5);
        ctx.fillStyle = 'rgba(86, 207, 225, 0.14)';
      }
    }

    // Left Arcade Cabinets: Caça-Névoa (cyan) & Corrida do Nabo (emerald)
    const blink = Math.sin(time * 5) > 0;
    // Cabinet 1 (Shooter)
    ctx.fillStyle = '#2A355C';
    ctx.fillRect(92, 92, 76, 68);
    ctx.fillStyle = blink ? '#56CFE1' : '#3CA8BC';
    ctx.fillRect(102, 104, 56, 32);
    ctx.fillStyle = '#F7C948';
    ctx.fillRect(102, 142, 12, 6);
    ctx.fillRect(122, 142, 12, 6);
    // Cabinet 2 (Snake)
    ctx.fillStyle = '#1E4638';
    ctx.fillRect(186, 92, 76, 68);
    ctx.fillStyle = blink ? '#52D17A' : '#35A85C';
    ctx.fillRect(196, 104, 56, 32);
    ctx.fillStyle = '#E39CF7';
    ctx.fillRect(196, 142, 12, 6);
    ctx.fillRect(216, 142, 12, 6);

    // Upper-Right Prize Counter
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(356, 110, 186, 48);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(356, 110, 186, 6);
    // Display shelf behind prize counter (plushie, trophy, ring)
    ctx.fillStyle = '#47C986';
    ctx.fillRect(380, 84, 18, 16);
    ctx.fillStyle = '#F7C948';
    ctx.fillRect(436, 80, 16, 20);
    ctx.fillStyle = '#E39CF7';
    ctx.fillRect(492, 86, 14, 14);

    // Right-Side Glass Claw Machine
    ctx.fillStyle = '#C84B8A';
    ctx.fillRect(506, 182, 58, 78);
    ctx.fillStyle = '#9FE0F7';
    ctx.fillRect(512, 192, 46, 38);
    ctx.fillStyle = '#47C986';
    ctx.fillRect(518, 218, 14, 10);
    ctx.fillStyle = '#F7C948';
    ctx.fillRect(536, 218, 14, 10);

    // Exit Mat
    ctx.fillStyle = '#56CFE1';
    ctx.fillRect(286, 298, 68, 22);
    ctx.strokeStyle = '#D9B45B';
    ctx.strokeRect(288, 300, 64, 18);
  }

  private drawTavernGameHotspots(ctx: CanvasRenderingContext2D, time: number): void {
    // Subtle golden tabletop indicator glints for Darts, Pool & Poker inside Tavern
    const pulse = 0.45 + 0.35 * Math.sin(time * 3.4);
    ctx.save();
    ctx.fillStyle = `rgba(217, 180, 91, ${pulse.toFixed(2)})`;
    // Mini dartboard accent on upper-right wall
    ctx.beginPath();
    ctx.arc(438, 126, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#9B2929';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(438, 126, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#EFE4CE';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(438, 126, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#D9B45B';
    ctx.fill();

    // Subtle emerald felt sheen on Pool table (right) & Poker cards on left table
    ctx.fillStyle = 'rgba(15, 81, 50, 0.72)';
    ctx.fillRect(460, 216, 64, 30);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(460, 216, 64, 30);
    // Tiny cue & red ball
    ctx.fillStyle = '#F5F2EB';
    ctx.fillRect(474, 229, 3, 3);
    ctx.fillStyle = '#D93838';
    ctx.fillRect(504, 226, 3, 3);
    ctx.fillStyle = '#E5C24A';
    ctx.fillRect(508, 232, 3, 3);

    // Mini playing cards fan on Poker table (left)
    ctx.fillStyle = '#FBF6EA';
    ctx.fillRect(126, 224, 6, 8);
    ctx.fillRect(134, 222, 6, 8);
    ctx.fillRect(142, 224, 6, 8);
    ctx.fillStyle = '#B82222';
    ctx.fillRect(136, 225, 2, 2);
    ctx.restore();
  }

  private drawMistSlimePlushie(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    const squish = Math.sin(time * 2.8) > 0.6 ? 1 : 0;
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = 'rgba(20, 30, 42, 0.35)';
    ctx.fillRect(rx + 4, ry + 22, 20, 3);
    ctx.fillStyle = '#47C986';
    ctx.fillRect(rx + 2, ry + 8 + squish, 24, 15 - squish);
    ctx.fillRect(rx + 6, ry + 4 + squish, 16, 5);
    ctx.fillStyle = '#9FE6C5';
    ctx.fillRect(rx + 8, ry + 6 + squish, 5, 3);
    ctx.fillStyle = '#181412';
    ctx.fillRect(rx + 8, ry + 13 + squish, 3, 4);
    ctx.fillRect(rx + 17, ry + 13 + squish, 3, 4);
  }

  private drawGamerTrophy(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    const glint = Math.sin(time * 4.5) > 0.5;
    const rx = Math.round(x);
    const ry = Math.round(y);
    // Wood pedestal
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(rx + 4, ry + 26, 18, 7);
    // Golden chalice body & handles
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(rx + 10, ry + 18, 6, 8);
    ctx.fillRect(rx + 5, ry + 6, 16, 13);
    ctx.fillRect(rx + 2, ry + 8, 3, 7);
    ctx.fillRect(rx + 21, ry + 8, 3, 7);
    // Gleaming star highlight
    ctx.fillStyle = glint ? '#FFF7D1' : '#F7D269';
    ctx.fillRect(rx + 9, ry + 9, 4, 4);
  }

  // ===== Phase 3C: Museu de Cinzaverde Exterior + Interior Vitrines & Upgraded Farmhouse =====

  private drawMuseuCinzaverde(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    isNight: boolean,
    time: number
  ): void {
    const civicLvl = this.currentBuildingLevels?.civic_buildings ?? 1;
    const img =
      this.getEvolvedBuildingImage('buildingMuseuCinzaverde', civicLvl) ??
      this.assets.getImage('buildingMuseuCinzaverde');
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    const baseY = ry + rh - 2;

    ctx.save();
    if (img && img.naturalWidth > 0) {
      const cropKey = `buildingMuseuCinzaverde_lv${civicLvl}`;
      const crop = this.getCroppedBounds(cropKey, img);
      const aspect = crop.sw / Math.max(1, crop.sh);
      let drawW = rw + 8;
      let drawH = drawW / Math.max(0.5, aspect);
      const maxH = rh + 24;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * aspect;
      }
      const drawX = Math.round(rx + (rw - drawW) * 0.5);
      const drawY = Math.round(baseY - drawH + 4);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        drawX,
        drawY,
        Math.round(drawW),
        Math.round(drawH)
      );

      if (isNight) {
        const pulse = 0.78 + 0.14 * Math.sin(time * 2.4);
        this.drawCachedGlow(
          ctx,
          Math.round(rx + rw * 0.5),
          Math.round(baseY - drawH * 0.24),
          42,
          '255,214,126',
          0.32 * pulse,
          0.42
        );
      }
    }
    ctx.restore();
  }

  private drawUpgradedHouseInteriorFallback(
    ctx: CanvasRenderingContext2D,
    time: number,
    hasCrib: boolean,
    hasChild: boolean
  ): void {
    // Rich Upgraded Cozy-Gothic Farmhouse (Kitchen Left, 20-Plushie Wall Center, Master Bed & Nursery Right)
    ctx.fillStyle = '#181412';
    ctx.fillRect(0, 0, SCREEN.WIDTH, SCREEN.HEIGHT);

    // Warm timber wainscoting & plaster wall
    ctx.fillStyle = '#3C2B22';
    ctx.fillRect(46, 36, 548, 96);
    ctx.fillStyle = '#5C4232';
    ctx.fillRect(46, 114, 548, 18);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(46, 130, 548, 3);

    // Polished oak floorboards
    ctx.fillStyle = '#6B4E3B';
    ctx.fillRect(46, 133, 548, 182);
    ctx.fillStyle = '#5E4332';
    for (let fy = 136; fy < 312; fy += 16) {
      ctx.fillRect(46, fy, 548, 1);
      for (let fx = 52 + ((fy / 16) % 2) * 32; fx < 586; fx += 64) {
        ctx.fillRect(fx, fy, 1, 16);
      }
    }

    // Woven central parlor rug
    ctx.fillStyle = '#6B2A3C';
    ctx.fillRect(228, 178, 184, 96);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 2;
    ctx.strokeRect(234, 184, 172, 84);

    // 1) Left Kitchen Counter & Cast-Iron Stove
    ctx.fillStyle = '#4A3528';
    ctx.fillRect(54, 108, 150, 48);
    ctx.fillStyle = '#C9B99B';
    ctx.fillRect(54, 108, 150, 12);
    // Cast-iron Stove with glowing embers & simmering pot
    ctx.fillStyle = '#2B303A';
    ctx.fillRect(98, 104, 58, 52);
    ctx.fillStyle = '#4E5869';
    ctx.fillRect(102, 106, 50, 14);
    const flame = 0.72 + 0.28 * Math.sin(time * 7.5);
    ctx.fillStyle = `rgba(232, 140, 55, ${flame.toFixed(2)})`;
    ctx.fillRect(112, 128, 30, 16);
    ctx.fillStyle = '#FFF0B8';
    ctx.fillRect(118, 133, 18, 8);
    // Copper cooking pot on burner
    ctx.fillStyle = '#C87846';
    ctx.fillRect(114, 96, 26, 14);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(112, 95, 30, 3);

    // Lower-left Kitchen Dining Table
    ctx.fillStyle = '#5C4232';
    ctx.fillRect(68, 232, 96, 48);
    ctx.fillStyle = '#755640';
    ctx.fillRect(72, 235, 88, 40);
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(92, 246, 14, 14);
    ctx.fillRect(126, 246, 14, 14);

    // 2) Center-North 20-Plushie Collection Display Shelf
    ctx.fillStyle = '#4A3224';
    ctx.fillRect(236, 50, 168, 86);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 2;
    ctx.strokeRect(236, 50, 168, 86);
    // 2 oak display shelves
    ctx.fillStyle = '#755640';
    ctx.fillRect(240, 88, 160, 5);
    ctx.fillRect(240, 126, 160, 6);

    // 3) Upper-Right Master Bedroom Double Bed
    ctx.fillStyle = '#4A2F22';
    ctx.fillRect(462, 108, 120, 74);
    ctx.fillStyle = '#8C2F39';
    ctx.fillRect(468, 132, 108, 46);
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(470, 118, 46, 18);
    ctx.fillRect(526, 118, 46, 18);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(462, 106, 120, 5);

    // 4) Lower-Right Nursery Corner & Wooden Crib
    ctx.fillStyle = '#2B403A';
    ctx.fillRect(482, 210, 100, 72);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(486, 214, 92, 64);
    // Crib frame (always ready in upgraded nursery, glows warmer when crib/baby active)
    ctx.fillStyle = '#8A6242';
    ctx.fillRect(504, 224, 56, 38);
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(510, 230, 44, 26);
    ctx.fillStyle = hasChild ? '#3FE0A0' : hasCrib ? '#D9B45B' : '#A6C4D4';
    ctx.fillRect(512, 240, 40, 14);
    if (hasChild) {
      // Sleeping baby peeking gently from blanket
      ctx.fillStyle = '#F2C9A4';
      ctx.beginPath();
      ctx.arc(532, 236, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241E1C';
      ctx.fillRect(529, 235, 2, 1);
      ctx.fillRect(534, 235, 2, 1);
    }

    // Exit doormat
    ctx.fillStyle = '#A65238';
    ctx.fillRect(286, 304, 68, 22);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(288, 306, 64, 18);
  }

  private drawUpgradedHouseLiveDetails(
    ctx: CanvasRenderingContext2D,
    time: number,
    unlockedPlushieIds: PlushieItemId[],
    hasChild: boolean,
    hasMuseumTrophy: boolean
  ): void {
    // Live 20-Plushie Collection Shelf Overlay (renders up to 20 unlocked plushies in 2 rows of 10!)
    const startX = 246;
    const rowYs = [62, 100];
    const slotW = 15;

    for (let i = 0; i < Math.min(20, unlockedPlushieIds.length); i++) {
      const plushId = unlockedPlushieIds[i];
      const def = getPlushieDef(plushId);
      if (!def) continue;
      const row = Math.floor(i / 10);
      const col = i % 10;
      const px = startX + col * slotW;
      const py = rowYs[row];
      const img = this.assets.getImage(def.assetKey);
      if (img && img.naturalWidth > 0) {
        AssetManager.drawCrisp(ctx, img, 0, 0, img.naturalWidth, img.naturalHeight, px, py, 16, 16);
      } else {
        ctx.fillStyle = i % 2 === 0 ? '#D9B45B' : '#3FE0A0';
        ctx.fillRect(px + 3, py + 4, 10, 10);
      }
    }

    // Subtle rising steam above Kitchen Stove
    const steamY = (time * 14) % 16;
    ctx.fillStyle = 'rgba(239, 228, 206, 0.34)';
    ctx.fillRect(122, Math.round(92 - steamY), 3, 4);
    ctx.fillRect(131, Math.round(96 - ((steamY + 8) % 16)), 3, 4);

    // Floating heart above Nursery Crib when baby is home
    if (hasChild) {
      const bob = Math.sin(time * 2.8) * 3;
      ctx.fillStyle = '#E85D75';
      ctx.fillRect(530, Math.round(212 + bob), 5, 5);
      ctx.fillRect(528, Math.round(210 + bob), 3, 3);
      ctx.fillRect(534, Math.round(210 + bob), 3, 3);
    }

    // Museum Guardian Golden Trophy displayed proudly on kitchen/parlor side shelf when 9/9 complete!
    if (hasMuseumTrophy) {
      this.drawGamerTrophy(ctx, 412, 92, time);
    }
  }

  private drawMuseumInteriorFallback(
    ctx: CanvasRenderingContext2D,
    time: number,
    collectionComplete: boolean
  ): void {
    // Grand Cozy-Gothic Marble Museum Gallery (640x360)
    ctx.fillStyle = '#181922';
    ctx.fillRect(0, 0, SCREEN.WIDTH, SCREEN.HEIGHT);

    // Gallery stone walls & gilded trim
    ctx.fillStyle = '#2E2B38';
    ctx.fillRect(42, 34, 556, 94);
    ctx.fillStyle = '#474257';
    ctx.fillRect(42, 110, 556, 16);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(42, 125, 556, 3);

    // Checkered marble floor
    ctx.fillStyle = '#383A47';
    ctx.fillRect(42, 128, 556, 192);
    ctx.fillStyle = '#444656';
    for (let fy = 128; fy < 320; fy += 24) {
      for (let fx = 42; fx < 598; fx += 24) {
        if (((fx + fy) / 24) % 2 === 0) {
          ctx.fillRect(fx, fy, 24, 24);
        }
      }
    }

    // Crimson & gold central carpet runner
    ctx.fillStyle = '#6B2432';
    ctx.fillRect(272, 134, 96, 184);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 2;
    ctx.strokeRect(276, 138, 88, 176);

    // Central Curator Counter (north-center)
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(258, 112, 124, 40);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(258, 112, 124, 4);
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(302, 120, 36, 14);

    // Central Fossil Skeleton Pedestal (matches interactive/collision footprint { x: 268, y: 186, w: 104, h: 40 })
    ctx.fillStyle = '#26232E';
    ctx.fillRect(268, 188, 104, 38);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(269, 189, 102, 36);
    ctx.fillStyle = '#3C2A32';
    ctx.fillRect(274, 193, 92, 26);
    // Stylized prehistoric fossil spine & ribs
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(284, 204, 72, 4);
    for (let rx = 290; rx <= 346; rx += 9) {
      ctx.fillRect(rx, 196, 3, 18);
    }
    ctx.fillStyle = '#DDD0B5';
    ctx.beginPath();
    ctx.ellipse(358, 203, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#26232E';
    ctx.fillRect(360, 201, 3, 3);

    // Hanging historical banners on gallery back wall
    const bannerXs = [108, 198, 434, 520];
    for (const bx of bannerXs) {
      ctx.fillStyle = '#1E463B';
      ctx.fillRect(bx, 48, 28, 48);
      ctx.strokeStyle = '#D9B45B';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, 48, 28, 48);
    }

    // Museum Exit Doormat
    ctx.fillStyle = '#8C2F39';
    ctx.fillRect(284, 308, 72, 22);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(286, 310, 68, 18);

    if (collectionComplete) {
      this.drawGamerTrophy(ctx, 307, 74, time);
    }
  }

  private drawMuseumVitrines(
    ctx: CanvasRenderingContext2D,
    time: number,
    donatedIds: string[]
  ): void {
    const donatedSet = new Set(donatedIds);
    const hasHdMuseumBg = Boolean(
      this.assets.getImage('interiorMuseu') &&
        (this.assets.getImage('interiorMuseu')?.naturalWidth ?? 0) > 0
    );
    const museumAssetMap: Record<string, AssetKey> = {
      relic_fossil_bruma: 'relicFossilBruma',
      relic_sol_antigo: 'relicSolAntigo',
      copper_ore: 'oreCobre',
      iron_ore: 'oreFerro',
      gold_ore: 'oreOuro',
      emerald_crystal: 'oreCristalBruma',
      fish_esturjao_antigo: 'fishEsturjaoAntigo',
      fish_enguia_luminosa: 'fishEnguiaLuminosa',
      fish_peixe_lua_bruma: 'fishPeixeLuaBruma',
    };

    for (let i = 0; i < MUSEUM_DONATIONS_CATALOG.length; i++) {
      const exhibit = MUSEUM_DONATIONS_CATALOG[i];
      const cx = exhibit.pedestalX;
      const cy = exhibit.pedestalY;
      const isDonated = donatedSet.has(exhibit.itemId);
      const pulse = 0.22 + 0.1 * Math.sin(time * 2.5 + i * 0.7);

      if (hasHdMuseumBg) {
        // Sleek illuminated vitrine overlay aligned cleanly over HD marble gallery
        ctx.fillStyle = isDonated
          ? 'rgba(28, 22, 20, 0.56)'
          : 'rgba(24, 24, 32, 0.36)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 4, 18, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isDonated
          ? `rgba(217, 180, 91, ${(0.55 + pulse * 0.5).toFixed(2)})`
          : 'rgba(180, 195, 215, 0.28)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 4, 17, 6.5, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle glass shimmer dome
        ctx.fillStyle = isDonated
          ? `rgba(217, 180, 91, ${(pulse * 0.52).toFixed(2)})`
          : 'rgba(150, 175, 205, 0.08)';
        ctx.fillRect(cx - 15, cy - 32, 30, 32);
        ctx.strokeStyle = isDonated ? 'rgba(239, 228, 206, 0.55)' : 'rgba(160, 180, 205, 0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - 15, cy - 32, 30, 32);
      } else {
        // Mahogany & brass vitrine pedestal base
        ctx.fillStyle = '#241E1C';
        ctx.fillRect(cx - 20, cy - 4, 40, 22);
        ctx.strokeStyle = isDonated ? '#D9B45B' : '#4A4352';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 20, cy - 4, 40, 22);

        // Illuminated velvet cushion
        ctx.fillStyle = isDonated ? '#5C1F2B' : '#2C2933';
        ctx.fillRect(cx - 16, cy - 10, 32, 10);

        // Glass display dome
        ctx.fillStyle = isDonated
          ? `rgba(217, 180, 91, ${pulse.toFixed(2)})`
          : 'rgba(130, 150, 175, 0.12)';
        ctx.fillRect(cx - 17, cy - 34, 34, 28);
        ctx.strokeStyle = isDonated ? 'rgba(239, 228, 206, 0.7)' : 'rgba(130, 150, 175, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - 17, cy - 34, 34, 28);
      }

      if (isDonated) {
        // Spotlight glow
        const grad = ctx.createRadialGradient(cx, cy - 20, 2, cx, cy - 20, 24);
        grad.addColorStop(0, `${exhibit.glowColor}66`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy - 20, 24, 0, Math.PI * 2);
        ctx.fill();

        const bob = Math.sin(time * 2.2 + i) * 1.5;
        const assetKey = museumAssetMap[exhibit.itemId];
        const img = assetKey ? this.assets.getImage(assetKey) : null;
        if (img && img.naturalWidth > 0) {
          AssetManager.drawCrisp(
            ctx,
            img,
            0,
            0,
            img.naturalWidth,
            img.naturalHeight,
            Math.round(cx - 12),
            Math.round(cy - 32 + bob),
            24,
            24
          );
        } else {
          // Crisp color-coded exhibit gem/relic/fish icon inside vitrine
          ctx.fillStyle = exhibit.glowColor;
          if (exhibit.category === 'fish') {
            ctx.beginPath();
            ctx.ellipse(cx, cy - 20 + bob, 9, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(cx - 12, cy - 23 + bob, 4, 6);
          } else if (exhibit.category === 'relic') {
            ctx.fillRect(cx - 7, cy - 27 + bob, 14, 14);
            ctx.fillStyle = '#EFE4CE';
            ctx.fillRect(cx - 3, cy - 23 + bob, 6, 6);
          } else {
            ctx.beginPath();
            ctx.moveTo(cx, cy - 29 + bob);
            ctx.lineTo(cx + 8, cy - 20 + bob);
            ctx.lineTo(cx, cy - 11 + bob);
            ctx.lineTo(cx - 8, cy - 20 + bob);
            ctx.closePath();
            ctx.fill();
          }
        }
      } else {
        // Subtle empty plaque "?" marker
        ctx.fillStyle = 'rgba(239, 228, 206, 0.25)';
        ctx.font = '700 10px "Inter", "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', cx, cy - 16);
        ctx.textAlign = 'left';
      }
    }

    // Golden Guardian Trophy on central Curator Counter when 9/9 donated!
    if (donatedIds.length >= 9) {
      this.drawGamerTrophy(ctx, 307, 82, time);
    }
  }

  /** Phase 3D: Weathered wooden mooring pier prioritizing HD dock & bollard sprites */
  private drawRiverBoatPier(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const px = Math.round(x - 18);
    const py = Math.round(y - 10);
    const deckImg = this.assets.getImage('tileRioPonte');
    const postImg = this.assets.getImage('propPostePierHd');
    const glow = 0.55 + 0.3 * Math.sin(time * 2.8 + x * 0.05);

    if ((deckImg && deckImg.naturalWidth > 0) || (postImg && postImg.naturalWidth > 0)) {
      ctx.save();
      // Subtle grounded dock shadow on river edge
      ctx.fillStyle = 'rgba(14, 24, 36, 0.24)';
      ctx.beginPath();
      ctx.ellipse(Math.round(x), py + 20, 20, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (deckImg && deckImg.naturalWidth > 0) {
        const crop = this.getCroppedBounds('tileRioPonte', deckImg);
        ctx.drawImage(
          deckImg,
          crop.sx,
          crop.sy,
          crop.sw,
          crop.sh,
          px - 2,
          py,
          40,
          22
        );
      } else {
        ctx.fillStyle = '#5A3B24';
        ctx.fillRect(px, py, 36, 20);
      }

      if (postImg && postImg.naturalWidth > 0) {
        const pCrop = this.getCroppedBounds('propPostePierHd', postImg);
        const pAspect = pCrop.sw / Math.max(1, pCrop.sh);
        const postH = 19;
        const postW = Math.min(16, Math.round(postH * pAspect));
        ctx.drawImage(
          postImg,
          pCrop.sx,
          pCrop.sy,
          pCrop.sw,
          pCrop.sh,
          Math.round(px - postW * 0.45),
          Math.round(py + 6 - postH),
          postW,
          postH
        );
        ctx.drawImage(
          postImg,
          pCrop.sx,
          pCrop.sy,
          pCrop.sw,
          pCrop.sh,
          Math.round(px + 36 - postW * 0.55),
          Math.round(py + 6 - postH),
          postW,
          postH
        );
      }

      // Warm pier beacon glow on the eastern mooring post
      this.drawCachedGlow(ctx, px + 35, py - 8, 13, '244,206,118', 0.48 * glow, 0.45);
      ctx.fillStyle = `rgba(255, 232, 152, ${glow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px + 35, py - 8, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Procedural fallback only while HD sprites have not yet loaded
    ctx.save();
    ctx.fillStyle = '#3B2516';
    ctx.fillRect(px, py, 36, 20);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#7D5436' : '#6F482D';
      ctx.fillRect(px + 2 + i * 8, py + 2, 7, 16);
    }
    ctx.fillStyle = '#2B1B10';
    ctx.fillRect(px - 2, py - 4, 5, 10);
    ctx.fillRect(px + 33, py - 4, 5, 10);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(px - 1, py - 5, 3, 2);
    ctx.fillRect(px + 34, py - 5, 3, 2);
    ctx.fillStyle = `rgba(244, 206, 118, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px + 35, py - 6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Phase 3D: Hidden Waterfall Treasure Chest (`bau_tesouro_sheet.png` 2x1: frame 0 closed, frame 1 opened) */
  private drawWaterfallSecretChest(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    opened: boolean,
    time: number
  ): void {
    this.drawTreasureChestSprite(ctx, x, y, opened, time, 'emerald', 32);
  }

  /** Phase 3D: HD Coastal Lighthouse (`farol_costeiro_hd.png`) with grounded shadow & animated sweeping golden beacon */
  private drawCoastalLighthouse(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    lit: boolean,
    time: number
  ): void {
    const lx = Math.round(x);
    const ly = Math.round(y);
    const baseY = ly + 54;
    ctx.save();

    // Tight coastal rock contact shadow under lighthouse base
    ctx.fillStyle = 'rgba(14, 24, 34, 0.24)';
    ctx.beginPath();
    ctx.ellipse(lx, baseY - 1, 24, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    let beamY = ly - 28;
    const img = this.assets.getImage('propFarolCosteiroHd');
    if (img && img.naturalWidth > 0) {
      const crop = this.getCroppedBounds('propFarolCosteiroHd', img);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawH = 114;
      const drawW = Math.min(82, Math.round(drawH * aspect));
      const drawX = Math.round(lx - drawW * 0.5);
      const drawY = Math.round(baseY - drawH + 5);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        drawX,
        drawY,
        drawW,
        drawH
      );
      beamY = Math.round(drawY + drawH * 0.22);
    }

    if (lit) {
      // Sweeping soft volumetric golden lighthouse beacon beam across sea & pier
      const angle = Math.sin(time * 0.85) * 0.65 + Math.PI * 0.62;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(lx, beamY);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, 235, 0);
      beam.addColorStop(0, 'rgba(255, 240, 170, 0.56)');
      beam.addColorStop(0.45, 'rgba(240, 198, 96, 0.24)');
      beam.addColorStop(1, 'rgba(232, 184, 78, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -3.5);
      ctx.lineTo(235, -46);
      ctx.lineTo(235, 46);
      ctx.lineTo(0, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      this.drawCachedGlow(ctx, lx, beamY, 38, '255,238,168', 0.88, 0.42);
    }
    ctx.restore();
  }

  /** Phase 3D: Animated white water foam wake particles behind the sailing river boat */
  private drawBoatWakeParticles(
    ctx: CanvasRenderingContext2D,
    particles: Array<{ x: number; y: number; life: number; maxLife: number; radius: number }>
  ): void {
    if (particles.length === 0) return;
    ctx.save();
    for (const p of particles) {
      const alpha = Math.max(0, (p.life / p.maxLife) * 0.62);
      ctx.strokeStyle = `rgba(225, 248, 250, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(
        Math.round(p.x),
        Math.round(p.y),
        p.radius * (1.25 - (p.life / p.maxLife) * 0.4),
        p.radius * 0.55,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Phase 3D: Navigable River Boat using the 4 directional HD sprites (barco_norte/sul/leste/oeste.png)
   * with smooth cedar-and-brass handcrafted fallback when PNGs are not present on disk.
   */
  private drawNavigableRiverBoat(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    facing: Direction,
    time: number,
    seatedPlayer: Player | null,
    lanternActive: boolean
  ): void {
    const bob = Math.sin(time * 3.1) * 1.9;
    const bx = Math.round(x);
    const by = Math.round(y + bob);

    const spriteKey: AssetKey =
      facing === 'north'
        ? 'vehicleBarcoNorte'
        : facing === 'south'
        ? 'vehicleBarcoSul'
        : facing === 'west'
        ? 'vehicleBarcoOeste'
        : 'vehicleBarcoLeste';
    const boatImg = this.assets.getImage(spriteKey);

    ctx.save();
    const isVert = facing === 'north' || facing === 'south';

    if (boatImg && boatImg.naturalWidth > 0) {
      const crop = this.getCroppedBounds(spriteKey, boatImg);
      const aspect = crop.sw / Math.max(1, crop.sh);
      const drawW = isVert ? 34 : 56;
      const drawH = Math.round(drawW / Math.max(0.45, aspect));
      // Subtle keel contact shadow & delicate ripple directly hugging the boat waterline
      ctx.fillStyle = 'rgba(12, 28, 40, 0.24)';
      ctx.beginPath();
      ctx.ellipse(bx, by + Math.round(drawH * 0.28), Math.round(drawW * 0.42), Math.min(4.8, Math.max(3, Math.round(drawH * 0.13))), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(218, 246, 250, 0.44)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(bx, by + Math.round(drawH * 0.3), Math.round(drawW * 0.46), Math.min(5.6, Math.max(3.5, Math.round(drawH * 0.15))), 0, 0, Math.PI * 2);
      ctx.stroke();

      AssetManager.drawCrisp(
        ctx,
        boatImg,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        Math.round(bx - drawW / 2),
        Math.round(by - drawH / 2),
        drawW,
        drawH
      );
    } else {
      ctx.strokeStyle = 'rgba(218, 246, 250, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(bx, by + (isVert ? 10 : 7), isVert ? 15 : 26, isVert ? 20 : 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Handcrafted curved cedar wooden river boat oriented in all 4 directions
      ctx.fillStyle = '#3B2314';
      ctx.beginPath();
      if (isVert) {
        ctx.ellipse(bx, by, 14, 24, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(bx, by, 25, 12, 0, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.fillStyle = '#8F5A34';
      ctx.beginPath();
      if (isVert) {
        ctx.ellipse(bx, by - 1, 11.5, 21, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(bx, by - 1, 22, 9.5, 0, 0, Math.PI * 2);
      }
      ctx.fill();

      // Inner hull deck & crossbench
      ctx.fillStyle = '#58351E';
      ctx.beginPath();
      if (isVert) {
        ctx.ellipse(bx, by - 1, 8, 16, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(bx, by - 1, 16, 6.5, 0, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.fillStyle = '#B87E4E';
      if (isVert) {
        ctx.fillRect(bx - 8, by - 3, 16, 4);
      } else {
        ctx.fillRect(bx - 2, by - 7, 4, 13);
      }

      // Bow brass lantern pointing in facing direction
      const bowX = facing === 'east' ? bx + 20 : facing === 'west' ? bx - 20 : bx;
      const bowY = facing === 'north' ? by - 20 : facing === 'south' ? by + 18 : by - 2;
      ctx.fillStyle = '#D9B45B';
      ctx.beginPath();
      ctx.arc(bowX, bowY, 3, 0, Math.PI * 2);
      ctx.fill();
      if (lanternActive) {
        const g = ctx.createRadialGradient(bowX, bowY, 1, bowX, bowY, 20);
        g.addColorStop(0, 'rgba(255, 226, 136, 0.72)');
        g.addColorStop(1, 'rgba(255, 226, 136, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bowX, bowY, 20, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw player seated comfortably inside the boat when piloted!
    if (seatedPlayer) {
      const savedX = seatedPlayer.x;
      const savedY = seatedPlayer.y;
      seatedPlayer.x = bx;
      seatedPlayer.y = by + 4;
      this.drawPlayer(ctx, seatedPlayer, time, lanternActive);
      seatedPlayer.x = savedX;
      seatedPlayer.y = savedY;
    }

    ctx.restore();
  }

  /** Bloco 4: Residential Family House exterior renderer (aspect-ratio-preserving HD PNG) */
  private drawFamilyHouseBuilding(
    ctx: CanvasRenderingContext2D,
    assetKey: AssetKey,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    const img = this.assets.getImage(assetKey);
    ctx.save();
    if (img && img.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      let drawW = w;
      let drawH = drawW / aspect;
      if (drawH > h + 26) {
        drawH = h + 26;
        drawW = drawH * aspect;
      }
      const dx = Math.round(x + (w - drawW) * 0.5);
      const dy = Math.round(y + h - drawH + 4);
      ctx.drawImage(img, dx, dy, Math.round(drawW), Math.round(drawH));
      ctx.imageSmoothingEnabled = false;
      ctx.restore();
      return;
    }

    // Cozy timber-and-plaster cottage fallback (with tight contact shadow only when PNG is absent)
    ctx.fillStyle = 'rgba(18, 24, 34, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h - 2, w * 0.44, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(Math.round(x + 10), Math.round(y + 44), w - 20, h - 48);
    ctx.fillStyle = '#6B3F2B';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 48);
    ctx.lineTo(x + w * 0.5, y + 6);
    ctx.lineTo(x + w - 4, y + 48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3E2723';
    ctx.fillRect(Math.round(x + w * 0.5 - 12), Math.round(y + h - 32), 24, 28);
    ctx.restore();
  }

  /** Bloco 4: Locked Bedroom Padlock Indicator (< 4 hearts with bedroom owner) */
  private drawFamilyBedroomPadlock(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const bob = Math.sin(time * 2.8 + x * 0.05) * 1.4;
    const cx = Math.round(x);
    const cy = Math.round(y + bob);
    ctx.save();
    // Dark translucent pill badge
    ctx.fillStyle = 'rgba(20, 24, 34, 0.86)';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E8A849';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Padlock shackle
    ctx.strokeStyle = '#EFE4CE';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy - 2.2, 3.2, Math.PI, 0);
    ctx.stroke();
    // Padlock body
    ctx.fillStyle = '#E8A849';
    ctx.fillRect(cx - 4.5, cy - 1.5, 9, 7);
    // Keyhole dot
    ctx.fillStyle = '#1B2432';
    ctx.fillRect(cx - 1, cy + 1, 2, 2.8);
    ctx.restore();
  }

  /** Bloco 4: Subtle golden sparkle over unlocked bedroom diary/narrative object */
  private drawFamilyDiarySparkle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number
  ): void {
    const pulse = 0.55 + 0.45 * Math.sin(time * 4.2 + x * 0.07);
    const r = 3.5 + pulse * 2.5;
    const cx = Math.round(x);
    const cy = Math.round(y + Math.sin(time * 3.1) * 1.6);
    ctx.save();
    ctx.fillStyle = `rgba(232, 201, 122, ${(0.28 + pulse * 0.35).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.fill();
    // Crisp 4-point star
    ctx.fillStyle = '#FFF6D6';
    ctx.fillRect(cx - 1, cy - r, 2, r * 2);
    ctx.fillRect(cx - r, cy - 1, r * 2, 2);
    ctx.restore();
  }

  /** Evangelical Church Exterior Building beside the Gym */
  private drawIgrejaEvangelicaBuilding(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const civicLvl = this.currentBuildingLevels?.civic_buildings ?? 1;
    const img = this.getEvolvedBuildingImage('buildingIgrejaEvangelica', civicLvl);
    ctx.save();
    if (img && img.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      let drawW = w;
      let drawH = drawW / aspect;
      if (drawH > h + 28) {
        drawH = h + 28;
        drawW = drawH * aspect;
      }
      const dx = Math.round(x + (w - drawW) * 0.5);
      const dy = Math.round(y + h - drawH + 4);
      ctx.drawImage(img, dx, dy, Math.round(drawW), Math.round(drawH));
      ctx.imageSmoothingEnabled = false;
      ctx.restore();
      return;
    }

    // Crisp warm procedural Evangelical Church facade fallback (tight contact shadow only on fallback)
    ctx.fillStyle = 'rgba(18, 24, 34, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h - 2, w * 0.44, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    const px = Math.round(x);
    const py = Math.round(y);
    // Warm cream plastered sanctuary walls
    ctx.fillStyle = '#EFE6D5';
    ctx.fillRect(px + 12, py + 48, w - 24, h - 52);
    ctx.fillStyle = '#D9CBB2';
    ctx.fillRect(px + 12, py + h - 18, w - 24, 14);
    ctx.strokeStyle = '#7A634A';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 12, py + 48, w - 24, h - 52);

    // Steep pitched slate-blue / mahogany gable roof
    ctx.fillStyle = '#3B485C';
    ctx.beginPath();
    ctx.moveTo(px + 4, py + 54);
    ctx.lineTo(px + w * 0.5, py + 8);
    ctx.lineTo(px + w - 4, py + 54);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#252E3D';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner gable trim & warm golden cross atop peak
    ctx.fillStyle = '#F7F0E2';
    ctx.beginPath();
    ctx.moveTo(px + 22, py + 52);
    ctx.lineTo(px + w * 0.5, py + 22);
    ctx.lineTo(px + w - 22, py + 52);
    ctx.closePath();
    ctx.fill();

    // Simple wooden cross crowning the gable
    const cx = Math.round(px + w * 0.5);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(cx - 2, py - 10, 4, 22);
    ctx.fillRect(cx - 8, py - 3, 16, 4);

    // Tall warm sunlit arched sanctuary windows flanking the entrance
    const glow = 0.72 + 0.14 * Math.sin(time * 2.1);
    const winXs = [px + 34, px + w - 58];
    for (const wx of winXs) {
      ctx.fillStyle = `rgba(255, 222, 138, ${glow.toFixed(2)})`;
      ctx.fillRect(wx, py + 72, 24, 38);
      ctx.beginPath();
      ctx.arc(wx + 12, py + 72, 12, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#6B4E34';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, py + 72, 24, 38);
      ctx.fillStyle = '#6B4E34';
      ctx.fillRect(wx + 11, py + 60, 2, 50);
      ctx.fillRect(wx, py + 88, 24, 2);
    }

    // Welcoming double cedar entrance doors + stone steps
    const doorX = cx - 20;
    const doorY = py + h - 54;
    ctx.fillStyle = '#6E4527';
    ctx.fillRect(doorX, doorY, 40, 48);
    ctx.strokeStyle = '#3F2513';
    ctx.lineWidth = 2;
    ctx.strokeRect(doorX, doorY, 40, 48);
    ctx.fillStyle = '#3F2513';
    ctx.fillRect(cx - 1, doorY, 2, 48);
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(cx - 6, doorY + 24, 3, 3);
    ctx.fillRect(cx + 3, doorY + 24, 3, 3);

    // Entrance steps
    ctx.fillStyle = '#C9BCA6';
    ctx.fillRect(cx - 26, py + h - 6, 52, 6);
    ctx.fillStyle = '#B5A68E';
    ctx.fillRect(cx - 30, py + h, 60, 5);

    ctx.restore();
  }

  /** Ancient Iron Pentagram Gate in Sewers (sealed until 100% Shadow Merchant + morality > 80) */
  private drawPortaoPentagrama(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number,
    unlocked: boolean
  ): void {
    const img = this.assets.getImage('portaoPentagrama');
    ctx.save();
    const cx = x + w * 0.5;
    const cy = y + h * 0.52;
    const pulse = 0.45 + 0.35 * Math.sin(time * (unlocked ? 3.8 : 1.6));

    // Ambient crimson aura behind the iron bars
    const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.72);
    aura.addColorStop(
      0,
      unlocked
        ? `rgba(216, 36, 54, ${(0.42 * pulse).toFixed(2)})`
        : `rgba(130, 24, 36, ${(0.22 * pulse).toFixed(2)})`
    );
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(x - 16, y - 16, w + 32, h + 32);

    if (img && img.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      let drawW = w;
      let drawH = drawW / aspect;
      if (drawH > h + 16) {
        drawH = h + 16;
        drawW = drawH * aspect;
      }
      ctx.drawImage(
        img,
        Math.round(x + (w - drawW) * 0.5),
        Math.round(y + h - drawH),
        Math.round(drawW),
        Math.round(drawH)
      );
      ctx.imageSmoothingEnabled = false;
      if (unlocked) {
        ctx.strokeStyle = `rgba(235, 64, 78, ${(0.55 + 0.35 * pulse).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(w, h) * 0.24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Gothic wrought-iron gate + ancient sealed pentagram fallback
    ctx.fillStyle = '#141118';
    ctx.fillRect(x + 6, y + 8, w - 12, h - 8);
    ctx.strokeStyle = '#3B3544';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 5, y + 6, w - 10, h - 6);

    // Iron bars
    ctx.fillStyle = '#2B2633';
    for (let bx = x + 14; bx < x + w - 10; bx += 10) {
      ctx.fillRect(bx, y + 8, 3, h - 8);
    }

    // Glowing pentagram emblem in the center of the iron bars
    const r = Math.min(w, h) * 0.27;
    ctx.strokeStyle = unlocked
      ? `rgba(242, 68, 82, ${(0.72 + 0.25 * pulse).toFixed(2)})`
      : `rgba(166, 48, 58, ${(0.45 + 0.2 * pulse).toFixed(2)})`;
    ctx.lineWidth = unlocked ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Inverted 5-pointed star
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
      const idx = (i * 2) % 5;
      const angle = Math.PI * 0.5 + (idx * Math.PI * 2) / 5;
      const px = cx + Math.cos(angle) * (r - 2);
      const py = cy + Math.sin(angle) * (r - 2);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Hooded cultists whispering around the obsidian Demon Hall */
  private drawCultHoodedFigure(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number
  ): void {
    const cx = Math.round(x + w * 0.5);
    const footY = Math.round(y + h);
    const sway = Math.sin(time * 2.1) * 1.2;
    ctx.save();
    // Ground shadow
    ctx.fillStyle = 'rgba(8, 4, 10, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, footY - 1, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark crimson-trimmed robe
    ctx.fillStyle = '#1B111A';
    ctx.beginPath();
    ctx.moveTo(cx - 11, footY - 2);
    ctx.lineTo(cx - 8 + sway * 0.5, footY - 26);
    ctx.lineTo(cx + 8 + sway * 0.5, footY - 26);
    ctx.lineTo(cx + 11, footY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7A1E2C';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Pointed ritual hood
    ctx.fillStyle = '#251522';
    ctx.beginPath();
    ctx.arc(cx + sway * 0.4, footY - 30, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09060A';
    ctx.beginPath();
    ctx.ellipse(cx + sway * 0.4, footY - 29, 4.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Faint glowing crimson eyes inside hood
    const eyeGlow = 0.55 + 0.35 * Math.sin(time * 3.1);
    ctx.fillStyle = `rgba(232, 62, 74, ${eyeGlow.toFixed(2)})`;
    ctx.fillRect(cx - 2.5 + sway * 0.4, footY - 30, 1.5, 1.5);
    ctx.fillRect(cx + 1.2 + sway * 0.4, footY - 30, 1.5, 1.5);
    ctx.restore();
  }

  /** Cozy-gothic emerald-mist lighting, Alistair's runic hatch, seed vials & subtle motes inside interior_barn */
  private drawAncientBarnInteriorAtmosphere(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.save();

    // 1. Soft emerald-green shafts pouring from the two upper gothic attic windows
    const leftRay = ctx.createLinearGradient(118, 34, 186, 186);
    leftRay.addColorStop(0, 'rgba(63, 224, 160, 0.16)');
    leftRay.addColorStop(0.55, 'rgba(63, 224, 160, 0.06)');
    leftRay.addColorStop(1, 'rgba(63, 224, 160, 0)');
    ctx.fillStyle = leftRay;
    ctx.beginPath();
    ctx.moveTo(106, 36);
    ctx.lineTo(132, 36);
    ctx.lineTo(204, 184);
    ctx.lineTo(140, 184);
    ctx.closePath();
    ctx.fill();

    const rightRay = ctx.createLinearGradient(522, 34, 454, 186);
    rightRay.addColorStop(0, 'rgba(63, 224, 160, 0.16)');
    rightRay.addColorStop(0.55, 'rgba(63, 224, 160, 0.06)');
    rightRay.addColorStop(1, 'rgba(63, 224, 160, 0)');
    ctx.fillStyle = rightRay;
    ctx.beginPath();
    ctx.moveTo(508, 36);
    ctx.lineTo(534, 36);
    ctx.lineTo(500, 184);
    ctx.lineTo(436, 184);
    ctx.closePath();
    ctx.fill();

    // 2. Emerald mist light seeping in from the bottom double-door threshold crack
    const doorPulse = 0.85 + 0.15 * Math.sin(time * 1.9);
    const doorGlow = ctx.createLinearGradient(320, 356, 320, 266);
    doorGlow.addColorStop(0, `rgba(63, 224, 160, ${(0.22 * doorPulse).toFixed(3)})`);
    doorGlow.addColorStop(0.5, `rgba(63, 224, 160, ${(0.08 * doorPulse).toFixed(3)})`);
    doorGlow.addColorStop(1, 'rgba(63, 224, 160, 0)');
    ctx.fillStyle = doorGlow;
    ctx.beginPath();
    ctx.moveTo(286, 356);
    ctx.lineTo(354, 356);
    ctx.lineTo(378, 268);
    ctx.lineTo(262, 268);
    ctx.closePath();
    ctx.fill();

    // 3. Alistair's Iron-Signet Runic Floor Hatch & Storage Trunk beside upper-left hay bales (254, 118)
    const hatchPulse = 0.55 + 0.45 * Math.sin(time * 2.2);
    ctx.fillStyle = '#2B2226';
    ctx.fillRect(240, 108, 28, 20);
    ctx.fillStyle = '#4B3629';
    ctx.fillRect(242, 110, 24, 16);
    ctx.fillStyle = '#6B584A';
    ctx.fillRect(242, 117, 24, 2);
    ctx.strokeStyle = `rgba(63, 224, 160, ${(0.38 + 0.34 * hatchPulse).toFixed(2)})`;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(241.5, 109.5, 25, 17);
    // Iron signet ring handle
    ctx.fillStyle = '#D9B45B';
    ctx.fillRect(252, 115, 4, 4);

    // 4. Emerald-Mist Seed & Compost Jars beside the upper-right grain sacks (386, 112)
    ctx.fillStyle = '#2B2226';
    ctx.fillRect(378, 104, 18, 14);
    ctx.fillStyle = '#3B5C4E';
    ctx.fillRect(380, 106, 6, 10);
    ctx.fillStyle = '#2E4C40';
    ctx.fillRect(388, 107, 6, 9);
    ctx.fillStyle = `rgba(116, 255, 198, ${(0.55 + 0.35 * Math.sin(time * 2.7 + 0.9)).toFixed(2)})`;
    ctx.fillRect(381, 109, 4, 5);
    ctx.fillRect(389, 110, 4, 4);
    ctx.fillStyle = '#C9A461';
    ctx.fillRect(381, 105, 4, 2);
    ctx.fillRect(389, 106, 4, 2);

    // 5. Subtle drifting emerald mist motes across the barn aisle (low alpha, cozy-gothic mood)
    for (let i = 0; i < 14; i++) {
      const seed = i * 37.3 + 11.7;
      const baseX = 128 + ((i * 39) % 384);
      const driftX = Math.sin(time * (0.45 + (i % 4) * 0.12) + seed) * 14;
      const cycleY = ((time * (8 + (i % 3) * 3) + i * 29) % 210);
      const my = 316 - cycleY;
      const fade = Math.sin((cycleY / 210) * Math.PI);
      const alpha = Math.max(0, fade * (0.14 + (i % 3) * 0.04));
      const r = i % 3 === 0 ? 1.8 : 1.2;
      ctx.fillStyle = `rgba(94, 238, 180, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(baseX + driftX, my, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /** HD Fallback for the Secret Demon Cult Hall (interior_cult_hall) */
  private drawCultHallInteriorFallback(ctx: CanvasRenderingContext2D, time: number): void {
    ctx.fillStyle = '#0C080F';
    ctx.fillRect(0, 0, SCREEN.WIDTH, SCREEN.HEIGHT);

    // Obsidian chamber walls & gothic pillars
    ctx.fillStyle = '#18111D';
    ctx.fillRect(48, 28, 544, 108);
    ctx.fillStyle = '#130D17';
    ctx.fillRect(48, 136, 544, 194);

    // Floor stone tiles
    ctx.strokeStyle = 'rgba(62, 34, 48, 0.45)';
    ctx.lineWidth = 1;
    for (let gy = 136; gy < 330; gy += 24) {
      for (let gx = 48; gx < 592; gx += 24) {
        ctx.strokeRect(gx, gy, 24, 24);
      }
    }

    // Glowing floor summoning pentagram in center
    const pulse = 0.55 + 0.35 * Math.sin(time * 2.6);
    ctx.save();
    ctx.strokeStyle = `rgba(196, 36, 52, ${(0.52 * pulse).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(320, 224, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
      const idx = (i * 2) % 5;
      const a = Math.PI * 0.5 + (idx * Math.PI * 2) / 5;
      const px = 320 + Math.cos(a) * 54;
      const py = 224 + Math.sin(a) * 54;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Giant Horned Demon Altar at the north end
    const altarGlow = ctx.createRadialGradient(320, 108, 10, 320, 108, 118);
    altarGlow.addColorStop(0, `rgba(214, 38, 54, ${(0.34 * pulse).toFixed(2)})`);
    altarGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = altarGlow;
    ctx.fillRect(200, 16, 240, 180);

    // Obsidian dais & colossal demon silhouette
    ctx.fillStyle = '#251824';
    ctx.fillRect(244, 112, 152, 42);
    ctx.strokeStyle = '#7A2030';
    ctx.lineWidth = 2;
    ctx.strokeRect(244, 112, 152, 42);

    ctx.fillStyle = '#140B14';
    ctx.beginPath();
    ctx.ellipse(320, 96, 38, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sweeping horns
    ctx.strokeStyle = '#381B24';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(298, 72);
    ctx.quadraticCurveTo(268, 44, 282, 26);
    ctx.moveTo(342, 72);
    ctx.quadraticCurveTo(372, 44, 358, 26);
    ctx.stroke();
    // Piercing ember eyes
    ctx.fillStyle = `rgba(255, 76, 68, ${(0.75 + 0.25 * pulse).toFixed(2)})`;
    ctx.fillRect(306, 84, 7, 4);
    ctx.fillRect(327, 84, 7, 4);

    // Flickering crimson braziers along the chamber
    const braziers = [
      [112, 128],
      [528, 128],
      [112, 276],
      [528, 276],
    ];
    for (const [bx, by] of braziers) {
      ctx.fillStyle = '#2C222A';
      ctx.fillRect(bx - 8, by, 16, 12);
      const fl = 0.65 + 0.3 * Math.sin(time * 7 + bx);
      ctx.fillStyle = `rgba(240, 92, 54, ${fl.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx, by - 4, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Exit arch south
    ctx.fillStyle = '#3B1822';
    ctx.fillRect(286, 314, 68, 18);
  }

  /** HD Fallback for the Evangelical Church Sanctuary (interior_evangelical_church) */
  private drawEvangelicalChurchInteriorFallback(
    ctx: CanvasRenderingContext2D,
    time: number
  ): void {
    ctx.fillStyle = '#231914';
    ctx.fillRect(0, 0, SCREEN.WIDTH, SCREEN.HEIGHT);

    // Warm cream plastered sanctuary walls
    ctx.fillStyle = '#EDE2CE';
    ctx.fillRect(48, 28, 544, 100);
    ctx.fillStyle = '#7E5A3B';
    ctx.fillRect(48, 114, 544, 14);

    // Warm sunlit arched windows on the back wall
    const sunPulse = 0.16 + 0.05 * Math.sin(time * 1.4);
    const winXs = [108, 192, 412, 496];
    for (const wx of winXs) {
      ctx.fillStyle = '#FFE9A8';
      ctx.fillRect(wx, 44, 34, 54);
      ctx.beginPath();
      ctx.arc(wx + 17, 44, 17, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#7E5A3B';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, 44, 34, 54);
      // Soft diagonal sunbeam onto cedar floor
      ctx.fillStyle = `rgba(255, 236, 176, ${sunPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(wx, 98);
      ctx.lineTo(wx + 34, 98);
      ctx.lineTo(wx + 62, 224);
      ctx.lineTo(wx + 14, 224);
      ctx.closePath();
      ctx.fill();
    }

    // Simple warm wooden cross centered on sanctuary wall
    ctx.fillStyle = '#6B4527';
    ctx.fillRect(316, 40, 8, 52);
    ctx.fillRect(302, 54, 36, 8);

    // Polished warm cedar planks floor
    ctx.fillStyle = '#9E744A';
    ctx.fillRect(48, 128, 544, 198);
    ctx.fillStyle = '#845E39';
    for (let fy = 128; fy < 326; fy += 12) {
      ctx.fillRect(48, fy, 544, 1);
    }

    // Central crimson-and-gold welcoming aisle runner
    ctx.fillStyle = '#7D2E38';
    ctx.fillRect(284, 134, 72, 190);
    ctx.strokeStyle = '#D9B45B';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(288, 136, 64, 186);

    // Wooden Pulpit & raised platform north-center
    ctx.fillStyle = '#754F30';
    ctx.fillRect(256, 114, 128, 36);
    ctx.fillStyle = '#58371E';
    ctx.fillRect(298, 118, 44, 24);
    ctx.fillStyle = '#EFE4CE';
    ctx.fillRect(308, 122, 24, 10);

    // Rows of wooden pews on left and right aisles
    const pewRows = [174, 222, 268];
    for (const py of pewRows) {
      // Left pew
      ctx.fillStyle = '#684326';
      ctx.fillRect(92, py, 162, 20);
      ctx.fillStyle = '#855A38';
      ctx.fillRect(92, py - 4, 162, 6);
      // Right pew
      ctx.fillStyle = '#684326';
      ctx.fillRect(386, py, 162, 20);
      ctx.fillStyle = '#855A38';
      ctx.fillRect(386, py - 4, 162, 6);
    }

    // Exit mat south
    ctx.fillStyle = '#684326';
    ctx.fillRect(288, 312, 64, 14);
  }

  /**
   * Hidden Morality Atmospheric Night Apparitions (20:00+ outdoors):
   * - Translucent ghosts (alpha 0.45-0.65) when morality > 30
   * - Small flying demons with subtle wing-beat motion when morality > 75
   * Purely atmospheric: ZERO collision, ZERO attack, ZERO HP bar.
   */
  private drawAmbientApparitions(
    ctx: CanvasRenderingContext2D,
    apparitions: AmbientApparition[],
    time: number
  ): void {
    const ghostImg = this.assets.getImage('fantasmaNoturno');
    const demonImg = this.assets.getImage('demonioVoadorNoturno');

    for (const ap of apparitions) {
      if (
        ap.x < this.camX - 80 ||
        ap.x > this.camX + this.viewW + 80 ||
        ap.y < this.camY - 80 ||
        ap.y > this.camY + this.viewH + 80
      ) {
        continue;
      }

      // Smooth fade-in and fade-out envelope so apparitions drift organically
      const age = ap.maxLife - ap.life;
      const fadeIn = Math.min(1, age / 1.4);
      const fadeOut = Math.min(1, ap.life / 1.6);
      const envelope = Math.max(0, Math.min(fadeIn, fadeOut));
      if (envelope <= 0.01) continue;

      const floatBob = Math.sin(time * (ap.kind === 'demon' ? 5.6 : 2.2) + ap.phase) * (ap.kind === 'demon' ? 5 : 7);
      const dx = Math.round(ap.x);
      const dy = Math.round(ap.y + floatBob);
      const facingLeft = ap.vx < 0;

      ctx.save();
      if (ap.kind === 'ghost') {
        const ghostAlpha = (0.45 + 0.18 * Math.sin(time * 1.9 + ap.phase)) * envelope;
        ctx.globalAlpha = Math.max(0.02, Math.min(0.65, ghostAlpha));
        const size = Math.round(44 * ap.scale);
        if (ghostImg && ghostImg.naturalWidth > 0) {
          ctx.imageSmoothingEnabled = true;
          ctx.translate(dx, dy);
          if (facingLeft) ctx.scale(-1, 1);
          ctx.drawImage(ghostImg, -size * 0.5, -size * 0.5, size, size);
        } else {
          // Spectral translucent wisp fallback
          const g = ctx.createRadialGradient(dx, dy, 2, dx, dy, size * 0.6);
          g.addColorStop(0, 'rgba(215, 232, 248, 0.85)');
          g.addColorStop(0.6, 'rgba(146, 178, 214, 0.35)');
          g.addColorStop(1, 'rgba(110, 140, 180, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(dx, dy, size * 0.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(235, 244, 255, 0.72)';
          ctx.beginPath();
          ctx.ellipse(dx, dy - 2, 10 * ap.scale, 14 * ap.scale, 0, 0, Math.PI * 2);
          ctx.fill();
          // Hollow ghostly eyes
          ctx.fillStyle = 'rgba(22, 32, 46, 0.68)';
          ctx.fillRect(dx - 4, dy - 6, 2.5, 3.5);
          ctx.fillRect(dx + 1.5, dy - 6, 2.5, 3.5);
        }
      } else {
        // Small flying nocturnal demon (morality > 75) with gentle wing-flap motion
        const demonAlpha = (0.58 + 0.16 * Math.sin(time * 3.2 + ap.phase)) * envelope;
        ctx.globalAlpha = Math.max(0.02, Math.min(0.76, demonAlpha));
        const wingFlap = 1 + 0.14 * Math.sin(time * 11.5 + ap.phase);
        const size = Math.round(38 * ap.scale);
        ctx.translate(dx, dy);
        if (facingLeft) ctx.scale(-1, 1);
        ctx.scale(1, wingFlap);
        if (demonImg && demonImg.naturalWidth > 0) {
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(demonImg, -size * 0.5, -size * 0.5, size, size);
        } else {
          // Silhouetted small winged demon fallback
          const wingAngle = Math.sin(time * 11.5 + ap.phase) * 0.32;
          ctx.fillStyle = 'rgba(32, 10, 18, 0.9)';
          // Left & right bat-like wings
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-16, -8 + wingAngle * 14);
          ctx.lineTo(-12, 4 + wingAngle * 8);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(16, -8 + wingAngle * 14);
          ctx.lineTo(12, 4 + wingAngle * 8);
          ctx.closePath();
          ctx.fill();
          // Small horned body & ember eyes
          ctx.beginPath();
          ctx.ellipse(0, 0, 6.5, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(242, 62, 72, 0.9)';
          ctx.fillRect(-3, -3, 2, 2);
          ctx.fillRect(1, -3, 2, 2);
        }
      }
      ctx.restore();
    }
  }

  /**
   * Renders Brother Valdir using npcValdirBirraSheet (valdir_birra_celular_sheet.png) during his
   * preserved phone-slamming tantrum sequence, and npcValdirSheet (valdir_sheet.png) for walking,
   * idle, and church/square interactions — sharing exact adult scale & foot anchor so transitions
   * between normal movement and the phone tantrum are completely seamless.
   */
  private drawValdirSprite(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    time: number,
    npc?: NpcEntity
  ): void {
    const birraFrame = this.currentValdirAnim?.birraFrame ?? null;
    const footX = Math.round(x + 18);
    const footY = Math.round(y + 47);
    const drawSize = this.currentRenderIsIndoor ? 74 : 58;

    if (birraFrame !== null) {
      const birraImg = this.assets.getImage('npcValdirBirraSheet');
      if (birraImg && birraImg.naturalWidth > 0) {
        const frameIdx = Math.max(0, Math.min(3, Math.floor(birraFrame)));
        const frameW = Math.floor(birraImg.naturalWidth / 4) || 128;
        const frameH = birraImg.naturalHeight || 128;
        const shakeX =
          frameIdx === 1
            ? Math.round(Math.sin(time * 48) * 1.4)
            : frameIdx === 2
            ? Math.round(Math.sin(time * 60) * 2.0)
            : 0;
        const destH = drawSize;
        const destW = Math.round(destH * (frameW / Math.max(1, frameH)));
        const drawX = Math.round(footX + shakeX - destW * 0.5);
        const drawY = Math.round(footY - destH + 3);

        // Matching elliptical ground shadow aligned directly beneath Valdir's shoes
        ctx.fillStyle = 'rgba(20, 30, 42, 0.45)';
        ctx.beginPath();
        ctx.ellipse(
          footX + shakeX,
          footY,
          this.currentRenderIsIndoor ? 15 : 12.5,
          this.currentRenderIsIndoor ? 4.8 : 4.2,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();

        ctx.save();
        this.configureSpriteSmoothing(ctx, frameW, destW);
        ctx.drawImage(
          birraImg,
          frameIdx * frameW,
          0,
          frameW,
          frameH,
          drawX,
          drawY,
          destW,
          destH
        );
        ctx.restore();

        // Subtle extra cartoon anger steam wisps during Frame 3 (huff)
        if (frameIdx === 3 || this.currentValdirAnim?.huffSteam) {
          const puffPhase = (time * 2.4) % 1;
          const puffAlpha = Math.max(0, 0.72 * (1 - puffPhase));
          const headY = footY - (this.currentRenderIsIndoor ? 58 : 46);
          ctx.save();
          ctx.fillStyle = `rgba(245, 240, 232, ${puffAlpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(footX - 10, headY - puffPhase * 14, 3.2 + puffPhase * 2.4, 0, Math.PI * 2);
          ctx.arc(footX + 10, headY + 2 - ((puffPhase + 0.5) % 1) * 14, 3.0 + puffPhase * 2.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }
    }

    // Standard walking / idle / church / square Valdir using unified valdir_sheet.png
    const drewSheet = this.drawNpcSheetSprite(
      ctx,
      'npcValdirSheet',
      'npcValdirSheet',
      x,
      y,
      time,
      x * 0.04,
      npc
    );

    if (!drewSheet) {
      ctx.fillStyle = 'rgba(20, 30, 42, 0.42)';
      ctx.beginPath();
      ctx.ellipse(footX, footY, 11, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Beige suit, cream shirt & maroon tie matching valdir_sheet.png & valdir_birra_celular_sheet.png
      ctx.fillStyle = '#C4AE88';
      ctx.fillRect(footX - 8, footY - 26, 16, 18);
      ctx.fillStyle = '#5A4A38';
      ctx.fillRect(footX - 6, footY - 8, 12, 8);
      ctx.fillStyle = '#7C2A2E';
      ctx.fillRect(footX - 1.5, footY - 24, 3, 10);
      ctx.fillStyle = '#E6B792';
      ctx.fillRect(footX - 6, footY - 38, 12, 12);
      // Messy tousled dark brown hair
      ctx.fillStyle = '#3B281E';
      ctx.fillRect(footX - 7, footY - 41, 14, 6);
      ctx.fillRect(footX - 8, footY - 38, 3, 6);
      ctx.fillRect(footX + 5, footY - 38, 3, 6);
      ctx.fillStyle = '#F5DA72';
      ctx.fillRect(footX + 6, footY - 22, 6, 8);
    }
  }

  /**
   * Renders player-built terracotta brick road/plaza tiles on the Farm with running-bond mortar joints
   * and subtle auto-joining outer border edges.
   */
  private drawFarmBrickRoads(
    ctx: CanvasRenderingContext2D,
    brickTiles: Array<{ col: number; row: number }>
  ): void {
    const T = WORLD.TILE_SIZE;
    const tileSet = new Set<string>();
    for (const bt of brickTiles) {
      tileSet.add(`${bt.col},${bt.row}`);
    }

    ctx.save();
    for (const bt of brickTiles) {
      const x = bt.col * T;
      const y = bt.row * T;
      if (
        x + T < this.camX - 16 ||
        x > this.camX + this.viewW + 16 ||
        y + T < this.camY - 16 ||
        y > this.camY + this.viewH + 16
      ) {
        continue;
      }

      // Warm dark mortar bed
      ctx.fillStyle = '#4B332A';
      ctx.fillRect(x, y, T, T);

      // 4 courses of staggered running-bond clay bricks (8px high each)
      for (let rowIdx = 0; rowIdx < 4; rowIdx++) {
        const by = y + rowIdx * 8 + 1;
        const offset = rowIdx % 2 === 0 ? 0 : 8;
        const segments =
          offset === 0
            ? [
                { bx: x + 1, bw: 14 },
                { bx: x + 17, bw: 14 },
              ]
            : [
                { bx: x + 1, bw: 6 },
                { bx: x + 9, bw: 14 },
                { bx: x + 25, bw: 6 },
              ];
        for (let si = 0; si < segments.length; si++) {
          const seg = segments[si];
          const shadeHash = (bt.col * 7 + bt.row * 13 + rowIdx * 3 + si * 5) % 3;
          ctx.fillStyle =
            shadeHash === 0 ? '#B55239' : shadeHash === 1 ? '#A74630' : '#C25E42';
          ctx.fillRect(seg.bx, by, seg.bw, 6);
          // Top sunlit brick bevel
          ctx.fillStyle = shadeHash === 2 ? '#DA7C5D' : '#CC6E50';
          ctx.fillRect(seg.bx, by, seg.bw, 1);
          // Bottom subtle shadow
          ctx.fillStyle = '#7E3222';
          ctx.fillRect(seg.bx, by + 5, seg.bw, 1);
        }
      }

      // Clean stone curb edge only on exposed borders (seamless road junctions!)
      ctx.fillStyle = 'rgba(28, 19, 16, 0.55)';
      if (!tileSet.has(`${bt.col},${bt.row - 1}`)) ctx.fillRect(x, y, T, 2);
      if (!tileSet.has(`${bt.col},${bt.row + 1}`)) ctx.fillRect(x, y + T - 2, T, 2);
      if (!tileSet.has(`${bt.col - 1},${bt.row}`)) ctx.fillRect(x, y, 2, T);
      if (!tileSet.has(`${bt.col + 1},${bt.row}`)) ctx.fillRect(x + T - 2, y, 2, T);
    }
    ctx.restore();
  }

  /**
   * Renders player-planted green grass tiles on the Farm by reusing the EXACT same
   * `drawGrassTile` green tile renderer used across the world map.
   */
  private drawFarmPlantedGrass(
    ctx: CanvasRenderingContext2D,
    map: GameMap,
    grassTiles: Array<{ col: number; row: number }>
  ): void {
    const T = WORLD.TILE_SIZE;
    ctx.save();
    for (const gt of grassTiles) {
      const x = gt.col * T;
      const y = gt.row * T;
      if (
        x + T < this.camX - 16 ||
        x > this.camX + this.viewW + 16 ||
        y + T < this.camY - 16 ||
        y > this.camY + this.viewH + 16
      ) {
        continue;
      }
      const seed = map.tileSeeds[gt.row]?.[gt.col] ?? ((gt.col * 31 + gt.row * 17) & 0xff);
      this.drawGrassTile(ctx, x, y, seed, false, map, gt.col, gt.row);
    }
    ctx.restore();
  }

  /**
   * Renders the Builder Mode 32x32 ghost preview ahead of the player on the Farm
   * (supports both Brick Road paving and Plant Grass turf).
   */
  private drawBuilderTilePreview(
    ctx: CanvasRenderingContext2D,
    preview: {
      col: number;
      row: number;
      tool: 'brick' | 'grass';
      exists: boolean;
      valid: boolean;
      hasBricks: boolean;
    },
    time: number
  ): void {
    const T = WORLD.TILE_SIZE;
    const x = preview.col * T;
    const y = preview.row * T;
    const pulse = 0.55 + 0.3 * Math.sin(time * 6.5);
    ctx.save();
    if (preview.tool === 'grass') {
      if (preview.exists) {
        // Hovering over already-planted grass -> amber revert highlight
        ctx.fillStyle = `rgba(242, 201, 76, ${(0.22 * pulse).toFixed(2)})`;
        ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
        ctx.strokeStyle = '#F2C94C';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
      } else if (preview.valid) {
        // Valid open tile (including soil/dirt or brick to revert) -> lush green turf ghost
        ctx.fillStyle = `rgba(82, 184, 102, ${(0.36 * pulse).toFixed(2)})`;
        ctx.fillRect(x + 2, y + 2, T - 4, T - 4);
        ctx.strokeStyle = '#7CE8A5';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
      } else {
        ctx.fillStyle = `rgba(224, 92, 92, ${(0.2 * pulse).toFixed(2)})`;
        ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
        ctx.strokeStyle = '#E85C5C';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
      }
      ctx.restore();
      return;
    }

    if (preview.exists) {
      // Hovering over an existing brick -> amber recover/remove highlight
      ctx.fillStyle = `rgba(242, 201, 76, ${(0.22 * pulse).toFixed(2)})`;
      ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
      ctx.strokeStyle = '#F2C94C';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
    } else if (preview.valid && preview.hasBricks) {
      // Valid empty space with bricks in bag -> translucent brick ghost + emerald border
      ctx.fillStyle = `rgba(194, 94, 66, ${(0.34 * pulse).toFixed(2)})`;
      ctx.fillRect(x + 2, y + 2, T - 4, T - 4);
      ctx.strokeStyle = '#3FE0A0';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
    } else {
      // Blocked or out of bricks -> soft crimson outline
      ctx.fillStyle = `rgba(224, 92, 92, ${(0.2 * pulse).toFixed(2)})`;
      ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
      ctx.strokeStyle = '#E85C5C';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
    }
    ctx.restore();
  }

  /**
   * Renders an unmistakable pulsing amber/crimson warning frame on a crop tile armed for uprooting.
   */
  private drawPendingUprootHighlight(
    ctx: CanvasRenderingContext2D,
    col: number,
    row: number,
    time: number
  ): void {
    const T = WORLD.TILE_SIZE;
    const x = col * T;
    const y = row * T;
    const pulse = 0.65 + 0.35 * Math.sin(time * 10);
    ctx.save();
    ctx.fillStyle = `rgba(232, 92, 92, ${(0.28 * pulse).toFixed(2)})`;
    ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
    ctx.strokeStyle = '#F2C94C';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
    ctx.restore();
  }

  /**
   * Renders a compact HD digital countdown clock (`MM:SS` + speed multiplier e.g. `0.5x` / `0.25x`)
   * directly above the player's head while the Time-Warp Potion is active.
   */
  private drawPlayerTimeWarpClock(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    remainingSec: number,
    scale: number,
    time: number
  ): void {
    const totalSec = Math.max(0, Math.ceil(remainingSec));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const multStr =
      scale >= 0.5
        ? '0.5x'
        : scale >= 0.25
        ? '0.25x'
        : scale >= 0.125
        ? '0.125x'
        : `${Number(scale.toFixed(3))}x`;

    const s = Math.max(1, this.renderScale * 0.56);
    const fontSize = Math.max(11, Math.round(12 * s));
    const multFontSize = Math.max(10, Math.round(10.5 * s));
    const padX = Math.round(8 * s);
    const iconW = Math.round(13 * s);
    const gap = Math.round(5 * s);

    ctx.save();
    ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    const timeWidth = ctx.measureText(timeStr).width;
    ctx.font = `700 ${multFontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    const multWidth = ctx.measureText(multStr).width;

    const boxW = Math.ceil(padX * 2 + iconW + gap + timeWidth + gap + multWidth);
    const boxH = Math.ceil(22 * s);
    const left = Math.round(centerX - boxW * 0.5);
    const top = Math.round(centerY - boxH * 0.5);

    const lowWarning = totalSec <= 15;
    const pulse = 0.72 + 0.28 * Math.sin(time * (lowWarning ? 10 : 4.2));

    // Soft arcane glow behind digital badge
    ctx.shadowColor = lowWarning ? 'rgba(242, 201, 76, 0.75)' : 'rgba(104, 232, 255, 0.65)';
    ctx.shadowBlur = Math.round(8 * s * pulse);

    // Compact rounded dark-glass housing
    const r = Math.round(5 * s);
    ctx.fillStyle = 'rgba(14, 24, 38, 0.92)';
    ctx.beginPath();
    ctx.roundRect(left, top, boxW, boxH, r);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = lowWarning ? '#F2C94C' : '#68E8FF';
    ctx.lineWidth = Math.max(1.2, 1.4 * s);
    ctx.stroke();

    // Mini animated clock dial icon on left
    const iconCx = left + padX + iconW * 0.45;
    const iconCy = top + boxH * 0.5;
    const iconR = Math.round(5 * s);
    ctx.strokeStyle = '#9BF6FF';
    ctx.lineWidth = Math.max(1.2, 1.3 * s);
    ctx.beginPath();
    ctx.arc(iconCx, iconCy, iconR, 0, Math.PI * 2);
    ctx.stroke();
    // Sweeping hand slowed down visually
    const handAngle = -Math.PI * 0.5 + time * Math.max(0.35, scale * 3.0);
    ctx.beginPath();
    ctx.moveTo(iconCx, iconCy);
    ctx.lineTo(iconCx + Math.cos(handAngle) * (iconR * 0.72), iconCy + Math.sin(handAngle) * (iconR * 0.72));
    ctx.stroke();

    // Crisp digital countdown MM:SS
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const textX = left + padX + iconW + gap;
    ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    ctx.fillStyle = lowWarning ? '#FFE082' : '#9BF6FF';
    ctx.fillText(timeStr, textX, iconCy + 0.5);

    // Multiplier tag (0.5x, 0.25x, 0.125x...)
    ctx.font = `700 ${multFontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    ctx.fillStyle = '#F2C94C';
    ctx.fillText(multStr, textX + timeWidth + gap, iconCy + 0.5);

    ctx.restore();
  }
}


