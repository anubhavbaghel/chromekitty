# Chrome Kitty — Shared Agent Memory

Keep this file **short (< 600 tokens)**. Overwrite **Current Handoff** in place instead of appending logs.

## Branch Map
- `release` — Stable Chrome Web Store (CWS) builds. Latest: **`v2.0.1`** (tag `v2.0.1`, fight standoff + cartoon cloud + White `paw_tap` fix + `small_hop` polish).
- `black-kitty` — Active dev: Black Kitty sprites + multi-cat mode (`White` / `Black` / `Both`) + `content/duo-coordinator.js`.
- `beta` — Experiments/integration (merged into `release` at `v2.0.1`).
- `master` — **Stale** (`0.2.82`); do not base work on it.

## Rules (Save Tokens & Pass CWS Review)
- Vanilla JS/HTML/CSS, MV3, Shadow DOM (`all: initial; zoom: 1`). Zero external network calls or remote code.
- Permissions: `"storage"` only. Justify `<all_urls>` via Shadow DOM overlay + zero data collection.
- `content/audio-synth.js`: keep `AudioContext` lazy (no eager init in constructor).
- `content/content-script.js`: sync `sfxEnabled`, `laserEnabled`, `playModeEnabled` in both `mountPet()` and `storage.onChanged`.
- Packaging: zip runtime files + needed sprites only (exclude `.git/`, `behaviours/`, `*.md`, `VERSION`, unused `surface-scanner.js` & unused coat folders) with **POSIX forward slashes** into `dist/` (gitignored).
- Never commit build zips or store screenshots; regenerate screenshots only on major UI/feature changes.

## Current Handoff (Overwrite In Place)
- **Updated:** 2026-12-29
- **Active Branch:** `release` (merged `beta` @ `v2.0.1`)
- **CWS Status:** **`v2.0.1`** packaged cleanly into `dist/chrome-kitty-v2.0.1.zip` and published to GitHub Releases. `PRIVACY.md` live at `https://github.com/anubhavbaghel/chromekitty/blob/release/PRIVACY.md`.
- **Last Done (`release` `v2.0.1`):**
  - Added dedicated 8-frame `duo_fight_standoff` for both cats (fierce-cute arched back → hiss → coil → lunge), keeping `duo_play_fight` separate for `playTogether()`.
  - Fixed `playFight()` to sprint both cats straight toward their midpoint (`skipCatch: true`, distance-based timeout) → `duo_fight_standoff` → cartoon fight cloud → `shake`.
  - Added one-click **Play Fight** button in `Both` mode (`popup/popup.{html,css,js}` + `CHROME_KITTY_DUO_ACTION`).
  - Replaced White Kitty's glitchy `paw_tap` with a cohesive 8-frame sitting animation (`bottom = 113`).
  - Removed spammy `small_hop` triggers (petting streak, chase catch, post-walk, fast scroll); narrowed autonomous `bounce` to 5%.
  - Passed full QA: `node -c` on all JS files, `permissions: ["storage"]` only, lazy `AudioContext`, zero external calls.
- **Next Up:**
  - Upload `dist/chrome-kitty-v2.0.1.zip` to Chrome Web Store Developer Dashboard if updating the store listing.
  - Real cat voice audio pack (plan saved in artifacts, pending approval).
- **Sync Protocol:** Run `git pull` before starting; update this **Current Handoff** block (in place) and `git push` when handing off between machines.
