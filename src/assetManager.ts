export type AssetCategory = 'sprites' | 'portraits' | 'tiles' | 'crops' | 'ui' | 'audio';

export interface AssetManifestEntry {
  path: string;
  category: AssetCategory;
  frameWidth?: number;
  frameHeight?: number;
}

/**
 * Central asset manifest for automatic loading from public/assets/...
 * Dropping any listed .png into public/assets/... automatically overrides
 * its procedural pixel-art fallback without changing code.
 */
export const ASSET_MANIFEST = {
  player: {
    path: '/assets/sprites/player.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  gideon: {
    path: '/assets/sprites/gideon.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  bartolomeu: {
    path: '/assets/sprites/bartolomeu.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  clara: {
    path: '/assets/sprites/clara.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  helena: {
    path: '/assets/sprites/helena.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  silas: {
    path: '/assets/sprites/silas.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  livia: {
    path: '/assets/sprites/livia.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  camila: {
    path: '/assets/sprites/camila.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  mateus: {
    path: '/assets/sprites/mateus.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  tenorio: {
    path: '/assets/sprites/tenorio.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  maria_helena: {
    path: '/assets/sprites/maria_helena.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  bruto: {
    path: '/assets/sprites/bruto.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  lucas: {
    path: '/assets/sprites/lucas.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  rafael: {
    path: '/assets/sprites/rafael.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  beatriz: {
    path: '/assets/sprites/beatriz.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  sofia: {
    path: '/assets/sprites/sofia.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  arthur: {
    path: '/assets/sprites/arthur.png',
    category: 'sprites',
    frameWidth: 32,
    frameHeight: 48,
  },
  house: {
    path: '/assets/tiles/house.png',
    category: 'tiles',
    frameWidth: 192,
    frameHeight: 150,
  },
  barn: {
    path: '/assets/tiles/barn.png',
    category: 'tiles',
    frameWidth: 160,
    frameHeight: 128,
  },
  farmTileset: {
    path: '/assets/tiles/farm_tileset.png',
    category: 'tiles',
    frameWidth: 32,
    frameHeight: 32,
  },
  townTileset: {
    path: '/assets/tiles/town_tileset.png',
    category: 'tiles',
    frameWidth: 32,
    frameHeight: 32,
  },
  cropMistTurnip: {
    path: '/assets/crops/nabo_da_bruma.png',
    category: 'crops',
    frameWidth: 32,
    frameHeight: 32,
  },
  cropGoldenWheat: {
    path: '/assets/crops/trigo_dourado.png',
    category: 'crops',
    frameWidth: 32,
    frameHeight: 32,
  },
  cropAshFennel: {
    path: '/assets/crops/erva_doce.png',
    category: 'crops',
    frameWidth: 32,
    frameHeight: 32,
  },
  cropWallStrawberry: {
    path: '/assets/crops/morango.png',
    category: 'crops',
    frameWidth: 32,
    frameHeight: 32,
  },
  logoPt: {
    path: '/assets/ui/logo_pt.png',
    category: 'ui',
  },
  logoEn: {
    path: '/assets/ui/logo_en.png',
    category: 'ui',
  },
  card02: {
    path: '/assets/ui/card_02.png',
    category: 'ui',
  },
  card03: {
    path: '/assets/ui/card_03.png',
    category: 'ui',
  },
  card04: {
    path: '/assets/ui/card_04.png',
    category: 'ui',
  },
  card05: {
    path: '/assets/ui/card_05.png',
    category: 'ui',
  },
  card08: {
    path: '/assets/ui/card_08.png',
    category: 'ui',
  },
  gideonNeutral: {
    path: '/assets/portraits/gideon_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  gideonSarcastic: {
    path: '/assets/portraits/gideon_sarcastic.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  gideonHappy: {
    path: '/assets/portraits/gideon_happy.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  gideonWorried: {
    path: '/assets/portraits/gideon_worried.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  gideonDark: {
    path: '/assets/portraits/gideon_dark.png',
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
  bartolomeuAngry: {
    path: '/assets/portraits/bartolomeu_angry.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  bartolomeuHappy: {
    path: '/assets/portraits/bartolomeu_happy.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  claraHappy: {
    path: '/assets/portraits/clara_happy.png',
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
  helenaHappy: {
    path: '/assets/portraits/helena_happy.png',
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
  silasHappy: {
    path: '/assets/portraits/silas_happy.png',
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
  liviaHappy: {
    path: '/assets/portraits/livia_happy.png',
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
  camilaHappy: {
    path: '/assets/portraits/camila_happy.png',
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
  mateusHappy: {
    path: '/assets/portraits/mateus_happy.png',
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
  tenorioHappy: {
    path: '/assets/portraits/tenorio_happy.png',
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
  mariaHelenaHappy: {
    path: '/assets/portraits/maria_helena_happy.png',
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
  brutoHappy: {
    path: '/assets/portraits/bruto_happy.png',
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
  lucasHappy: {
    path: '/assets/portraits/lucas_happy.png',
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
  rafaelHappy: {
    path: '/assets/portraits/rafael_happy.png',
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
  beatrizHappy: {
    path: '/assets/portraits/beatriz_happy.png',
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
  sofiaHappy: {
    path: '/assets/portraits/sofia_happy.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  arthurNeutral: {
    path: '/assets/portraits/arthur_neutral.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  arthurHappy: {
    path: '/assets/portraits/arthur_happy.png',
    category: 'portraits',
    frameWidth: 128,
    frameHeight: 128,
  },
  cropEternalPactFlower: {
    path: '/assets/crops/flor_pacto_eterno.png',
    category: 'crops',
    frameWidth: 32,
    frameHeight: 32,
  },
  card06: {
    path: '/assets/ui/card_06.png',
    category: 'ui',
    frameWidth: 128,
    frameHeight: 168,
  },
  card07: {
    path: '/assets/ui/card_07.png',
    category: 'ui',
    frameWidth: 128,
    frameHeight: 168,
  },
  card09: {
    path: '/assets/ui/card_09.png',
    category: 'ui',
    frameWidth: 128,
    frameHeight: 168,
  },
  card10: {
    path: '/assets/ui/card_10.png',
    category: 'ui',
    frameWidth: 128,
    frameHeight: 168,
  },
  card11: {
    path: '/assets/ui/card_11.png',
    category: 'ui',
    frameWidth: 128,
    frameHeight: 168,
  },
  card12: {
    path: '/assets/ui/card_12.png',
    category: 'ui',
    frameWidth: 128,
    frameHeight: 168,
  },
} as const satisfies Record<string, AssetManifestEntry>;

export type AssetKey = keyof typeof ASSET_MANIFEST;

export interface AssetStats {
  loaded: number;
  total: number;
  ready: boolean;
}

type AssetListener = (stats: AssetStats, loadedKey?: AssetKey) => void;

export class AssetManager {
  private images = new Map<AssetKey, HTMLImageElement | null>();
  private objectUrls = new Map<AssetKey, string>();
  private listeners = new Set<AssetListener>();
  private ready = false;
  private destroyed = false;

  constructor() {
    const keys = Object.keys(ASSET_MANIFEST) as AssetKey[];
    for (const key of keys) {
      this.images.set(key, null);
    }
  }

  /**
   * Attempts to load every asset declared in ASSET_MANIFEST from /assets/...
   * Missing files (404 or SPA HTML fallback) fail silently and resolve to null,
   * allowing the renderer to draw procedural fallbacks seamlessly.
   */
  public async loadAll(): Promise<AssetStats> {
    const keys = Object.keys(ASSET_MANIFEST) as AssetKey[];
    await Promise.all(keys.map((key) => this.loadAsset(key)));
    this.ready = true;
    const stats = this.getStats();
    this.notify(stats);
    return stats;
  }

  private async loadAsset(key: AssetKey): Promise<HTMLImageElement | null> {
    const entry = ASSET_MANIFEST[key];

    try {
      const response = await fetch(entry.path, { cache: 'no-cache' });
      if (!response.ok) {
        this.images.set(key, null);
        return null;
      }

      // Guard against Vite SPA fallback returning index.html (200 text/html) for missing assets
      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.toLowerCase().startsWith('image/')) {
        this.images.set(key, null);
        return null;
      }

      const blob = await response.blob();
      if (this.destroyed || blob.size === 0) {
        return null;
      }

      const objectUrl = URL.createObjectURL(blob);
      const img = await this.decodeImage(objectUrl);

      if (this.destroyed || !img || img.naturalWidth === 0 || img.naturalHeight === 0) {
        URL.revokeObjectURL(objectUrl);
        this.images.set(key, null);
        return null;
      }

      // Clean up any previous URL for this key
      const prevUrl = this.objectUrls.get(key);
      if (prevUrl) {
        URL.revokeObjectURL(prevUrl);
      }

      this.objectUrls.set(key, objectUrl);
      this.images.set(key, img);
      this.notify(this.getStats(), key);
      return img;
    } catch {
      // Silent fallback on network/404/decode errors
      this.images.set(key, null);
      return null;
    }
  }

  private decodeImage(src: string): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  public getImage(key: AssetKey): HTMLImageElement | null {
    return this.images.get(key) ?? null;
  }

  public getImageUrl(key: AssetKey): string | null {
    return this.objectUrls.get(key) ?? null;
  }

  public has(key: AssetKey): boolean {
    return this.images.get(key) !== null;
  }

  public getStats(): AssetStats {
    const total = this.images.size;
    let loaded = 0;
    this.images.forEach((img) => {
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
   * Draws an image with guaranteed pixel-perfect crispness (imageSmoothingEnabled = false)
   * and integer coordinates.
   */
  public static drawCrisp(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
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
    this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
    this.objectUrls.clear();
    this.images.clear();
    this.listeners.clear();
  }
}
