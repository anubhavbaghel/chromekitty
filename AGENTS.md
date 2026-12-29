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
- **Active Branch:** `beta` (ahead of `black-kitty` @ `857667a` with 46-animation library, scale normalization, personality behaviors & laser height)
- **CWS Status:** `release` `v1.2.0` submitted for review (`dist/chrome-kitty-v1.2.0.zip`, `2.16 MB`). `PRIVACY.md` live at `https://github.com/anubhavbaghel/chromekitty/blob/release/PRIVACY.md`.
- **Last Done (`beta`):**
  - Reached **46/46 verified live animations (`23` White + `23` Black) + `16` static poses (`8` each)**: added `vertical_jump`, `wake_up`, `small_hop`, `duo_nose_lean`; recreated spotless `black/walk` (8f @ 10 FPS, no `reverse`) and `black/paw_tap` (8f @ 8 FPS, flipped right, tail loops cleaned).
  - Normalized both cats to identical **`120 × 120 px`** box in `content/pet-renderer.js` and aligned all animation ground baselines to **`bottom = 113`**.
  - Upgraded personality behaviors (isolated across `White`, `Black`, `Both`): White playful/happy/bouncy, Black calm/regal/fierce; replaced legacy dead orange cues (`paw`/`knead`/`look`/`startle`/`slow_blink`/`notice`).
  - Upgraded **Laser Mode**: full viewport vertical height (`16 px` to `floorY + 104`), `run` far / `stalk` only when near & low (`<= 150 px`, `height < 36 px`), `vertical_jump` with parabolic `18–90 px` arc when overhead.
  - Fixed direction-aware facing via `options.facing` in `playAutonomous()` and `assignLeftRight()` in `content/duo-coordinator.js` (so `noseToNose`, `playFight`, `sleepTogether`, `eatTogether` always face each other).
  - Added sleep dream bubbles for both cats (`startSleepDreams()`, also active in Test mode) and varied cat-food hunger bubbles (`🐟`, `🍤`, `🥛`, `🥫`, `🍗`, `🐠`).
- **Next Up (`beta`):**
  - Final live smoke test of `White` / `Black` / `Both`, laser vertical jump, sleep dreams, and new `black/walk` & `black/paw_tap`.
  - When ready for release: **strip dev Test mode panel** from `popup/`, bump version in `manifest.json`, build POSIX zip in `dist/`, merge `beta` → `black-kitty` / `release`.
- **Sync Protocol:** Run `git pull` before starting; update this **Current Handoff** block (in place) and `git push` when handing off between machines.
