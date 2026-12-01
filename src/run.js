import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { GAME_URL, STATE_FILE, SHOT_FILE, CHECKPOINT_MS, RELOAD_MS, VIEWPORT } from "./config.js";

const log = (...a) => console.log(new Date().toISOString(), ...a);
if (!fs.existsSync(STATE_FILE)) {
  console.error(`Missing ${STATE_FILE}. Run "npm run login" on your PC first and copy data/state.json here.`);
  process.exit(1);
}
fs.mkdirSync(path.dirname(SHOT_FILE), { recursive: true });

async function session() {
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--mute-audio"] });
  const ctx = await browser.newContext({ viewport: VIEWPORT, storageState: STATE_FILE });
  const page = await ctx.newPage();
  let dead = false;
  page.on("crash", () => { dead = true; log("page crashed"); });
  page.on("pageerror", (e) => log("pageerror:", e.message));
  browser.on("disconnected", () => { dead = true; });
  page.on("console", (m) => { if (m.text().startsWith("[click]")) log(m.text()); });
  await page.addInitScript({ path: "src/clicker.js" }); // re-injected on every load/reload

  await page.goto(GAME_URL, { waitUntil: "domcontentloaded" });
  log("game loaded");

  const started = Date.now();
  let lastCheckpoint = 0;
  while (!dead) {
    await new Promise((r) => setTimeout(r, 15_000));
    if (Date.now() - lastCheckpoint >= CHECKPOINT_MS) {
      lastCheckpoint = Date.now();
      try {
        await ctx.storageState({ path: STATE_FILE });         // keep session/localStorage fresh
        await page.screenshot({ path: SHOT_FILE });
        const hidden = await page.evaluate(() => document.hidden);
        log(`checkpoint ok (document.hidden=${hidden})`);
      } catch (e) { log("checkpoint failed:", e.message); dead = true; }
    }
    if (RELOAD_MS && Date.now() - started > RELOAD_MS) { log("scheduled reload"); break; }
  }
  await ctx.storageState({ path: STATE_FILE }).catch(() => {});
  await browser.close().catch(() => {});
}

process.on("SIGTERM", () => process.exit(0));
while (true) {
  try { await session(); } catch (e) { log("session error:", e.message); }
  await new Promise((r) => setTimeout(r, 10_000)); // back-off, then restart
}
