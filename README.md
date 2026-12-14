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

One flow only: **Lip enhancement → Kysse** (`demoIndication` in `js/config.js`). Set it to `null` for the full shuffled list.
