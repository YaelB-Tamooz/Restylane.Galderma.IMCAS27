# Restylane "Find the Match" — IMCAS 2027 wall game

Project brief and decisions log. **Status: pre-build** (waiting on final Figma, content and lightbox storyboard).

## Setup
- 55" vertical touchscreen, 4K portrait (2160 × 3840 px), placed in a branded wall ("Wake up to Restylane").
- 9 **physical lightboxes** in the wall around the screen (LED behind each product logo), controlled separately (Arduino, built by an external developer team).
  - Left (top → bottom): DEFYNE, VOLYME, KYSSE, REFYNE
  - Right (top → bottom): SHAYPE, LYFT, CLASSYC, EYELIGHT, SKINBOOSTERS VITAL
- English only. No sound. No lead capture. No operator/admin controls for now.

## Flow
1. **Screensaver**: "Find the Match — Match as many indications as possible before time runs out!" + PLAY.
2. **Countdown**: 3‑2‑1‑Go, automatic.
3. **Core game**: 30 s for the **whole session** (not per indication). Seconds + animated circular clock timer.
4. **Final result**: "Time's up" + score (design per Figma). Auto-reset to screensaver after **10 s**, or PLAY AGAIN.

## Core game rules
- Random indication, no repeats until list exhausted.
- Player taps the matching product. **+1 point per correct match.** No penalty for wrong answers.
- **Wrong**: tapped product shakes, wrong overlay (Figma) shows, "Try again" shows **2 s** while lightboxes blink; **timer keeps counting down**. **Correct**: "It's a match" shows **2 s** and the **timer pauses** (Yael, 15 Dec). Product greyed/disabled for this indication.
- **Correct**: "Correct!" state, product highlighted, matching physical lightbox lights up (~1.2 s, to be confirmed against design), then next indication.
- Taps are ignored during the freeze and transitions.

## Open items
- [ ] Figma link (screens, states, overlays, logos, fonts, colours) — Yael
- [ ] Indication list + correct product per indication — in progress
- [ ] Lightbox storyboard (when each light turns on/off/blinks) — Yael
- [ ] What happens if all indications are used before 30 s — TBD
- [ ] Hardware running the game (PC / player) — TBD
- [ ] Offline vs online at venue, analytics — TBD

## Deliverables (planned)
- Fullscreen kiosk web app (2160 × 3840), all animations.
- On-screen lightbox simulator for testing.
- **Lightbox integration spec for the Arduino team**: message protocol, events and timings.
