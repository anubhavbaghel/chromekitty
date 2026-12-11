# Resting, Idle & Blink Behaviours

Resting behaviours restore `energy` and keep the cat calm and unobtrusive while you browse.

---

## `idle`
- **Purpose**: Default resting state between routines and after one-shot animations finish.
- **White Kitty**: `16` PNG frames (`128×128` RGBA) @ `8` fps (`loop: true`), front-facing breathing + natural blink. Background `triggerBlink()` overlay is skipped while White Kitty is in `idle`.
- **Orange Tabby**: `6` SVG frames @ `6` fps (`loop: true`) with periodic `blink` overlays every `2.4–5.0s`.
- **Priority**: `IDLE` (`1`).

## `sleep`
- **Purpose**: Deep rest triggered when `energy <= 35`, during user idle (`18s+`), or in lazy nap routines (`10–18s`).
- **White Kitty**: `12` PNG frames @ `6` fps (`loop: true`), curled sleeping cat with bobbing pixel heart.
- **Orange Tabby**: `6` SVG frames @ `4` fps (`loop: true`).
- **Effects**: Displays `'zZ'` mood bubble; restores `energy` to `100` on completion.
- **Interruption**: Protected from normal cursor chasing; poking close (`<= 110px`) has a `25%` chance to trigger `triggerAngryAtCursor`.

## `lay` (Sploot)
- **Purpose**: Cozy belly-down lounging pose with splayed paws and wagging tail.
- **White Kitty**: `12` PNG frames @ `8` fps (`loop: true`), `8–13s` in autonomous routines.
- **Orange Tabby**: `6` SVG frames @ `5` fps (`loop: true`).
- **Effects**: Restores `+14` `energy`. Protected from cursor-chasing interruptions.

## `loaf` *(White Kitty)*
- **Purpose**: Classic tucked-paws cat loaf pose with slow sleepy blinks; acts as a bridge between `sit` and `sleep`.
- **Assets**: `12` PNG frames @ `8` fps (`loop: true`), `9–14s` in lounge/cozy routines (or `4.2s` pre-nap).
- **Effects**: Restores `+14` `energy`. Protected from cursor-chasing interruptions.

## `slow_blink` & `double_blink` *(White Kitty — visual test / ambient)*
- **`slow_blink`**: `12` PNG frames @ `10` fps (`loop: false`, `ANIMATION_PRIORITY.AMBIENT`).
- **`double_blink`**: `14` PNG frames @ `12` fps (`loop: false`, `ANIMATION_PRIORITY.AMBIENT`).
- **Return to Idle**: Both return automatically to `idle` on completion.

## Orange Tabby Additional Resting/Ambient Animations
- **`sit`**: `4` SVG frames @ `4` fps (`loop: true`).
- **`blink`**: `4` SVG frames @ `10` fps (`loop: false`).
- **`yawn`**: `6` SVG frames @ `5` fps (`loop: false`).
- **`stretch`**: `6` SVG frames @ `5` fps (`loop: false`).
- **`look`**: `7` SVG frames @ `7` fps (`loop: false`, `'?'` bubble).
