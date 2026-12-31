# Wukong vs Hanuman — Playtest Log

Findings from real play sessions, kept separate from design intent (`balance-spec.md`). Dated, short, point-form. Every balance change gets a line here.

## 2026-12-31 — Fighters keep one body size across all moves (designer feedback)

- Designer: "i can see few some problem with size change in between animations"
- Cause: the paintings themselves. Head, foot and torso were measured in every drawing against idle. Hanuman's golf swing-up came out about 25% too big, his lunges, backhand and KO 10–20% too big, his hit reaction about 10%. Wukong's tail whip, block, dash, jump and KO came out about 10% too small
- Fix: each drawing has a `size` in `CONFIG.art`, scaled around the planted foot. Idle and walk are the reference and are unchanged
- Look only. Damage, speed, range, hurtboxes and hit areas are unchanged. At the hit, the weapons still end within about 25 px of each move's range
- Left over: where the painted head is big but the torso is right (backhand), the size is a compromise. A perfect match needs a redraw

## 2026-12-31 — Forest stage goes in (build note, not a playtest)

- Painted forest stage replaces the greybox background: flat stone floor with a brick face, snow peak, waterfall, castle ruin. Prototype standard
- Moving parts: waterfall and mist, clouds, valley fog, castle flag, branches, leaves, and a slight view shift as the fighters move
- Look only. Floor line, stage walls and all balance numbers are unchanged
- Designer's pick: a wide GoPro-lens look. The painting is bent in code, centred on the fighters' feet line, so that line stays level
- Birds were tried and cut: the designer found them generic
- Names and hit counter got a dark edge so they read over the painting

## 2026-12-31 — Hanuman's new light combo goes in (build note, not a playtest)

- Thrust > backhand gada swing > tall front kick > golf Heavy. The backhand replaces the palm strike (Light 2), the kick replaces the leaping stomp (Light 3). Both approved by the designer at prototype standard
- These are new moves, so their numbers are not bound by the ±10% rule: backhand 8/3/12, 32 damage, range 310 (was 6/3/10, 32, 120). Kick 8/3/12, 36 damage, range 200 (was 12/3/14, 36, 200). Hit heights and reach come from the drawings
- Light 1 and the Heavy are unchanged
- First version was far too strong: all four hits were guaranteed from anywhere Light 1 reached (177 damage), and he won 96% of hard AI rounds. Fixed on the new moves only: the kick is −6 on hit (planned +4), the backhand no longer steps in, and the kick steps in 5 px per frame (planned 10)
- Measured now (distance between centres): L-L-L is a true combo from 90 to 210 px, 100 damage, 11%. From 240 px the kick whiffs. L-L-H is true from 90 to 150 px, 149 damage, 16%. In L-L-L-H the Heavy can be blocked, so it is a mix-up; 177 damage, 19%, if it lands
- AI vs AI, 300 matches per setting: Hanuman wins 53 / 61 / 62% of rounds (easy / medium / hard). Was 15 / 22 / 39%. Target on hard is 45–55%, so he is now a little too strong

Open:
- If he still feels too strong on the phone, the next lever is the kick's step-in: without it the hard result was 56% in 200 matches, but the kick then whiffs from 180 px
- Not played on a phone yet

## 2026-12-30 — Hanuman's new Heavy goes in (build note, not a playtest)

- The golf swing (approved by the designer) replaces the stomp stand-in. Speed, damage, range, push and armour unchanged
- One change: hit height 23–50% → 5–49% of his height, measured from the drawing (the gada swings low)
- Measured: connects up to 230 px between centres, as before. L-L-L-H is still a true combo from 90 and 110 px, 177 damage. A jump can still avoid it
- AI vs AI, 30 matches per setting: Hanuman wins 12 / 19 / 39% of rounds (was 17 / 19 / 38%, within noise)

## 2026-12-30 — first playtest with both fighters painted (designer)

Findings:
- "Scale of characters are not correct": Hanuman read as smaller than Wukong
- "Shift current heavy to light" and "make new heavy"

Changes made:
- Hanuman's size: 178 → 270 px tall, 1.6x Wukong's 168 (the design-system rule). Hurtbox follows the art: 74 x 178 → 112 x 270. Attack heights stay at about the same height above the ground
- Leaping stomp is now Hanuman's Light 3 (12/3/14, 36 damage, range 200, −3 on block, no armour). Combo is L-L-L-H, 177 damage, 19% of Wukong's HP (cap 25%). It connects as a true combo
- Heavy: numbers unchanged, showed the stomp until the new move was drawn (see the entry above)

AI vs AI, 30 matches per setting, share of rounds Hanuman wins (easy / medium / hard): before 14 / 0 / 0%, now 11 / 12 / 13%. He is far too weak, and was before this change.

Change after that (designer's decision):
- Hanuman Light 1 range 120 → 290 so it hits as far as the painted gada reaches. Far over the ±10% rule on purpose: it corrects art and hitbox not matching. Nothing else changed
- Measured: it now connects up to 320 px between centres (was 150); Wukong's Light 1 connects to 256
- AI vs AI, 30 matches per setting: 17 / 19 / 38% (small sample, noisy)

Open:
- Light 2 still hits only to 120, so the full combo works from about 110 px. From 130 px out, Light 1 lands and Light 2 whiffs
- Light 2's palm now passes above Wukong's head. It needs a lower redraw

## 2026-12-30 — Hanuman's painted art goes in (build note, not a playtest)

- No balance numbers changed. Hanuman's second light is now its own move entry (`light2`, palm strike) with the same numbers as `light`, so it can have its own art.
- All five KO drawings now show, for both fighters.
- The attacker is drawn in front, so the weapon isn't hidden at contact.

Found while testing, not changed (one lever at a time, needs a decision):
- Hanuman Light 1: the painted gada reaches 199 px, the hitbox 120 px. It connects up to 150 px between the fighters' centres, so from about 150 to 230 px the gada visibly touches Wukong and misses.
- Hanuman L-L-H doesn't truly combo: even with the fastest input Wukong is out of hit-stun before the Heavy lands, so he can block it.

## 2026-12-19 — Phase 1 greybox, first phone session (designer self-test)

Build: Phase 1 greybox (rectangles, walk/jump/dash, light/heavy chains, block, Hanuman heavy armour, 3 AI difficulties, best of 3). Tester: the designer, on a phone, vs Easy AI.

Findings:
- Overall: "moving in the right direction"
- Joystick (28px dead zone, 55px jump flick): felt good, no accidental jumps reported
- Combos (L-L-L-H / L-L-H, 6-frame buffer): not tried yet, still untested on touch
- Easy AI: about right, maybe slightly easy. One tester only, no change yet
- HUD and text hard to read on a phone

Changes made:
- HUD text enlarged: names 20→28px, timer 44→58px, combo counter 34→46px, debug labels 13→20px, button labels 20/15→26/19px, health bars 26→34px tall

Next session should check:
- Can the combo chains be landed on glass?
- Is the new text size readable?
- Win/loss over 3 matches each on Easy and Medium

Caveat: designer self-tests don't count toward the kill/pivot/commit call. That needs 3–5 other people.
