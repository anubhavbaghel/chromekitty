# Chrome Kitty — Master Animation Production Plan

> [!NOTE]
> **Branch:** `beta` (synced to `black-kitty` @ `857667a`, with uncommitted Black Kitty `walk` 16-frame integration + `master.png` + popup test controls preserved in the working tree).
> **Standard:** `128 × 128` RGBA PNG, genuine transparency, consistent scale & ground baseline (`Y ≈ 113–114`), sequential naming (`<anim>_01.png` ...).

---

## 1. Current Asset Audit (Baseline)

| Character | Existing Animations | Missing Core / Priority |
|---|---|---|
| **White Kitty** (`assets/sprites/white/`) | `character/master.png` (1), `idle` (16), `run` (12), `sleep` (12), `lay` (12), `loaf` (12), `eat` (12), `drink` (12), `scratch` (12), `stalk` (12) | **No `walk/` PNGs yet** (currently falls back), plus static poses, everyday, expressions, interactions, laser set, duo |
| **Black / Pixel Kitty** (`assets/sprites/black/`) | `character/master.png` (1), `idle` (16), `walk` (16, reversed playback pending review), `run` (12), `loaf` (12), `curious` (10) | Missing `sleep`, `lay`, `eat`, `drink`, `stalk`, `scratch`, plus static poses, everyday, expressions, interactions, laser set, duo |

---

## 2. Production Groups & Phased Delivery

Each animation follows the pipeline: **Sprite sheet → Visual review → Slice & clean RGBA (`128 × 128`) → Individual PNGs (`<anim>_01.png`...) → Zip package (when requested) → Registry/scheduler integration → Live playback review**.

### Group 1 — Core Static Poses (`1` frame each, reusable foundations)
`sit`, `loaf` *(exists for both)*, `lay` *(White exists)*, `sleep` *(White exists)*, `side_look`, `head_tilt`, `raised_paw`, `stretch_pose`
- **Action:** Create missing static poses for **both** cats directly from their respective `character/master.png` references.

### Group 2 — Everyday Animations
`idle` *(both exist)*, `blink`, `curious` *(Black exists)*, `look_around`, `tail_sway`, `groom`, `yawn`, `stretch`, `sleep` *(White exists)*, `wake_up`, `shake`

### Group 3 — Locomotion
`walk` *(Black exists, review pending; **White needed**)*, `run` *(both exist)*, `stop`, `turn`, `jump`, `land`, `small_hop`

### Group 4 — Emotional & Social Expressions
`happy`, `excited`, `surprised`, `confused`, `annoyed`, `shy`, `affectionate`, `playful`, `relaxed`

### Group 5 — User Interaction Animations
`petting`, `click_reaction`, `greeting`, `follow_cursor`, `drag_reaction`, `drop_land`, `attention_seeking`

### Group 6 — Laser Play Interaction Set
`notice_laser`, `track_laser`, `stalk` *(White exists)*, `paw_tap`, `pounce`, `vertical_jump`, `chase`, `missed_catch`, `caught_investigate`, `lose_interest`

### Group 7 — Environmental & Autonomous Behaviours
Uses scheduler wiring over Groups 1–3 (`random_looking`, `independent_resting`, `watching`, `exploring`, `settling_down`, `random_stretch`, `random_grooming`, `brief_alert`, `return_to_rest`).

### Group 8 — Two-Cat Interactions (Coordinated Multi-Character Timelines)
Separate assets per character (`white/duo_<id>/` and `black/duo_<id>/`) + shared coordinator timeline in `content/duo-coordinator.js`. **Storyboard required before generating sprites.**
- Priority order: `approach_meet`, `greeting`, `nose_to_nose`, `sitting_together`, `walking_together`, `follow_leader`, `paw_interaction`, `sharing_rest`, `mutual_groom`, `playful_chase`, **`play_fight`**, `ambush_chase`, `mild_disagreement`, `dual_laser_play`.

### Group 9 — Special Character Behaviours
- **White Kitty:** playful paw wave, curious head tilt, excited little hop, affectionate approach, attention seeking.
- **Pixel Kitty:** calm independent sit, elegant walk, peaceful rest, slow deliberate groom, quiet observation, selective user acknowledgment, focused laser hunting.

---

## 3. Recommended Start (Next Step)

1. **Group 1 — Core Static Poses** for **Pixel Kitty** (`sit`, `lay`, `sleep`, `side_look`, `head_tilt`, `raised_paw`, `stretch_pose`) and **White Kitty** (`sit`, `side_look`, `head_tilt`, `raised_paw`, `stretch_pose`), using each cat's approved `master.png`.
2. **Fill high-value parity gaps** immediately after: White Kitty `walk`, and Pixel Kitty `sleep`, `lay`, `eat`, `drink`.
3. **Wire transition map** in `content/animation-registry.js` & `content/behavior-scheduler.js` so `idle ↔ loaf ↔ lay ↔ sleep`, `sit → walk → stop`, and `track_laser → stalk → pounce → land` flow seamlessly.

> [!IMPORTANT]
> **Decisions before generating Group 1:**
> - Should I generate **Group 1 static poses for Pixel Kitty first**, **White Kitty first**, or **both in parallel**?
> - Should we **commit & push** the synced `beta` branch (with the uncommitted Black Kitty `walk` + `master.png` + popup test controls) before adding new animation folders, or keep them uncommitted while reviewing `walk`?
