# Resting, Idle & Blink Behaviours

Resting behaviours restore `energy` and keep the cat calm and unobtrusive while you browse.

---

## `idle`
- **Purpose**: Default resting state between routines and after one-shot animations finish.
- **White Kitty**: `16` PNG frames (`128×128` RGBA) @ `8` fps (`loop: true`), front-facing breathing + natural blink. Background `triggerBlink()` overlay is skipped while White Kitty is in `idle`.
- **Orange Tabby**: `6` SVG frames @ `6` fps (`loop: true`) with periodic `blink` overlays every `2.4–5.0s`.
- **Priority**: `IDLE` (`1`).

## `sleep`
- **Purpose**: Deep rest triggered when `energy <= 35` (`12–18s`), during user idle (`18s+`, sleeps continuously until disturbed), or in lazy nap routines (`10–15s`).
- **White Kitty**: `12` PNG frames @ `6` fps (`loop: true`), curled sleeping cat with bobbing pixel heart.
- **Orange Tabby**: `6` SVG frames @ `4` fps (`loop: true`).
- **Effects**: Displays `'zZ'` mood bubble; restores `energy` to `100` on completion/wake.
- **Interruption**: Protected from normal cursor chasing. During idle deep sleep, casual mouse/keyboard activity does not wake her immediately—she stays asleep until directly clicked/dragged/fed or continuously disturbed for `5s` (activity gaps `< 1.5s`; hovering within `110px` builds disturbance at `2x` speed).

## `lay` (Sploot)
- **Purpose**: Cozy belly-down lounging pose with splayed paws and wagging tail. Very prominent in everyday routines (~50%+ weight + fallback) so she lays as much or more than `idle`.
- **White Kitty**: `12` PNG frames @ `8` fps (`loop: true`), `16–24s` in autonomous routines.
- **Orange Tabby**: `6` SVG frames @ `5` fps (`loop: true`).
- **Effects**: Restores `+4` `energy`. Protected from cursor-chasing interruptions.

## `loaf` *(White Kitty)*
- **Purpose**: Classic tucked-paws cat loaf pose with slow sleepy blinks; acts as a bridge between `sit` and `sleep`.
- **Assets**: `12` PNG frames @ `8` fps (`loop: true`), `9–14s` in lounge/cozy routines (or `4.2s` pre-nap).
- **Effects**: Restores `+14` `energy`. Protected from cursor-chasing interruptions.

## Orange Tabby Additional Resting/Ambient Animations
- **`sit`**: `4` SVG frames @ `4` fps (`loop: true`).
- **`blink`**: `4` SVG frames @ `10` fps (`loop: false`).
- **`yawn`**: `6` SVG frames @ `5` fps (`loop: false`).
- **`stretch`**: `6` SVG frames @ `5` fps (`loop: false`).
- **`look`**: `7` SVG frames @ `7` fps (`loop: false`, `'?'` bubble).
