import { DEFAULT_APPEARANCE, PlayerAppearance } from '../characterCreator';
import { getRagnarokAnchors } from '../playerCustomizer';
import { Direction, PLAYER_CONFIG, Rect, WORLD } from './config';
import { InputState } from './input';

export type PlayerActionTool =
  | 'hoe'
  | 'watering_can'
  | 'axe'
  | 'iron_pickaxe'
  | 'rusty_sword'
  | 'fishing_rod'
  | 'unarmed';

export type GroundSurfaceKind = 'grass' | 'soil' | 'stone' | 'wood' | 'sand';

export interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export class Player {
  /** Center-bottom world anchor (feet position) */
  public x: number;
  public y: number;
  public readonly spriteWidth = PLAYER_CONFIG.SPRITE_WIDTH;
  public readonly spriteHeight = PLAYER_CONFIG.SPRITE_HEIGHT;
  public readonly hitboxWidth = PLAYER_CONFIG.HITBOX_WIDTH;
  public readonly hitboxHeight = PLAYER_CONFIG.HITBOX_HEIGHT;

  public facing: Direction = 'south';
  public isMoving = false;
  public isSprinting = false;
  public animTime = 0;
  public animFrame = 0;
  /** Organic walk cycle phase (radians), advancing proportionally to actual movement speed */
  public walkTimer = 0;
  public currentSpeed = 0;

  /** Active tool / combat swing animation state */
  public actionTool: PlayerActionTool | null = null;
  public actionTimer = 0;
  public actionDuration = 0.28;
  public actionFacing: Direction = 'south';
  public actionImpactX: number | null = null;
  public actionImpactY: number | null = null;
  private actionImpactSparked = false;

  public dustParticles: DustParticle[] = [];
  public appearance: PlayerAppearance = { ...DEFAULT_APPEARANCE };
  public isMountedOnHorse = false;
  public isSeatedOnBench = false;
  public seatedBenchId: string | null = null;
  public seatedBenchReturnX = 0;
  public seatedBenchReturnY = 0;
  public seatRestTimer = 0;
  /** Smooth 0..1 pose blend for sitting down / standing up */
  public sitBlend = 0;
  /** Smooth vertical parabolic arch offset (`-Math.sin(t * Math.PI) * 14`) when crossing curved wooden bridges */
  public bridgeArcOffsetY = 0;
  /** Continuous organic breathing phase for idle and seated poses */
  public idleBreathPhase = 0;

  private lastFootstepCount = 0;
  private waterDropCooldown = 0;
  private vx = 0;
  private vy = 0;

  constructor() {
    this.x = PLAYER_CONFIG.START_TILE_X * WORLD.TILE_SIZE;
    this.y = PLAYER_CONFIG.START_TILE_Y * WORLD.TILE_SIZE;
  }

  public reset(): void {
    this.x = PLAYER_CONFIG.START_TILE_X * WORLD.TILE_SIZE;
    this.y = PLAYER_CONFIG.START_TILE_Y * WORLD.TILE_SIZE;
    this.facing = 'south';
    this.isMoving = false;
    this.isSprinting = false;
    this.isMountedOnHorse = false;
    this.isSeatedOnBench = false;
    this.seatedBenchId = null;
    this.seatedBenchReturnX = 0;
    this.seatedBenchReturnY = 0;
    this.seatRestTimer = 0;
    this.sitBlend = 0;
    this.bridgeArcOffsetY = 0;
    this.idleBreathPhase = 0;
    this.animTime = 0;
    this.animFrame = 0;
    this.walkTimer = 0;
    this.currentSpeed = 0;
    this.actionTool = null;
    this.actionTimer = 0;
    this.actionImpactX = null;
    this.actionImpactY = null;
    this.actionImpactSparked = false;
    this.lastFootstepCount = 0;
    this.waterDropCooldown = 0;
    this.vx = 0;
    this.vy = 0;
    this.dustParticles = [];
  }

  public sitOnBench(
    benchId: string,
    seatX: number,
    seatY: number,
    standX: number,
    standY: number
  ): void {
    this.isSeatedOnBench = true;
    this.seatedBenchId = benchId;
    this.seatedBenchReturnX = standX;
    this.seatedBenchReturnY = standY;
    this.seatRestTimer = 0;
    this.sitBlend = 0.08;
    this.x = seatX;
    this.y = seatY;
    this.facing = 'south';
    this.isMoving = false;
    this.isSprinting = false;
    this.vx = 0;
    this.vy = 0;
    this.animFrame = 0;
    this.animTime = 0;
    this.currentSpeed = 0;
  }

  public standUpFromBench(): void {
    if (!this.isSeatedOnBench) return;
    this.isSeatedOnBench = false;
    this.seatedBenchId = null;
    this.seatRestTimer = 0;
    this.sitBlend = 0.65;
    this.x = this.seatedBenchReturnX;
    this.y = this.seatedBenchReturnY;
    this.vx = 0;
    this.vy = 0;
  }

  public setAppearance(next: PlayerAppearance): void {
    this.appearance = { ...next };
  }

  /**
   * Immediately cancels any active tool/weapon swing so switching hotbar slots never leaves a sword lingering in hand.
   */
  public cancelAction(): void {
    this.actionTool = null;
    this.actionTimer = 0;
    this.actionImpactX = null;
    this.actionImpactY = null;
    this.actionImpactSparked = false;
  }

  /**
   * Triggers a smooth anticipation -> impact -> return directional tool/combat swing
   * with target-aligned dust/sparks at the peak impact point.
   */
  public triggerAction(
    tool: PlayerActionTool,
    impactX?: number,
    impactY?: number
  ): void {
    this.actionTool = tool;
    this.actionDuration =
      tool === 'watering_can'
        ? 0.36
        : tool === 'fishing_rod'
        ? 0.32
        : tool === 'unarmed'
        ? 0.2
        : 0.3;
    this.actionTimer = this.actionDuration;
    this.actionFacing = this.facing;
    this.waterDropCooldown = 0;

    const dirVec = this.getDirectionVector(this.facing);
    const fx = impactX ?? this.x + dirVec.x * (tool === 'unarmed' ? 16 : 24);
    const fy = impactY ?? this.y - 6 + dirVec.y * (tool === 'unarmed' ? 14 : 20);
    this.actionImpactX = fx;
    this.actionImpactY = fy;
    this.actionImpactSparked = false;

    if (tool === 'watering_can' || tool === 'fishing_rod' || tool === 'unarmed') {
      this.spawnToolImpactParticles(tool, fx, fy);
      this.actionImpactSparked = true;
    }
  }

  private spawnToolImpactParticles(tool: PlayerActionTool, fx: number, fy: number): void {
    if (tool === 'hoe') {
      // Earth clods (#4A3528, #604534) & cream soil dust (#EFE4CE)
      this.spawnActionBurst(fx, fy, ['#4A3528', '#604534', '#EFE4CE'], 9, 44, 150);
    } else if (tool === 'axe') {
      // Crisp timber splinters & oak/pine leaf flecks
      this.spawnActionBurst(fx, fy - 6, ['#755640', '#D9B45B', '#3E6B48', '#EFE4CE'], 10, 52, 135);
    } else if (tool === 'watering_can') {
      // Sparkling blue water droplets falling onto the target tile
      this.spawnActionBurst(fx, fy - 6, ['#6CCFF6', '#A8E8FF', '#3A9BD5'], 8, 28, 120);
    } else if (tool === 'iron_pickaxe') {
      // Stone chips & golden metallic sparks
      this.spawnActionBurst(fx, fy - 4, ['#D9B45B', '#FFF0B8', '#7F8898'], 10, 56, 130);
    } else if (tool === 'rusty_sword') {
      // Crisp moonlight & emerald combat sparks along the slash direction
      this.spawnActionBurst(fx, fy - 6, ['#FFF0B8', '#3FE0A0', '#D9B45B'], 9, 64, 70);
    } else if (tool === 'fishing_rod') {
      // Mist & water cast flecks
      this.spawnActionBurst(fx, fy - 8, ['#A8E8FF', '#EFE4CE', '#3FE0A0'], 6, 36, 95);
    } else if (tool === 'unarmed') {
      // Discreet short-range unarmed impact puff
      this.spawnActionBurst(fx, fy - 6, ['#EFE4CE', '#D6C7B2'], 4, 28, 60);
    }
  }

  /** Normalized progress 0..1 of the current tool/combat swing (or 0 if inactive) */
  public getActionProgress(): number {
    if (!this.actionTool || this.actionTimer <= 0 || this.actionDuration <= 0) return 0;
    return Math.max(0, Math.min(1, 1 - this.actionTimer / this.actionDuration));
  }

  /** Smooth 3-phase anticipation -> impact -> return body lunge during tool / combat action */
  public getActionLunge(): { x: number; y: number } {
    if (!this.actionTool || this.actionTimer <= 0) return { x: 0, y: 0 };
    const p = this.getActionProgress();
    let impulse = 0;
    if (p < 0.24) {
      // Anticipation pullback before strike
      const t = p / 0.24;
      impulse = -0.32 * Math.sin(t * Math.PI * 0.5);
    } else if (p < 0.54) {
      // Snappy forward strike into peak impact
      const t = (p - 0.24) / 0.3;
      const eased = 1 - Math.pow(1 - t, 2.6);
      impulse = -0.32 + 1.32 * eased;
    } else {
      // Smooth ease-out return to idle stance
      const t = (p - 0.54) / 0.46;
      const eased = 1 - Math.pow(1 - t, 2.2);
      impulse = 1.0 * (1 - eased);
    }
    const dist =
      this.actionTool === 'rusty_sword'
        ? 5.2
        : this.actionTool === 'watering_can'
        ? 2.2
        : this.actionTool === 'unarmed'
        ? 3.0
        : 3.8;
    const vec = this.getDirectionVector(this.actionFacing);
    return {
      x: vec.x * impulse * dist,
      y: vec.y * impulse * dist,
    };
  }

  public getDirectionVector(dir: Direction): { x: number; y: number } {
    switch (dir) {
      case 'north':
        return { x: 0, y: -1 };
      case 'south':
        return { x: 0, y: 1 };
      case 'east':
        return { x: 1, y: 0 };
      case 'west':
        return { x: -1, y: 0 };
    }
  }

  public getHitbox(cx = this.x, cy = this.y): Rect {
    return {
      x: cx - this.hitboxWidth * 0.5,
      y: cy - this.hitboxHeight,
      w: this.hitboxWidth,
      h: this.hitboxHeight,
    };
  }

  private overlaps(a: Rect, b: Rect): boolean {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  private spawnActionBurst(
    x: number,
    y: number,
    colors: string[],
    count: number,
    spreadSpeed: number,
    gravity: number
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.75) * spreadSpeed;
      const maxLife = 0.24 + Math.random() * 0.22;
      this.dustParticles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd * 0.65 - (22 + Math.random() * 24),
        gravity,
        life: maxLife,
        maxLife,
        size: Math.random() > 0.45 ? 3 : 2,
        color: colors[i % colors.length],
      });
    }
  }

  private spawnFootstepParticles(
    moveX: number,
    moveY: number,
    surface: GroundSurfaceKind,
    sprinting: boolean
  ): void {
    const palette: Record<GroundSurfaceKind, string[]> = {
      grass: ['#EFE4CE', '#4C7E56', '#3E6B48'],
      soil: ['#4A3528', '#604534', '#EFE4CE'],
      stone: ['#EFE4CE', '#8A94A6', '#5B6475'],
      wood: ['#EFE4CE', '#755640', '#D9B45B'],
      sand: ['#EFE4CE', '#E8C98F', '#A89472'],
    };
    const colors = palette[surface];
    const count = sprinting ? 3 : 1;

    for (let i = 0; i < count; i++) {
      const maxLife = sprinting ? 0.34 + Math.random() * 0.14 : 0.28 + Math.random() * 0.1;
      this.dustParticles.push({
        x: this.x + (Math.random() - 0.5) * 9,
        y: this.y - 1 + this.bridgeArcOffsetY + (Math.random() - 0.5) * 2,
        vx: -moveX * (sprinting ? 18 : 10) + (Math.random() - 0.5) * 14,
        vy: -moveY * 8 - (10 + Math.random() * (sprinting ? 14 : 8)),
        gravity: 46,
        life: maxLife,
        maxLife,
        size: sprinting && i === 0 ? 3 : 2,
        color: colors[(i + Math.floor(Math.random() * colors.length)) % colors.length],
      });
    }
  }

  public update(
    dt: number,
    input: InputState,
    colliders: Rect[],
    speedMultiplier = 1,
    groundSurface: GroundSurfaceKind = 'grass',
    bridgeZones: Rect[] = []
  ): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.05);
    this.idleBreathPhase = (this.idleBreathPhase + safeDt * 2.4) % (Math.PI * 2);

    // Smooth pose transition blend (sit/stand) eliminating abrupt cuts
    const poseLerp = 1 - Math.exp(-10 * safeDt);
    const targetSit = this.isSeatedOnBench ? 1 : 0;
    this.sitBlend += (targetSit - this.sitBlend) * poseLerp;
    if (Math.abs(this.sitBlend - targetSit) < 0.005) this.sitBlend = targetSit;

    // Advance active tool / combat swing timer, trigger peak-impact sparks, & pour watering droplets
    if (this.actionTimer > 0) {
      this.actionTimer = Math.max(0, this.actionTimer - safeDt);
      const actionProg = this.getActionProgress();
      if (
        !this.actionImpactSparked &&
        this.actionTool &&
        actionProg >= 0.42 &&
        this.actionImpactX !== null &&
        this.actionImpactY !== null
      ) {
        this.spawnToolImpactParticles(this.actionTool, this.actionImpactX, this.actionImpactY);
        this.actionImpactSparked = true;
      }
      if (this.actionTool === 'watering_can') {
        this.waterDropCooldown -= safeDt;
        if (this.waterDropCooldown <= 0) {
          this.waterDropCooldown = 0.045;
          const vec = this.getDirectionVector(this.actionFacing);
          const wx = this.x + vec.x * 22 + (Math.random() - 0.5) * 8;
          const wy = this.y - 14 + vec.y * 14;
          this.dustParticles.push({
            x: wx,
            y: wy,
            vx: vec.x * 16 + (Math.random() - 0.5) * 12,
            vy: -4 + Math.random() * 12,
            gravity: 165,
            life: 0.26,
            maxLife: 0.26,
            size: 2,
            color: Math.random() > 0.4 ? '#6CCFF6' : '#B8ECFF',
          });
        }
      }
      if (this.actionTimer <= 0) {
        this.actionTool = null;
        this.actionImpactX = null;
        this.actionImpactY = null;
        this.actionImpactSparked = false;
      }
    }

    const { moveX, moveY, isSprinting } = input;
    const inputMag = Math.hypot(moveX, moveY);
    const hasInput = inputMag > 0.01;

    // While seated on a bench, stay neatly perched facing south; any directional input stands up smoothly
    if (this.isSeatedOnBench) {
      this.seatRestTimer += safeDt;
      if (hasInput) {
        this.standUpFromBench();
      } else {
        this.facing = 'south';
        this.isMoving = false;
        this.isSprinting = false;
        this.animFrame = 0;
        this.currentSpeed = 0;
        for (let i = this.dustParticles.length - 1; i >= 0; i--) {
          const p = this.dustParticles[i];
          p.vy += p.gravity * safeDt;
          p.x += p.vx * safeDt;
          p.y += p.vy * safeDt;
          p.life -= safeDt;
          if (p.life <= 0) this.dustParticles.splice(i, 1);
        }
        return;
      }
    }

    if (hasInput) {
      // Update cardinal facing direction based on dominant movement axis
      if (Math.abs(moveX) > Math.abs(moveY)) {
        this.facing = moveX > 0 ? 'east' : 'west';
      } else {
        this.facing = moveY > 0 ? 'south' : 'north';
      }
    }

    const baseSpeed = hasInput && isSprinting ? PLAYER_CONFIG.SPRINT_SPEED : PLAYER_CONFIG.WALK_SPEED;
    const targetSpeed = baseSpeed * speedMultiplier;
    const targetVx = hasInput ? moveX * targetSpeed : 0;
    const targetVy = hasInput ? moveY * targetSpeed : 0;

    // Subtle acceleration/deceleration exponential smoothing for ultra-fluid 60 FPS motion
    const smoothRate = hasInput ? 22 : 26;
    const blend = 1 - Math.exp(-smoothRate * safeDt);
    this.vx += (targetVx - this.vx) * blend;
    this.vy += (targetVy - this.vy) * blend;

    if (!hasInput && Math.hypot(this.vx, this.vy) < 4) {
      this.vx = 0;
      this.vy = 0;
    }

    const velMag = Math.hypot(this.vx, this.vy);
    const moving = velMag > 3;
    this.isMoving = moving;
    this.isSprinting = moving && hasInput && isSprinting;

    if (moving) {
      const dx = this.vx * safeDt;
      const dy = this.vy * safeDt;

      const prevX = this.x;
      const prevY = this.y;

      // Axis-separated AABB movement & smooth wall sliding (X first, then Y)
      this.moveAxisX(dx, colliders);
      if (Math.abs(this.x - prevX) < Math.abs(dx) * 0.25 && Math.abs(dx) > 0.05) {
        this.vx = 0;
      }
      this.moveAxisY(dy, colliders);
      if (Math.abs(this.y - prevY) < Math.abs(dy) * 0.25 && Math.abs(dy) > 0.05) {
        this.vy = 0;
      }

      const actualDist = Math.hypot(this.x - prevX, this.y - prevY);
      const effectiveSpeed = safeDt > 0.0001 ? actualDist / safeDt : velMag;
      this.currentSpeed = effectiveSpeed;

      // Advance walkTimer for sprint footstep cadence
      const walkRate = Math.max(4.5, (effectiveSpeed / PLAYER_CONFIG.WALK_SPEED) * 10.6);
      this.walkTimer += safeDt * walkRate;

      // Speed-synced 4x4 spritesheet cadence (~5.2 FPS walking or anchors.json walkAnimRate, smooth sprinting)
      const speedRatio = Math.max(0.7, Math.min(1.42, effectiveSpeed / PLAYER_CONFIG.WALK_SPEED));
      const baseWalkRate = getRagnarokAnchors().walkAnimRate ?? 5.2;
      const animRate = baseWalkRate * speedRatio;
      this.animTime += safeDt * animRate;
      this.animFrame = ((Math.floor(this.animTime) % 4) + 4) % 4;

      // Spawn discrete footstep dust particles while sprinting
      const stepCount = Math.floor(this.walkTimer / Math.PI);
      if (stepCount > this.lastFootstepCount) {
        this.lastFootstepCount = stepCount;
        if (this.isSprinting && actualDist > 0.15) {
          this.spawnFootstepParticles(moveX, moveY, groundSurface, true);
        }
      }
    } else {
      this.currentSpeed = 0;
      this.walkTimer = 0;
      this.lastFootstepCount = 0;
      this.animTime = 0;
      this.animFrame = 0;
    }

    // Curved Wooden Bridge Parabolic Arch & Handrail Deck Alignment (`rio_ponte_madeira.png`)
    let nextBridgeArcY = 0;
    for (const b of bridgeZones) {
      if (this.x >= b.x && this.x <= b.x + b.w && this.y >= b.y - 18 && this.y <= b.y + b.h + 18) {
        const t = Math.max(0, Math.min(1, (this.x - b.x) / Math.max(1, b.w)));
        nextBridgeArcY = -Math.sin(t * Math.PI) * 14;
        // Keep player strictly within the wooden bridge plank corridor between the arched handrails
        if (this.x > b.x + 6 && this.x < b.x + b.w - 6) {
          const minDeckY = b.y + 12;
          const maxDeckY = b.y + b.h - 4;
          if (this.y < minDeckY) {
            this.y = minDeckY;
            this.vy = Math.max(0, this.vy);
          } else if (this.y > maxDeckY) {
            this.y = maxDeckY;
            this.vy = Math.min(0, this.vy);
          }
        }
        break;
      }
    }
    this.bridgeArcOffsetY = nextBridgeArcY;

    // Update footstep & tool impact particles
    for (let i = this.dustParticles.length - 1; i >= 0; i--) {
      const p = this.dustParticles[i];
      p.vy += p.gravity * safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.life -= safeDt;
      if (p.life <= 0) {
        this.dustParticles.splice(i, 1);
      }
    }
  }

  private moveAxisX(dx: number, colliders: Rect[]): void {
    if (dx === 0) return;
    this.x += dx;
    const box = this.getHitbox();

    for (const col of colliders) {
      if (this.overlaps(box, col)) {
        if (dx > 0) {
          this.x = col.x - this.hitboxWidth * 0.5;
        } else {
          this.x = col.x + col.w + this.hitboxWidth * 0.5;
        }
        box.x = this.x - this.hitboxWidth * 0.5;
      }
    }
  }

  private moveAxisY(dy: number, colliders: Rect[]): void {
    if (dy === 0) return;
    this.y += dy;
    const box = this.getHitbox();

    for (const col of colliders) {
      if (this.overlaps(box, col)) {
        if (dy > 0) {
          this.y = col.y;
        } else {
          this.y = col.y + col.h + this.hitboxHeight;
        }
        box.y = this.y - this.hitboxHeight;
      }
    }
  }
}
