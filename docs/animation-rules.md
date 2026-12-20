# Fight Like a God: Animation Rules

Read with AGENTS.md and STYLE-STUDY.md. Goal: a smooth, hand-drawn 2D animation feel with punchy fighting-game timing and Spider-Verse-style secondary motion and effects.

## 1. How a sprite animation is made
- Keys come from the approved key-pose sheets in `reference/`. In-betweens are drawn between them.
- Every hand-drawn frame is a finished, on-model painted drawing in Style A.
- EXCEPTION (decided 2026-12-20): subtle loops (idle, breathing, hit-stun wobble) are made by deforming ONE approved painting with `animations/wukong/idle/idle_deform.py`, played on ones (60 fps). Reason: AI redraws of a near-still pose shimmer (measured: about 90% of the change between v2 idle frames was redraw noise, not motion). Big actions stay hand-drawn on twos, where fast motion hides redraw noise.
- One animation per sheet: frames in a single row, left to right, equal cells, no text.
- Save every animation under `animations/<hero>/<animation>/` (for example `animations/wukong/idle/wukong-idle-v2.png`). See the Folders section in AGENTS.md.
- Same character scale, same ground line, same prop size in every frame. The feet stay anchored to the same spot unless the move travels.
- Flat solid #C8C8C8 background and no ground shadow. The engine adds the contact shadow and outline.

## 2. Timing: "on twos" inside a 60 fps game
- The game runs at 60 fps. Each drawing is held for several game frames:
  - Normal: 4–6 frames (classic twos, about 12 drawings per second)
  - Fast strike and smear: 2–3 frames
  - Big key pose or impact: 6–10 frames
- Uneven holds create slow-in and slow-out. Hold the extremes, rush through the middle.
- Effects (hit sparks, speed lines, dust) are added by the engine and run on ones at 60 fps. Like Spider-Verse, the stepped character against smooth effects is what gives the look.
- Startup, active and recovery frames must match the balance spec exactly. The art follows the frame data, not the other way round.

## 3. The 12 principles, applied
| Principle | Rule for our fighters |
|---|---|
| Squash and stretch | Squash on anticipation and landing; stretch on the strike. Keep the volume constant |
| Anticipation | Big and readable: the opponent and the player must see it coming |
| Staging | 3/4 torso toward the camera, clear silhouette in every frame |
| Pose to pose | Keys from the approved sheets, then in-betweens |
| Follow-through and overlapping action | The body stops, the extremities keep going (see section 4) |
| Slow in and slow out | Spacing bunches near the key poses and spreads in the middle |
| Arcs | Hands, staff tips, plumes and tail move in arcs, never straight lines |
| Secondary action | Breathing, blinking, a fidget of the staff or tail |
| Timing | Light attacks snap; heavy attacks wind up long and hit hard |
| Exaggeration | About 30% past realistic, as in the pose rules |
| Solid drawing | 3D form; same anatomy and costume in every frame |
| Appeal | Every frame reads as a cool still image |

## 4. Secondary animation (always on)
- Parts that follow the body: Wukong's two long pheasant plumes, crimson scarf, sash ends, tail and mane; Hanuman's scarf, dhoti folds, tail, hair and topknot.
- They lag 1–2 drawings behind the body. Roots move first and tips last (drag).
- They move in arcs, overshoot when the body stops, then settle over the next 2–3 drawings.
- They never stop at the same moment as the body. A still body with moving plumes still reads as alive.
- In idle loops, secondary parts loop at a different rhythm from the body, so the loop doesn't feel mechanical.

## 5. Spider-Verse tricks we use
- **Smears and multiples:** on the fastest drawing, the weapon becomes a painted smear arc or 2–3 ghost copies. Never digital motion blur.
- **Hand-drawn effects:** speed lines, impact stars and Kirby dots are drawn shapes in the painted style, not generic particles.
- **Held keys:** big poses are held for a beat so they read as stills.
- **Impact frame:** for heavies and supers only, one or two frames of high-contrast, near-inverted colours on contact. Never on lights.
- **Line boil:** a slight wobble between frames is welcome and reads as hand-drawn. Shape drift is not.
- Not used: chromatic offset and halftone, except possibly in super cinematics.

## 6. Attack keyframe rules (agreed 2026-12-20)
1. **Startup is for readability.** Each attack's anticipation pose is a unique silhouette, so the opponent (and the player facing the AI) recognises the move before it lands.
2. **The hit gets one perfect drawing.** Hold the contact pose; the engine's hitstop and sparks (on ones) sell the impact.
3. **Recovery is for personality.** Wukong twirls the staff or grins; Hanuman settles, calm and dignified. Gameplay stays exactly on the frame data.
4. **FX only where it can hurt.** Bright, glowing or gold effects (smears, sparks, swooshes, vibration marks) appear only on startup and active frames, because players read glow as "this can hit me". Recovery frames are FX-free: personality comes from the pose, not effects.

### Keyframe budget per move (Wukong)
| Move | Frames (startup / active / recovery) | Drawings | Where to push it |
|---|---|---|---|
| Light 1 | 5 / 3 / 9 | 6 | Snap. Small anticipation, one smear, quick reset |
| Heavy staff thrust | 13 / 4 / 18 | 8 | Wind-up held about 6 frames, 2-frame smear, contact pose with a 1-frame impact flash |
| Staff Extend | 16 / 6 / 24 | 9 | Staff stretches over 3 drawings with multiples; long hold at full length |
| Cloud Somersault | 20 / 4 / 16 | 8 | Squash, stretch upward, cloud puff, reappear |
| Giant Staff super | 10 + freeze | 12–14 | Cinematic camera; front-facing allowed; impact frames; big held finish |
About 10 moves per fighter at this budget = roughly 80–90 drawings each.

## 7. Test animations (first)

### Wukong idle loop: 8 drawings, each held 6 game frames (0.8 s loop)
Keep it SUBTLE. The body bob is small: the head moves about 4–5% of his height (about 15–20 px in a 400 px cell), never more. The feet stay planted, the torso lean stays the same, and only the knees flex. Most of the life comes from the secondary parts, not the body. (v1 rose about 18% and read as standing up and crouching again.) v2 (AI-redrawn, 8 frames) was rejected by Mulkit as twitchy. **v3 chosen 2026-12-20**: idle frame 1 deformed by script, on ones, 1.0 s loop. Head bob 6 px, plumes sway 3.5° trailing the body by 15% of the loop, tail sways 7° trailing by 30%, feet locked.
| # | Body | Staff | Secondary (plumes, scarf, tail) |
|---|---|---|---|
| 1 | Stance (= key pose 1), lowest point of the bounce, slight squash | Rests at its lowest angle | Plumes at their highest arc, tips curled back |
| 2 | Rising | Rising | Plumes start dropping |
| 3 | Near the top, slight stretch | Near the top | Plumes falling; scarf starts lifting |
| 4 | Top of the bounce, back heel off the ground | Highest | Plumes at their lowest, tips still dropping (lag) |
| 5 | Starting down | Starting down | Plumes start rising; tail sways the other way |
| 6 | Falling | Falling | Plumes rising; scarf settles |
| 7 | Near the bottom | Near the bottom | Plumes overshooting upward |
| 8 | Landing squash, then back into drawing 1 | Lowest | Plumes curling back, leading into drawing 1 |
Blink in one drawing (5) only. The tail traces an S-curve through the loop.

### Wukong Light 1: frame data 5 / 3 / 9 = 17 game frames
| # | Drawing | Hold | Phase |
|---|---|---|---|
| 1 | Anticipation: body coils back and squashes, staff pulled back, plumes swing forward | 3 | Startup |
| 2 | Smear: body stretches forward, staff is a smear arc or multiples | 2 | Startup |
| 3 | Contact: full extension, body stretched, staff tip at range, plumes and scarf streaming behind | 3 | Active |
| 4 | Follow-through: staff overshoots slightly, body leans furthest, scarf whips forward | 3 | Recovery |
| 5 | Recoil: staff pulled back in, plumes still swinging forward | 3 | Recovery |
| 6 | Return: almost the idle drawing 1, plumes settling | 3 | Recovery |
The engine adds a hit spark on ones on drawing 3, 4 frames of hitstop on hit, and drawn speed lines on drawing 2.

**Light 1 v2 approved 2026-12-20** → `animations/wukong/light1/wukong-light1-approved.png` (6 cells of 928 × 400). v1's anticipation moved the body forward and up; v2 pulls it back about 45 px and down about 14 px, frame 2 sits halfway to contact, the frame 5 twirl stays crouched, and frame 6 matches the idle. Feet locked, staff about 360–380 px in every frame. Lesson: overlay the idle and frame 1 to check the anticipation direction; AI tends to lean into the attack too early.

**Light 1 v4 approved 2026-12-20** (replaces v2 as `wukong-light1-approved.png`): v2 bodies plus a gently flexing staff (max bow 4%, snaps straight on contact, droops 3% on follow-through, curved smear arc on the twirl). The staff is traced from `reference/wukong-staff-model.png` in every frame: same thickness, identical ferrules, rear ferrule visible behind the fist. Lessons: (1) "bend like a whip" made the AI fold the iron staff into a rope loop; give bend limits as numbers. (2) Props drift unless there is a prop model sheet with proportions; Codex now paints the staff as a separate traced layer.

**Light 1 v5 approved 2026-12-20** (now `wukong-light1-approved.png`): v4 plus FX-free recovery (frame 5 gold arc and frame 6 tip mark removed) and a follow-through tail, painted by Codex as a separate layer like the staff: curl tightens (1), opens and trails (2), long S (3), tip whips up (4), curls forward (5), idle curl (6). Same grey fur and thickness, root fixed at the lower back, feet locked in all frames. Lesson: props and secondary parts that drift (staff, tail) are fixed by painting them as separate layers from one model.

**Reach decision + Light jab v3 approved 2026-12-20.** In the greybox the long thrust reached about 390 px against a 140 px hitbox, so it became the **Heavy** (`animations/wukong/heavy/wukong-heavy-approved.png`, holds 10-5-4-6-7-7 for 15/4/20). Light is now a choked-up chest jab (`animations/wukong/light1-buttjab/wukong-light1-jab-approved.png`, v3), reach about 200 px game, matching its hitbox. Planned combo grows in reach: jab → flick (L2) → tail whip (L3) → long thrust (H). Known nit kept: frames 2-5 hip flaps are orange and flame-shaped versus pale tan in frames 1 and 6. Lesson: costume parts drift on the fastest frames (sash, tail, fur); COSTUME LOCK rule added to AGENTS.md.
