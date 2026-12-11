# Locomotion & Webpage Perching Behaviours

Locomotion behaviours move the cat horizontally across the viewport floor (`window.innerHeight - 120 - 8`) or vertically onto webpage elements.

---

## Horizontal Movement Physics
In [animation-controller.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/animation-controller.js):
- **Ease-In / Ease-Out**: `350ms` ramp-up at the start and `350ms` deceleration at the end (`Math.min(easeIn, easeOut)`).
- **Viewport Boundaries**: Clamped between `margin = 24px` and `window.innerWidth - 120 - 24`. Reaching an edge flips `dir` and updates `renderer.setFacing('left' | 'right')`.
- **Persistence**: Syncs `{ x, y: floorY }` and `facing` to `ChromeKittyStorage` every `200ms`.

---

## `run`
- **Assets**: White `12` PNG frames @ `20` fps | Orange `6` SVG frames @ `12` fps (`loop: true`).
- **Speed**: `145 px/s`.
- **Effects**: Drains `18` `energy`, `6` `fullness`, and `20` `playfulness`.

## `stalk`
- **Assets**: White `12` PNG frames @ `12` fps | Orange `6` SVG frames @ `8` fps (`loop: true`).
- **Speed**: `34 px/s` with `'?'` bubble; at `48%` of duration, can burst into `run` (`155 px/s`) with `'!'` bubble.
- **Effects**: Drains `10` `energy` and `15` `playfulness`.

## `hop`
- **Assets**: White `12` PNG frames @ `16` fps (dedicated `hop` PNGs) | Orange uses `jump` SVGs @ `10` fps (`loop: true`).
- **Speed & Arc**: `115 px/s` with a `600ms`-period parabolic arc (`Math.sin(phase * Math.PI) * 34px` lift) and `'♪'` bubble.

## `jump`
- **Assets**: White `12` PNG frames @ `16` fps | Orange `6` SVG frames @ `12` fps (`loop: false`, `ANIMATION_PRIORITY.INTERACTION`).
- **Direction**: Chooses `'left'` or `'right'` based on `options.dir` (e.g. from laser chase) or screen position (jumps toward the center when near an edge).
- **Effects**: Shows `'!'` bubble; drains `18` `energy`, `6` `fullness`, `20` `playfulness`.

## `walk` *(Orange Tabby)*
- **Assets**: `8` SVG frames @ `12` fps (`loop: true`).
- **Variations**: Randomly selects `stroll` (`54 px/s`, pauses mid-walk to `look`), `prance` (`82 px/s`, `'♪'` bubble + mid-walk `jump`), `prowl` (`36 px/s`, `'?'` bubble, bursts to `run`), or `patrol` (`68 px/s`).

## Webpage Perching (`jumpToPerch`)
- **`SurfaceScanner`** ([surface-scanner.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/surface-scanner.js)): Scans visible page elements for horizontal landing ledges.
- **`jumpToPerch(surface)`**: Jumps in a parabolic arc onto the target surface, switches to `'sit'` or `'idle'`, and drops back to the floor (`dropToFloor()`) when done or when scrolled away.
