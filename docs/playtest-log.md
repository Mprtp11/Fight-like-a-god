# Wukong vs Hanuman — Playtest Log

Findings from real play sessions, kept separate from design intent (`balance-spec.md`). Dated, short, point-form. Every balance change gets a line here.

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
