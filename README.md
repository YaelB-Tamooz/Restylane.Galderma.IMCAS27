# Restylane — Find the Match (IMCAS 2027)

Touchscreen game for a 55" vertical screen (2160 × 3840) in the Restylane wall, with 9 physical lightboxes.
Plain HTML/CSS/JS, no build step, runs offline.

## Run

Open `index.html` in Chrome (double-click works).

- **Screen mode** (default): `index.html`, fullscreen on the 55" panel (F11 / kiosk mode).
- **Kiosk**: `index.html?kiosk` hides the "Wall view" button for the real panel.
- **Wall preview**: the "Wall view" button (top left), or `index.html?view=wall` (or `index.html#wall`) shows the screen inside the wall with the lightboxes animated. Lightbox commands are logged to the browser console.

## Files

- `js/config.js`: products, positions, colours, timings, indication list (from Figma and the client list)
- `js/game.js`: game flow
- `js/lights.js`: lightbox commands (simulated in the browser; Arduino later). See `docs/LIGHTS.md`
- `js/wall.js`: screen scaling and wall preview
- `assets/`: exported from Figma (SVGs, product logos)
- `assets/fonts/`: brand fonts (see `css/fonts.css`). All text is Gotham: titles in Gotham Light, body copy and buttons in Gotham Medium (uses the Gotham Light file until `Gotham-Medium.woff2` is supplied). `Juana-ExtraLight.otf` is stored for later and not used yet.

## Current build

Full game. Each game plays at most 10 indications (`perGame` in `js/config.js`, counter n/10), picked at random from the 12 main indications in `indications`. The 4 extra indications (with several correct answers) stay in the config but are not played. The game ends at 0 s or after the 10th indication. To test a single flow, set `demoIndication` to an indication id.

Lyft has no colour logo in Figma yet. Its lightbox logo is shown filled with the Lyft colour until one is supplied.
