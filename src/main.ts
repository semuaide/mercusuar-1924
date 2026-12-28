import "./style.css";
import { BOOKS, loadUnlockedIds, unlockAllBooks, unlockNewBooks, type Book } from "./data/books";
import type { GameMode } from "./game/adaptive";
import { MercusuarGame, type HudSnapshot } from "./game/game";

type ViewState = "title" | "play" | "result" | "vault" | "reader";

const canvas = document.getElementById("gl") as HTMLCanvasElement;
const ui = document.getElementById("ui") as HTMLDivElement;

let view: ViewState = "title";
let selectedMode: GameMode = "malam";
let activeBook: Book | null = null;
let returnView: ViewState = "title";
let lastResult: {
  won: boolean;
  mode: GameMode;
  score: number;
  banished: number;
  bestStreak: number;
  clockText: string;
  adaptiveShift: "up" | "down" | "steady";
  tierName: string;
  rewardBooks: Book[];
} | null = null;

let toastState: { title: string; sub: string; tone: string; visible: boolean } = {
  title: "",
  sub: "",
  tone: "amber",
  visible: false,
};
let toastTimer = 0;

function showToast(title: string, sub: string, tone: "amber" | "calm" | "danger" | "cyan" = "amber"): void {
  toastState = { title, sub, tone, visible: true };
  window.clearTimeout(toastTimer);
  updateToastDom();
  toastTimer = window.setTimeout(() => {
    toastState.visible = false;
    updateToastDom();
  }, 2700);
}

function updateToastDom(): void {
  const el = document.getElementById("hud-toast");
  if (!el) return;
  el.className = `toast ${toastState.tone}${toastState.visible ? "" : " hidden"}`;
  el.innerHTML = `<b>${esc(toastState.title)}</b><small>${esc(toastState.sub)}</small>`;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function bearingName(deg: number): string {
  const dirs = ["U", "TL", "T", "TG", "S", "BD", "B", "BL"];
  return dirs[Math.round(deg / 45) % 8];
}

const game = new MercusuarGame(canvas, {
  onHud: (hud) => {
    if (view === "play") patchHud(hud);
  },
  onToast: (title, sub, tone) => showToast(title, sub, tone),
  onFinish: (res) => {
    const count = res.won ? (res.mode === "ekstrem" ? 3 : 2) : 1; // 1 consolation book on loss!
    const rewardBooks = unlockNewBooks(count);
    lastResult = { ...res, rewardBooks };
    view = "result";
    render();
  },
});

// One-finger 360° touch/pointer drag on the 3D ocean canvas
let draggingCanvas = false;
let lastX = 0;
canvas.addEventListener("pointerdown", (e) => {
  if (view !== "play") return;
  draggingCanvas = true;
  lastX = e.clientX;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (!draggingCanvas || view !== "play") return;
  const dx = e.clientX - lastX;
  lastX = e.clientX;
  game.rotateByPixels(dx);
});
canvas.addEventListener("pointerup", () => { draggingCanvas = false; });
canvas.addEventListener("pointercancel", () => { draggingCanvas = false; });

function render(): void {
  if (view === "title") {
    const unlocked = loadUnlockedIds().length;
    const tier = game.adaptive.currentTier();
    ui.innerHTML = `
      <div class="title-screen">
        <div class="title-top">
          <span class="brand-chip"><i></i>SEMUAIDE GITHUB</span>
          <button class="vault-btn" id="btn-vault">Pustaka <span class="count">${unlocked}/18</span></button>
        </div>

        <div class="title-hero">
          <div class="title-eyebrow">Pos Karang Utara · 1924</div>
          <h1>Mercusuar 1924</h1>
          <p class="title-sub">Putar sorot lampu Fresnel 360° di tengah badai laut, usir penyelam tenggelam, tentakel kraken &amp; kapal hantu yang mendekat, jaga generator diesel, dan setel radio darurat hingga fajar 06:00.</p>
        </div>

        <div class="title-bottom">
          <div class="adaptive-pill">
            <span>Mesin Badai Adaptif</span>
            <strong>Tier ${tier.level} · ${esc(tier.name)}</strong>
          </div>

          <div class="mode-grid">
            <button class="mode-card ${selectedMode === "malam" ? "active" : ""}" data-mode="malam">
              <b>Malam Badai</b>
              <small>Bertahan 00:00–06:00 adaptif</small>
            </button>
            <button class="mode-card ${selectedMode === "ekstrem" ? "active" : ""}" data-mode="ekstrem">
              <b>Ekstrem</b>
              <small>Gelombang cepat · 3 buku</small>
            </button>
            <button class="mode-card ${selectedMode === "tenang" ? "active" : ""}" data-mode="tenang">
              <b>Jaga Tenang</b>
              <small>Latihan badai tanpa tekanan</small>
            </button>
          </div>

          <button class="primary-btn" id="btn-start">Nyalakan Mercusuar</button>
          <div class="rules-strip">Geser layar 1 jari putar sorot 360° · Tahan sorot pada hantu laut · Pompa Generator &amp; Setel Radio</div>
        </div>
      </div>
    `;

    ui.querySelectorAll<HTMLButtonElement>(".mode-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedMode = btn.dataset.mode as GameMode;
        render();
      });
    });
    document.getElementById("btn-start")?.addEventListener("click", () => {
      view = "play";
      render();
      game.start(selectedMode);
    });
    document.getElementById("btn-vault")?.addEventListener("click", () => {
      returnView = "title";
      view = "vault";
      render();
    });
    return;
  }

  if (view === "play") {
    ui.innerHTML = `
      <div id="edge-left" class="edge-glow left"></div><div id="edge-right" class="edge-glow right"></div><div class="hud">
        <div class="hud-top-wrap">
          <div class="hud-bar">
            <div class="hud-clock">
              <b id="h-clock">00:00</b>
              <small id="h-tier">TIER 2 · WASPADA</small>
            </div>
            <div class="compass-box">
              <div class="compass-track" id="h-compass">
                <div class="compass-center"></div>
              </div>
              <div class="compass-label" id="h-deg">000° U</div>
            </div>
            <div class="hud-right">
              <div class="hull-pips" id="h-hull"></div>
              <button class="icon-btn" id="btn-mute" aria-label="Suara">${game.audio.isMuted() ? "🔇" : "🔊"}</button>
              <button class="icon-btn" id="btn-home" aria-label="Menu">✕</button>
            </div>
          </div>

          <div class="hud-subrow">
            <span class="hud-brand">SEMUAIDE GITHUB</span>
            <span class="hud-score" id="h-score">Skor 0 · Seri 0</span>
          </div>

          <div id="hud-toast" class="toast hidden"></div>
          <div id="h-lock" class="lock-indicator" style="display:none">
            <span id="h-lock-name">PENYELAM TENGGELAM</span>
            <span class="lock-bar"><i id="h-lock-fill" style="width:0%"></i></span>
          </div>
        </div>

        <div class="hud-bottom">
          <div class="perks-row" id="h-perks"></div>
          <div class="dock">
            <button class="dock-btn" id="btn-gen">
              <b>Pompa Gen</b>
              <div class="fuel-bar" id="h-fuel-wrap"><i id="h-fuel-fill" style="width:100%"></i></div>
              <small id="h-fuel-txt">100%</small>
            </button>
            <div class="dial-pad" id="dial-pad">
              <b>◀ Putar 360° ▶</b>
              <small>Geser dial atau laut</small>
            </div>
            <button class="dock-btn" id="btn-radio">
              <b>Radio 1924</b>
              <small id="h-radio-txt">Siaga</small>
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btn-mute")?.addEventListener("click", () => {
      const m = game.audio.toggleMute();
      const b = document.getElementById("btn-mute");
      if (b) b.textContent = m ? "🔇" : "🔊";
    });
    document.getElementById("btn-home")?.addEventListener("click", () => {
      game.stopToMenu();
      view = "title";
      render();
    });
    document.getElementById("btn-gen")?.addEventListener("click", () => game.pumpGenerator());
    document.getElementById("btn-radio")?.addEventListener("click", () => game.tuneRadio());

    const dial = document.getElementById("dial-pad");
    if (dial) {
      let dialDown = false;
      let dialX = 0;
      dial.addEventListener("pointerdown", (e) => {
        dialDown = true;
        dialX = e.clientX;
        dial.setPointerCapture(e.pointerId);
      });
      dial.addEventListener("pointermove", (e) => {
        if (!dialDown) return;
        const dx = e.clientX - dialX;
        dialX = e.clientX;
        game.rotateByPixels(dx * 1.45);
      });
      dial.addEventListener("pointerup", () => { dialDown = false; });
      dial.addEventListener("pointercancel", () => { dialDown = false; });
    }

    patchHud(game.getHudSnapshot());
    return;
  }

  if (view === "result" && lastResult) {
    const r = lastResult;
    const shiftText =
      r.adaptiveShift === "up"
        ? `Badai meningkat ke Tier ${r.tierName} untuk jaga berikutnya.`
        : r.adaptiveShift === "down"
          ? `Ritme badai melunak ke Tier ${r.tierName} agar lebih nyaman.`
          : `Intensitas tetap stabil di Tier ${r.tierName}.`;

    ui.innerHTML = `
      <div class="overlay" id="result">
        <div class="overlay-head">
          <h2>${r.won ? "Fajar 06:00 Tiba!" : "Lampu Mercusuar Padam"}</h2>
          <span class="brand-chip"><i></i>SEMUAIDE GITHUB</span>
        </div>

        <div class="result-card">
          <div style="font-size:13px;color:#d2e2ee;line-height:1.45">
            ${r.won
              ? "Lonceng fajar berdentang di Pulau Karang Utara. Kamu berhasil menjaga sorot Fresnel tetap hidup sepanjang malam!"
              : `Menara bertahan hingga pukul ${esc(r.clockText)}. Badai sempat menembus pertahanan, tetapi satu buku penghibur tetap terbuka untukmu.`}
          </div>

          <div class="result-stats">
            <div class="stat-box"><b>${r.score}</b><small>Skor Malam</small></div>
            <div class="stat-box"><b>${r.banished}</b><small>Bayangan Usir</small></div>
            <div class="stat-box"><b>${r.bestStreak}</b><small>Seri Terbaik</small></div>
          </div>

          <div class="adaptive-pill">
            <span>Adaptasi Badai</span>
            <strong>${esc(shiftText)}</strong>
          </div>
        </div>

        <div class="result-card">
          <b style="font-size:13px;color:var(--brass-bright)">${r.won ? `Hadiah Pustaka (${r.rewardBooks.length} Buku Baru)` : "Buku Penghibur Terbuka (1 Buku)"}</b>
          <div class="reward-grid">
            ${r.rewardBooks
              .map(
                (b) => `
              <button class="book-tile" data-book="${b.id}">
                <div class="book-cover-wrap"><img src="${b.cover}" alt="${esc(b.title)}" /></div>
                <div class="book-meta"><b>${esc(b.title)}</b><small>${esc(b.author)}</small></div>
              </button>
            `
              )
              .join("")}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto">
          <button class="ghost-btn" id="res-vault">Buka Pustaka (${loadUnlockedIds().length}/18)</button>
          <button class="primary-btn" id="res-again" style="padding:11px 12px;font-size:13px">Jaga Lagi</button>
        </div>
      </div>
    `;

    ui.querySelectorAll<HTMLButtonElement>(".book-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.book);
        activeBook = BOOKS.find((b) => b.id === id) ?? null;
        returnView = "result";
        view = "reader";
        render();
      });
    });
    document.getElementById("res-vault")?.addEventListener("click", () => {
      returnView = "title";
      view = "vault";
      render();
    });
    document.getElementById("res-again")?.addEventListener("click", () => {
      view = "play";
      render();
      game.start(selectedMode);
    });
    return;
  }

  if (view === "vault") {
    const unlocked = new Set(loadUnlockedIds());
    ui.innerHTML = `
      <div class="overlay" id="vault">
        <div class="overlay-head">
          <h2>Pustaka Mercusuar (${unlocked.size}/18)</h2>
          <button class="ghost-btn" id="vault-back">Kembali</button>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:12px">
          18 karya klasik &amp; best-seller samudra, badai, survival, dan horor kosmik dengan ringkasan Indonesia &amp; 6 bab tiap buku.
        </div>
        <div class="vault-grid">
          ${BOOKS.map((b) => {
            const open = unlocked.has(b.id);
            return `
              <button class="book-tile ${open ? "" : "locked"}" data-book="${b.id}">
                <div class="book-cover-wrap"><img src="${b.cover}" alt="${esc(b.title)}" loading="eager" /></div>
                <div class="book-meta">
                  <b>${esc(b.title)}</b>
                  <small>${open ? esc(b.author) : "Terkunci · Mainkan untuk buka"}</small>
                </div>
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `;

    document.getElementById("vault-back")?.addEventListener("click", () => {
      view = returnView;
      render();
    });
    ui.querySelectorAll<HTMLButtonElement>(".book-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.book);
        if (!unlocked.has(id)) return;
        activeBook = BOOKS.find((b) => b.id === id) ?? null;
        returnView = "vault";
        view = "reader";
        render();
      });
    });
    return;
  }

  if (view === "reader" && activeBook) {
    const b = activeBook;
    ui.innerHTML = `
      <div class="overlay" id="reader">
        <div class="overlay-head">
          <h2>Ringkasan Buku</h2>
          <button class="ghost-btn" id="reader-back">Kembali</button>
        </div>
        <div class="reader-hero">
          <img src="${b.cover}" alt="${esc(b.title)}" />
          <div>
            <h3>${esc(b.title)}</h3>
            <small style="color:var(--brass)">${esc(b.author)} · ${b.year} · ${esc(b.category)}</small>
            <p>${esc(b.summary)}</p>
          </div>
        </div>
        ${b.chapters
          .map(
            (c) => `
          <div class="chapter-card">
            <b>${esc(c.title)}</b>
            <p>${esc(c.summary)}</p>
            <div class="takeaway">Pelajaran: ${esc(c.takeaway)}</div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
    document.getElementById("reader-back")?.addEventListener("click", () => {
      view = returnView;
      render();
    });
  }
}

function patchHud(h: HudSnapshot): void {
  const clockEl = document.getElementById("h-clock");
  if (clockEl) clockEl.textContent = h.clockText;
  const tierEl = document.getElementById("h-tier");
  if (tierEl) tierEl.textContent = `TIER ${h.tier.level} · ${h.tier.name.toUpperCase()}`;
  const degEl = document.getElementById("h-deg");
  if (degEl) degEl.textContent = `${String(h.beamDeg).padStart(3, "0")}° ${bearingName(h.beamDeg)}`;
  const scoreEl = document.getElementById("h-score");
  if (scoreEl) scoreEl.textContent = `Skor ${h.score} · Seri ${h.streak}`;

  // Compass blips
  const comp = document.getElementById("h-compass");
  if (comp) {
    let html = '<div class="compass-center"></div>';
    for (const blip of h.compassBlips) {
      const pct = Math.max(4, Math.min(96, 50 + (blip.relDeg / 180) * 48));
      const color = blip.kind === "diver" ? "#6bffa8" : blip.kind === "serpent" ? "#ff7744" : "#8af5ff";
      const opacity = Math.max(0.25, Math.min(1, blip.clarity * (0.45 + blip.closeness * 0.55)));
      html += `<div class="compass-blip" style="left:${pct.toFixed(1)}%;background:${color};color:${color};opacity:${opacity.toFixed(2)}"></div>`;
    }
    comp.innerHTML = html;
  }

  // Hull pips
  const hullEl = document.getElementById("h-hull");
  if (hullEl) {
    let pips = "";
    for (let i = 0; i < h.maxHull; i++) {
      pips += `<span class="hull-pip ${i < h.hull ? "on" : ""}"></span>`;
    }
    hullEl.innerHTML = pips;
  }

  // Lock-on banish indicator
  const lockEl = document.getElementById("h-lock");
  if (lockEl) {
    if (h.lockingName && h.lockingProgress > 0.02) {
      lockEl.style.display = "flex";
      const nm = document.getElementById("h-lock-name");
      const fl = document.getElementById("h-lock-fill");
      if (nm) nm.textContent = `MENGUSIR ${h.lockingName.toUpperCase()}`;
      if (fl) fl.style.width = `${Math.round(h.lockingProgress * 100)}%`;
    } else {
      lockEl.style.display = "none";
    }
  }

  // Generator fuel
  const fuelWrap = document.getElementById("h-fuel-wrap");
  const fuelFill = document.getElementById("h-fuel-fill");
  const fuelTxt = document.getElementById("h-fuel-txt");
  const btnGen = document.getElementById("btn-gen");
  const lowFuel = h.fuel < 35 || h.blackoutActive;
  if (fuelFill) fuelFill.style.width = `${h.fuel}%`;
  if (fuelWrap) fuelWrap.className = `fuel-bar ${lowFuel ? "low" : ""}`;
  if (fuelTxt) fuelTxt.textContent = h.blackoutActive ? "PADAM!" : `${h.fuel}%`;
  if (btnGen) btnGen.className = `dock-btn ${lowFuel ? "warn" : ""}`;

  // Radio button
  const btnRadio = document.getElementById("btn-radio");
  const radioTxt = document.getElementById("h-radio-txt");
  if (btnRadio) btnRadio.className = `dock-btn ${h.radio.active ? "signal" : ""}`;
  if (radioTxt) radioTxt.textContent = h.radio.active ? `${h.radio.freqLabel}!` : h.sonarPulseLeft > 0 ? "Sonar Aktif" : "Siaga";

  const elL = document.getElementById("edge-left");
  if (elL) elL.style.opacity = h.edgeThreatLeft > 0.35 ? String(((h.edgeThreatLeft - 0.35) / 0.65).toFixed(2)) : "0";
  const elR = document.getElementById("edge-right");
  if (elR) elR.style.opacity = h.edgeThreatRight > 0.35 ? String(((h.edgeThreatRight - 0.35) / 0.65).toFixed(2)) : "0";

  // Active automatic perks
  const perksEl = document.getElementById("h-perks");
  if (perksEl) {
    const pills: string[] = [];
    if (h.perks.lensaFokus) pills.push("Lensa Fokus");
    if (h.perks.dinamoStabil) pills.push("Dinamo Stabil");
    if (h.perks.sonarKabut) pills.push("Sonar Kabut");
    if (h.perks.suarDarurat) pills.push("Suar Darurat");
    perksEl.innerHTML = pills.map((p) => `<span class="perk-pill">${p}</span>`).join("");
  }
}

// Clean verification hooks for automated Playwright review
(window as unknown as Record<string, unknown>).__m1924 = {
  game,
  unlockAll: () => {
    unlockAllBooks();
  },
  openVault: () => {
    returnView = "title";
    view = "vault";
    render();
  },
  openReader: (id: number) => {
    activeBook = BOOKS.find((b) => b.id === id) ?? BOOKS[0];
    returnView = "vault";
    view = "reader";
    render();
  },
  simulateResult: (won: boolean) => {
    const count = won ? 2 : 1;
    const rewardBooks = unlockNewBooks(count);
    const { shift, tierName } = game.adaptive.finishRun(won);
    lastResult = {
      won,
      mode: selectedMode,
      score: won ? 1420 : 480,
      banished: won ? 11 : 4,
      bestStreak: won ? 6 : 2,
      clockText: won ? "06:00" : "03:18",
      adaptiveShift: shift,
      tierName,
      rewardBooks,
    };
    view = "result";
    render();
  },
};

render();
