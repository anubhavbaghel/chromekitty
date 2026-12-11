# User Interactions & Toys

Interactions in [interaction-controller.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/interaction-controller.js) and [animation-controller.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/animation-controller.js) make the cat respond directly to your mouse, clicks, and scrolling.

---

## Click / Petting (`triggerInteract`)
- **Trigger**: Left-clicking the cat without dragging (`< 5px` pointer movement).
- **Effects**:
  - Interrupts any autonomous routine (`onUserInteract()`).
  - Calls `onPet()`: boosts `playfulness + 30` (waking her into a playful mood) and `energy + 8`.
  - Plays `paw` (or `idle` fallback) with `'♥'` bubble, happy CSS bounce (`state-interact`), and optional purr/meow SFX via `AudioSynth`.

## Drag & Drop (`dropToFloor`)
- **Trigger**: Holding left mouse button and dragging `>= 5px`.
- **Effects**: Suspends `BehaviorScheduler` (`onDragStart()`), moves the pet with the pointer, and on release plays a gravity drop back to `floorY` (`dropToFloor()`) with landing squash/bounce and position persistence.

## Play Mode — Cursor Proximity Chasing (`chaseToX`)
- **Trigger**: Enabling **Play Mode** in the popup and moving the cursor within `60–800px` horizontally of the cat in the bottom `360px` of the viewport (`2.5s` cooldown).
- **Protection**: Does **not** interrupt `sleep`, `lay`, or `loaf`.
- **Behaviour**: Runs (`run`) toward `e.clientX - 60` (`155 px/s`), stops within `28px`, shows `'♥'` with `slow_blink` (White) or `paw` (Orange), and returns to `idle`.

## Laser Toy Mode (`chaseToLaser` & `getLaserY`)
- **Trigger**: Enabling **Laser Toy** in the popup and moving the cursor in the bottom `280px` of the viewport.
- **Laser Dot Height**: `getLaserY()` locks the glowing red dot to `floorY + 96` (cat's paw/floor height) while tracking `e.clientX`.
- **Behaviour**: Cat stalks (`stalk` @ `34 px/s`) toward the dot with `'!'` bubble; upon reaching within `28px` (or after `4s`), she pounces with `jump` facing the dot's direction (`{ dir }`).

## Sleep Disturbance (`triggerAngryAtCursor`)
- **Trigger**: Moving the cursor within `110px` while `activeActivity === 'sleep'` (`25%` chance).
- **Behaviour**: Faces the cursor, applies `state-angry`, shows `'💢'` / `'>:('` / `'HISSS!'` bubble for `2.2s`, then calms down.

## Page Scroll Reaction (`handleScroll`)
- **Trigger**: Brisk page scroll (`>= 420px` delta, `12s` cooldown) while idle.
- **Behaviour**: Updates `noteUserActivity()` and plays a quick `'look'` reaction.
