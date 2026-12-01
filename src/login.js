// Run this ON YOUR OWN PC (needs a window). You log in by hand; nothing is typed by the script.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { GAME_URL, STATE_FILE, VIEWPORT } from "./config.js";

fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
const browser = await chromium.launch({ headless: false });
const ctx = await browser.newContext({ viewport: VIEWPORT });
const page = await ctx.newPage();
await page.goto(GAME_URL);
console.log("Log in / load your club in the window, then press ENTER here to save the session.");
await new Promise((r) => process.stdin.once("data", r));
await ctx.storageState({ path: STATE_FILE });
console.log("Saved", STATE_FILE);
await browser.close();
process.exit(0);
