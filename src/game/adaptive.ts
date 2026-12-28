export type GameMode = "malam" | "ekstrem" | "tenang";

export interface AdaptiveProfile {
  skillRating: number; // 0..10
  sessionsPlayed: number;
  wins: number;
  losses: number;
  bestStreak: number;
  avgSpotMs: number;
  genUpkeepAvg: number; // 0..1
  consecutiveMistakes: number;
  recentLosses: number;
  lastShift: "up" | "down" | "steady";
}

export interface StormTier {
  level: number; // 1..6
  name: string;
  spawnIntervalSec: number;
  shadowSpeed: number;
  maxSimultaneous: number;
  genDrainPerSec: number;
  compassClarity: number; // 0.35..1.0 (higher = clearer sonar/compass glint)
  lightningChance: number; // 0..1
  blackoutEnabled: boolean;
  beamHalfAngleRad: number;
}

export interface RunPerks {
  lensaFokus: boolean;    // 3+ banish streak -> +28% faster banish burn
  dinamoStabil: boolean;  // 5+ banish streak -> -25% slower generator drain
  sonarKabut: boolean;    // radio tuned or 7+ streak -> clearer glints & wider beam
  suarDarurat: boolean;   // 10+ streak -> auto-repulse flash on low hull
}

export const ADAPTIVE_KEY = "mercusuar-adaptive-v1";

const DEFAULT_PROFILE: AdaptiveProfile = {
  skillRating: 3.2,
  sessionsPlayed: 0,
  wins: 0,
  losses: 0,
  bestStreak: 0,
  avgSpotMs: 2800,
  genUpkeepAvg: 0.8,
  consecutiveMistakes: 0,
  recentLosses: 0,
  lastShift: "steady",
};

export function loadAdaptiveProfile(): AdaptiveProfile {
  try {
    const raw = localStorage.getItem(ADAPTIVE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const p = JSON.parse(raw) as Partial<AdaptiveProfile>;
    return {
      skillRating: clamp(typeof p.skillRating === "number" ? p.skillRating : 3.2, 0.5, 10),
      sessionsPlayed: typeof p.sessionsPlayed === "number" ? p.sessionsPlayed : 0,
      wins: typeof p.wins === "number" ? p.wins : 0,
      losses: typeof p.losses === "number" ? p.losses : 0,
      bestStreak: typeof p.bestStreak === "number" ? p.bestStreak : 0,
      avgSpotMs: typeof p.avgSpotMs === "number" ? p.avgSpotMs : 2800,
      genUpkeepAvg: typeof p.genUpkeepAvg === "number" ? p.genUpkeepAvg : 0.8,
      consecutiveMistakes: typeof p.consecutiveMistakes === "number" ? p.consecutiveMistakes : 0,
      recentLosses: typeof p.recentLosses === "number" ? p.recentLosses : 0,
      lastShift: p.lastShift === "up" || p.lastShift === "down" ? p.lastShift : "steady",
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveAdaptiveProfile(profile: AdaptiveProfile): void {
  try {
    localStorage.setItem(ADAPTIVE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function getStormTier(skillRating: number, mode: GameMode): StormTier {
  const modeOffset = mode === "ekstrem" ? 1.8 : mode === "tenang" ? -2.0 : 0;
  const eff = clamp(skillRating + modeOffset, 0.5, 10);

  if (eff < 2.2) {
    return {
      level: 1,
      name: "Tenang",
      spawnIntervalSec: 7.4,
      shadowSpeed: 0.055,
      maxSimultaneous: 1,
      genDrainPerSec: mode === "tenang" ? 1.4 : 2.1,
      compassClarity: 1.0,
      lightningChance: 0.15,
      blackoutEnabled: false,
      beamHalfAngleRad: 0.34,
    };
  }
  if (eff < 4.0) {
    return {
      level: 2,
      name: "Waspada",
      spawnIntervalSec: 6.0,
      shadowSpeed: 0.072,
      maxSimultaneous: 2,
      genDrainPerSec: mode === "tenang" ? 1.7 : 2.7,
      compassClarity: 0.88,
      lightningChance: 0.28,
      blackoutEnabled: false,
      beamHalfAngleRad: 0.31,
    };
  }
  if (eff < 5.6) {
    return {
      level: 3,
      name: "Badai",
      spawnIntervalSec: 4.9,
      shadowSpeed: 0.088,
      maxSimultaneous: 2,
      genDrainPerSec: 3.3,
      compassClarity: 0.74,
      lightningChance: 0.42,
      blackoutEnabled: false,
      beamHalfAngleRad: 0.29,
    };
  }
  if (eff < 7.2) {
    return {
      level: 4,
      name: "Ganas",
      spawnIntervalSec: 4.1,
      shadowSpeed: 0.104,
      maxSimultaneous: 3,
      genDrainPerSec: 3.9,
      compassClarity: 0.60,
      lightningChance: 0.58,
      blackoutEnabled: mode !== "tenang",
      beamHalfAngleRad: 0.27,
    };
  }
  if (eff < 8.6) {
    return {
      level: 5,
      name: "Mencekam",
      spawnIntervalSec: 3.4,
      shadowSpeed: 0.120,
      maxSimultaneous: 3,
      genDrainPerSec: 4.4,
      compassClarity: 0.48,
      lightningChance: 0.72,
      blackoutEnabled: mode !== "tenang",
      beamHalfAngleRad: 0.255,
    };
  }
  return {
    level: 6,
    name: "Abisal",
    spawnIntervalSec: 2.9,
    shadowSpeed: 0.136,
    maxSimultaneous: 4,
    genDrainPerSec: 4.9,
    compassClarity: 0.38,
    lightningChance: 0.85,
    blackoutEnabled: mode !== "tenang",
    beamHalfAngleRad: 0.24,
  };
}

export class AdaptiveEngine {
  public profile: AdaptiveProfile;
  public runStreak = 0;
  public runSpotTimes: number[] = [];
  public runMistakes = 0;
  public runGenSamples: number[] = [];
  public mode: GameMode = "malam";
  public perks: RunPerks = {
    lensaFokus: false,
    dinamoStabil: false,
    sonarKabut: false,
    suarDarurat: false,
  };

  constructor() {
    this.profile = loadAdaptiveProfile();
  }

  public startRun(mode: GameMode): void {
    this.mode = mode;
    this.runStreak = 0;
    this.runSpotTimes = [];
    this.runMistakes = 0;
    this.runGenSamples = [];
    this.perks = {
      lensaFokus: false,
      dinamoStabil: false,
      sonarKabut: false,
      suarDarurat: false,
    };
    this.profile.sessionsPlayed += 1;
    saveAdaptiveProfile(this.profile);
  }

  public currentTier(): StormTier {
    return getStormTier(this.profile.skillRating, this.mode);
  }

  public sampleGenerator(fuelNorm: number): void {
    this.runGenSamples.push(clamp(fuelNorm, 0, 1));
    if (this.runGenSamples.length > 60) this.runGenSamples.shift();
  }

  /**
   * Called when player banishes a sea-fog shadow.
   * Returns any tier-up notice or newly activated automatic perk.
   */
  public recordBanish(spotTimeMs: number): {
    tierShift: "up" | null;
    newTierName: string | null;
    newPerk: string | null;
  } {
    const prevTier = this.currentTier().level;
    this.runStreak += 1;
    this.runSpotTimes.push(spotTimeMs);
    this.profile.consecutiveMistakes = 0;
    if (this.runStreak > this.profile.bestStreak) {
      this.profile.bestStreak = this.runStreak;
    }
    this.profile.avgSpotMs = Math.round(this.profile.avgSpotMs * 0.78 + spotTimeMs * 0.22);

    // Skill gain scales with spot speed & streak
    const fastBonus = spotTimeMs < 2400 ? 0.24 : spotTimeMs < 3800 ? 0.14 : 0.06;
    const streakBonus = this.runStreak >= 3 ? 0.16 : 0.04;
    const genAvg = this.runGenSamples.length
      ? this.runGenSamples.reduce((a, b) => a + b, 0) / this.runGenSamples.length
      : 0.75;
    const genBonus = genAvg > 0.65 ? 0.08 : 0;

    if (this.mode !== "tenang") {
      this.profile.skillRating = clamp(this.profile.skillRating + fastBonus + streakBonus + genBonus, 0.5, 10);
    } else {
      this.profile.skillRating = clamp(this.profile.skillRating + 0.06, 0.5, 5.0);
    }

    let newPerk: string | null = null;
    if (this.runStreak >= 3 && !this.perks.lensaFokus) {
      this.perks.lensaFokus = true;
      newPerk = "Lensa Fokus (+28% cepat usir bayangan)";
    } else if (this.runStreak >= 5 && !this.perks.dinamoStabil) {
      this.perks.dinamoStabil = true;
      newPerk = "Dinamo Stabil (-25% boros bahan bakar)";
    } else if (this.runStreak >= 7 && !this.perks.sonarKabut) {
      this.perks.sonarKabut = true;
      newPerk = "Sonar Kabut (sorot lebih lebar & glint tajam)";
    } else if (this.runStreak >= 10 && !this.perks.suarDarurat) {
      this.perks.suarDarurat = true;
      newPerk = "Suar Darurat (pulsa otomatis saat genting)";
    }

    const nextTier = this.currentTier();
    let tierShift: "up" | null = null;
    let newTierName: string | null = null;
    if (nextTier.level > prevTier) {
      tierShift = "up";
      newTierName = nextTier.name;
      this.profile.lastShift = "up";
    }
    saveAdaptiveProfile(this.profile);
    return { tierShift, newTierName, newPerk };
  }

  public unlockSonarFromRadio(): string | null {
    if (!this.perks.sonarKabut) {
      this.perks.sonarKabut = true;
      return "Sonar Kabut (sinyal radio membuka peta bayangan)";
    }
    return null;
  }

  /**
   * Called when a shadow hits the lighthouse hull or generator blacks out completely.
   * After 2 consecutive mistakes, smoothly steps difficulty BACK so the player stays in flow.
   */
  public recordMistake(): {
    tierShift: "down" | null;
    newTierName: string | null;
    steppedBack: boolean;
  } {
    const prevTier = this.currentTier().level;
    this.runStreak = 0;
    this.runMistakes += 1;
    this.profile.consecutiveMistakes += 1;

    let steppedBack = false;
    if (this.profile.consecutiveMistakes >= 2) {
      this.profile.skillRating = clamp(this.profile.skillRating - 1.15, 0.8, 10);
      this.profile.consecutiveMistakes = 0;
      this.profile.lastShift = "down";
      steppedBack = true;
    } else {
      this.profile.skillRating = clamp(this.profile.skillRating - 0.35, 0.8, 10);
    }

    const nextTier = this.currentTier();
    const tierShift = nextTier.level < prevTier ? "down" : null;
    saveAdaptiveProfile(this.profile);
    return {
      tierShift,
      newTierName: tierShift ? nextTier.name : null,
      steppedBack,
    };
  }

  public finishRun(won: boolean): { shift: "up" | "down" | "steady"; tierName: string } {
    if (this.runGenSamples.length > 0) {
      const avg = this.runGenSamples.reduce((a, b) => a + b, 0) / this.runGenSamples.length;
      this.profile.genUpkeepAvg = Number((this.profile.genUpkeepAvg * 0.7 + avg * 0.3).toFixed(2));
    }

    if (won) {
      this.profile.wins += 1;
      this.profile.recentLosses = 0;
      this.profile.consecutiveMistakes = 0;
      if (this.mode !== "tenang") {
        this.profile.skillRating = clamp(this.profile.skillRating + 0.55, 0.8, 10);
        this.profile.lastShift = "up";
      }
    } else {
      this.profile.losses += 1;
      this.profile.recentLosses += 1;
      this.profile.skillRating = clamp(this.profile.skillRating - 1.25, 0.8, 10);
      this.profile.lastShift = "down";
    }
    saveAdaptiveProfile(this.profile);
    return { shift: this.profile.lastShift, tierName: this.currentTier().name };
  }
}
