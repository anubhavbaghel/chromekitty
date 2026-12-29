# Chrome Kitty — Shared Agent Memory

Keep this file **short (< 600 tokens)**. Overwrite **Current Handoff** in place instead of appending logs.

## Branch Map
- `release` — Stable Chrome Web Store (CWS) builds. Latest: **`v2.1.0`** (tag `v2.1.0`, 12-sound formant synth + 4 meow contours + soft purr + click polish).
- `black-kitty` — Active dev: Black Kitty sprites + multi-cat mode (`White` / `Black` / `Both`) + `content/duo-coordinator.js`.
- `beta` — Experiments/integration (merged into `release` at `v2.1.0`).
- `master` — **Stale** (`0.2.82`); do not base work on it.

## Rules (Save Tokens & Pass CWS Review)
- Vanilla JS/HTML/CSS, MV3, Shadow DOM (`all: initial; zoom: 1`). Zero external network calls or remote code.
- Permissions: `"storage"` only. Justify `<all_urls>` via Shadow DOM overlay + zero data collection.
- `content/audio-synth.js`: keep `AudioContext` lazy (no eager init in constructor).
- `content/content-script.js`: sync `sfxEnabled`, `laserEnabled`, `playModeEnabled` in both `mountPet()` and `storage.onChanged`.
- Packaging: zip runtime files + needed sprites only (exclude `.git/`, `behaviours/`, `*.md`, `VERSION`, unused `surface-scanner.js` & unused coat folders) with **POSIX forward slashes** into `dist/` (gitignored).
- Never commit build zips or store screenshots; regenerate screenshots only on major UI/feature changes.
- Auto-release: automatically bump version, tag, package `dist/chrome-kitty-vX.Y.Z.zip`, merge `beta` → `release`, push, and publish a GitHub Release whenever significant fixes/features are completed.

## Current Handoff (Overwrite In Place)
- **Updated:** 2026-12-29
- **Active Branch:** `release` (merged `beta` @ `v2.1.0`)
- **CWS Status:** **`v2.1.0`** packaged cleanly into `dist/chrome-kitty-v2.1.0.zip` and published to GitHub Releases. `PRIVACY.md` live at `https://github.com/anubhavbaghel/chromekitty/blob/release/PRIVACY.md`.
- **Last Done (`release` `v2.1.0`):**
  - Built 12-sound custom Web Audio formant synth in `content/audio-synth.js` (`0 KB` added, lazy `AudioContext`, distinct White/Black voice profiles, cooldowns, max 2 voices, hidden-tab mute).
  - Softened `playPurr()` to cozy high-passed triangle waves (`90–108 Hz`) + airy breath LFO (removed heavy sawtooth bass).
  - Added 4 research-backed meow contours (`greeting`, `request`, `curious`, `complaint` + `±4%` jitter) wired to clicks, hunger, wake-up, curious, rare walks, and boundary swats.
  - Wired `lap`, `yawn`, `bell`, `chirp`, `scratch`, `hop`, `hiss`, `sleep_sigh` across `animation-controller.js`, `duo-coordinator.js`, and `content-script.js`.
  - Removed legacy CSS `kitty-happy-bounce` from `.kitty-sprite` and removed `pounce` from rapid double-tap (Black now plays `shake`).
  - Passed full QA: `14/14` JS `node -c`, `permissions: ["storage"]` only, lazy `AudioContext`, zero external calls.
- **Next Up:**
  - Upload `dist/chrome-kitty-v2.1.0.zip` to Chrome Web Store Developer Dashboard if updating the store listing.
  - Optional: add a slim Volume slider in the popup if desired.
- **Sync Protocol:** Run `git pull` before starting; update this **Current Handoff** block (in place) and `git push` when handing off between machines.
