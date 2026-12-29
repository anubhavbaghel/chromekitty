# Chrome Kitty — Group 8 Two-Cat Interaction Storyboards

> [!NOTE]
> All two-cat interactions use **separate per-character sprite sequences** coordinated by `content/duo-coordinator.js`. Neither cat ever merges into the other's canvas or loses its approved identity/scale (`128 × 128` RGBA, ground baseline `Y = 113–114`).

---

## 1. Play Fight / Friendly Wrestling (`play_fight`, ~6.4 s)

**Tone:** Playful, gentle, safe, non-aggressive. White Kitty initiates; Pixel Kitty responds with graceful confidence; both roll playfully, separate, and shake off / settle.

**Coordinate convention:** Midpoint `X = 0`. Negative = left, positive = right. `W` = White Kitty (starts facing right), `P` = Pixel Kitty (starts facing left, mirrored via `scaleX(-1)`).

```mermaid
sequenceDiagram
    participant W as White Kitty (Initiator)
    participant C as duo-coordinator.js
    participant P as Pixel Kitty (Responder)
    C->>W: Stage 1 (0.0–0.8s): X=-72, stalk_approach -> paw_raise
    C->>P: Stage 1 (0.0–0.8s): X=+72, alert_sit -> ear_perk
    C->>W: Stage 2 (0.8–1.8s): X=-44, rear_up_playful + gentle bat
    C->>P: Stage 2 (0.8–1.8s): X=+44, rear_up_poised + gentle tap
    C->>W: Stage 3 (1.8–3.0s): X=-28, playful_push -> roll_onto_side
    C->>P: Stage 3 (1.8–3.0s): X=+28, side_dodge -> roll_onto_side
    C->>W: Stage 4 (3.0–4.4s): X=-24, side_paw_wrestle (non-overlapping)
    C->>P: Stage 4 (3.0–4.4s): X=+24, side_paw_wrestle (non-overlapping)
    C->>W: Stage 5 (4.4–5.4s): X=-68, hop_back -> shake_off
    C->>P: Stage 5 (4.4–5.4s): X=+68, graceful_step_back -> sit
    C->>W: Stage 6 (5.4–6.4s): return to idle / sit
    C->>P: Stage 6 (5.4–6.4s): return to idle / calm blink
```

### Timeline Breakdown & Required Per-Cat Assets

| Stage | Time | White Kitty (`white/duo_play_fight/`) | Pixel Kitty (`black/duo_play_fight/`) | Min Separation |
|---|---|---|---|---|
| 1. Initiate | `0.0–0.8s` | `pf_initiate` (4f): playful crouch + raised paw | `pf_notice` (4f): calm upright sit, attentive gaze | `≥ 88 px` |
| 2. Rear & Bat | `0.8–1.8s` | `pf_bat` (6f): brief hind-leg stand, soft alternating paw taps | `pf_parry` (6f): poised raised paws, gentle deflection | `≥ 68 px` |
| 3. Push & Roll | `1.8–3.0s` | `pf_roll` (6f): playful nudge into side-tumble | `pf_roll` (6f): smooth roll onto side, paws tucked | `≥ 48 px` |
| 4. Side Wrestle | `3.0–4.4s` | `pf_wrestle` (8f, loop): happy side-lying paw batting | `pf_wrestle` (8f, loop): calm playful batting from side | `≥ 44 px` |
| 5. Separate | `4.4–5.4s` | `pf_recover` (4f): little springy hop back + shake | `pf_recover` (4f): composed roll back to paws, sit | `≥ 96 px` |
| 6. Reset | `5.4–6.4s` | Hands off to `idle` / `sit` | Hands off to `idle` / `blink` | Independent |

**Safety / Quality Rules:** No biting, no claws, no aggressive brow furrows, zero body overlap at center (`X = 0`), preserve individual fur palettes and bell collars.

---

## 2. Approach & Meet + Nose-to-Nose (`nose_to_nose`, ~3.6 s)

| Stage | Time | White Kitty | Pixel Kitty | Separation |
|---|---|---|---|---|
| 1. Approach | `0.0–1.2s` | Existing `walk` toward `X = -38` | Existing `walk` toward `X = +38` | `180 → 76 px` |
| 2. Pause & Inspect | `1.2–1.8s` | `poses/side_look.png` + subtle sniff lean | `poses/side_look.png` + calm tilt | `76 px` |
| 3. Boop | `1.8–2.5s` | `duo_nose_lean` (4f): gentle forward lean | `duo_nose_lean` (4f): soft poised lean | `56 px` (noses kiss, bodies clear) |
| 4. Separate | `2.5–3.6s` | `poses/sit.png` (happy) | `poses/sit.png` (calm) | `76 px` → independent |

---

## 3. Walking Together (`walking_together`, ~5.0 s)

- **Coordinator offset:** Leading cat at `X`, follower at `X - 88 px` (when moving right) or `X + 88 px` (when moving left).
- **Anti-robotic phase shift:** Follower starts at a **different frame index** (`+5` frames offset) and slightly varied FPS (`±1 FPS`) so their steps look natural and independent.
- **Assets needed:** Uses existing Pixel Kitty `walk` (16f) + White Kitty `walk` (queued once image generator capacity returns).

---

## 4. Dual Laser Play (`dual_laser_play`, event-driven)

- Both cats subscribe to the same active laser coordinate `(lx, ly)`:
  - **Closer cat** enters `chase` → `pounce` / `paw_tap`.
  - **Second cat** enters `track_laser` → `stalk` (taking turns every `2.5–3.5 s` or when the leader misses).
- When laser stops: both transition through `caught_investigate` / `missed_catch` → `lose_interest` → `idle`.
