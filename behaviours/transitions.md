# Posture Transitions & Pose State Graph

To prevent jarring pose snaps between sitting, standing, loafing, and splooting, [behavior-scheduler.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/behavior-scheduler.js) uses a **Pose State Graph** for White Kitty.

---

## Tracked Postures
Every animation maps to one of 5 postures via `getPostureForActivity(name)`:
- **`sit`**: `idle`, `sit`, `blink`, `look`, `yawn`, `paw`, `play`, `groom`, `startle`, `notice`
- **`stand`**: `walk`, `run`, `stalk`, `hop`, `jump`, `scratch`, `stretch`, `eat`, `drink`
- **`loaf`**: `loaf`, `knead`
- **`lay`**: `lay`
- **`sleep`**: `sleep`

---

## Transition Animations (`12` PNG frames @ `18` fps, `loop: false`)
1. **`sit_to_stand`**: Sitting upright → shifting weight forward → standing on all four paws.
2. **`stand_to_sit`**: Standing on all four paws → tucking hind legs → sitting upright.
3. **`sit_to_loaf`**: Sitting upright → folding front paws under chest → cozy tucked loaf.
4. **`lay_to_sit`**: Belly-down sploot → pushing chest up → sitting upright.

---

## Automatic Transition Chains (`getTransitionChain`)
Before running a White Kitty routine step, `BehaviorScheduler.runStep()` checks `this.currentPosture` vs `targetPosture` and prepends any required bridges with a **`0ms` handoff gap**:
- `sit` → `stand`: `sit_to_stand`
- `stand` → `sit`: `stand_to_sit`
- `sit` → `loaf` / `sleep`: `sit_to_loaf`
- `stand` → `loaf` / `sleep`: `stand_to_sit` → `sit_to_loaf`
- `lay` → `sit`: `lay_to_sit`
- `lay` → `stand`: `lay_to_sit` → `sit_to_stand`
- `lay` → `loaf` / `sleep`: `lay_to_sit` → `sit_to_loaf`
