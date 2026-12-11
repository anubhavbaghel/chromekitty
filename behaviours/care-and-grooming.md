# Care & Feeding Behaviours

Care behaviours keep the cat fed and bonded, syncing directly with [storage.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/shared/storage.js) and the Popup Care HUD.

---

## Tracked Stats & Offline Decay
- **`energy`** (`0–100`, default `100`): Slowly depletes `-2` per routine in general; drains faster while playing (`-18` on `play`/`stalk`/`run`, `-8` per Play Mode or Laser Toy chase); restored by `sleep` (`100`), `eat`/`drink` (`+12`), `lay`/`loaf` (`+4`), `sit` (`+2`), and petting (`+8`).
- **`fullness`** (`0–100`, default `80`): Decays `-4` per routine (`-2/hour` offline, floored at `15`). Restored to `100` by `eat` or `drink`.
- **`hygiene`** (`0–100`, default `90`): Decays `-2` per routine (`-2/hour` offline, floored at `15`).
- **`happiness`** (`0–100`, default `80`): Decays `-1` per routine (`-2/hour` offline, floored at `15`). Boosted by care actions and petting.
- **`bondXp` & `careStreak`**: Incremented by `onCare(action)` and petting. Bond levels in [popup.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/popup/popup.js):
  - `< 25 XP`: **Stray**
  - `25–74 XP`: **Curious**
  - `75–149 XP`: **Cozy Friend**
  - `>= 150 XP`: **Bestie**

---

## `eat` (Feed)
- **Trigger**: Popup **Feed** button (plays immediately in place) or autonomous meal routine when `fullness <= 30`.
- **Assets**: White `12` PNG frames @ `10` fps | Orange `6` SVG frames @ `7` fps (`loop: true`, `3.6s`).
- **Effects**: `'♥'` bubble, `fullness = 100`, `happiness + 8`, `bondXp + 5`, `energy + 20`.

## `drink` *(White Kitty — Milk)*
- **Trigger**: Popup **Milk** button (plays immediately in place) or autonomous meal routine (`40%` chance when `fullness <= 30`).
- **Assets**: `12` PNG frames @ `10` fps (`loop: true`, `10.0s` manual / `9.5–11.0s` autonomous).
- **Effects**: `'💧'` bubble, `fullness = 100`, `happiness + 8`, `bondXp + 5`.

## `scratch`
- **Assets**: White `12` PNG frames @ `12` fps | Orange `6` SVG frames @ `8` fps (`loop: true`, `3.0s`).
- **Effects**: `'✨'` bubble; drains `10` `energy` and `15` `playfulness`.
