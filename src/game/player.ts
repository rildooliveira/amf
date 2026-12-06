import { DEFAULT_APPEARANCE, PlayerAppearance } from '../characterCreator';
import { Direction, PLAYER_CONFIG, Rect, WORLD } from './config';
import { InputState } from './input';

export interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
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
  public dustParticles: DustParticle[] = [];
  public appearance: PlayerAppearance = { ...DEFAULT_APPEARANCE };

  private dustCooldown = 0;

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
    this.animTime = 0;
    this.animFrame = 0;
    this.dustParticles = [];
  }

  public setAppearance(next: PlayerAppearance): void {
    this.appearance = { ...next };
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

  public update(
    dt: number,
    input: InputState,
    colliders: Rect[],
    speedMultiplier = 1
  ): void {
    const { moveX, moveY, isSprinting } = input;
    const moving = Math.hypot(moveX, moveY) > 0.01;
    this.isMoving = moving;
    this.isSprinting = moving && isSprinting;

    if (moving) {
      // Update cardinal facing direction based on dominant movement axis
      if (Math.abs(moveX) > Math.abs(moveY)) {
        this.facing = moveX > 0 ? 'east' : 'west';
      } else {
        this.facing = moveY > 0 ? 'south' : 'north';
      }

      const baseSpeed = this.isSprinting ? PLAYER_CONFIG.SPRINT_SPEED : PLAYER_CONFIG.WALK_SPEED;
      const speed = baseSpeed * speedMultiplier;
      const dx = moveX * speed * dt;
      const dy = moveY * speed * dt;

      // Axis-separated AABB movement & smooth sliding (X first, then Y)
      this.moveAxisX(dx, colliders);
      this.moveAxisY(dy, colliders);

      // Step animation timing
      const animRate = this.isSprinting ? 10.5 : 6.8;
      this.animTime += dt * animRate;
      this.animFrame = Math.floor(this.animTime) % 4;

      // Subtle sprint footstep dust
      this.dustCooldown -= dt;
      if (this.isSprinting && this.dustCooldown <= 0) {
        this.dustCooldown = 0.12;
        this.dustParticles.push({
          x: this.x + (Math.random() - 0.5) * 8,
          y: this.y - 1,
          vx: -moveX * 14 + (Math.random() - 0.5) * 8,
          vy: -moveY * 10 - 6,
          life: 0.36,
          maxLife: 0.36,
          size: Math.random() > 0.45 ? 3 : 2,
        });
      }
    } else {
      this.animTime += dt * 2.2;
      this.animFrame = 0;
      this.dustCooldown = 0;
    }

    // Update dust particles
    for (let i = this.dustParticles.length - 1; i >= 0; i--) {
      const p = this.dustParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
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
