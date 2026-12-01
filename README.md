# club-keeper
Keeps your Nightclub City tab open in a headless browser so the club keeps running.

## 1. Log in once (on your PC, not the server)
    npm install
    npx playwright install chromium
    npm run login        # log in by hand in the window, press ENTER in the terminal
This creates `data/state.json` (your session). Treat it like a password: never commit or share it.

## 2. Run
Local test:      `npm start`
Server (Docker): copy this folder incl. `data/state.json` to a VPS, then `docker compose up -d --build`
Check it:        `docker compose logs -f` and look at `data/last.png` (refreshed every 5 min).

## Notes
- If the game logs you out, repeat step 1 and replace `data/state.json`.
- Env vars: CHECKPOINT_MS, RELOAD_MS, GAME_URL (see src/config.js).
- Only runs the page; it does no clicking. Add actions in src/run.js if your club needs them.
