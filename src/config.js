export const GAME_URL = process.env.GAME_URL || "https://nightclubcity.eu/";
export const STATE_FILE = process.env.STATE_FILE || "data/state.json";
export const SHOT_FILE = process.env.SHOT_FILE || "data/last.png";
// How often to save the session back to disk and take a screenshot.
export const CHECKPOINT_MS = Number(process.env.CHECKPOINT_MS || 5 * 60_000);
// Reload the page this often to avoid memory growth (0 = never).
export const RELOAD_MS = Number(process.env.RELOAD_MS || 6 * 60 * 60_000);
export const VIEWPORT = { width: 1280, height: 720 };
