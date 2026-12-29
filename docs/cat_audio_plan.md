# Chrome Kitty — Cat Audio Design Plan

> [!NOTE]
> **Branch target:** Create/switch back to **`beta`** (keeping `release` **`v2.0.0`** clean until audio is tested).
> **CWS rules preserved:** Lazy `AudioContext` (no eager init in constructor), zero external network calls, zero remote audio, `permissions: ["storage"]` only.

---

## 1. Current State (Audit)

Right now [content/audio-synth.js](file:///C:/Users/adnlap-81/Desktop/Projects/chromekitty/content/audio-synth.js) has only 4 basic sounds:
- `playMeow()`: single flat sawtooth `620 → 420 Hz` (sounds robotic).
- `playPurr()`: flat `0.4 s` buzz (no rhythmic 26 Hz purr pulse).
- `playCrunch()`: single `80 ms` noise burst.
- `playChime()`: generic triangle ping (reused for `drink` and rapid clicks).

**Gaps:** Both cats share identical voices, no `ctx.resume()` for suspended contexts, no cooldown/anti-spam, no `document.hidden` mute, and no sounds for `drink`, `yawn`, `shake`, `pounce`, `vertical_jump`, `small_hop`, `hiss`, `duo_nose_lean`, or `duo_play_fight`.

---

## 2. Architecture Choice

| Option | Pros | Cons |
|---|---|---|
| **A. Upgraded Web Audio Synth *(Recommended)*** | `0 KB` added to zip, instant loading, zero licensing/copyright risk, dynamic pitch/expression per cat, 100% offline MV3-safe | Stylized cozy cat sounds rather than field recordings |
| **B. Bundled `.mp3`/`.ogg` Clips** | Hyper-realistic real cat recordings | Adds `300 KB–2 MB` to zip, needs royalty-free sourcing or user-provided clips, static pitch |
| **C. Hybrid** | Upgraded synth for subtle SFX (bell, lap, crunch, hop) + real `.mp3` clips for signature meow/purr | Slightly larger zip; best realism if you supply clips |

---

## 3. Distinct Voice Profiles

| Attribute | White Kitty *(playful, happy, sweet)* | Black / Pixel Kitty *(calm, regal, fierce)* |
|---|---|---|
| **Meow fundamental** | `680 → 920 → 560 Hz` (bright, bouncy rise-fall) | `440 → 540 → 360 Hz` (smooth, lower, poised) |
| **Formant shaping** | Open bright filter (`1400 Hz` peak) | Warm mellow filter (`950 Hz` peak) |
| **Purr** | Soft `58 Hz` fundamental + gentle `26 Hz` LFO | Deeper `46 Hz` fundamental + richer `24 Hz` LFO |
| **Chirp / Trill** | High happy `"mrrp!"` upward glide | Short calm acknowledgment trill |
| **Hiss** | Light breathy puff (rarely triggered) | Sharper, fiercer filtered noise burst |

---

## 4. Complete 12-Sound Event Map

| Sound ID | Trigger | Synthesis Design |
|---|---|---|
| `meow` | 1st click / pet, greeting | Dual-oscillator + formant bandpass glide (`me-ow` vowel shift) |
| `purr` | Pet streak, cozy `petting` | Detuned low saws modulated by `24–26 Hz` LFO + soft inhale/exhale envelope |
| `chirp` | `curious`, `duo_nose_lean`, scroll notice | Fast playful upward `"mrrp"` frequency + vibrato |
| `bell` | `shake`, `small_hop`, `dropToFloor`, `duo_play_fight` | Tiny metallic collar-bell dual-harmonic ping (`2480 Hz` + `3720 Hz`, fast decay) |
| `crunch` | `eat` (multi-bite) | 3–4 spaced crispy bandpass noise bursts (not a single tick!) |
| `lap` | `drink` (multi-lap) | Soft rhythmic filtered bubble/sip pulses (replaces `chime`) |
| `yawn` | `yawn` | Gentle airy sigh (`bandpass` noise + soft descending tone) |
| `hop` | `small_hop`, `pounce`, `vertical_jump` | Subtle quick upward `"fwoop"` + collar bell jingle on landing |
| `hiss` | `triggerAngryAtCursor` (Black fierce / rare White) | Filtered high-mid noise hiss with crisp attack (`280–420 ms`) |
| `scratch` | `scratch` | Light rhythmic soft brush/rustle bursts |
| `chime` | Rapid click / care reward | Warm soft 2-note chime (`C6 → E6`) |
| `sleep_sigh` | Entering `sleep` (optional, very quiet) | Faint warm exhale / soft single purr pulse |

---

## 5. UX, Safety & CWS Guards

- **Lazy `AudioContext` + auto-resume:** Create only on first user-enabled sound call; call `ctx.resume()` if `state === 'suspended'`.
- **Mute when hidden:** Skip playback when `document.hidden` is `true`.
- **Per-sound cooldowns & global cap:** Minimum `180 ms` per sound ID and max `2` overlapping sounds so `Both` mode never clips.
- **Volume control:** Clean `volume` setting (`0`–`100`, default `50`) in `shared/storage.js` + optional slim slider in popup (when Sound is enabled).
- **Backward compatibility:** Keep existing `playMeow`, `playPurr`, `playCrunch`, `playChime` method names so nothing breaks.

---

## 6. Implementation Order (on `beta`)

1. Upgrade `content/audio-synth.js` with voice profiles (`character: 'white' | 'black'`), 12 synthesized sounds, cooldowns, hidden-tab mute, and lazy `AudioContext` + `resume()`.
2. Wire new sound triggers into `content/animation-controller.js`, `content/behavior-scheduler.js`, `content/duo-coordinator.js`, and `content/content-script.js`.
3. *(Optional)* Add a clean **Volume slider** inside the popup when Sound is enabled.
4. Run `node -c` + lazy `AudioContext` QA checks, then live-test **White**, **Black**, and **Both** in Chrome.

> [!IMPORTANT]
> **Decisions before I implement:**
> 1. **Approach:** Go with **Option A (upgraded Web Audio synth, `0 KB`)**, or do you want to provide real `.mp3` cat clips (**Option B/C**)?
> 2. **Popup UI:** Keep the popup minimal (just the existing **Sound** toggle), or also add a slim **Volume slider**?
> 3. **Autonomous SFX:** Should sounds play only on **user interactions** (click, pet, feed, milk, laser, drag/drop) or also softly during **autonomous** `yawn`/`shake`/`scratch`/`duo`?
