export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type DayPhase = 'morning' | 'afternoon' | 'twilight' | 'night';

export const SEASONS_ORDER: readonly SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];
export const DAYS_PER_SEASON = 28;

export const TIME_CONSTANTS = {
  START_MINUTES: 6 * 60, // 06:00
  END_MINUTES: 24 * 60, // 00:00 (midnight auto-faint & Clinic rescue)
  LANTERN_START_MINUTES: 18 * 60 + 30, // 18:30 (protagonist lantern auto-lights)
  NIGHT_CARD_START_MINUTES: 20 * 60, // 20:00 (Card #02 nocturnal window begins)
  MINUTES_PER_TICK: 10,
  REAL_SECONDS_PER_TICK: 3.0, // +10 in-game minutes every ~3 real seconds
  DEBUG_SKIP_MINUTES: 120, // [T] accelerates clock by +2 hours
} as const;

export interface TimeSnapshot {
  minutes: number;
  formattedTime: string;
  day: number; // 1..28
  season: SeasonId;
  year: number;
  weekdayIndex: number; // 0 (Mon/Seg) .. 6 (Sun/Dom)
  phase: DayPhase;
  lanternActive: boolean;
  nightCardWindow: boolean;
}

export class TimeManager {
  private minutes: number = TIME_CONSTANTS.START_MINUTES;
  private accumulator = 0;
  private day = 1;
  private seasonIndex = 0;
  private year = 1;
  private totalDaysElapsed = 0;

  public reset(): void {
    this.minutes = TIME_CONSTANTS.START_MINUTES;
    this.accumulator = 0;
    this.day = 1;
    this.seasonIndex = 0;
    this.year = 1;
    this.totalDaysElapsed = 0;
  }

  /**
   * Advances real-time accumulator when not paused.
   * Returns true if the clock reached 02:00 (exhaustion sleep trigger).
   */
  public update(dt: number, paused: boolean): boolean {
    if (paused) return false;
    if (this.minutes >= TIME_CONSTANTS.END_MINUTES) return true;

    this.accumulator += dt;
    while (this.accumulator >= TIME_CONSTANTS.REAL_SECONDS_PER_TICK) {
      this.accumulator -= TIME_CONSTANTS.REAL_SECONDS_PER_TICK;
      this.minutes = Math.min(
        TIME_CONSTANTS.END_MINUTES,
        this.minutes + TIME_CONSTANTS.MINUTES_PER_TICK
      );
      if (this.minutes >= TIME_CONSTANTS.END_MINUTES) {
        return true;
      }
    }
    return false;
  }

  /**
   * Debug/test shortcut ([T]): advances clock by +2 hours (clamped to 02:00).
   * Returns true if exhaustion time (02:00) was reached.
   */
  public advanceHours(hours = 2): boolean {
    this.accumulator = 0;
    this.minutes = Math.min(
      TIME_CONSTANTS.END_MINUTES,
      this.minutes + Math.round(hours * 60)
    );
    return this.minutes >= TIME_CONSTANTS.END_MINUTES;
  }

  /**
   * Advances the calendar by 1 day (cycling 28-day seasons & 7-day civic week)
   * and resets the clock to 06:00.
   */
  public advanceDay(): void {
    this.totalDaysElapsed += 1;
    this.day += 1;
    if (this.day > DAYS_PER_SEASON) {
      this.day = 1;
      this.seasonIndex = (this.seasonIndex + 1) % SEASONS_ORDER.length;
      if (this.seasonIndex === 0) {
        this.year += 1;
      }
    }
    this.minutes = TIME_CONSTANTS.START_MINUTES;
    this.accumulator = 0;
  }

  public getMinutes(): number {
    return this.minutes;
  }

  public getDay(): number {
    return this.day;
  }

  public getSeason(): SeasonId {
    return SEASONS_ORDER[this.seasonIndex];
  }

  public getYear(): number {
    return this.year;
  }

  /** 0 = Mon (Dia da Prefeitura), ..., 6 = Sun (Dia das Sombras) */
  public getWeekdayIndex(): number {
    return this.totalDaysElapsed % 7;
  }

  public getFormattedTime(): string {
    const wrapped = this.minutes % (24 * 60);
    const h = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  public getPhase(): DayPhase {
    if (this.minutes < 11 * 60) return 'morning';
    if (this.minutes < 17 * 60) return 'afternoon';
    if (this.minutes < 20 * 60) return 'twilight';
    return 'night';
  }

  public isLanternActive(): boolean {
    return this.minutes >= TIME_CONSTANTS.LANTERN_START_MINUTES;
  }

  public isNightCardWindow(): boolean {
    return (
      this.minutes >= TIME_CONSTANTS.NIGHT_CARD_START_MINUTES &&
      this.minutes <= TIME_CONSTANTS.END_MINUTES
    );
  }

  /**
   * Smooth atmospheric fog visibility multiplier: subtle in morning/afternoon,
   * rising cleanly during twilight (17:00-20:00) and deepest at night (20:00-02:00).
   */
  public getFogMultiplier(): number {
    if (this.minutes < 16 * 60) return 0.65;
    if (this.minutes < 20 * 60) {
      const t = (this.minutes - 16 * 60) / (4 * 60);
      return 0.65 + t * 0.95; // 0.65 -> 1.60
    }
    return 1.65;
  }

  public isEveningCardWindow(): boolean {
    return this.minutes >= 17 * 60 && this.minutes <= TIME_CONSTANTS.END_MINUTES;
  }

  public isEveningFishWindow(): boolean {
    return this.minutes >= 18 * 60 && this.minutes <= TIME_CONSTANTS.END_MINUTES;
  }

  public exportState(): {
    minutes: number;
    day: number;
    season: SeasonId;
    year: number;
    totalDaysElapsed: number;
  } {
    return {
      minutes: this.minutes,
      day: this.day,
      season: this.getSeason(),
      year: this.year,
      totalDaysElapsed: this.totalDaysElapsed,
    };
  }

  public restoreState(data: {
    minutes: number;
    day: number;
    season: SeasonId;
    year: number;
    totalDaysElapsed: number;
  }): void {
    this.minutes = Math.max(
      TIME_CONSTANTS.START_MINUTES,
      Math.min(TIME_CONSTANTS.END_MINUTES - 10, Math.round(data.minutes))
    );
    this.day = Math.max(1, Math.min(DAYS_PER_SEASON, Math.round(data.day)));
    const sIdx = SEASONS_ORDER.indexOf(data.season);
    this.seasonIndex = sIdx >= 0 ? sIdx : 0;
    this.year = Math.max(1, Math.round(data.year ?? 1));
    this.totalDaysElapsed = Math.max(0, Math.round(data.totalDaysElapsed ?? 0));
    this.accumulator = 0;
  }

  public getSnapshot(): TimeSnapshot {
    return {
      minutes: this.minutes,
      formattedTime: this.getFormattedTime(),
      day: this.day,
      season: this.getSeason(),
      year: this.year,
      weekdayIndex: this.getWeekdayIndex(),
      phase: this.getPhase(),
      lanternActive: this.isLanternActive(),
      nightCardWindow: this.isNightCardWindow(),
    };
  }
}
