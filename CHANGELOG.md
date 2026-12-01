# Changelog

All notable changes to Chrome Kitty will be documented in this file.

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
