# Chrome Kitty — Shared Agent Memory

Keep this file **short (< 600 tokens)**. Overwrite **Current Handoff** in place instead of appending logs.

## Branch Map
- `release` — Stable Chrome Web Store (CWS) builds. Latest: **`v1.2.0`** (tag `v1.2.0`, White Kitty only).
- `black-kitty` — Active dev: Black Kitty sprites + multi-cat mode (`White` / `Black` / `Both`) + `content/duo-coordinator.js`.
- `beta` — Experiments/integration (merged into `release` at `v0.2.104`).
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
- **Active Branch:** `black-kitty` (next work)
- **CWS Status:** `v1.2.0` submitted for review (`dist/chrome-kitty-v1.2.0.zip`, `2.16 MB`). `PRIVACY.md` live at `https://github.com/anubhavbaghel/chromekitty/blob/release/PRIVACY.md`.
- **Last Done (`release` @ `ff5ffb6` / `6403b07`):**
  - Tightened `web_accessible_resources` to `assets/sprites/white/*`; removed unused `content/surface-scanner.js` from manifest.
  - Fixed initial `sfxEnabled` sync & duplicate `setPlayModeEnabled`; made `AudioContext` lazy.
  - Redesigned curvy compact popup (`316px`) with Light/Dark mode (`popupTheme` in `chrome.storage.local`).
  - Added `PRIVACY.md`, bumped to `v1.2.0`, pushed `release` + tag `v1.2.0`, generated CWS `1280×800` screenshots + `440×280` promo tile in local `dist/store-assets/`.
- **Next Up (`black-kitty`):**
  - Merge/port `release` `v1.2.0` fixes (curvy Light/Dark popup, lazy audio, initial `sfxEnabled` sync, `PRIVACY.md`) into `black-kitty` carefully while keeping multi-cat selector & `duo-coordinator.js`.
  - Continue Black Kitty sprite integration & testing.
- **Sync Protocol:** Run `git pull` before starting; update this **Current Handoff** block (in place) and `git push` when handing off between machines.
