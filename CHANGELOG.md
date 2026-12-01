# Changelog

All notable changes to Chrome Kitty will be documented in this file.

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
