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
- **Active Branch:** `beta` (synced to `black-kitty` @ `857667a`, now ahead with full animation library checkpoint)
- **CWS Status:** `release` `v1.2.0` submitted for review (`dist/chrome-kitty-v1.2.0.zip`, `2.16 MB`). `PRIVACY.md` live at `https://github.com/anubhavbaghel/chromekitty/blob/release/PRIVACY.md`.
- **Last Done (`beta`):**
  - Updated Pixel Kitty `master.png` and integrated 16-frame `walk` (`walk_01..16.png` @ `10 FPS`, `reverse: true` pending live Chrome check).
  - Built approved **Group 1 Static Poses** (`8` each in `assets/sprites/{white,black}/poses/`).
  - Achieved **38/38 verified live animations (`19` White + `19` Black)**: `idle`, `walk`, `run`, `loaf`, `lay`, `sleep`, `eat`, `drink`, `groom`, `yawn`, `stretch`, `curious`, `shake`, `petting`, `stalk`, `scratch`, `pounce`, `paw_tap`, `duo_play_fight`.
  - Fixed `getAnimation()` in `content/animation-registry.js` so custom overrides work for **both** `white` and `black`; added `override.prefix` support (`pf_01..08.png`) and `override.reverse`.
  - Wired all new animations into `content/content-script.js`, personality-weighted routines in `content/behavior-scheduler.js`, `duo_play_fight` + `walkTogether` in `content/duo-coordinator.js`, and all 19 animations into the popup **Test mode** dropdown.
- **Next Up (`beta`):**
  - Finish playback QA in Chrome (especially Black Kitty `walk` direction & `walk_15.png` white triangle). **Strip dev Test mode panel before merging to `release`.**
  - Add remaining priority animations: `vertical_jump`, `small_hop`, `wake_up`, `duo_nose_lean` (`nose_to_nose`), and remaining Laser Play/expression clips.
  - When ready, merge `beta` → `black-kitty` / `release` (`v1.3.0` or `v2.0.0`).
- **Sync Protocol:** Run `git pull` before starting; update this **Current Handoff** block (in place) and `git push` when handing off between machines.
