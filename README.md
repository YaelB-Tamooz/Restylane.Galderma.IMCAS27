# Restylane — Find the Match (IMCAS 2027)

Touchscreen game for a 55" vertical screen (2160 × 3840) in the Restylane wall, with 9 physical lightboxes.
Plain HTML/CSS/JS, no build step, runs offline.

## Run

Open `index.html` in Chrome (double-click works).

- **Screen mode** (default): `index.html`, fullscreen on the 55" panel (F11 / kiosk mode).
- **Wall preview**: `index.html?view=wall` (or `index.html#wall`) shows the screen inside the wall with the lightboxes animated, plus a live log of lightbox commands.

## Files

- `js/config.js`: products, positions, colours, timings, indication list (from Figma and the client list)
- `js/game.js`: game flow
- `js/lights.js`: lightbox commands (simulated in the browser; Arduino later). See `docs/LIGHTS.md`
- `js/wall.js`: screen scaling and wall preview
- `assets/`: exported from Figma (SVGs, product logos)
- `assets/fonts/`: put the licensed brand fonts here (see `css/fonts.css`); Montserrat is an interim stand-in

## Current build

Full game. The 16 indications are in `js/config.js` (`indications`):
- Each game shuffles the 12 main indications. The counter shows n/12.
- If the player answers all 12 before time runs out, the 4 extra indications follow and the counter switches to n/16. For these 4, any of the listed products counts as correct.
- The game ends at 0 s, or when every indication has been answered.
- To test a single flow, set `demoIndication` to an indication id.

Lyft has no colour logo in Figma yet. Its lightbox logo is shown filled with the Lyft colour until one is supplied.
