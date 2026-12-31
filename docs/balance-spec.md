# Wukong vs Hanuman — Balance Spec v0.1

Companion to `reference-notes.md`. Everything here is a first guess for the CONFIG object. The playtest and simulation numbers decide what changes.

---

## 1. Balance philosophy (the 5 rules)

1. **Asymmetric but fair.** Wukong wins at range, Hanuman wins up close. A match is a fight over distance. If one character wins at every range, something is broken.
2. **Every option has a counter.** No move without an answer (see the matrix in section 6).
3. **Risk = reward.** The more a move commits you (startup, recovery, range), the more it pays when it lands.
4. **The AI never cheats.** Difficulty changes decisions (reaction, block, punish), never damage, HP or speed.
5. **Change one lever at a time, max ±10% per pass.** Lever priority: frame data → range → damage → HP (last, because HP changes everything).

---

## 2. Global numbers

| Setting | Value | Why |
|---|---|---|
| Frame rate | 60 fps | All frame data below |
| Round time | 60s, best of 3 | Target average round length is 35–50s |
| Input buffer | 6 frames | Forgiving touch input |
| Stage width | 1280px (screen) × 2 areas | Area 2 after stage transition |
| Close / Mid / Far range | <180px / 180–420px / >420px | Defines who's winning |
| Hit scaling | hits 1–3: 100%; then −10% per hit, min 40% | Stops infinite-feeling combos |
| Super scaling floor | 70% | Supers still feel big at the end of combos |
| Max combo, no meter | ≤ 25% of opponent HP | Comeback stays possible |
| Max combo, with meter | ≤ 40% of opponent HP | No touch-of-death |
| Chip damage | Normals 0%, specials and super 10% | Only a super can chip-KO |
| Throw break window | 12 frames (press Light) | Generous for mobile |

### Core rock-paper-scissors
- Attack beats Throw (throws have startup)
- Throw beats Block and Armour
- Block beats Attack
- Armour beats one Attack, loses to Throw and multi-hit moves

---

## 3. Character stats

| Stat | Wukong | Hanuman |
|---|---|---|
| HP | 950 | 1100 |
| Walk speed | 1.15× | 0.90× |
| Dash | Fast, 18f | Slow, 24f |
| Jump | Normal + 1 cloud hover | 1.4× distance "Big Leap" |
| Normal reach | Long (staff) | Short (mace and fists) |
| Identity | Space control, tricks | Armour, grabs, commitment |

**Decision change from the first prompt:** forward specials are **free on a cooldown**. The neutral special costs 1 bar, and the super costs 3. That way each kit is visible every round, and meter has something to spend on besides the super.

---

## 4. Move tables

Columns: Startup / Active / Recovery (frames), Damage, Range (px), On block (frame advantage), Notes.

### Wukong
| Move | S/A/R | Dmg | Range | On block | Notes |
|---|---|---|---|---|---|
| Light 1 (choked-up chest jab) | 5/3/9 | 28 | 200 | −1 | Safe. Short, close-in hit |
| Light 2 (short flick) | 5/3/9 | 28 | 200 | −1 | Safe |
| Light 3 (tail whip spin) | 9/3/13 | 32 | 225 | −3 | Combo ender into heavy. Range set from the drawn tail tip; hits at waist height. Slowed from 7/3/11 (spin too fast to see), 9 drawings |
| Heavy staff thrust | 15/4/20 | 65 | 390 | −8 | Full-length thrust (the long-jab art). Slower and more punishable to pay for the reach |
| Down Heavy (launcher) | 15/4/20 | 60 | 200 | −10 | Starts juggles |
| Air staff plunge | 10/until land/14 | 55 | 120 | +1 | Overhead |
| Fwd Special: Staff Extend | 16/6/24 | 70 | 560 | −14 close / −2 at tip | Free, 4s cooldown. Spacing reward |
| Neutral Special: Cloud Somersault | 20/4/16 | 90 | teleport | −8 | 1 bar. Invulnerable frames 1–14 (escape tool) |
| Super: Giant Staff | 10 + freeze | 260 | full screen | −30 | 3 bars. Blockable (10% chip) |

**Change 2026-12-20 (art test):** putting the painted Light 1 into the greybox showed the staff reaching about 390 px while the hitbox was 140, so hits looked like whiffs. Decision: the long thrust animation becomes the Heavy, and the combo grows in reach: chest jab → upward flick (hits high) → spinning tail whip → long thrust. Ranges now match the art: Light 140 → 200, Light 3 160 → 225, Heavy 260 → 390 with startup 13 → 15, recovery 18 → 20, on block −6 → −8. Light 3 later slowed 7/3/11 → 9/3/13 so the spin is readable. Re-check the counter matrix and run the sim before the playtest.

### Hanuman
| Move | S/A/R | Dmg | Range | On block | Notes |
|---|---|---|---|---|---|
| Light 1 (gada thrust) | 6/3/10 | 32 | 290 | −2 | Slightly slower, harder hitting. Reach matches the painted gada |
| Light 2 (backhand gada swing) | 8/3/12 | 32 | 310 | −3 | Reach matches the painted gada |
| Light 3 (tall front kick) | 8/3/12 | 36 | 200 | −3 | Steps in up to 40 px. −6 on hit, so a Heavy after it can be blocked (a mix-up, not a free hit). Carries him 62 px forward when it ends |
| Heavy (golf swing) | 16/5/20 | 85 | 200 | −8 | Armour frames 4–16 (absorbs 1 hit). Hits low: 5–49% of his height, as drawn |
| Down Heavy (launcher) | 17/4/22 | 75 | 160 | −12 | Armoured |
| Ground throw | 5/3/20 | 100 | 90 | — | Wukong's throw: 80 |
| Air grab | 4/4/18 | 90 | 100 | — | Carries into wall bounce |
| Fwd Special: Fire Tail | 18/12/22 | 60 + 3×10 embers | 450 | −6 | Free, 5s cooldown. Embers on the ground for 2s |
| Neutral Special: Golden Aura | 12/–/14 | — | self | — | 1 bar. 6s: absorbs 2 hits, +10% damage |
| Super: Mace of Devotion | 12 + freeze | 260 | 0–600 | −30 | 3 bars. Blockable (10% chip) |

---

## 5. Combo damage check (do this maths before building)

Using the scaling rule (hit 4 = 90%, hit 5 = 80%, and so on):

| Combo | Raw | Scaled | % of opponent HP |
|---|---|---|---|
| Wukong L-L-L-H | 153 | ~146 | 13% of 1100 |
| Wukong L-L-launcher-plunge-Extend | 241 | ~221 | 20% |
| + wall bounce (×0.8) | — | ~270 | 25% ✔ at cap |
| + super at end (70% floor) | — | ~403 | 37% ✔ under 40% |
| Hanuman L-L-H | 149 | 149 | 16% of 950 (true combo only up close, to about 150 px) |
| Hanuman L-L-L | 100 | 100 | 11% (true combo to about 210 px) |
| Hanuman L-L-L-H | 185 | 177 | 19%, only if the opponent doesn't block the Heavy |
| Hanuman L-launcher-air grab-wall-H | 282 | ~265 | 28% ✖ over 25% cap |
| + super | — | ~447 | 47% ✖ over 40% cap |

**Fix before the first playtest:** Hanuman's wall combo is too strong against Wukong's lower HP. Options, in lever-priority order:
1. Air grab can't be cancelled into after a launcher (removes the route), or
2. Wall-bounce damage scaling ×0.7 instead of ×0.8, or
3. Air grab damage 90 → 70.

Start with option 2. It changes the least.

**Why Hanuman's combos are allowed to hit harder:** they're harder to start. He has to get past the staff. Wukong will land roughly 6 combos per round, Hanuman roughly 4–5. The simulation (section 10) checks this.

---

## 6. Counter matrix

| If the opponent does… | Counter with… |
|---|---|
| Wukong Staff Extend (far) | Hanuman Big Leap over it, or Golden Aura through it |
| Wukong Cloud Somersault | Block, then punish (−8) |
| Wukong cloud hover / air plunge | Hanuman anti-air Heavy (armoured) |
| Wukong Giant Staff super | Block (only 26 chip), or Staff Climb counter (stretch goal) |
| Hanuman Big Leap | Wukong standing Heavy as anti-air (390 reach) |
| Hanuman armoured Heavy | Throw, or Wukong Light-Light (2 hits break armour) |
| Hanuman Fire Tail | Jump/hover over it, or outrange it with Staff Extend (560 > 450) |
| Hanuman Golden Aura | Back off and zone for 6s, or throw (throws beat armour) |
| Any throw | Break with Light within 12f, or jump |
| Blocking turtle | Throw |

If playtesters find a move with no answer here, that's the first bug to fix.

---

## 7. Meter economy

| Source | Meter gained |
|---|---|
| Landing a Light | +5 |
| Landing a Heavy or Special | +10 |
| Blocking a hit | +2 |
| Taking damage | damage × 0.1 |
| Winning a Weapon Clash | +20 |
| Under 30% HP | all gains × 1.5 (comeback) |

- 3 bars × 100 points. **Meter carries between rounds.**
- Targets: first bar by about 15s, neutral special used 1–2× per round, super used about once per match per player.
- If supers come out more than twice per match, reduce damage-taken gain to × 0.07.

---

## 8. Signature systems

| System | Trigger | Rule | Reward |
|---|---|---|---|
| Weapon Clash | Heavy or special active frames overlap | 12f hitstop, quick tap ring | Winner +20 meter, +8 frame advantage. Loser pushed back 1.5 widths |
| Tail Lock | Throw vs throw, both <50% HP, once per match | 3s alternate-tap meter, 4% per tap | Winner throws for 100 damage + 1 bar |
| Wall bounce | Launcher or Heavy into the stage edge | Once per combo, after-bounce damage ×0.7 | Combo extension |
| Stage transition | 2nd wall bounce in a round | 80 damage, fight resets to neutral in area 2 | Spectacle, no combo continues (prevents touch-of-death) |
| Rage / last stand | First time under 30% HP | 1 free armour hit for 5s, both characters | Comeback without a damage buff |

### AI and signature systems
| Difficulty | Clash tap win chance | Tail Lock taps/sec |
|---|---|---|
| Easy | 30% | 5 |
| Medium | 50% | 7 |
| Hard | 65% | 9 |

A human mashes about 7–10 taps per second, so Hard is beatable.

---

## 9. AI difficulty (decision parameters only)

| Parameter | Easy | Medium | Hard |
|---|---|---|---|
| Reaction time | 450ms | 280ms | 160ms |
| Block chance | 20% | 45% | 70% |
| Punish chance | 10% | 40% | 75% |
| Combo length | 2 hits | 3–4 hits | Full route |
| Throw break chance | 10% | 35% | 60% |
| Uses specials smartly (range-aware) | No | Sometimes | Yes |
| Eases off when leading by 40%+ HP | Yes | Yes | Slightly |
| Random input mistakes | 15% | 7% | 3% |

---

## 10. Balance pipeline

### Step 1 — Spreadsheet pass (before code)
Put the move tables in a sheet and check each move's **reward per risk**:
`damage on hit ÷ damage of the opponent's best punish if blocked`
Target 0.4–0.8 for most moves. Anything above 1.0 is an "always use it" move and needs nerfing.

### Step 2 — AI vs AI simulation (headless)
Add a `CONFIG.simMode` that runs N matches at 10× speed with no rendering and prints stats.
- Run 200 matches, Hard vs Hard, for each matchup (W vs H, W vs W, H vs H).
- This catches broken numbers before humans see them.

### Step 3 — Human playtests (3–5 people)
- Each person plays 5 matches vs Medium AI, as both characters.
- Watch silently, then ask: "What felt unfair? What did you never use?"

### Step 4 — Adjust and repeat
One lever per pass, ±10% max, re-run the sim, log every change in `playtest-log.md`.

---

## 11. Target health metrics

| Metric | Target | If it's off… |
|---|---|---|
| Wukong vs Hanuman win rate (Hard sim) | 45–55% | Adjust frame data on the winning side first |
| Average round length | 35–50s | Too long: +5% damage. Too short: −5% damage |
| Time-out rounds | <10% | Wukong zoning too safe: Staff Extend recovery +4f |
| Damage from specials + supers | 30–45% of total | Too high: normals are pointless. Too low: kits invisible |
| Supers per match per player | ~1 (70% of matches) | Tune damage-taken meter gain |
| Weapon Clashes per match | 1–3 | Widen or narrow the active-frame overlap window |
| Tail Lock triggers | 40–60% of matches | Loosen or tighten the HP condition |
| Highest single combo | ≤40% HP | Fix the route, don't lower base damage |
| New player vs Medium AI, first session | 40–60% wins | Tune AI punish chance |
| Time at Far range when Wukong wins | Expected high | If Hanuman also wins at far range, Fire Tail is too strong |

### Telemetry to log per match
Character pair, winner, round times, damage by move, combo lengths, time in each range band, meter spent, clashes, Tail Locks, stage transitions, supers landed vs blocked.
