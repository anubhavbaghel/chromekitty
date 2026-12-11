# Chrome Kitty — Behaviours Overview

Chrome Kitty's behaviour system combines a **needs-driven autonomous scheduler**, a **Pose State Graph** for smooth posture transitions, **browser & cursor awareness**, and **interactive care/toy mechanics**.

## Core Modules
- **[behavior-scheduler.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/behavior-scheduler.js)**: Tracks internal needs (`energy`, `fullness`, `hygiene`, `happiness`, `playfulness`, `bondXp`, `careStreak`), builds multi-step cat routines, and inserts posture transition bridges.
- **[animation-controller.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/animation-controller.js)**: Executes animations, horizontal locomotion physics (ease-in/ease-out), parabolic `hop` arcs, cursor/laser/bowl chases, perching jumps, and mood bubbles.
- **[animation-registry.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/animation-registry.js)**: Defines frame counts, FPS, looping, and priorities (`IDLE: 1`, `AMBIENT: 2`, `LOCOMOTION: 3`, `INTERACTION: 4`), plus `WHITE_OVERRIDES` for White Kitty's PNG sequences.
- **[interaction-controller.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/content/interaction-controller.js)**: Handles pointer drag-and-drop, click petting, cursor proximity chasing, Laser Toy tracking, and scroll reactions.
- **[storage.js](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/shared/storage.js)**: Persists stats, `character` (`'orange'` | `'white'`), `laserEnabled`, `sfxEnabled`, `careStreak`, and applies gentle offline decay.

## Behaviour Files
- [resting-and-idle.md](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/behaviours/resting-and-idle.md) — `idle`, `sleep`, `lay`, `loaf`, `slow_blink`, `double_blink` (and Orange-only `blink`, `sit`, `yawn`, `stretch`, `look`)
- [locomotion-and-perching.md](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/behaviours/locomotion-and-perching.md) — `run`, `stalk`, `hop`, `jump`, `walk` (Orange), and webpage element perching
- [care-and-grooming.md](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/behaviours/care-and-grooming.md) — `eat`, `drink`, `groom`, `scratch`, bowl chasing, and stat progression
- [interactions-and-toys.md](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/behaviours/interactions-and-toys.md) — Petting, drag-and-drop, cursor/laser chasing, sleep disturbance, and scroll reactions
- [transitions.md](file:///c:/Users/anubh/Desktop/Chrome%20Kitty/behaviours/transitions.md) — Pose State Graph and `sit_to_stand`, `stand_to_sit`, `sit_to_loaf`, `lay_to_sit`

## Pacing & Personality
- **Lazy by default**: Autonomous routines run every `14–28s` (`MIN_INTERVAL_MS = 14000`, `MAX_INTERVAL_MS = 28000`) with `1200ms` gaps between routine steps.
- **Playful on interaction**: Petting or enabling **Laser Toy** shifts her out of lazy mode into responsive play and hunting.
- **User Idle Awareness**: After `18s` (`USER_IDLE_THRESHOLD_MS = 18000`) with no mouse, scroll, or keyboard activity, she settles into cozy `loaf`, `lay`, or `sleep` routines.
