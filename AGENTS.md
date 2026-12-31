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
- **Updated:** 2026-12-31
- **Active Branch:** `beta` (synced with `release` @ `v2.1.0`)
- **CWS Status:** **`v1.2.0`** is **Published - unlisted** (approved 2026-12-31). **`v2.1.0`** packaged cleanly into `dist/chrome-kitty-v2.1.0.zip` and published to GitHub Releases (ready to upload as update). `PRIVACY.md` live at `https://github.com/anubhavbaghel/chromekitty/blob/release/PRIVACY.md`.
- **Last Done:**
  - Restored collapsible **Test mode** animation tester (24 animations incl. `duo_fight_standoff` & `duo_play_fight`) in `popup/popup.{html,css,js}`, auto-gated to unpacked installs via `!('update_url' in chrome.runtime.getManifest())` so CWS builds never show it.
  - Added continuity planning docs in `docs/` (`animation_production_plan.md`, `duo_interaction_storyboards.md`, `cat_audio_plan.md`).
  - Prior (`v2.1.0`): 12-sound Web Audio formant synth, soft purr (`90–108 Hz` triangle), 4 meow contours, click polish (removed CSS `kitty-happy-bounce` & rapid-tap `pounce`).
- **Next Up:**
  - Upload `dist/chrome-kitty-v2.1.0.zip` to Chrome Web Store Developer Dashboard if updating the store listing.
  - Optional: add a slim Volume slider in the popup if desired.
- **Sync Protocol:** Run `git pull` before starting; update this **Current Handoff** block (in place) and `git push` when handing off between machines.
