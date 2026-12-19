# Fight Like a God: Wukong vs Hanuman

A 2D mobile fighting game prototype: **Sun Wukong**, the trickster Monkey King with his extending staff, against **Hanuman**, the devoted mace-wielding hero. Player vs AI. It runs in a phone browser.

> **Status: Phase 1 greybox.** Fighters are coloured rectangles on purpose. The goal of this phase is to prove the fight is fun before any art is made.

## Play it
Open `index.html` in a browser (works locally, no build step). On a phone, turn it sideways.

| Action | Phone | Keyboard |
|---|---|---|
| Move | Drag left thumb | A / D |
| Jump | Flick joystick up | W |
| Dash | Double-tap a direction | Double-tap A / D |
| Light attack | LIGHT | J |
| Heavy attack | HEAVY | K |
| Block | Hold BLOCK | L |

**Combos** (chain on hit): Wukong Light-Light-Light-Heavy, Hanuman Light-Light-Heavy. Hanuman's heavy attack has armour: he flashes gold and absorbs one hit.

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

## Roadmap
1. ✅ **Greybox:** movement, light/heavy, block, health, rounds, AI
2. **Full systems:** specials, meter, super, throws, launcher, Medium/Hard AI tuning, AI-vs-AI balance simulation
3. **Juice:** hitstop, screen shake, particles, KO slow-motion, sound
4. **Art and spectacle:** 2D sprites, Weapon Clash, Tail Lock, stage transition

## Tech
Single HTML file, [Phaser 3.80.1](https://phaser.io) from cdnjs, 1280×720 landscape scaled to fit, fixed 60 fps simulation step.

## A note on the characters
Both characters come from mythology (Journey to the West and the Ramayana) and are presented respectfully. Character designs will be original and not based on any existing game's versions.
