# Changelog

All notable changes to Chrome Kitty will be documented in this file.

## [1.2.0] - 2026-12-29
### Added
- **Redesigned Curvy Popup**: Rebuilt `popup/popup.html`, `popup/popup.css`, and `popup/popup.js` with a compact layout (`316px` wide), rounded cards, pill chips, inline SVG icons, care actions at the top (`Feed`, `Milk`, `Play`), a 2×2 needs grid, compact mode chips (`Laser`, `Chase`, `Sound`), header hide/power controls, and a live status footer with `Reset position`.
- **Light & Dark Mode**: Added a sun/moon theme toggle in the popup header with persisted `popupTheme` preference (`shared/storage.js`) and automatic `prefers-color-scheme` default.

### Fixed
- **Initial Sound Sync**: Synced `ChromeKittyAudio.setEnabled(Boolean(settings.sfxEnabled))` during `mountPet()` in `content/content-script.js` and removed the duplicate `setPlayModeEnabled` call.
- **Lazy AudioContext**: Deferred `AudioContext` creation in `content/audio-synth.js` until the first sound plays to avoid Chrome autoplay warnings.

### Changed
- **Chrome Web Store Prep**: Tightened `web_accessible_resources` in `manifest.json` to `assets/sprites/white/*` and removed unused `content/surface-scanner.js` from `content_scripts`.

## [1.1.1] - 2026-12-12
### Changed
- Removed "pixel-art" / "Pixel Pet" wording from `manifest.json` description and `popup/popup.html` subtitle.

## [1.1.0] - 2026-12-11
### Release
- **White Kitty Only**: Removed the Orange Kitty coat option and locked character to White Kitty (`shared/storage.js`, `popup/popup.html`, `popup/popup.js`).
- **Sound On by Default**: Enabled `sfxEnabled: true` by default in `shared/storage.js` with the popup Sound toggle to turn it off.
- **Clean Release Popup**: Removed the Animation Status box and animation testing controls (`#test-animation-select`, `#btn-test-anim`) from `popup/popup.html` and `popup/popup.js`.
- Includes all `beta` improvements through `0.2.104` (Play Mode, Laser Toy height/priority fixes, in-place Feed/Milk, continuous idle sleep with sustained-disturbance wake, prominent `lay`, energy balance, and instant master-image mount).

## [0.2.104] - 2026-12-11
### Fixed
- `content/pet-renderer.js`: Hid `.kitty-svg` by default (`display: none`) and made `.kitty-sprite` visible by default (`display: block`), only showing the fallback SVG when `mode-svg` is explicitly activated.

## [0.2.103] - 2026-12-11
### Fixed
- `content/pet-renderer.js` & `content/content-script.js`: Pre-populated `.kitty-sprite` with the character's master image (`assets/sprites/white/character/master.png` / `assets/sprites/character/master-final.png`) and enabled `mode-sprite` immediately on `mount()` to eliminate the initial pixelated fallback SVG flash while `idle` frames preload.

## [0.2.102] - 2026-12-11
### Changed
- `content/animation-controller.js` & `content/behavior-scheduler.js`: Set both **Feed** (`eat`) and **Milk** (`drink`) animation durations to `5000ms` (`5s`).

## [0.2.101] - 2026-12-11
### Changed
- `content/animation-controller.js` & `content/behavior-scheduler.js`: Set both **Feed** (`eat`) and **Milk** (`drink`) animation durations to `7000ms` (`7s`).

## [0.2.100] - 2026-12-11
### Changed
- `content/animation-controller.js` & `content/behavior-scheduler.js`: Increased **Milk** (`drink`) animation duration to `10000ms` (`10s`) on popup click and `9500–11000ms` in autonomous routines.

## [0.2.99] - 2026-12-11
### Balanced
- `content/behavior-scheduler.js`: Made `lay` (sploot) much more prominent (`50%` primary routine roll + White Kitty fallback, `16–24s` duration) so the cat spends at least as much or more time laying down as in `idle`.

## [0.2.98] - 2026-12-11
### Balanced
- `content/behavior-scheduler.js` & `content/interaction-controller.js`: Added slow general energy depletion (`-2` per routine, smaller `+4`/`+2` loaf/sit restores) and faster energy drain while playing (`-18` for `play`/`stalk` and **Play** button, plus `-8` per **Play Mode** cursor chase or **Laser Toy** chase via `onPlayActivity()`).

## [0.2.97] - 2026-12-11
### Fixed
- `content/animation-controller.js`: Fixed the cat becoming `idle` mid-chase before reaching the cursor/laser by tracking `chaseUpdatedTs` whenever `chaseTargetX` updates and raising the safety timeout from `2600ms` to `8000ms` in `chaseToX()` (and `4000ms` to `10000ms` in `chaseToLaser()`).

## [0.2.96] - 2026-12-11
### Improved
- `content/behavior-scheduler.js`, `content/animation-controller.js`, `content/interaction-controller.js`: When the user is idle for `18s+`, the cat now enters continuous deep sleep (`durationMs: 0`) and stays asleep until directly interacted with or continuously disturbed for `5s` (activity gaps `< 1.5s`; close cursor proximity within `110px` counts at `2x` speed).

## [0.2.95] - 2026-12-11
### Removed
- Removed `slow_blink` and `double_blink` sprites (`assets/sprites/white/slow_blink/`, `assets/sprites/white/double_blink/`) and all references from `animation-registry.js`, `animation-controller.js`, `interaction-controller.js`, `popup/popup.html`, and `behaviours/`.

## [0.2.94] - 2026-12-11
### Changed
- `content/content-script.js`: Clicking **Feed** (`eat`) or **Milk** (`drink`) in the popup now plays the animation immediately at the cat's current position without spawning the independent bowl.

## [0.2.93] - 2026-12-11
### Fixed
- `content/interaction-controller.js`: Fixed Play Mode ignoring the cursor while or right after showing expressions (such as `'♥'` on catch/loaf) by reducing the Play Mode re-trigger cooldown from `2500ms` to `400ms` and allowing Play Mode to wake/interrupt resting states (`sleep`, `lay`, `loaf`).

## [0.2.92] - 2026-12-11
### Removed
- Removed the `groom` animation sprites (`assets/sprites/white/groom/`) and all `groom` references from `animation-registry.js`, `animation-controller.js`, `behavior-scheduler.js`, `content-script.js`, `popup/popup.html` (test option & **Brush** button), `popup/popup.js`, `popup/popup.css`, and `behaviours/`.

## [0.2.82] - 2026-12-05
### Fixed
- White Kitty `slow_blink` & `double_blink` frame cutouts re-aligned (ink bbox `minX`/`minY` normalized to frame 1) to stop the cat drifting on the x-axis during blink animations.

## [0.2.91] - 2026-12-11
### Fixed
- `content/animation-controller.js` & `content/content-script.js`: Fixed **Feed** (`eat`) and **Milk** (`drink`) buttons (`chaseToBowl`) for White Kitty by removing the dependency on removed `look` and `walk` animations, using `run` to approach the spawned bowl, playing `eat`/`drink` → `groom`, and cleanly rescheduling `BehaviorScheduler`.

## [0.2.90] - 2026-12-11
### Added
- **Play Mode Toggle** (`shared/storage.js`, `popup/popup.html`, `popup/popup.js`, `content/behavior-scheduler.js`, `content/content-script.js`, `content/interaction-controller.js`, `behaviours/interactions-and-toys.md`):
  - Added a **Play Mode** toggle (`playModeEnabled`, default `false`) in the popup so cursor proximity chasing (`chaseToX`) activates intentionally when Play Mode is enabled instead of interrupting normal browsing.

## [0.2.89] - 2026-12-11
### Fixed
- `content/animation-controller.js`: Fixed `chaseToX()` getting stuck after catching the cursor for White Kitty (replaced removed `paw` with `slow_blink` + guaranteed `finishCatch()` fallback and `onPositionSync`).
- `content/interaction-controller.js`: Made Cursor Proximity Chase more responsive and consistent (`2.5s` cooldown, `60–800px` horizontal range, bottom `360px` zone, and White-safe blink reactions).

## [0.2.88] - 2026-12-11
### Fixed
- `content/content-script.js`: Testing `run` or `stalk` from the popup now moves the cat across the viewport floor (bouncing at edges) instead of running in place.

## [0.2.87] - 2026-12-11
### Fixed
- `content/content-script.js`: Added `changes.laserEnabled` and `changes.sfxEnabled` to `chrome.storage.onChanged` lifecycle handling, synced `setLaserEnabled` in `applySettings()`, and hid the laser dot when disabled.
- `content/interaction-controller.js`: Made Laser Toy work anywhere on the viewport (at the cat's floor height `getLaserY()`), kept the laser dot visible continuously while enabled, and replaced the 8s lockout with a responsive `1.2s` post-pounce cooldown.

## [0.2.86] - 2026-12-11
### Removed
- Removed White Kitty `hop` animation (`assets/sprites/white/hop/`, `WHITE_OVERRIDES`, `popup/popup.html`, `content/content-script.js`) and updated White Kitty fallbacks in `content/animation-controller.js` and `behaviours/locomotion-and-perching.md`.

## [0.2.85] - 2026-12-11
### Removed
- Removed White Kitty `jump` animation (`assets/sprites/white/jump/`, `WHITE_OVERRIDES`, `popup/popup.html`, `content/content-script.js`) and switched White Kitty leap/pounce/drop fallbacks in `content/animation-controller.js` to `hop`.

## [0.2.84] - 2026-12-11
### Removed
- Removed posture transition animations (`sit_to_stand`, `stand_to_sit`, `sit_to_loaf`, `lay_to_sit`) from `assets/sprites/white/`, `content/animation-registry.js`, `content/behavior-scheduler.js`, and `behaviours/`.

## [0.2.83] - 2026-12-11
### Fixed
- `content/animation-controller.js`: Allowed `jump` to face both `left` and `right` (based on `options.dir`, laser chase direction, or screen position) instead of resetting to right.
- `content/interaction-controller.js`: Locked the Laser Toy dot's Y position to the cat's height (`floorY + 96`) and kept it tracking `e.clientX` during laser chases.

## [0.2.81] - 2026-12-05
### Added
- `assets/sprites/white/slow_blink/` (`sheet.png` + `slow_blink_01.png`–`12.png`) & `assets/sprites/white/double_blink/` (`sheet.png` + `double_blink_01.png`–`14.png`): Integrated Slow Blink (`12` frames @ `10` fps) and Double Blink (`14` frames @ `12` fps) in `content/animation-registry.js` and `popup/popup.html` for visual testing.

## [0.2.80] - 2026-12-05
### Changed
- `assets/sprites/white/groom/groom_01.png` through `groom_40.png` & `content/animation-registry.js`: Updated `groom` to the 40-frame (`10×4`) transparent PNG sequence (`40` frames @ `12` fps).

## [0.2.79] - 2026-12-05
### Added
- `assets/sprites/white/groom/groom_01.png` through `groom_35.png`: 35-frame `128×128` RGBA PNG **groom** sequence (5+6+6+6+6+6 grid, checkerboard background keyed to transparent).
- Wired `groom` (`35` frames @ `12` fps) in `content/animation-registry.js`, `content/content-script.js`, and `popup/popup.html`.

## [0.2.78] - 2026-12-04
### Removed
- Removed `notice` from `assets/sprites/white/`, `WHITE_OVERRIDES` in `content/animation-registry.js`, `content/content-script.js`, `content/interaction-controller.js`, and `popup/popup.html`.

## [0.2.77] - 2026-12-04
### Removed
- Removed 15 White Kitty animations (`blink`, `headtilt_left`, `headtilt_right`, `headtilt`, `welcome`, `startle`, `knead`, `groom`, `yawn`, `stretch`, `play`, `walk`, `paw`, `sit`, `look`) from `assets/sprites/white/`, `WHITE_OVERRIDES` in `content/animation-registry.js`, `content/content-script.js`, and `popup/popup.html`.

## [0.2.76] - 2026-12-04
### Changed
- `assets/sprites/white/idle/` & `content/animation-registry.js`: Restored `idle` to the 16-frame breathing + blink sequence (`16` frames @ `8` fps), removing the `headtilt_left` and `headtilt_right` frames from `idle`.

## [0.2.75] - 2026-12-04
### Changed
- `assets/sprites/white/groom/groom_01.png` through `groom_40.png` & `content/animation-registry.js`: Upgraded White Kitty `groom` to the 40-frame (`5×8`) front-facing hand-grooming sequence (`40` frames @ `12` fps).

## [0.2.74] - 2026-12-04
### Changed
- `assets/sprites/white/idle/idle_01.png` through `idle_64.png` & `content/animation-registry.js`: Combined `idle` (16) + `headtilt_left` (16) + `idle` (16) + `headtilt_right` (16) into a smooth, slow, relaxing 64-frame `idle` sequence at `6` fps (~10.6s per cycle).

## [0.2.73] - 2026-12-04
### Added
- `assets/sprites/white/headtilt_right/headtilt_right_01.png` through `headtilt_right_16.png`: 16-frame `128×128` RGBA PNG **headtilt_right** animation (black background keyed to transparent).
- Wired `headtilt_right` in `content/animation-registry.js` (`16` frames @ `10` fps), `content/content-script.js`, and `popup/popup.html`.

## [0.2.72] - 2026-12-04
### Added
- `assets/sprites/white/headtilt_left/headtilt_left_01.png` through `headtilt_left_16.png`: 16-frame `128×128` RGBA PNG **headtilt_left** animation (black background keyed to transparent).
- Wired `headtilt_left` in `content/animation-registry.js` (`16` frames @ `10` fps), `content/content-script.js`, and `popup/popup.html`.

## [0.2.71] - 2026-12-04
### Added
- `assets/sprites/white/headtilt/headtilt_01.png` through `headtilt_16.png`: 16-frame `128×128` RGBA PNG **headtilt** animation.
- Wired `headtilt` in `content/animation-registry.js` (`16` frames @ `10` fps), `content/content-script.js`, and `popup/popup.html`.

## [0.2.70] - 2026-12-03
### Changed
- `assets/sprites/white/idle/idle_01.png` through `idle_16.png`: Re-sliced from the updated 16-frame front-facing `idle` sheet with clean transparent background.

## [0.2.69] - 2026-12-03
### Changed
- `assets/sprites/white/idle/idle_01.png` through `idle_16.png` & `content/animation-registry.js`: Upgraded White Kitty `idle` to the 16-frame (`4×4`) front-facing **blink + breath** loop (`16` frames @ `8` fps).

## [0.2.68] - 2026-12-03
### Fixed
- `content/animation-controller.js`: Skip `blink` overlay while White Kitty is in front-facing `idle` so it never flashes the three-quarter `sit` pose.

## [0.2.67] - 2026-12-03
### Fixed
- `content/animation-controller.js`, `content/interaction-controller.js`, `content/content-script.js`: Added `isTestLoop` guard so popup **Test** animations are not interrupted by background blinks, cursor reactions, scroll reactions, or `BehaviorScheduler` ticks.

## [0.2.66] - 2026-12-03
### Changed
- `popup/popup.js` & `content/content-script.js`: Popup **Test** button now loops the selected animation indefinitely (`loop: true`) until the user interacts or triggers another action.

## [0.2.65] - 2026-12-03
### Changed
- `assets/sprites/white/idle/idle_01.png` through `idle_12.png`: Updated with the clean front-facing, straight-posture 12-frame breathing sprite sheet.

## [0.2.64] - 2026-12-03
### Changed
- `assets/sprites/white/idle/idle_01.png` through `idle_12.png`: Extracted 12-frame breathing animation (Rest → Inhale → Peak → Exhale → Rest) with numbering/timeline removed and transparent `128×128` RGBA background.

## [0.2.63] - 2026-12-03
### Changed
- **Genuinity & Lifelike Behavior** (`content/animation-registry.js`, `content/animation-controller.js`, `content/behavior-scheduler.js`):
  - Bumped posture transition FPS (`sit_to_stand`, `stand_to_sit`, `sit_to_loaf`, `lay_to_sit`) to `18` fps with `0ms` handoff gap.
  - Added `350ms` ease-in / ease-out horizontal acceleration on locomotion (`walk`, `run`, `stalk`, `hop`).
  - Extended `walk` durations (`3.5–5.8s`) so mid-walk `stroll`/`prance`/`patrol` variations play out naturally, and added need-expressive cues (`🐟` + `notice` when hungry, `groom` when hygiene is low, `notice` while sitting).

## [0.2.62] - 2026-12-03
### Added
- `assets/sprites/white/notice/notice_01.png` through `notice_04.png`: 4-frame `128×128` RGBA PNG **notice** animation (ears perking up into a happy `:D` greeting when the user's cursor approaches).
- Wired `notice` in `content/animation-registry.js` (`4` frames @ `8` fps), `content/interaction-controller.js`, and `popup/popup.html`.

## [0.2.61] - 2026-12-03
### Added
- `assets/sprites/white/welcome/welcome_01.png` through `welcome_12.png`: 12-frame `128×128` RGBA PNG **welcome** animation (joyful hop, pink toe beans, paw wave with sparkles & heart).
- Wired `welcome` in `content/animation-registry.js` (`12` frames @ `12` fps), `content/content-script.js` (plays on initial White Kitty mount), and `popup/popup.html`.

## [0.2.60] - 2026-12-03
### Added
- **M4.2 Bond Milestones & Care Streaks** (`shared/storage.js`, `content/behavior-scheduler.js`, `popup/popup.js`):
  - Added persisted `careStreak` (resets after 24h without care) incremented via `BehaviorScheduler.onCare()` and surfaced in the popup bond badge.

## [0.2.59] - 2026-12-03
### Added
- **M4.1 Procedural Web Audio SFX** (`content/audio-synth.js`, `content/animation-controller.js`, `content/content-script.js`, `popup/popup.html`, `popup/popup.js`, `manifest.json`):
  - Added `ChromeKittyAudio` (lazy `AudioContext`, master gain) with gentle low-pass purr (`knead`), soft chime (`jump`/`hop`), tiny crunch (`eat`), and soft meow (`paw`).
  - Wired via `AnimationController.playSound()` on petting/meals; popup **Sound** toggle persists `sfxEnabled` (default `OFF`).

## [0.2.58] - 2026-12-03
### Added
- **M3.2 Jump-to-Perch & Drop-Down** (`content/animation-controller.js`, `content/behavior-scheduler.js`):
  - `jump` now lands on a detected viewport surface via `AnimationController.jumpToLedge()` (scheduler routes jumps through scanned ledges).
  - Scrolled-away perches trigger a clean `dropToFloor()` back to the viewport floor.

## [0.2.57] - 2026-12-03
### Added
- **M3.1 Surface Scanner** (`content/surface-scanner.js`, `content/behavior-scheduler.js`, `manifest.json`):
  - Added `ChromeKittySurfaceScanner` content module scanning visible horizontal ledges (`header`, `video`, `img`, `article`, `section`, `nav`, `aside`, `main`, `.card`, etc.) with width ≥ 140px and top edge below 85% of the viewport height.
  - Consumed via `BehaviorScheduler.scanSurfaces()`.

## [0.2.56] - 2026-12-03
### Added
- **M2.4 Petting Combos** (`content/interaction-controller.js`, `content/animation-controller.js`):
  - Rapid pet streak tracking (`2–3` pets within `4s`): `1st pet` → `paw` + `♥`; `2nd–3rd pet` → `knead` ("making biscuits") with `+happiness` / `+bondXp` via the petting stats flow.

## [0.2.55] - 2026-12-03
### Added
- **M2.3 Laser Pointer / Feather Toy Mode** (`shared/storage.js`, `content/behavior-scheduler.js`, `content/pet-renderer.js`, `content/animation-controller.js`, `content/interaction-controller.js`, `popup/popup.html`, `popup/popup.js`):
  - Added persisted `laserEnabled` setting and a **Laser Toy** toggle in the popup.
  - Laser mode renders a glowing red dot at the cursor (`PetRenderer.showLaserDot/hideLaserDot`) and drives hunter mode via `AnimationController.chaseToLaser()` (`stalk` → `jump` pounce); the cat returns to lazy pacing when the pounce lands.

## [0.2.54] - 2026-12-03
### Added
- **M2.2 On-Page Bowl & Treat Drop** (`content/pet-renderer.js`, `content/animation-controller.js`, `content/content-script.js`):
  - Triggering **Feed** or **Milk** now spawns a small pixel bowl/saucer on the floor ~120–240px away from the cat.
  - The cat plays `look` → walks (`walk`) toward the bowl, then `eat`/`drink`, and chains into `groom` after the meal.

## [0.2.53] - 2026-12-03
### Added
- **M2.1 Mood & Thought Bubbles** (`content/pet-renderer.js`, `content/behavior-scheduler.js`, `content/animation-controller.js`):
  - Added need-threshold-driven thought bubbles above the cat: low `energy` → sleepy `zZ`, low `fullness` → hungry `🐟`, low `playfulness` → bored `♪` (via `BehaviorScheduler.maybeShowThought()` with a 25s cooldown).
  - Added `AnimationController.showMoodBubble()` trigger path down to the new `PetRenderer.showThought()` forced-bubble display.
  - Added `drink` → `💧` mood bubble to the ambient/interaction bubble map.

## [0.2.52] - 2026-12-03
### Added
- **Cat Sim Milestone 1** (`shared/storage.js`, `content/behavior-scheduler.js`, `content/content-script.js`, `popup/popup.html`, `popup/popup.css`, `popup/popup.js`):
  - Persisted `fullness`, `hygiene`, `happiness`, `bondXp`, `lastUpdatedAt` (with gentle offline decay), and `sfxEnabled`.
  - Synced cat behaviors and care actions (`eat`, `drink`, `groom`, `play`, `knead`, `paw`, `sleep`) with live stat updates.
  - Added pixel **Need Bars** (`Energy`, `Fullness`, `Happiness`, `Clean`), **Bond Level** (`Stray` → `Curious` → `Cozy Friend` → `Bestie`), and 4 Care buttons (`Feed`, `Milk`, `Brush`, `Play`) in the popup.

## [0.2.51] - 2026-12-03
### Changed
- `content/behavior-scheduler.js` & `content/interaction-controller.js`: Tuned autonomous behavior to be **lazy & chill** (`14–28s` calm idle pauses, weighted heavily toward `loaf`, `lay`, `sleep`, `groom`, and `sit`, with zero spontaneous zoomies), while reserving playful bursts (`play`, `stalk`, `paw`) for when you pet or interact with her.

## [0.2.50] - 2026-12-03
### Added
- `assets/sprites/white/` (`sit_to_stand`, `stand_to_sit`, `sit_to_loaf`, `lay_to_sit`): Added 4 12-frame PNG transition animations (`312` `128×128` RGBA PNGs total across 26 White Kitty animations).
- **Pose State Graph** (`content/behavior-scheduler.js`, `content/animation-registry.js`): Automatically bridges posture changes (`sit` ↔ `stand` ↔ `loaf`/`sleep` ↔ `lay`) with dedicated transition animations so the cat never snaps between poses.

## [0.2.49] - 2026-12-03
### Added
- `assets/sprites/white/` (`groom`, `knead`, `loaf`, `drink`, `startle`, `hop`): Added 6 new 12-frame PNG animations (264 `128×128` RGBA PNGs total across 22 White Kitty animations).
- Wired `groom`, `knead`, `loaf`, `drink`, `startle`, and dedicated `hop` into `content/animation-registry.js`, `content/animation-controller.js`, `content/behavior-scheduler.js`, `content/interaction-controller.js`, `content/content-script.js`, and `popup/popup.html`.

## [0.2.48] - 2026-12-03
### Changed
- `content/animation-registry.js`: Softened White Kitty `WHITE_OVERRIDES` FPS for a more soothing feel (`sleep: 6`, `idle/sit/lay: 8`, `look/eat/yawn/stretch: 10`, `blink/stalk/scratch: 12`, `walk/play/paw: 14`, `jump: 16`, `run: 20`).
- `content/behavior-scheduler.js` & `content/interaction-controller.js`: Increased rest pauses (`8–16s`), routine gaps (`950ms`), and lounge/sit weighting; protected `lay`/`sleep` from unnecessary cursor-chasing interruptions.

## [0.2.47] - 2026-12-03
### Changed
- `content/animation-registry.js`: Calibrated per-animation `fps` in `WHITE_OVERRIDES` so resting/calm animations (`sleep: 8`, `idle/sit/lay: 10`, `eat/yawn/look/stretch: 12`, `stalk/blink: 14`) move naturally while keeping high-energy animations (`walk: 18`, `run: 24`, `jump: 20`) crisp and fluid.
- `content/behavior-scheduler.js` & `content/interaction-controller.js`: Increased rest intervals between routines (`6–12s`), routine step gaps (`650ms`), and cursor curiosity cooldown (`8s`) for calmer, lifelike cat pacing.

## [0.2.46] - 2026-12-03
### Added
- **Living Cat Behavior Engine** (`content/behavior-scheduler.js`, `content/interaction-controller.js`, `content/content-script.js`):
  - Replaced random single-animation triggers with needs-driven (`energy`, `fullness`, `playfulness`) multi-step cat routines: **Pre-Nap & Wake-Up** (`yawn` → `stretch` → `sleep` → `yawn` → `stretch` → `look`), **Meal** (`look` → `walk` → `eat` → `sit`), **Hunt/Pounce** (`look` → `stalk` → `jump`/`play` → `sit`), **Cozy Lounge** (`stretch` → `lay`), **Roam**, and **Zoomies**.
  - Added browser awareness: brisk page scrolling triggers a curious `look`, user idle time (`25s+`) lets the cat settle cozily (`lay`/`sleep`), and feeding/petting update `fullness`, `energy`, and `playfulness`.

## [0.2.45] - 2026-12-03
### Changed
- `assets/sprites/white/` (`eat`, `sit`, `look`, `paw`, `yawn`, `blink`, `lay`): Replaced the remaining 7 interpolated animations with true 12-keyframe `24fps` PNG animations sliced from ChatGPT sprite sheets. All **16 / 16 White Kitty animations** (192 `128×128` RGBA PNGs) are now true 12-keyframe `24fps` sheets.

## [0.2.44] - 2026-12-03
### Changed
- `assets/sprites/white/` (`stalk`, `jump`, `idle`): Sliced 12-frame `24fps` keyframed PNG animations from ChatGPT sprite sheets and registered `stalk` and `jump` in `WHITE_OVERRIDES` in `content/animation-registry.js`.
- **All 16 / 16 White Kitty animations** (192 `128×128` RGBA PNG frames) now run at `24fps`.

## [0.2.43] - 2026-12-03
### Changed
- `assets/sprites/white/` (`play`, `stretch`, `scratch`): Upgraded to 12-frame `24fps` keyframed PNG animations sliced from ChatGPT sprite sheets and registered in `WHITE_OVERRIDES` in `content/animation-registry.js` (14/16 White Kitty animations now run at `24fps`).

## [0.2.42] - 2026-12-03
### Changed
- `assets/sprites/white/` (`idle`, `sit`, `blink`, `look`, `yawn`, `paw`, `eat`, `lay`): Upgraded all 8 animations to 12-frame `24fps` PNGs (`128×128` RGBA) and registered them in `WHITE_OVERRIDES` in `content/animation-registry.js` (11/16 White Kitty animations now run at `24fps`).

## [0.2.41] - 2026-12-03
### Changed
- `assets/sprites/white/walk/walk_01.png` through `walk_12.png`: Re-sliced from the updated 12-frame walk sprite sheet to fix the stride glitch.

## [0.2.40] - 2026-12-03
### Changed
- `assets/sprites/white/` (`walk`, `run`, `sleep`): Upgraded to 12-frame `24fps` keyframed PNG animations sliced from ChatGPT sprite sheets.
- `content/animation-registry.js`: Added `WHITE_OVERRIDES` for per-character `frameCount` and `fps` (`walk`, `run`, `sleep` at `12` frames / `24` fps).

## [0.2.39] - 2026-12-03
### Changed
- `assets/sprites/white/lay/lay_01.png` through `lay_06.png`: Replaced with the `master.png`-matched sploot PNG sprite featuring pink toe beans, coral-pink collar with golden bell, emerald eyes, and a 6-frame wagging tail + breathing animation.

## [0.2.38] - 2026-12-03
### Changed
- `assets/sprites/white/`: Replaced the SVG white-cat sprites with a **PNG sprite pipeline** anchored to the approved [master.png](assets/sprites/white/character/master.png) (93 `128×128` RGBA PNG frames across all 16 animations, plus `sleep` built from the sleeping white-cat reference with breathing & bobbing pixel heart).
- `content/animation-registry.js`: Updated `getAnimation(name, 'white')` to resolve `.png` frames under `assets/sprites/white/`.

## [0.2.37] - 2026-12-03
### Added
- `assets/sprites/white/<anim>/*.svg`: Added a full 93-sprite **White Kitty** character set across all 16 animations (pure white fur, cool-lavender pixel shading, dark plum-charcoal outlines, rosy pink inner ears/blush/nose, luminous sky-blue anime eyes, and periwinkle collar).
- Added a **Kitty Coat** selector (`Orange` / `White`) in `popup/popup.html`, `popup/popup.css`, and `popup/popup.js`, persisted via `shared/storage.js` and live-swapped across tabs via `content/animation-registry.js`, `content/sprite-renderer.js`, `content/animation-controller.js`, and `content/content-script.js`.

### Changed
- `assets/sprites/sleep/sleep_01.svg` through `sleep_06.svg`: Redesigned the `sleep` animation after the curled-up sleeping cat reference with head resting on tucked front paws, peaceful closed eyes, pink nose, cheek blushes, breathing body, curled tail, and a bobbing pixel heart above.

## [0.2.36] - 2026-12-03
### Added
- `assets/sprites/lay/lay_01.svg` through `lay_06.svg`: 6-frame `96×96` cat sploot / laying animation with splayed paws, wagging upright striped tail, anime emerald eyes, and `:3` smile.
- Registered `lay` in `content/animation-registry.js`, `content/animation-controller.js` (`3.8s`), `content/content-script.js`, and `popup/popup.html`.

## [0.2.35] - 2026-12-03
### Changed
- `assets/sprites/` (`idle`, `blink`, `look`, `sit`, `paw`, `jump`, `play`, `scratch`, `yawn`, `walk`, `run`, `stalk`): Redesigned with anime-likish cat face anatomy (cheekbone-flared head silhouette tapering at the chin, lower-set luminous gradient emerald eyes with winged upper lashes and dual catchlights, cream inner-ear fluff, tiny high-placed pink nose, `:3` smile, and pastel cheek blushes).

## [0.2.34] - 2026-12-03
### Changed
- `assets/sprites/walk/*.svg` & `run/*.svg`: Balanced real-kitten anatomy with a 15–16px deep softly rounded torso, short plush neck (`hy=37`), and proportional `12.5×10.8` kitten head.

## [0.2.33] - 2026-12-03
### Changed
- `assets/sprites/walk/*.svg` & `run/*.svg`: Added a visible sloped feline neck connecting shoulders to head (with collar centered on the neck) and replaced the heavy sagging tummy with a lithe feline ribcage and waist tuck-up.

## [0.2.32] - 2026-12-03
### Changed
- `assets/sprites/walk/*.svg`, `run/*.svg`, `stalk/*.svg`: Rebalanced head-to-body proportions (`rx=11.5, ry=10.0`), shortened the snout into a cute rounded kitten muzzle, scaled ears to match, and centered the head naturally above the collar.

## [0.2.31] - 2026-12-03
### Changed
- `assets/sprites/walk/*.svg`, `run/*.svg`, `stalk/*.svg`: Added sloped brow-to-snout nose bridge, lower eyelid rim, upper-lip notch, ear-tip shading, and 3 curved whiskers.

## [0.2.30] - 2026-12-03
### Changed
- `assets/sprites/walk/*.svg`, `run/*.svg`, `stalk/*.svg`: Added protruding feline snout/muzzle silhouette, rounded cheek puff, chin shadow, nose-bridge blaze, tabby cheek stripes, clear pink triangle nose, and curved dark smile.

## [0.2.29] - 2026-12-03
### Changed
- `assets/sprites/` (`idle`, `blink`, `look`, `sit`, `paw`, `jump`, `play`, `scratch`, `yawn`, `walk`, `run`, `stalk`): Upgraded face details with rounded gleaming emerald-green eyes (`draw_round_eye` with curved upper lashes, centered dark pupils, 2×2 + 1×1 catchlights, lower iris bounce), triangle pink nose, and curved `:3` smile.

## [0.2.28] - 2026-12-03
### Added
- `assets/sprites/eat/eat_01.svg` through `eat_06.svg`: 6-frame `96×96` eating animation with a pink food bowl, nibbling bob, happy `^ ^` eyes, tongue lick, and tail wag.
- Registered `eat` in `content/animation-registry.js`, `content/animation-controller.js` (`♥` bubble, `3.6s`), and `content/content-script.js` (`+35` energy boost when fed).
- **Feed Treat** button in `popup/popup.html`, `popup/popup.css`, and `popup/popup.js`.

## [0.2.27] - 2026-12-03
### Added
- `assets/sprites/stalk/stalk_01.svg` through `stalk_06.svg`: 6-frame `96×96` low-crouch predator walk sprites.
- `hop` locomotion (parabolic hopping arcs across the floor) and `stalk` predator creep → pounce burst in `content/animation-controller.js`, registered in `content/animation-registry.js`, `content/content-script.js`, and `popup/popup.html`.

### Fixed
- `content/animation-controller.js`: `clearAutonomousHandles()` now snaps `y` back to `getFloorY()` if a hop is interrupted, ensuring the cat never gets stuck mid-air.

## [0.2.26] - 2026-12-03
### Changed
- `assets/sprites/walk/*.svg`: Rebuilt with a fluid 4-beat feline gait (out-of-phase shoulder/hip spine wave, wider ±10px stride reach, 7.5px curled paw lift, subtle head nod, swinging bell, and flowing S-tail).
- `content/animation-controller.js`: Added stride-cadence velocity modulation during `walk` so horizontal movement pulses naturally with push-off instead of moving linearly.

## [0.2.25] - 2026-12-03
### Changed
- `assets/sprites/` (all 75 `96×96` SVGs across 13 animations on `svg-enhancement`): Harmonized color palette and details with `master-final.png` (white forehead blaze, tabby leg bands, V-shaped white chest ruff, pink collar with gold ring & bell, emerald eyes with curved upper lashes, and striped tail with cream tip).

## [0.2.24] - 2026-12-03
### Added
- `assets/sprites/yawn/yawn_01.svg` through `yawn_06.svg`: 6-frame `96×96` real-cartoon yawn animation, registered in `content/animation-registry.js`, `content/content-script.js`, and `popup/popup.html`.

### Changed
- Realcartoonified sitting/action `96×96` sprites with sloped feline neck/shoulders, tapered muzzle, and separated body parts.

## [0.2.23] - 2026-12-03
### Fixed
- `assets/sprites/walk/*.svg` & `assets/sprites/run/*.svg`: Removed the extra sideways second eye on the side-profile head.
- All 69 `96×96` sprites: Added internal `1px` separation outlines (`U`/`T`) between head/chin, legs, tail, and body so overlapping parts read with clear 3D depth instead of merging together.

## [0.2.22] - 2026-12-03
### Changed
- `assets/sprites/` (all 12 animation sets, 69 SVG frames): Upgraded pixel resolution from `64×64` to `96×96` (`2.25×` more pixels) with 4×4 detailed emerald eyes, 4-tone tabby fur shading, paw toe dividers, shaded golden bell, and selective outlines.

## [0.2.21] - 2026-12-03
### Added
- Four natural walk variations in `content/animation-controller.js`: `stroll` (pauses mid-walk to look/sniff), `prance` (bouncy trot with mid-walk `jump` + `♪`), `prowl` (slow sneak with `?` then burst into `run`), and `patrol` (steady walk).

### Changed
- `assets/sprites/walk/*.svg` & `assets/sprites/run/*.svg`: Rebuilt with chubbish, roundish real-cat proportions (plump belly, fuller haunches, rounder cheeks, and stubbier soft paws).

## [0.2.20] - 2026-12-02
### Added
- Sleep disturbance rage reaction (`triggerAngryAtCursor()` in `content/animation-controller.js`, `state-angry` shake/glow and `.is-angry` bubble in `content/pet-renderer.js`): moving the cursor close (`<=110px`) while sleeping has a 45% chance to wake the kitty up angry (`💢`), charging at `195 px/s` and furiously scratching (`HISSS!`) before calming down.

## [0.2.19] - 2026-12-02
### Added
- Playful cursor chasing (`chaseToX()` in `content/animation-controller.js`, wired in `content/interaction-controller.js`): when the cursor moves in the lower viewport band (`70–450px` away, while not sleeping), the kitty pops `!`, runs toward the cursor, and plays a `paw` + `♥` reaction on catch.

## [0.2.18] - 2026-12-02
### Added
- Expressive pixel-art mood bubbles (`♥`, `✨`, `♪`, `?`, `!`, `zZ`) in `content/pet-renderer.js` (`showBubble()`).
- Rapid double-click joyful `jump` + `✨` reaction and activity mood cues in `content/animation-controller.js`.

## [0.2.17] - 2026-12-02
### Fixed
- `shared/storage.js` & `content/sprite-renderer.js`: Guarded `chrome.storage.local` and `chrome.runtime.getURL` calls against `Extension context invalidated` errors when tabs remain open across extension reloads.

## [0.2.16] - 2026-12-02
### Fixed
- `content/animation-controller.js`: Preload `walk` and `run` frames on start, capture `savedFacing` before resetting `currentFacing` on tab hide, and tighten walk sync throttle to 200ms.
- `content/content-script.js`: Skip redundant `storage.onChanged` lifecycle re-runs in the active tab and apply `facing` immediately on `visibilitychange`.

## [0.2.15] - 2026-12-02
### Added
- Seamless activity continuity across Chrome tabs: `activity` (`name`, `startedAt`, `durationMs`, `dir`) and periodic 600ms walk `position`/`facing` are synced via `chrome.storage.local` (`shared/storage.js`, `content/animation-controller.js`).
- Instant tab-switch resume (`resumeActivity()` and `triggerNow()` in `content/behavior-scheduler.js`, wired in `content/content-script.js`) so switching tabs immediately continues the active behaviour or starts a new one without sitting idle.

### Fixed
- `content/pet-renderer.js`: Added explicit `zoom: 1` on `#chrome-kitty-host` and `:host` to prevent host-page zoom differences across tabs.

## [0.2.14] - 2026-12-02
### Added
- Chrome-wide continuity across tabs: shared `position`, `facing`, and `energy` persisted in `chrome.storage.local` (`shared/storage.js`), synced on autonomous walk/run completion (`content/animation-controller.js`), energy changes (`content/behavior-scheduler.js`), storage updates, and tab focus (`content/content-script.js`).

## [0.2.13] - 2026-12-02
### Changed
- `assets/sprites/stretch/` & `assets/sprites/sleep/`: Upgraded to 3/4 organic curved feline anatomy with tapered hocks/limbs, bowed spine (stretch), curled crescent body (sleep), and selective outlines.

## [0.2.12] - 2026-12-02
### Changed
- `assets/sprites/` (`idle`, `blink`, `look`, `sit`, `paw`, `jump`, `play`, `scratch`, `sleep`): Replaced rectangular leg, paw, ear, collar, and tail blocks with tapered rounded curves and smooth organic contours.

## [0.2.11] - 2026-12-02
### Changed
- `assets/sprites/walk/` & `assets/sprites/run/`: Rebuilt with curved feline anatomy (arched spine, tucked waist, tapered muscular thighs with backward-bending cat hocks, rounded paws, and 3/4 turned head).
- `content/animation-controller.js` & `content/animation-registry.js`: Extended `walk` to continuous 5–9s strolls at `12 fps` / `65 px/s` with smooth edge turnaround instead of short stop-and-go installments.

## [0.2.10] - 2026-12-02
### Changed
- `assets/sprites/walk/` & `assets/sprites/run/`: Rebuilt with articulated 4-beat feline leg stride, 3/4-to-side head, S-curve swaying tail, and selective outlines.
- `content/behavior-scheduler.js`: Weighted `walk` (~45% of active choices) on a brisk 2.5–5.5 second interval.

## [0.2.9] - 2026-12-02
### Added
- `assets/sprites/stretch/stretch_01.svg` through `stretch_06.svg`: 6-frame 64x64 3/4 feline bow stretch animation.
- Registered `stretch` in `content/animation-registry.js`, `content/content-script.js`, and `popup/popup.html`.

### Changed
- `content/behavior-scheduler.js`: Trigger `stretch` before `sleep` when energy is low.

## [0.2.8] - 2026-12-02
### Changed
- `content/behavior-scheduler.js`: Made playful activities (`walk`, `run`, `play`, `jump`, `scratch`, `look`) the primary loop on a lively 3–7 second interval, with an `energy` cycle that stretches (`sit`) and naps (`sleep`) when tired before restoring energy.

## [0.2.7] - 2026-12-02
### Added
- Bottom-edge floor anchoring (`getFloorY()` in `content/pet-renderer.js`) so Chrome Kitty lives, walks, plays, scratches, and sleeps along the bottom of the viewport.
- Gravity drop-to-floor (`dropToFloor()` in `content/animation-controller.js`) when released from a drag above the bottom edge.
- Post-walk/run chaining into `sit` or `look` for natural cat behaviour.

### Changed
- `content/interaction-controller.js` & `content/content-script.js`: Anchored initial load, drag release, and window resize to the bottom floor.

## [0.2.6] - 2026-12-02
### Added
- Autonomous `walk` and `run` viewport locomotion with directional facing (`scaleX(-1)`) in `content/animation-controller.js` and `content/pet-renderer.js`.
- Timed expressive stays for `sleep` (4.5s), `play` (3.4s), `scratch` (3.0s), and `sit` (2.8s).
- Cursor proximity curiosity (`look` / `paw` reaction when mouse approaches within 115px) in `content/interaction-controller.js`.

### Changed
- `content/content-script.js` & `content/behavior-scheduler.js`: Enabled all 8 autonomous activities on a 15–30 second interval.

## [0.2.5] - 2026-12-02
### Added
- Pixelated 64x64 SVG sprites for `look`, `sit`, `paw`, `sleep`, `walk`, `run`, `jump`, `play`, and `scratch`.
- Popup animation tester dropdown and **Test** button (`popup/popup.html`, `popup/popup.css`, `popup/popup.js`, `content/content-script.js`).

### Changed
- `content/animation-registry.js`: Updated all 11 animations to load their `.svg` sprite frames.

## [0.2.4] - 2026-12-02
### Added
- `assets/sprites/look/look_01.png` through `look_07.png`: 7-frame 128x128 transparent PNG look-around animation.
- `look` one-shot animation in `content/animation-registry.js` (7 frames, 7 fps, `AMBIENT` priority).

### Changed
- `content/content-script.js`: Registered `look` as an eligible autonomous activity in `BehaviorScheduler`.

## [0.2.3] - 2026-12-02
### Added
- `content/behavior-scheduler.js`: Lightweight autonomous `BehaviorScheduler` with 2–4 minute randomized intervals, `prefers-reduced-motion` and `visibilitychange` support, and clean interruption on click, drag, hide, or disable.
- `playAutonomous()` and `cancelAutonomous()` on `AnimationController` for decoupled autonomous playback.

### Changed
- `manifest.json`: Registered `content/behavior-scheduler.js` in `content_scripts`.
- `content/interaction-controller.js` & `content/content-script.js`: Integrated `BehaviorScheduler` lifecycle and interruption hooks.

## [0.2.2] - 2026-12-01
### Fixed
- `content/sprite-renderer.js`: Prevented missing optional animations (`paw`, `walk`, etc.) from triggering SVG fallback when base `idle` sprites are active.
- `content/animation-controller.js`: Passed `fallbackOnMissing: true` only for base `idle` and enabled click bounce in sprite mode.
- `content/pet-renderer.js`: Added procedural click bounce (`state-interact`) and drag lift/tilt (`is-dragging`) to `.kitty-sprite`.

## [0.2.1] - 2026-12-01
### Added
- `assets/sprites/idle/idle_01.svg` through `idle_06.svg`: 6-frame 64x64 transparent pixel-grid SVG breathing loop.
- `assets/sprites/blink/blink_01.svg` through `blink_04.svg`: 4-frame 64x64 transparent pixel-grid SVG blink sequence (open, partially closed, closed, open).

### Changed
- `content/animation-registry.js`: Updated `idle` and `blink` frame sources to point to the new SVG frames.

## [0.2.0] - 2026-12-01
### Added
- `content/animation-registry.js`: Animation registry supporting `idle`, `blink`, `sit`, `walk`, `run`, `sleep`, `jump`, `play`, `paw`, and `scratch` with frame counts, FPS, priority, and loop/one-shot playback.
- `content/sprite-renderer.js`: `SpriteRenderer` with transparent PNG preloading, `requestAnimationFrame` delta-time playback, `visibilitychange` pausing, and graceful SVG fallback.
- `assets/sprites/` directory structure for character and animation frames.
- `web_accessible_resources` in `manifest.json` for `assets/sprites/*`.

### Changed
- `content/pet-renderer.js`: Added `<img class="kitty-sprite">` alongside the fallback `<svg class="kitty-svg">` and render mode switching.
- `content/animation-controller.js`: Integrated `SpriteRenderer` with SVG fallback.
- `content/content-script.js`: Wired `spriteElement` and `destroy()` lifecycle.

## [0.1.0] - 2026-12-01
### Added
- Initial Manifest V3 Chrome Extension foundation.
- Shadow DOM pet renderer with 24x24 crisp SVG pixel-art orange-and-white cat.
- Idle, blinking, and click-to-interact animations.
- Draggable pet with text-selection prevention and persistent position via `chrome.storage.local`.
- Popup UI with Enable/Disable, Visibility, Animation Status, and Reset Position controls.
