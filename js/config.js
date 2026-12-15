/*
 * Restylane "Find the Match" — configuration.
 * All geometry is in Figma design units: the screen frame is 1147.5 × 2040
 * (it is scaled to the real 2160 × 3840 panel at runtime).
 * Values come from the Figma file "Restylane Activity_IMCAS 2027_Galderma", page "UI".
 */
window.FTM = window.FTM || {};

FTM.config = {
  screen: { width: 1147.5, height: 2040 },

  // Wall preview = Figma lightbox storyboard frames (2840 × 2616, screen placed at 846, 288)
  wall: { width: 2840, height: 2616, screenX: 846, screenY: 288 },

  timing: {
    roundSeconds: 30,          // whole session, not per indication
    onboardingMs: 3000,        // TBC with design
    countdownStepMs: 1000,     // 3 · 2 · 1
    wrongDelayMs: 450,         // tab shakes before the "Try again" overlay
    wrongMs: 2000,             // "Try again" overlay (screen frozen, timer keeps running)
    correctMs: 2000,           // "It's a match!" overlay (timer paused)
    timesUpMs: 2500,           // "Time's up!" before summary
    summaryStepMs: 2500,       // summary (score) → summary (score + matches table)
    summaryResetMs: 10000,     // auto-reset to screensaver from the summary
    idleChaseMs: 1000,         // screensaver: one lightbox per second
    summaryPatternMs: 700,     // summary: animated lightboxes
  },

  // 9 products. side/top/height = on-screen tab. wall = physical lightbox in the wall storyboard.
  // wordmark = colour wordmark from Figma at summary-table size (scaled ×2.53 for "It's a match!").
  // Lyft has no colour wordmark in Figma yet: its lightbox logo is used as a mask in the product colour.
  // Widths per state are taken from the matching Figma frames.
  products: [
    { id: 'defyne',  name: 'DEFYNE',  side: 'left',  top: 541,  height: 203, color: '#fc9371',
      w: { idle: 96,  countdown: 80 },
      wall: { x: 395,     y: 853,    bg: '#fc9371',
              logo: { src: 'assets/logos/defyne.png', x: 507,     y: 911.14,  w: 161.442, h: 27.574, rot: true } },
      wordmark: { src: 'assets/svg/logo-defyne.svg', w: 140.936, h: 23.9173 } },
    { id: 'volyme',  name: 'VOLYME',  side: 'left',  top: 921,  height: 203, color: '#cd555b',
      w: { idle: 40,  countdown: 148 },
      wall: { x: 395,     y: 1240,   bg: '#cd555b',
              logo: { src: 'assets/logos/volyme.png', x: 512.717,   y: 1293.88, w: 150.638, h: 26.127, rot: true } },
      wordmark: { src: 'assets/svg/logo-volyme.svg', w: 139.082, h: 23.9173 } },
    { id: 'kysse',   name: 'KYSSE',   side: 'left',  top: 1307, height: 203, color: '#e68699',
      w: { idle: 124, countdown: 68 },
      wall: { x: 395,     y: 1622,   bg: '#e68699',
              logo: { src: 'assets/logos/kysse.png',  x: 520.718,   y: 1687.99, w: 133.282, h: 25.445, rot: true } },
      wordmark: { src: 'assets/svg/logo-kysse.svg', w: 122.154, h: 23.3467 } },
    { id: 'refyne',  name: 'REFYNE',  side: 'left',  top: 1686, height: 203, color: '#f0cfb4',
      w: { idle: 214, countdown: 148 },
      wall: { x: 395,     y: 2001,   bg: '#f0cfb4',
              logo: { src: 'assets/logos/refyne.png', x: 509.289,   y: 2059.24, w: 156.29,  h: 27.479, rot: true } },
      wordmark: { src: 'assets/svg/logo-refyne.svg', w: 140, h: 24 } },

    { id: 'shaype',  name: 'SHAYPE',  side: 'right', top: 170,  height: 202, color: '#aaa3af',
      w: { idle: 55,  countdown: 159 },
      wall: { x: 2090.05, y: 474.67, bg: '#aaa3af',
              logo: { src: 'assets/logos/shaype.png', x: 2212.34,   y: 540.24,  w: 144.085, h: 25.861, rot: true } },
      wordmark: { src: 'assets/svg/logo-shaype.svg', w: 143.742, h: 23.8698 } },
    { id: 'lyft',    name: 'LYFT',    side: 'right', top: 545,  height: 203, color: '#afe2e3',
      w: { idle: 137, countdown: 81 },
      wall: { x: 2089,    y: 853.77, bg: '#afe2e3',
              logo: { src: 'assets/logos/lyft.png',   x: 2222.72,   y: 915.21,  w: 117.665, h: 26.556, rot: true } },
      wordmark: { mask: 'assets/logos/lyft-horizontal.png', w: 106.3, h: 24 } },
    { id: 'classyc', name: 'CLASSYC', side: 'right', top: 926,  height: 203, color: '#cac9c7',
      w: { idle: 67,  countdown: 137 },
      wall: { x: 2090.05, y: 1232.86, bg: '#ffffff',
              logo: { src: 'assets/logos/classyc.png', x: 2192.91,  y: 1294.78, w: 183.052, h: 27.231, rot: true } },
      wordmark: { src: 'assets/svg/logo-classyc.svg', w: 163.237, h: 23.9649 } },
    { id: 'eyelight', name: 'EYELIGHT', side: 'right', top: 1307, height: 203, color: '#00afac',
      w: { idle: 137, countdown: 67 },
      wall: { x: 2089,    y: 1625,   bg: '#00afac',
              logo: { src: 'assets/logos/eyelight.png', x: 2182.72, y: 1686.76, w: 200.359, h: 27.381, rot: true } },
      wordmark: { src: 'assets/svg/logo-eyelight.svg', w: 176.693, h: 23.9173 } },
    { id: 'skinboosters', name: 'SKINBOOSTERS VITAL', side: 'right', top: 1686, height: 203, color: '#ffb25b',
      w: { idle: 80,  countdown: 137 },
      wall: { x: 2089,    y: 2004,   bg: '#ffb25b',
              logo: { src: 'assets/logos/skinboosters-vital.png', x: 2155.29, y: 2047.43, w: 255.91, h: 56.912, rot: false } },
      wordmark: { src: 'assets/svg/logo-skinboosters-vital.svg', w: 208.597, h: 33.4739 } },
  ],

  // Screensaver wave on the on-screen tabs: subtle width change (70–120)
  waveTabs: { min: 70, max: { left: 120, right: 120 }, periodMs: 5000, phaseStep: 0.9 },

  // Order of the screensaver chase (around the screen).
  chaseOrder: ['defyne', 'volyme', 'kysse', 'refyne', 'skinboosters', 'eyelight', 'classyc', 'lyft', 'shaype'],

  // Summary "animated lightbox": alternates between the two sets shown in the Figma storyboard.
  summaryPattern: [
    ['defyne', 'kysse', 'shaype', 'classyc', 'skinboosters'],
    ['volyme', 'refyne', 'lyft', 'eyelight'],
  ],

  // Full client list. Order is shuffled per game: the 12 "main" ones first,
  // the 4 "extra" ones only if the player gets through all 12.
  // `answers`: any one of them counts as correct.
  indications: [
    { id: 'lip-enhancement',     label: 'Lip enhancement',               answers: ['kysse'],                     group: 'main' },
    { id: 'perioral-lines',      label: 'Perioral lines',                answers: ['refyne'],                    group: 'main' },
    { id: 'chin-projection',     label: 'Chin projection & enhancement', answers: ['shaype'],                    group: 'main' },
    { id: 'jawline-definition',  label: 'Jawline definition',            answers: ['lyft'],                      group: 'main' },
    { id: 'skin-hydration',      label: 'Skin hydration',                answers: ['skinboosters'],              group: 'main' },
    { id: 'cheek-projection',    label: 'Cheek projection / definition', answers: ['lyft'],                      group: 'main' },
    { id: 'cheek-volumization',  label: 'Cheek volumization',            answers: ['volyme'],                    group: 'main' },
    { id: 'midface-volume-loss', label: 'Midface volume loss',           answers: ['volyme'],                    group: 'main' },
    { id: 'temple-hollowing',    label: 'Temple hollowing',              answers: ['volyme'],                    group: 'main' },
    { id: 'nose-refinement',     label: 'Nose refinement',               answers: ['lyft'],                      group: 'main' },
    { id: 'acne-scars',          label: 'Acne scars',                    answers: ['skinboosters'],              group: 'main' },
    { id: 'skin-tone-evenness',  label: 'Skin tone eveness',             answers: ['skinboosters'],              group: 'main' },
    { id: 'nasolabial-folds',    label: 'Nasolabial folds',              answers: ['refyne', 'defyne', 'classyc'], group: 'extra' },
    { id: 'marionette-lines',    label: 'Marionette lines',              answers: ['defyne', 'classyc'],         group: 'extra' },
    { id: 'fine-lines',          label: 'Fine lines & wrinkles',         answers: ['refyne', 'skinboosters'],    group: 'extra' },
    { id: 'under-eye-hollows',   label: 'Under-eye hollows',             answers: ['eyelight', 'classyc'],       group: 'extra' },
  ],

  // Set to an indication id (e.g. 'lip-enhancement') to play only that one, for demos.
  demoIndication: null,
  perGame: 10,             // indications per game (Figma: 1/10), picked at random from the 12 main ones

  // Scale of the colour wordmarks on the "It's a match!" overlay (Figma: Kysse 309 × 59 vs 122 × 23.3 in the table)
  matchLogoScale: 2.53,
};
