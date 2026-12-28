import { AdaptiveEngine, type GameMode, type RunPerks, type StormTier } from "./adaptive";
import { StormAudio } from "./audio";
import { LighthouseScene, type EntityKind, type ShadowEntity } from "./lighthouseScene";

export interface RadioSignal {
  active: boolean;
  timeLeft: number;
  freqLabel: string;
  message: string;
}

export interface HudSnapshot {
  running: boolean;
  mode: GameMode;
  clockText: string;      // "00:00" .. "06:00"
  hourProgress: number;   // 0..1
  beamDeg: number;        // 0..359
  fuel: number;           // 0..100
  hull: number;           // 0..maxHull
  maxHull: number;
  score: number;
  banishedCount: number;
  streak: number;
  tier: StormTier;
  perks: RunPerks;
  radio: RadioSignal;
  lockingName: string | null;
  lockingProgress: number; // 0..1
  blackoutActive: boolean;
  compassBlips: { relDeg: number; closeness: number; clarity: number; kind: EntityKind }[];
  sonarPulseLeft: number;
  edgeThreatLeft: number;
  edgeThreatRight: number;
}

export interface GameCallbacks {
  onHud: (hud: HudSnapshot) => void;
  onToast: (title: string, sub: string, tone?: "amber" | "calm" | "danger" | "cyan") => void;
  onFinish: (result: {
    won: boolean;
    mode: GameMode;
    score: number;
    banished: number;
    bestStreak: number;
    clockText: string;
    adaptiveShift: "up" | "down" | "steady";
    tierName: string;
  }) => void;
}

const RADIO_LOGS = [
  { freq: "412 kHz", msg: "SS Kestrel 1924: Kabut bergerak melawan arah angin... jaga sorot tetap hidup." },
  { freq: "518 kHz", msg: "Pos Karang Utara: Pelampung timur berbunyi sendiri tiga kali di tengah malam." },
  { freq: "604 kHz", msg: "Kapal Suar #7: Jangan biarkan dinamo padam lewat pukul tiga dini hari." },
  { freq: "385 kHz", msg: "Transmisi Asing: Sonar mendeteksi bayangan mendekat dari segala penjuru!" },
  { freq: "490 kHz", msg: "Pelabuhan Lama: Fajar kian dekat, penjaga—tahan lampu sampai lonceng pagi." },
];

const ENTITY_NAMES: Record<EntityKind, string> = {
  wraith: "Penyelam Tenggelam",
  diver: "Tentakel Kraken",
  serpent: "Kapal Hantu",
};

function normAngle(a: number): number {
  let r = a % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r;
}

function angleDiff(a: number, b: number): number {
  let d = ((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return d;
}

export class MercusuarGame {
  public readonly scene: LighthouseScene;
  public readonly audio: StormAudio;
  public readonly adaptive: AdaptiveEngine;
  private cb: GameCallbacks;

  private running = false;
  private mode: GameMode = "malam";
  private beamAngle = 0; // radians, 0 = North
  private beamVel = 0;
  private fuel = 100;
  private hull = 4;
  private maxHull = 4;
  private score = 0;
  private banishedCount = 0;
  private elapsedSec = 0;
  private shiftDurationSec = 145; // ~2m25s for 00:00 -> 06:00
  private lastHourBell = 0;

  private entities: ShadowEntity[] = [];
  private nextEntityId = 1;
  private spawnTimer = 2.4;
  private lightningTimer = 9.0;
  private blackoutLeft = 0;
  private sonarPulseLeft = 0;
  private genSampleTimer = 0;
  private suarUsed = false;

  private radioTimer = 18;
  private radioIndex = 0;
  private radio: RadioSignal = { active: false, timeLeft: 0, freqLabel: "412 kHz", message: "" };

  private keys = new Set<string>();
  private rafId = 0;
  private lastFrameMs = 0;
  private hudAccum = 0;

  constructor(canvas: HTMLCanvasElement, cb: GameCallbacks) {
    this.scene = new LighthouseScene(canvas);
    this.audio = new StormAudio();
    this.adaptive = new AdaptiveEngine();
    this.cb = cb;

    window.addEventListener("resize", () => this.scene.resize());
    window.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D", " ", "r", "R"].includes(e.key)) {
        this.keys.add(e.key.toLowerCase());
      }
      if (this.running && e.key === " ") {
        e.preventDefault();
        this.pumpGenerator();
      }
      if (this.running && e.key.toLowerCase() === "r") {
        this.tuneRadio();
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  public start(mode: GameMode): void {
    this.audio.unlock();
    this.clearEntities();
    this.mode = mode;
    this.adaptive.startRun(mode);

    this.running = true;
    this.beamAngle = 0;
    this.beamVel = 0;
    this.fuel = 100;
    this.maxHull = mode === "ekstrem" ? 3 : mode === "tenang" ? 5 : 4;
    this.hull = this.maxHull;
    this.score = 0;
    this.banishedCount = 0;
    this.elapsedSec = 0;
    this.shiftDurationSec = mode === "ekstrem" ? 120 : mode === "tenang" ? 135 : 145;
    this.lastHourBell = 0;
    this.spawnTimer = 2.0;
    this.lightningTimer = 7.5;
    this.blackoutLeft = 0;
    this.sonarPulseLeft = 0;
    this.suarUsed = false;
    this.radioTimer = 15;
    this.radio = { active: false, timeLeft: 0, freqLabel: "412 kHz", message: "" };

    this.audio.playFoghorn();
    const tier = this.adaptive.currentTier();
    this.cb.onToast(
      mode === "ekstrem" ? "Gelombang Ekstrem Dimulai" : mode === "tenang" ? "Jaga Tenang Dimulai" : "Jaga Malam 00:00",
      `Tier ${tier.name} · Putar sorot 360° usir bayangan laut`,
      "amber"
    );
    this.emitHud();
  }

  public stopToMenu(): void {
    this.running = false;
    this.clearEntities();
    this.emitHud();
  }

  public rotateByPixels(dx: number): void {
    if (!this.running) return;
    this.audio.unlock();
    const sens = 0.0082;
    this.beamAngle = normAngle(this.beamAngle + dx * sens);
    this.beamVel = dx * sens * 14;
  }

  public pumpGenerator(): void {
    if (!this.running) return;
    this.audio.unlock();
    const boost = this.mode === "tenang" ? 28 : 22;
    this.fuel = Math.min(100, this.fuel + boost);
    if (this.blackoutLeft > 0) {
      this.blackoutLeft = Math.max(0, this.blackoutLeft - 0.9);
    }
    this.audio.playPump();
    this.emitHud();
  }

  public tuneRadio(): void {
    if (!this.running || !this.radio.active) return;
    this.audio.unlock();
    this.radio.active = false;
    this.score += 180;
    this.sonarPulseLeft = 7.0;
    if (this.hull < this.maxHull) {
      this.hull = Math.min(this.maxHull, this.hull + 1);
    }
    this.audio.playRadioTune();
    const perkMsg = this.adaptive.unlockSonarFromRadio();
    this.cb.onToast(
      `Sinyal ${this.radio.freqLabel} Terkunci`,
      perkMsg ? perkMsg : this.radio.message,
      "cyan"
    );
    this.emitHud();
  }

  /** Debug hook for automated Playwright testing & preview framing */
  public debugPlacePreview(): void {
    this.clearEntities();
    this.beamAngle = 0.02;
    this.beamVel = 0;
    this.fuel = 78;
    this.score = 640;
    this.adaptive.runStreak = 4;
    this.adaptive.perks.lensaFokus = true;
    this.elapsedSec = this.shiftDurationSec * 0.42;
    // Place one dramatic wraith right inside the golden Fresnel beam and a brass diver approaching from the right
    const e1 = this.scene.createShadowEntity(this.nextEntityId++, "wraith", 0.03, 27, 0.01, 1.2);
    e1.banishProgress = 0.56;
    const e2 = this.scene.createShadowEntity(this.nextEntityId++, "diver", -0.17, 29, 0.01, 1.4);
    this.entities.push(e1, e2);
    this.radio = {
      active: true,
      timeLeft: 12,
      freqLabel: "412 kHz",
      message: RADIO_LOGS[0].msg,
    };
    this.emitHud();
  }

  private clearEntities(): void {
    for (const e of this.entities) {
      this.scene.removeShadowEntity(e);
    }
    this.entities = [];
  }

  private spawnShadow(): void {
    const tier = this.adaptive.currentTier();
    const activeCount = this.entities.filter((e) => !e.dissolving).length;
    if (activeCount >= tier.maxSimultaneous) return;

    // Pick bearing away from current beam center (65°..295° away) so player actively sweeps 360°
    const offset = (0.36 + Math.random() * 1.28) * Math.PI;
    const angle = normAngle(this.beamAngle + (Math.random() < 0.5 ? offset : -offset));

    const r = Math.random();
    let kind: EntityKind = "wraith";
    if (tier.level >= 2 && r > 0.62) kind = "diver";
    if (tier.level >= 3 && r > 0.84) kind = "serpent";

    const speedBase = tier.shadowSpeed * 28; // world units per sec (~1.5 to 3.8)
    const speed = kind === "serpent" ? speedBase * 1.28 : kind === "diver" ? speedBase * 0.88 : speedBase;
    const banishTime = kind === "diver" ? 1.32 : kind === "serpent" ? 0.86 : 1.08;
    const dist = 52 + Math.random() * 8;

    const entity = this.scene.createShadowEntity(this.nextEntityId++, kind, angle, dist, speed, banishTime);
    this.entities.push(entity);
    if (kind === "diver") {
      this.audio.playFoghorn();
    }
  }

  private formatClock(): string {
    const progress = Math.min(1, this.elapsedSec / this.shiftDurationSec);
    const totalMinutes = Math.floor(progress * 360);
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const mm = String(totalMinutes % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  private loop = (nowMs: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    if (!this.running) {
      // Gentle atmospheric title-screen rotation across the stormy sea
      this.beamAngle = normAngle(this.beamAngle + dt * 0.14);
      this.scene.update(dt, this.beamAngle, 0.92, 0.45, 0, this.entities, 1);
      this.audio.updateLoop(dt, 0.35, 1, false, false, false);
      return;
    }

    const tier = this.adaptive.currentTier();
    const perks = this.adaptive.perks;

    // Keyboard rotation + smooth touch inertia
    if (this.keys.has("arrowleft") || this.keys.has("a")) {
      this.beamVel = -2.1;
    } else if (this.keys.has("arrowright") || this.keys.has("d")) {
      this.beamVel = 2.1;
    } else {
      this.beamVel *= Math.pow(0.04, dt);
    }
    this.beamAngle = normAngle(this.beamAngle + this.beamVel * dt);

    // Advance shift clock 00:00 -> 06:00
    this.elapsedSec += dt;
    const progress = Math.min(1, this.elapsedSec / this.shiftDurationSec);
    const currentHour = Math.floor(progress * 6);
    if (currentHour > this.lastHourBell && currentHour < 6) {
      this.lastHourBell = currentHour;
      this.audio.playFoghorn();
      this.cb.onToast(`Pukul 0${currentHour}:00`, currentHour === 5 ? "Fajar mulai tampak di cakrawala!" : "Badai terus bergulung di laut.", "amber");
    }
    if (progress >= 1) {
      this.finishRun(true);
      return;
    }

    // Diesel generator drain
    const drainMult = perks.dinamoStabil ? 0.75 : 1.0;
    this.fuel = Math.max(0, this.fuel - tier.genDrainPerSec * drainMult * dt);
    this.genSampleTimer += dt;
    if (this.genSampleTimer >= 2.0) {
      this.genSampleTimer = 0;
      this.adaptive.sampleGenerator(this.fuel / 100);
    }

    // Lightning & optional blackout
    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      this.lightningTimer = Math.max(4.5, 12.5 - tier.level * 1.1) + Math.random() * 4.5;
      if (Math.random() < tier.lightningChance) {
        this.scene.triggerLightning();
        this.audio.playThunder();
        if (tier.blackoutEnabled && Math.random() < 0.34 && this.blackoutLeft <= 0) {
          this.blackoutLeft = 2.1;
          this.cb.onToast("Petir Menyambar Dinamo!", "Pompa generator untuk memulihkan sorot.", "danger");
        }
      }
    }
    if (this.blackoutLeft > 0) {
      this.blackoutLeft = Math.max(0, this.blackoutLeft - dt);
    }
    if (this.sonarPulseLeft > 0) {
      this.sonarPulseLeft = Math.max(0, this.sonarPulseLeft - dt);
    }

    // Storm Radio signal spawning
    if (!this.radio.active) {
      this.radioTimer -= dt;
      if (this.radioTimer <= 0) {
        const log = RADIO_LOGS[this.radioIndex % RADIO_LOGS.length];
        this.radioIndex += 1;
        this.radio = {
          active: true,
          timeLeft: 13.5,
          freqLabel: log.freq,
          message: log.msg,
        };
        this.radioTimer = 24 + Math.random() * 10;
        this.cb.onToast(`Sinyal Radio ${log.freq}`, "Ketuk RADIO untuk menyetel frekuensi darurat.", "cyan");
      }
    } else {
      this.radio.timeLeft -= dt;
      if (this.radio.timeLeft <= 0) {
        this.radio.active = false;
      }
    }

    // Spawn shadows
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnShadow();
      this.spawnTimer = tier.spawnIntervalSec * (0.85 + Math.random() * 0.32);
    }

    // Effective beam strength (flickers below 25% fuel or during blackout)
    let beamStrength = this.fuel > 25 ? 1 : this.fuel > 4 ? 0.35 + (this.fuel / 25) * 0.55 * (0.65 + Math.random() * 0.35) : 0.08;
    if (this.blackoutLeft > 0) {
      beamStrength *= 0.14;
    }

    const beamHalfAngle = tier.beamHalfAngleRad * (perks.sonarKabut ? 1.18 : 1.0);
    const banishRateMult = (perks.lensaFokus ? 1.28 : 1.0) * (0.35 + beamStrength * 0.65);

    let lockingShadow = false;
    const toRemove: ShadowEntity[] = [];

    for (const e of this.entities) {
      if (e.dissolving) {
        e.dissolveAge += dt;
        if (e.dissolveAge >= 0.45) {
          toRemove.push(e);
        }
        continue;
      }

      const diff = Math.abs(angleDiff(e.angle, this.beamAngle));
      const inBeam = diff <= beamHalfAngle && beamStrength > 0.22;

      if (inBeam) {
        lockingShadow = true;
        if (e.firstSpottedAtMs === null) {
          e.firstSpottedAtMs = performance.now();
        }
        // Slows while burning in beam
        e.distance -= e.speed * 0.22 * dt;
        e.banishProgress += (dt / e.banishTimeSec) * banishRateMult;

        if (e.banishProgress >= 1) {
          e.dissolving = true;
          e.dissolveAge = 0;
          this.banishedCount += 1;
          const spotMs = Math.max(400, (e.firstSpottedAtMs ?? performance.now()) - e.spawnedAtMs);
          this.score += 120 + this.adaptive.runStreak * 20;
          this.audio.playBanish();

          const res = this.adaptive.recordBanish(spotMs);
          if (res.newPerk) {
            this.cb.onToast("Peningkatan Otomatis", res.newPerk, "amber");
          } else if (res.tierShift === "up" && res.newTierName) {
            this.cb.onToast("Badai Meningkat", `Intensitas naik ke Tier ${res.newTierName}`, "danger");
          }
        }
      } else {
        e.banishProgress = Math.max(0, e.banishProgress - dt * 0.28);
        e.distance -= e.speed * dt;
      }

      // Check impact on lighthouse rocks
      if (!e.dissolving && e.distance <= 12.6) {
        e.dissolving = true;
        e.dissolveAge = 0.2;
        this.handleHullImpact(e.kind);
        if (!this.running) return;
      }
    }

    for (const r of toRemove) {
      this.scene.removeShadowEntity(r);
      const idx = this.entities.indexOf(r);
      if (idx >= 0) this.entities.splice(idx, 1);
    }

    const stormNorm = (tier.level - 1) / 5;
    const dawnProgress = progress > 0.78 ? (progress - 0.78) / 0.22 : 0;
    this.scene.update(dt, this.beamAngle, beamStrength, stormNorm, dawnProgress, this.entities, perks.sonarKabut ? 1.15 : 1);
    this.audio.updateLoop(dt, stormNorm, this.fuel / 100, lockingShadow, this.radio.active, true);

    this.hudAccum += dt;
    if (this.hudAccum >= 0.065) {
      this.hudAccum = 0;
      this.emitHud();
    }
  };

  private handleHullImpact(kind: EntityKind): void {
    this.audio.playHullHit();
    this.scene.triggerShake(0.11);

    // Automatic Suar Darurat perk saves player once on low hull
    if (this.adaptive.perks.suarDarurat && !this.suarUsed && this.hull <= 2) {
      this.suarUsed = true;
      for (const other of this.entities) {
        if (!other.dissolving) other.distance = Math.min(54, other.distance + 18);
      }
      this.cb.onToast("Suar Darurat Aktif!", "Kilatan suar mendorong mundur semua bayangan.", "amber");
      return;
    }

    if (this.mode !== "tenang") {
      this.hull = Math.max(0, this.hull - 1);
    } else if (this.hull > 1) {
      this.hull -= 1;
    }

    const res = this.adaptive.recordMistake();
    if (this.hull <= 0 && this.mode !== "tenang") {
      this.finishRun(false);
      return;
    }

    if (res.steppedBack) {
      this.cb.onToast(
        "Angin Mereda",
        `Ritme badai menyesuaikan ke Tier ${this.adaptive.currentTier().name} · Sonar diperjelas`,
        "calm"
      );
    } else {
      this.cb.onToast(
        `${ENTITY_NAMES[kind]} Menghantam Menara!`,
        this.mode === "tenang" ? "Jaga Tenang: sorot terus berputar, tetap fokus." : `Integritas menara tersisa ${this.hull}/${this.maxHull}`,
        "danger"
      );
    }
  }

  private finishRun(won: boolean): void {
    this.running = false;
    const clockText = won ? "06:00" : this.formatClock();
    if (won) {
      this.score += 500 + this.hull * 100;
      this.audio.playDawnBell();
    } else {
      this.audio.playFoghorn();
    }
    const { shift, tierName } = this.adaptive.finishRun(won);
    this.emitHud();
    this.cb.onFinish({
      won,
      mode: this.mode,
      score: this.score,
      banished: this.banishedCount,
      bestStreak: this.adaptive.profile.bestStreak,
      clockText,
      adaptiveShift: shift,
      tierName,
    });
  }

  public getHudSnapshot(): HudSnapshot {
    const tier = this.adaptive.currentTier();
    const perks = this.adaptive.perks;
    let lockingName: string | null = null;
    let lockingProgress = 0;

    const compassBlips = this.entities
      .filter((e) => !e.dissolving)
      .map((e) => {
        if (e.banishProgress > lockingProgress) {
          lockingProgress = e.banishProgress;
          lockingName = ENTITY_NAMES[e.kind];
        }
        const relRad = angleDiff(e.angle, this.beamAngle);
        const relDeg = (relRad * 180) / Math.PI;
        const closeness = Math.max(0, Math.min(1, 1 - (e.distance - 12) / 46));
        const clarity = Math.min(1, tier.compassClarity + (perks.sonarKabut ? 0.22 : 0) + (this.sonarPulseLeft > 0 ? 0.45 : 0));
        return { relDeg, closeness, clarity, kind: e.kind };
      });

    return {
      running: this.running,
      mode: this.mode,
      clockText: this.formatClock(),
      hourProgress: Math.min(1, this.elapsedSec / this.shiftDurationSec),
      beamDeg: Math.round((this.beamAngle * 180) / Math.PI) % 360,
      fuel: Math.round(this.fuel),
      hull: this.hull,
      maxHull: this.maxHull,
      score: this.score,
      banishedCount: this.banishedCount,
      streak: this.adaptive.runStreak,
      tier,
      perks: { ...perks },
      radio: { ...this.radio },
      lockingName,
      lockingProgress,
      blackoutActive: this.blackoutLeft > 0,
      compassBlips,
      sonarPulseLeft: this.sonarPulseLeft,
      edgeThreatLeft: compassBlips.reduce((m, b) => (b.relDeg < -26 ? Math.max(m, b.closeness) : m), 0),
      edgeThreatRight: compassBlips.reduce((m, b) => (b.relDeg > 26 ? Math.max(m, b.closeness) : m), 0),
    };
  }

  private emitHud(): void {
    this.cb.onHud(this.getHudSnapshot());
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
  }
}
