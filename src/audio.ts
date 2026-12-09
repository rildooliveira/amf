export interface AudioSettings {
  master: number; // 0..1
  music: number; // 0..1
  sfx: number; // 0..1
}

export type MusicThemeId = 'silent' | 'title' | 'farm_day' | 'town_church' | 'night_mines' | 'tavern';

export const AUDIO_SETTINGS_STORAGE_KEY = 'amf_settings_v1';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  master: 0.75,
  music: 0.55,
  sfx: 0.8,
};

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0.75;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = window.localStorage.getItem(AUDIO_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      master: clamp01(typeof parsed.master === 'number' ? parsed.master : DEFAULT_AUDIO_SETTINGS.master),
      music: clamp01(typeof parsed.music === 'number' ? parsed.music : DEFAULT_AUDIO_SETTINGS.music),
      sfx: clamp01(typeof parsed.sfx === 'number' ? parsed.sfx : DEFAULT_AUDIO_SETTINGS.sfx),
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  try {
    window.localStorage.setItem(AUDIO_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

/**
 * Adaptive Cozy-Gothic Web Audio API Synthesizer (zero external audio files required).
 * - Unlocks cleanly on first keyboard, pointer, or Xbox Gamepad interaction.
 * - Synthesizes 3 adaptive musical themes with smooth gain crossfades:
 *   1) farm_day: Warm gentle acoustic arpeggio (D Major / pastoral folk feel)
 *   2) town_church: Soft Baroque harpsichord & warm strings (G Major / E Minor)
 *   3) night_mines: Deep slow mysterious organ/cello drone & Dorian nocturne
 * - Synthesizes crisp tactile SFX for tools, crops, combat, coins, UI, dialogue blips,
 *   12-Card magical chords, and Xbox Achievements.
 */
export class CozyGothicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicThemeGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private settings: AudioSettings;
  private currentTheme: MusicThemeId = 'silent';
  private targetTheme: MusicThemeId = 'silent';
  private stepTimer = 0;
  private stepIndex = 0;
  private isFadingOut = false;
  private fadeTimer = 0;
  private tavernTrackIndex = 0;
  private destroyed = false;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  private rainTargetGain = 0;
  private thunderTimer = 11;
  private activeWeatherAmbience: 'none' | 'rain' | 'storm' = 'none';

  // Melodic note tables in Hz
  private static readonly FARM_DAY_ARP: readonly number[] = [
    293.66, // D4
    369.99, // F#4
    440.0, // A4
    587.33, // D5
    440.0, // A4
    369.99, // F#4
    329.63, // E4
    440.0, // A4
    493.88, // B4
    659.25, // E5
    493.88, // B4
    392.0, // G4
    293.66, // D4
    392.0, // G4
    493.88, // B4
    587.33, // D5
  ];

  private static readonly FARM_DAY_BASS: readonly number[] = [
    146.83, // D3
    146.83,
    110.0, // A2
    110.0,
    123.47, // B2
    123.47,
    98.0, // G2
    110.0, // A2
  ];

  private static readonly TOWN_HARPSICHORD: readonly number[] = [
    392.0, // G4
    493.88, // B4
    587.33, // D5
    659.25, // E5
    587.33, // D5
    493.88, // B4
    440.0, // A4
    392.0, // G4
    329.63, // E4
    392.0, // G4
    493.88, // B4
    587.33, // D5
    523.25, // C5
    493.88, // B4
    440.0, // A4
    369.99, // F#4
  ];

  private static readonly TOWN_STRINGS: readonly number[] = [
    196.0, // G3
    164.81, // E3
    130.81, // C3
    146.83, // D3
  ];

  private static readonly NIGHT_MINES_NOTES: readonly number[] = [
    146.83, // D3
    0,
    174.61, // F3
    220.0, // A3
    0,
    261.63, // C4
    220.0, // A3
    0,
    164.81, // E3
    0,
    196.0, // G3
    293.66, // D4
    0,
    246.94, // B3
    174.61, // F3
    0,
  ];

  private static readonly NIGHT_MINES_DRONE: readonly number[] = [
    73.42, // D2
    65.41, // C2
    82.41, // E2
    73.42, // D2
  ];

  // 3 Cozy-Gothic Tavern Jukebox Tracks (Waltz, Hearth Folk, Mist Ballad)
  private static readonly TAVERN_TRACKS: readonly (readonly number[])[] = [
    [329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 440.0, 392.0, 329.63, 293.66, 329.63, 392.0],
    [293.66, 349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 349.23, 440.0, 392.0, 329.63],
    [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66, 261.63, 329.63, 392.0, 523.25],
  ];

  private static readonly TAVERN_BASS: readonly number[] = [130.81, 164.81, 146.83, 196.0];

  constructor(initialSettings?: Partial<AudioSettings>) {
    const saved = loadAudioSettings();
    this.settings = {
      master: clamp01(initialSettings?.master ?? saved.master),
      music: clamp01(initialSettings?.music ?? saved.music),
      sfx: clamp01(initialSettings?.sfx ?? saved.sfx),
    };
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public setSettings(patch: Partial<AudioSettings>, persist = true): AudioSettings {
    this.settings = {
      master: clamp01(patch.master ?? this.settings.master),
      music: clamp01(patch.music ?? this.settings.music),
      sfx: clamp01(patch.sfx ?? this.settings.sfx),
    };
    this.applyGainSettings();
    if (persist) {
      saveAudioSettings(this.settings);
    }
    return this.getSettings();
  }

  public unlock(): void {
    if (this.destroyed) return;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      try {
        const ctx = new AudioCtor();
        this.ctx = ctx;

        this.masterGain = ctx.createGain();
        this.musicGain = ctx.createGain();
        this.musicThemeGain = ctx.createGain();
        this.sfxGain = ctx.createGain();

        this.musicThemeGain.gain.setValueAtTime(1, ctx.currentTime);
        this.musicThemeGain.connect(this.musicGain);
        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(ctx.destination);

        this.noiseBuffer = this.createNoiseBuffer(ctx);
        this.applyGainSettings();
      } catch {
        return;
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 2.0);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Smooth procedural Web Audio rain/storm ambience (automatically softened indoors).
   */
  public setWeatherAmbience(
    weather: 'sunny' | 'rain' | 'storm' | 'fog',
    isIndoor: boolean,
    isWinter: boolean
  ): void {
    if (isWinter || (weather !== 'rain' && weather !== 'storm')) {
      this.activeWeatherAmbience = 'none';
      this.rainTargetGain = 0;
    } else {
      this.activeWeatherAmbience = weather;
      const baseVol = weather === 'storm' ? 0.14 : 0.085;
      this.rainTargetGain = isIndoor ? baseVol * 0.25 : baseVol;
    }
    this.syncRainAmbienceNode();
  }

  private syncRainAmbienceNode(): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    if (this.rainTargetGain > 0.001 && !this.rainSource) {
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(980, this.ctx.currentTime);
        filter.Q.setValueAtTime(0.65, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        src.start();

        this.rainSource = src;
        this.rainGain = gain;
      } catch {
        // Ignore audio node errors
      }
    }

    if (this.rainGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.rainGain.gain.cancelScheduledValues(now);
      this.rainGain.gain.setTargetAtTime(this.rainTargetGain, now, 0.35);
    }
  }

  public playThunderRumble(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    try {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(160, now);
      filter.frequency.exponentialRampToValueAtTime(55, now + 1.6);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.85);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 1.9);
    } catch {
      // Ignore Web Audio errors
    }
  }

  private applyGainSettings(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.cancelScheduledValues(now);
    this.sfxGain.gain.cancelScheduledValues(now);

    this.masterGain.gain.setTargetAtTime(this.settings.master, now, 0.04);
    this.musicGain.gain.setTargetAtTime(this.settings.music * 0.34, now, 0.06);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfx * 0.85, now, 0.03);
  }

  public setTheme(theme: MusicThemeId): void {
    if (theme === this.targetTheme) return;
    this.targetTheme = theme;
    if (this.currentTheme === 'silent') {
      this.currentTheme = theme;
      this.stepIndex = 0;
      this.stepTimer = 0.2;
      this.isFadingOut = false;
      if (this.ctx && this.musicThemeGain) {
        const now = this.ctx.currentTime;
        this.musicThemeGain.gain.cancelScheduledValues(now);
        this.musicThemeGain.gain.setValueAtTime(0.001, now);
        this.musicThemeGain.gain.linearRampToValueAtTime(1, now + 0.9);
      }
      return;
    }

    this.isFadingOut = true;
    this.fadeTimer = 0.55;
    if (this.ctx && this.musicThemeGain) {
      const now = this.ctx.currentTime;
      this.musicThemeGain.gain.cancelScheduledValues(now);
      this.musicThemeGain.gain.setValueAtTime(this.musicThemeGain.gain.value, now);
      this.musicThemeGain.gain.linearRampToValueAtTime(0.001, now + 0.5);
    }
  }

  public update(dt: number): void {
    if (this.destroyed || !this.ctx || this.ctx.state !== 'running') return;

    // Maintain rain ambience & occasional distant storm thunder
    if (this.rainTargetGain > 0.001) {
      this.syncRainAmbienceNode();
      if (this.activeWeatherAmbience === 'storm') {
        this.thunderTimer -= dt;
        if (this.thunderTimer <= 0) {
          this.thunderTimer = 14 + Math.random() * 14;
          this.playThunderRumble();
        }
      }
    }

    if (this.settings.master <= 0.001 || this.settings.music <= 0.001) return;

    if (this.isFadingOut) {
      this.fadeTimer -= dt;
      if (this.fadeTimer <= 0) {
        this.isFadingOut = false;
        this.currentTheme = this.targetTheme;
        this.stepIndex = 0;
        this.stepTimer = 0.08;
        if (this.musicThemeGain) {
          const now = this.ctx.currentTime;
          this.musicThemeGain.gain.cancelScheduledValues(now);
          this.musicThemeGain.gain.setValueAtTime(0.001, now);
          this.musicThemeGain.gain.linearRampToValueAtTime(1, now + 0.85);
        }
      }
      return;
    }

    if (this.currentTheme === 'silent') return;

    this.stepTimer -= dt;
    if (this.stepTimer > 0) return;

    const theme = this.currentTheme;
    if (theme === 'farm_day' || theme === 'title') {
      const stepDur = theme === 'title' ? 0.54 : 0.42;
      this.stepTimer = stepDur;
      this.scheduleFarmDayStep(this.stepIndex, theme === 'title' ? 0.72 : 1);
      this.stepIndex = (this.stepIndex + 1) % CozyGothicAudioEngine.FARM_DAY_ARP.length;
    } else if (theme === 'town_church') {
      this.stepTimer = 0.38;
      this.scheduleTownChurchStep(this.stepIndex);
      this.stepIndex = (this.stepIndex + 1) % CozyGothicAudioEngine.TOWN_HARPSICHORD.length;
    } else if (theme === 'night_mines') {
      this.stepTimer = 0.68;
      this.scheduleNightMinesStep(this.stepIndex);
      this.stepIndex = (this.stepIndex + 1) % CozyGothicAudioEngine.NIGHT_MINES_NOTES.length;
    } else if (theme === 'tavern') {
      const track = CozyGothicAudioEngine.TAVERN_TRACKS[this.tavernTrackIndex] ?? CozyGothicAudioEngine.TAVERN_TRACKS[0];
      this.stepTimer = this.tavernTrackIndex === 2 ? 0.44 : 0.32;
      this.scheduleTavernStep(this.stepIndex, track);
      this.stepIndex = (this.stepIndex + 1) % track.length;
    }
  }

  public cycleTavernTrack(): number {
    this.tavernTrackIndex = (this.tavernTrackIndex + 1) % CozyGothicAudioEngine.TAVERN_TRACKS.length;
    this.stepIndex = 0;
    this.stepTimer = 0.05;
    return this.tavernTrackIndex;
  }

  public getTavernTrackIndex(): number {
    return this.tavernTrackIndex;
  }

  private scheduleTavernStep(step: number, track: readonly number[]): void {
    if (!this.ctx || !this.musicThemeGain) return;
    const now = this.ctx.currentTime;
    const note = track[step % track.length];
    if (note > 0) {
      const wave: OscillatorType = this.tavernTrackIndex === 1 ? 'sawtooth' : 'triangle';
      this.playMusicVoice(note, wave, now, 0.42, 0.14, 1300);
    }
    if (step % 3 === 0) {
      const bass = CozyGothicAudioEngine.TAVERN_BASS[Math.floor(step / 3) % CozyGothicAudioEngine.TAVERN_BASS.length];
      this.playMusicVoice(bass, 'sine', now, 0.72, 0.18, 480);
    }
  }

  private scheduleFarmDayStep(step: number, ampScale: number): void {
    if (!this.ctx || !this.musicThemeGain) return;
    const now = this.ctx.currentTime;
    const note = CozyGothicAudioEngine.FARM_DAY_ARP[step];
    if (note > 0) {
      this.playMusicVoice(note, 'triangle', now, 0.55, 0.16 * ampScale, 1400);
      this.playMusicVoice(note * 2, 'sine', now, 0.28, 0.04 * ampScale, 2400);
    }
    if (step % 2 === 0) {
      const bass = CozyGothicAudioEngine.FARM_DAY_BASS[Math.floor(step / 2) % CozyGothicAudioEngine.FARM_DAY_BASS.length];
      this.playMusicVoice(bass, 'sine', now, 0.85, 0.17 * ampScale, 520);
    }
  }

  private scheduleTownChurchStep(step: number): void {
    if (!this.ctx || !this.musicThemeGain) return;
    const now = this.ctx.currentTime;
    const note = CozyGothicAudioEngine.TOWN_HARPSICHORD[step];
    if (note > 0) {
      // Gentle plucked harpsichord timbre via low-pass filtered sawtooth
      this.playMusicVoice(note, 'sawtooth', now, 0.28, 0.085, 1650);
      this.playMusicVoice(note, 'triangle', now, 0.36, 0.09, 1300);
    }
    if (step % 4 === 0) {
      const root =
        CozyGothicAudioEngine.TOWN_STRINGS[
          Math.floor(step / 4) % CozyGothicAudioEngine.TOWN_STRINGS.length
        ];
      // Warm soft string chord pad (root + fifth)
      this.playMusicVoice(root, 'triangle', now, 1.45, 0.11, 680, 0.16);
      this.playMusicVoice(root * 1.498, 'sine', now, 1.45, 0.08, 780, 0.2);
    }
  }

  private scheduleNightMinesStep(step: number): void {
    if (!this.ctx || !this.musicThemeGain) return;
    const now = this.ctx.currentTime;
    const note = CozyGothicAudioEngine.NIGHT_MINES_NOTES[step];
    if (note > 0) {
      this.playMusicVoice(note, 'sine', now, 1.2, 0.13, 860, 0.08);
      this.playMusicVoice(note * 1.5, 'triangle', now + 0.02, 0.9, 0.035, 920, 0.12);
    }
    if (step % 4 === 0) {
      const drone =
        CozyGothicAudioEngine.NIGHT_MINES_DRONE[
          Math.floor(step / 4) % CozyGothicAudioEngine.NIGHT_MINES_DRONE.length
        ];
      this.playMusicVoice(drone, 'sawtooth', now, 2.6, 0.085, 290, 0.35);
      this.playMusicVoice(drone * 2, 'sine', now, 2.5, 0.09, 360, 0.28);
    }
  }

  private playMusicVoice(
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    volume: number,
    cutoffHz: number,
    attackSec = 0.015
  ): void {
    if (!this.ctx || !this.musicThemeGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, startTime);
    filter.Q.setValueAtTime(0.7, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicThemeGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  // ==================== SYNTHESIZED SFX ====================

  private canPlaySfx(): boolean {
    if (this.destroyed) return false;
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return false;
    return this.settings.master > 0.001 && this.settings.sfx > 0.001;
  }

  /** Backward-compatible general tonal SFX routed through SFX & Master gains */
  public playTone(frequency: number, duration = 0.06, volume = 0.05): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(Math.min(0.45, volume * 2.2), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.02, duration));
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + Math.max(0.02, duration) + 0.02);
    } catch {
      // Ignore Web Audio autoplay blocks
    }
  }

  /** Earthy low thud when tilling soil with the Hoe */
  public playHoe(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.11);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);

    this.playFilteredNoise(0.08, 420, 'lowpass', 0.14);
  }

  /** Gentle filtered water splash for the Watering Can */
  public playWater(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    this.playFilteredNoise(0.22, 1150, 'bandpass', 0.18, 1.4);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Cheerful ascending pop when harvesting a mature crop */
  public playHarvest(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = [440, 659.25, 880];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + idx * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.92, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.04);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  /** Crisp metallic sword slash / hit in the Mines */
  public playSword(hitEnemy: boolean, isCrit = false): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    this.playFilteredNoise(0.09, isCrit ? 2600 : 1850, 'highpass', 0.16);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(hitEnemy ? (isCrit ? 740 : 520) : 340, now);
    osc.frequency.exponentialRampToValueAtTime(hitEnemy ? 190 : 140, now + 0.1);
    gain.gain.setValueAtTime(hitEnemy ? 0.2 : 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);

    if (isCrit) {
      this.playTone(987.77, 0.11, 0.08);
    }
  }

  /** Damage thud when player is hit in the Mines */
  public playPlayerDamage(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.18);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Metallic pickaxe clink on mine ore */
  public playPickaxe(broken: boolean): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(broken ? 680 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(broken ? 220 : 320, now + 0.08);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
    if (broken) {
      this.playFilteredNoise(0.12, 650, 'lowpass', 0.16);
    }
  }

  /** Bright metallic coin jingle for sales, purchases, and rewards */
  public playCoins(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const chimes = [1174.66, 1567.98]; // D6 -> G6
    chimes.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  /** Discreet tactile click for UI menus and Xbox Radial Wheel */
  public playUiClick(stepOffset = 0): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const base = Math.max(260, Math.min(920, 480 + stepOffset * 24));
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.032);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Subtle warm text blip for dialogue typewriter */
  public playDialogueBlip(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300 + Math.random() * 65, now);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  /** Lush Cozy-Gothic magical chord when discovering one of the 12 Legend Cards */
  public playCardMagic(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const chord = [293.66, 369.99, 440.0, 554.37, 659.25, 880.0]; // Dmaj9 shimmer
    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + idx * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.65);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  /** Celebratory Xbox-style achievement unlock chime */
  public playAchievement(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const chime = [523.25, 659.25, 783.99, 1046.5];
    chime.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.45);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  /** Soft wooden door latch & creak when entering a building interior */
  public playDoorOpen(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    // Wooden latch click
    const latch = this.ctx.createOscillator();
    const latchGain = this.ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(240, now);
    latch.frequency.exponentialRampToValueAtTime(140, now + 0.055);
    latchGain.gain.setValueAtTime(0.16, now);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    latch.connect(latchGain);
    latchGain.connect(this.sfxGain);
    latch.start(now);
    latch.stop(now + 0.065);

    // Gentle warm wood creak swing
    const creak = this.ctx.createOscillator();
    const creakFilter = this.ctx.createBiquadFilter();
    const creakGain = this.ctx.createGain();
    creak.type = 'sawtooth';
    creak.frequency.setValueAtTime(165, now + 0.04);
    creak.frequency.exponentialRampToValueAtTime(285, now + 0.19);
    creakFilter.type = 'lowpass';
    creakFilter.frequency.setValueAtTime(520, now + 0.04);
    creakGain.gain.setValueAtTime(0.001, now + 0.04);
    creakGain.gain.linearRampToValueAtTime(0.075, now + 0.09);
    creakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    creak.connect(creakFilter);
    creakFilter.connect(creakGain);
    creakGain.connect(this.sfxGain);
    creak.start(now + 0.04);
    creak.stop(now + 0.23);

    this.playFilteredNoise(0.12, 540, 'bandpass', 0.06, 1.2);
  }

  /** Soft wooden door thud when stepping out onto the exterior street */
  public playDoorClose(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const thud = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(175, now);
    thud.frequency.exponentialRampToValueAtTime(72, now + 0.11);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    thud.connect(gain);
    gain.connect(this.sfxGain);
    thud.start(now);
    thud.stop(now + 0.13);
    this.playFilteredNoise(0.08, 420, 'lowpass', 0.07);
  }

  private playFilteredNoise(
    duration: number,
    cutoffHz: number,
    filterType: BiquadFilterType,
    volume: number,
    q = 0.8
  ): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(cutoffHz, now);
    filter.Q.setValueAtTime(q, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public destroy(): void {
    this.destroyed = true;
    try {
      this.rainSource?.stop();
    } catch {
      // Ignore stop errors
    }
    this.rainSource = null;
    this.rainGain = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
    this.masterGain = null;
    this.musicGain = null;
    this.musicThemeGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
  }
}
