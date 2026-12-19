# Wukong vs Hanuman — Playtest Log

Findings from real play sessions, kept separate from design intent (`balance-spec.md`). Dated, short, point-form. Every balance change gets a line here.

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
