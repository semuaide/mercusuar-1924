import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-webgl",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") errs.push(m.type() + ": " + m.text());
});
page.on("requestfailed", (q) => errs.push("requestfailed: " + q.url()));
page.on("response", (q) => {
  if (q.status() >= 400) errs.push("HTTP " + q.status() + ": " + q.url());
});

await page.goto("http://127.0.0.1:4424/mercusuar-1924/", { waitUntil: "networkidle" });
await page.waitForTimeout(1200);

// 1. Title screenshot
await page.screenshot({ path: "previews/01-title.png" });

// 2. Start gameplay, verify touch drag + generator + radio + adaptive engine
await page.click("#btn-start");
await page.waitForTimeout(1000);

// Place preview entities nicely framed in the volumetric beam
await page.evaluate(() => {
  window.__m1924.game.debugPlacePreview();
});
await page.waitForTimeout(700);
await page.screenshot({ path: "previews/02-gameplay.png" });

// Check HUD bounding boxes for zero overlap
const hudOverlap = await page.evaluate(() => {
  const ids = ["h-clock", "h-compass", "h-hull", "btn-gen", "dial-pad", "btn-radio"];
  const rects = ids.map((id) => {
    const el = document.getElementById(id);
    if (!el) return { id, missing: true };
    const r = el.getBoundingClientRect();
    return { id, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  });
  const overlaps = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      if (a.missing || b.missing) continue;
      if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) {
        overlaps.push(a.id + "<->" + b.id);
      }
    }
  }
  return { rects, overlaps };
});

// Test Adaptive Engine scaling UP and stepping BACK
const adaptiveTest = await page.evaluate(() => {
  localStorage.removeItem("mercusuar-adaptive-v1");
  const eng = window.__m1924.game.adaptive;
  eng.profile.skillRating = 3.2;
  eng.startRun("malam");
  const startRating = eng.profile.skillRating;
  const startTier = eng.currentTier().name;

  // Simulate 5 fast banishes (should scale UP and unlock perks!)
  let upNotice = null;
  const perksUnlocked = [];
  for (let i = 0; i < 5; i++) {
    eng.sampleGenerator(0.85);
    const r = eng.recordBanish(1600);
    if (r.tierShift === "up") upNotice = r.newTierName;
    if (r.newPerk) perksUnlocked.push(r.newPerk);
  }
  const afterUpRating = Number(eng.profile.skillRating.toFixed(2));
  const afterUpTier = eng.currentTier().name;

  // Simulate 2 consecutive mistakes (should gently step BACK!)
  eng.recordMistake();
  const m2 = eng.recordMistake();
  const afterMistakesRating = Number(eng.profile.skillRating.toFixed(2));
  const afterMistakesTier = eng.currentTier().name;

  // Simulate loss (steps back further)
  const fin = eng.finishRun(false);
  const afterLossRating = Number(eng.profile.skillRating.toFixed(2));

  return {
    startRating,
    startTier,
    afterUpRating,
    afterUpTier,
    upNotice,
    perksUnlocked,
    steppedBack: m2.steppedBack,
    afterMistakesRating,
    afterMistakesTier,
    afterLossRating,
    lossShift: fin.shift,
    stored: Boolean(localStorage.getItem("mercusuar-adaptive-v1")),
  };
});

// 3. Vault screenshot (all 18 books unlocked & covers verified)
await page.evaluate(() => {
  window.__m1924.unlockAll();
  window.__m1924.openVault();
});
await page.waitForTimeout(1200);
const coverCheck = await page.evaluate(() => {
  const imgs = [...document.querySelectorAll("#vault img")];
  const widths = imgs.map((i) => i.naturalWidth);
  const broken = imgs.filter((i) => !i.complete || i.naturalWidth < 150).map((i) => i.getAttribute("src") + ":" + i.naturalWidth);
  return { count: imgs.length, minW: Math.min(...widths), broken };
});
await page.screenshot({ path: "previews/03-books.png" });

// 4. Verify Loss Consolation Book (1 book unlocked on loss)
await page.evaluate(() => {
  localStorage.removeItem("mercusuar-pustaka-v1");
  window.__m1924.simulateResult(false);
});
await page.waitForTimeout(600);
const lossCheck = await page.evaluate(() => {
  const stored = JSON.parse(localStorage.getItem("mercusuar-pustaka-v1") || "[]");
  const imgs = [...document.querySelectorAll("#result img")].map((i) => ({ src: i.getAttribute("src"), w: i.naturalWidth }));
  const heading = document.querySelector("#result h2")?.textContent;
  return { heading, unlockedCount: stored.length, imgs };
});

// 5. Verify Reader opens with 6 Indonesian chapters
await page.evaluate(() => {
  window.__m1924.openReader(1);
});
await page.waitForTimeout(400);
const readerCheck = await page.evaluate(() => ({
  chapters: document.querySelectorAll("#reader .chapter-card").length,
  title: document.querySelector("#reader h3")?.textContent,
}));

console.log(JSON.stringify({ errs, hudOverlap, adaptiveTest, coverCheck, lossCheck, readerCheck }, null, 2));
await browser.close();
