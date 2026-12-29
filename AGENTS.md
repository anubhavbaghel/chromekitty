# Chrome Kitty — Shared Agent Memory

Keep this file **short (< 600 tokens)**. Overwrite **Current Handoff** in place instead of appending logs.

## Branch Map
- `release` — Stable Chrome Web Store (CWS) builds. Latest: **`v2.0.0`** (tag `v2.0.0`, White + Black/Pixel Kitty + Duo Mode).
- `black-kitty` — Active dev: Black Kitty sprites + multi-cat mode (`White` / `Black` / `Both`) + `content/duo-coordinator.js`.
- `beta` — Experiments/integration (merged into `release` at `v2.0.0`).
- `master` — **Stale** (`0.2.82`); do not base work on it.

## Rules (Save Tokens & Pass CWS Review)
- Vanilla JS/HTML/CSS, MV3, Shadow DOM (`all: initial; zoom: 1`). Zero external network calls or remote code.
- Permissions: `"storage"` only. Justify `<all_urls>` via Shadow DOM overlay + zero data collection.
- `content/audio-synth.js`: keep `AudioContext` lazy (no eager init in constructor).
- `content/content-script.js`: sync `sfxEnabled`, `laserEnabled`, `playModeEnabled` in both `mountPet()` and `storage.onChanged`.
- Packaging: zip runtime files + needed sprites only (exclude `.git/`, `behaviours/`, `*.md`, `VERSION`, unused `surface-scanner.js` & unused coat folders) with **POSIX forward slashes** into `dist/` (gitignored).
- Never commit build zips or store screenshots; regenerate screenshots only on major UI/feature changes.

## Current Handoff (Overwrite In Place)
- **Updated:** 2026-12-29 (work laptop)
- **Active Branch:** `release` (merged `beta` @ `v2.0.0`)
- **CWS Status:** **`v2.0.0`** packaged cleanly into `dist/chrome-kitty-v2.0.0.zip` (ready to upload to CWS). Prior `v1.2.0` (`2.16 MB`). `PRIVACY.md` live at `https://github.com/anubhavbaghel/chromekitty/blob/release/PRIVACY.md`.
- **Last Done (`release` `v2.0.0`):**
  - Stripped dev **Test mode** panel from `popup/popup.{html,css,js}`, bumped `manifest.json` & `VERSION` to `2.0.0`.
  - Passed full QA suite: `14/14` JS files `node -c`, `permissions: ["storage"]` only, no `surface-scanner.js`, lazy `AudioContext`, zero external network calls (only SVG XML namespace), `46/46` animations + `16/16` static poses verified on disk.
  - Includes White + Black/Pixel Kitty, `White | Black | Both` picker, uniform `120 × 120 px` box & `bottom = 113` leveling, isolated personality behaviors, full-viewport vertical laser + height-gated `stalk`, direction-aware `duo-coordinator.js` (`noseToNose`, `playFight`, `walkTogether`, `sleepTogether`, `eatTogether`, `runTogether`), sleep dreams & varied cat-food hunger bubbles.
- **Next Up:**
  - Upload `dist/chrome-kitty-v2.0.0.zip` to Chrome Web Store Developer Dashboard (update store screenshots if desired).
  - Run `git push origin beta release v2.0.0` when ready to publish to GitHub.
- **Sync Protocol:** Run `git pull` before starting; update this **Current Handoff** block (in place) and `git push` when handing off between machines.
