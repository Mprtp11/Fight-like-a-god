# Fight Like a God: Wukong vs Hanuman

A 2D mobile fighting game prototype: **Sun Wukong**, the trickster Monkey King with his extending staff, against **Hanuman**, the devoted mace-wielding hero. Player vs AI. It runs in a phone browser.

> **Status: Phase 1.5 art test.** The fight runs as a greybox, and both fighters now use hand-painted animated sprites (prototype quality, not final). This phase tests whether the painted art reads well in motion at phone size, and that every hit lands where the art shows it.

### Wukong art in the game
| Animation | How it's made | Timing |
|---|---|---|
| Idle | One painting, deformed by script, on ones (60 fps) | 1.0 s loop |
| Walk forward / back | Cut-out treadmill loop (back = reversed) | 8 drawings, 4 / 5 frames each |
| Light 1: chest jab | Hand-painted, 6 drawings | 5 / 3 / 9 |
| Light 2: upward flick | Hand-painted, 6 drawings | 5 / 3 / 9 |
| Light 3: spinning tail whip | Hand-painted, 9 drawings | 9 / 3 / 13 |
| Heavy: long staff thrust | Hand-painted, 6 drawings | 15 / 4 / 20 |
| Hit reaction + block | Hand-painted, 4 drawings | impact pose holds through hit-stop |
| Jump | Hand-painted, 5 drawings | take-off, rise, tuck, fall (by vertical speed), land |
| Dash | Hand-painted, 3 drawings | burst, flying, brake |
| KO | Hand-painted, 5 drawings | knocked back, falling, impact, settle, lying still |

### Hanuman art in the game
| Animation | How it's made | Timing |
|---|---|---|
| Idle | One painting, deformed by script, on ones (60 fps) | 1.4 s loop |
| Walk forward / back | Hand-painted, 6 drawings (back = reversed) | driven by ground covered, 325 px per loop |
| Dash / dash back | Hand-painted, 5 / 4 drawings | 24 frames each |
| Jump + land | Hand-painted, 5 drawings + the dash's recover drawing | crouch, take-off, tuck, fall (by vertical speed), land, settle |
| Light 1: gada-head thrust | Hand-painted, 6 drawings | 6 / 3 / 10 |
| Light 2: palm strike | Hand-painted, 5 drawings + Light 1's last | 6 / 3 / 10 |
| Light 3: leaping stomp | Hand-painted, 6 drawings + idle key | 12 / 3 / 14 |
| Heavy (armoured): golf swing | Hand-painted, 7 drawings + idle key | 16 / 5 / 20 |
| Hit reaction + block | Hand-painted, 4 drawings | impact pose holds through hit-stop |
| KO | Hand-painted, 4 drawings + the hit impact | last blow, buckle, topple, slam, out cold |

His tail (and the scarf, on some moves) follows through between drawings; that motion is baked into the sheets. The stomp shockwave and KO dust are placeholder effects drawn in code.

Each attack's drawings are driven by the move's own frame counter, so the art always matches startup / active / recovery, and Wukong's hitboxes were set from where the painted weapon actually reaches. Hanuman's Light 1 and Heavy match his art too; Light 2 still has its short greybox reach (see the playtest log).

## Play it
**https://mprtp11.github.io/Fight-like-a-god/** (or open `index.html` locally, no build step). On a phone, turn it sideways.

**Full screen:**
- **Android / desktop:** the first tap goes full screen and it stays until you escape (Esc or back). The ⛶ button brings it back.
- **iPhone:** Safari doesn't allow full screen for web pages, so install it: tap **Share → Add to Home Screen** and open it from the home screen icon. It then always opens full screen with no browser bars.

| Action | Phone | Keyboard |
|---|---|---|
| Move | Drag left thumb | A / D |
| Jump | Flick joystick up | W |
| Dash | Double-tap a direction | Double-tap A / D |
| Light attack | LIGHT | J |
| Heavy attack | HEAVY | K |
| Block | Hold BLOCK | L |

**Combos** (chain on hit): Wukong Light-Light-Light-Heavy, Hanuman Light-Light-Light-Heavy. Hanuman's heavy attack has armour: he flashes gold and absorbs one hit.

Tap **HITBOX** at the top to show hurtboxes (green), attack boxes (red) and each fighter's current move and frame.

## Design
- Asymmetric fighters: Wukong wins at range (fast, long reach, 950 HP); Hanuman wins up close (slow, armour, 1100 HP)
- "Many mechanics, not crowded": 4 layers (Core → Character moves → Meter → Signature moments) on a joystick + 5 buttons
- AI difficulty changes decisions only (reaction time, block/punish chance, mistakes), never damage or HP
- Every tunable number lives in one `CONFIG` object at the top of `index.html`

Design docs:
- [`docs/reference-notes.md`](docs/reference-notes.md): frame-by-frame breakdown of the reference animation, the mechanics layers, art direction
- [`docs/balance-spec.md`](docs/balance-spec.md): move tables, combo maths, counter matrix, meter economy, AI parameters, balance targets
- [`docs/playtest-log.md`](docs/playtest-log.md): what changed after each playtest
- [`docs/animation-rules.md`](docs/animation-rules.md): animation principles, Spider-Verse techniques, timing charts and approval notes for every Wukong animation

## Roadmap
1. ✅ **Greybox:** movement, light/heavy, block, health, rounds, AI
1.5 🟡 **Art test:** Wukong fully painted for every current move ✅ · hit-stop ✅ · Hanuman fully painted ✅ · next: playtest the two against each other
2. **Full systems:** specials, meter, super, throws, launcher, Medium/Hard AI tuning, AI-vs-AI balance simulation
3. **Juice:** hitstop, screen shake, particles, KO slow-motion, sound
4. **Art and spectacle:** 2D sprites, Weapon Clash, Tail Lock, stage transition

## Tech
Single HTML file, [Phaser 3.80.1](https://phaser.io) from cdnjs, 1280×720 landscape scaled to fit, fixed 60 fps simulation step.

## A note on the characters
Both characters come from mythology (Journey to the West and the Ramayana) and are presented respectfully. Character designs will be original and not based on any existing game's versions.
