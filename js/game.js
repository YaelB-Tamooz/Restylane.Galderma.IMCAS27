/*
 * Restylane "Find the Match" — game flow.
 * screensaver → onboarding → countdown → game (wrong / correct) → time's up → summary → summary (matches) → screensaver
 */
(function () {
  const cfg = FTM.config;
  const T = cfg.timing;
  const W = cfg.screen.width;
  const Lights = FTM.Lights;
  const screen = document.getElementById('screen');
  const $ = sel => screen.querySelector(sel);
  const byId = Object.fromEntries(cfg.products.map(p => [p.id, p]));

  // Progress dashes span the same width as in Figma ("Group 2": 9 dashes from −246.75 to +261.25
  // around the card centre, 7.3 gap); the number of dashes follows the round (12, or 16 with the extras).
  const DASH_SPAN = { from: -246.75, to: 261.25, gap: 7.3 };

  // ---------- timers ----------
  let timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const clearAll = () => { timers.forEach(clearTimeout); timers = []; };

  // ---------- tabs ----------
  const tabs = {};
  cfg.products.forEach(p => {
    const el = document.createElement('div');
    el.className = `tab ${p.side}`;
    el.dataset.id = p.id;
    el.style.top = p.top + 'px';
    el.style.height = p.height + 'px';
    el.style.setProperty('--c', p.color);
    el.innerHTML = `<div class="fill"></div><img class="xdis" src="assets/svg/x-disabled.svg" alt=""><div class="hit"></div>`;
    const x = el.querySelector('.xdis');
    x.style.top = (104.2 - 40.221) + 'px';
    x.style[p.side] = (66.2 - 40.221) + 'px';
    el.querySelector('.hit').addEventListener('pointerdown', e => { e.preventDefault(); onTap(p.id); });
    $('#tabs').appendChild(el);
    tabs[p.id] = el;
  });
  function setTabs(mode, opts = {}) {
    cfg.products.forEach(p => {
      const el = tabs[p.id];
      const w = mode === 'idle' ? p.w.idle : mode === 'countdown' ? p.w.countdown : mode === 'big' ? 151 : 140;
      el.style.width = w + 'px';
      el.classList.toggle('glow', !!opts.glow);
    });
  }
  const resetDisabled = () => Object.values(tabs).forEach(t => t.classList.remove('disabled', 'shake'));

  // ---------- dashes ----------
  function buildDashes(container, n, shift) {
    container.innerHTML = '';
    const step = (DASH_SPAN.to - DASH_SPAN.from + DASH_SPAN.gap) / n, w = step - DASH_SPAN.gap;
    return Array.from({ length: n }, (_, i) => {
      const d = document.createElement('i');
      d.className = 'dash';
      d.style.width = w.toFixed(2) + 'px';
      d.style.left = (292.75 + DASH_SPAN.from + i * step + (shift || 0)).toFixed(2) + 'px';
      container.appendChild(d);
      return d;
    });
  }
  let gameDashes = [], sumDashes = [];
  const fillDashes = (list, n) => list.forEach((d, i) => d.classList.toggle('done', i < n));
  function setTotal(n) {
    total = n;
    gameDashes = buildDashes($('.card .dashes'), n);
    sumDashes = buildDashes($('.sum-card .dashes'), n, -4);
    screen.querySelectorAll('.total').forEach(e => (e.textContent = n));
  }

  // ---------- product wordmarks (colour logos from Figma) ----------
  function wordmark(p, scale) {
    const L = p.wordmark, w = L.w * scale, h = L.h * scale;
    let el;
    if (L.src) { el = new Image(); el.src = L.src; el.alt = p.name; }
    else {   // no colour logo in Figma yet: lightbox logo filled with the product colour (canvas: works from file://)
      el = document.createElement('canvas');
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', p.name);
      el.width = Math.round(w * 2); el.height = Math.round(h * 2);
      const img = new Image();
      img.onload = () => {
        const c = el.getContext('2d');
        c.drawImage(img, 0, 0, el.width, el.height);
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = p.color; c.fillRect(0, 0, el.width, el.height);
      };
      img.src = L.mask;
    }
    el.style.width = w + 'px'; el.style.height = h + 'px';
    return el;
  }

  // ---------- state / layers ----------
  const LAYERS = {
    screensaver: ['screensaver'],
    onboarding: ['onboarding'],
    countdown: ['countdown'],
    game: ['game'],
    wrong: ['game', 'fx'],
    correct: ['game', 'fx'],
    timesup: ['timesup-under', 'timesup'],
    summary: ['summary'],
    summary2: ['summary'],
  };
  function go(state) {
    screen.dataset.state = state;
    const on = LAYERS[state] || [];
    screen.querySelectorAll('.layer').forEach(l => {
      const name = [...l.classList].find(c => c !== 'layer' && c !== 'on' && LAYERS && Object.values(LAYERS).flat().includes(c));
      l.classList.toggle('on', on.includes(name));
    });
  }

  // ---------- round data ----------
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function buildQueue() {
    if (cfg.demoIndication) return cfg.indications.filter(i => i.id === cfg.demoIndication);
    // 10 per game maximum (Figma counter 1/10), drawn at random from the 12 main indications.
    // The 4 extra indications stay in config.js but are not played.
    return shuffle(cfg.indications.filter(i => i.group === 'main')).slice(0, cfg.perGame);
  }
  let queue = [], index = 0, score = 0, matches = [], total = 0;
  const mainCount = () => (cfg.demoIndication ? queue.length : cfg.perGame);

  // ---------- clock ----------
  const pie = $('.timer-pie');
  const num = $('.timer-num');
  const CX = 79.3881, CY = 106.222, R = 51.9665;
  function drawPie(f) {
    if (f >= 0.9999) { pie.setAttribute('d', `M${CX} ${CY - R}A${R} ${R} 0 1 0 ${CX} ${CY + R}A${R} ${R} 0 1 0 ${CX} ${CY - R}Z`); return; }
    if (f <= 0) { pie.setAttribute('d', ''); return; }
    const theta = (1 - f) * 2 * Math.PI;            // empty part grows clockwise from 12 o'clock
    const x = CX + R * Math.sin(theta), y = CY - R * Math.cos(theta);
    const large = f > 0.5 ? 1 : 0;
    pie.setAttribute('d', `M${CX} ${CY}L${CX} ${CY - R}A${R} ${R} 0 ${large} 0 ${x.toFixed(3)} ${y.toFixed(3)}Z`);
  }
  let endAt = 0, raf = 0, running = false, pausedAt = 0;
  function startClock() {
    endAt = performance.now() + T.roundSeconds * 1000; running = true; pausedAt = 0;
    const tick = () => {
      if (!running) return;
      if (pausedAt) { raf = requestAnimationFrame(tick); return; }   // clock held (correct answer)
      const left = Math.max(0, endAt - performance.now()) / 1000;
      num.textContent = String(Math.ceil(left)).padStart(2, '0');
      drawPie(left / T.roundSeconds);
      if (left <= 0) { running = false; timesUp(); return; }
      raf = requestAnimationFrame(tick);
    };
    tick();
  }
  function stopClock() { running = false; pausedAt = 0; cancelAnimationFrame(raf); }
  function pauseClock() { if (!pausedAt) pausedAt = performance.now(); }
  function resumeClock() { if (pausedAt) { endAt += performance.now() - pausedAt; pausedAt = 0; } }

  // ---------- feedback (correct / wrong) ----------
  const fx = $('.fx');
  const fxHalo = $('.fx-halo'), fxTab = $('.fx-tab'), fxCheck = $('.fx-check'), fxX = $('.fx-x'), fxLogo = $('.fx-logo');
  function box(el, s) {
    el.style.left = s.x + 'px'; el.style.top = s.y + 'px'; el.style.width = s.w + 'px'; el.style.height = s.h + 'px';
    if (s.r) el.style.borderRadius = s.r;
    el.style.setProperty('--rot', (s.rot || 0) + 'deg');
    el.style.transform = s.rot ? `rotate(${s.rot}deg)` : '';
  }
  // geometry from Figma "game correct" / "game incorrect" (Kysse tab, left side), mirrored for the right side
  function placeFx(p, kind) {
    const right = p.side === 'right';
    const mx = (x, w) => (right ? W - x - w : x);
    const mr = r => (right ? -r : r);
    const rad = right ? '8.5px 0 0 8.5px' : '0 8.5px 8.5px 0';
    const t = p.top;
    fx.style.setProperty('--c', p.color);
    fx.classList.remove('match', 'wrong', 'on');
    void fx.offsetWidth;
    if (kind === 'match') {
      box(fxHalo, { x: mx(-51, 253), y: t - 80, w: 253, h: 337, r: rad });
      box(fxTab, { x: mx(0, 151), y: t - 26, w: 151, h: 228, r: rad });
      const cx = right ? W - 105.3 : 105.3;
      Object.assign(fxCheck.style, { left: cx - 86.9 + 'px', top: t + 84.5 - 77.34 + 'px', width: '173.797px', height: '154.674px' });
      // the tick keeps the Figma angle on both sides (mirroring the rotation would turn it into an "L")
      fxCheck.style.setProperty('--r', `rotate(-33.65deg)`);
      fxCheck.style.transform = `rotate(-33.65deg)`;
      const txt = $('.fx-text-match'); txt.style.left = mx(266, 573) + 'px'; txt.style.top = t - 89 + 'px'; txt.style.textAlign = right ? 'right' : 'left';
      const mark = wordmark(p, cfg.matchLogoScale);
      fxLogo.replaceChildren(mark);
      const lw = p.wordmark.w * cfg.matchLogoScale;
      Object.assign(fxLogo.style, { left: mx(266, lw) + 'px', top: t + 173 + 'px', width: lw + 'px' });
      fx.classList.add('match');
    } else {
      const hc = right ? W - 86.1 : 86.1, tc = right ? W - 79.5 : 79.5, xc = right ? W - 105.4 : 105.4;
      box(fxHalo, { x: hc - 119.04, y: t + 87 - 168.5, w: 238.077, h: 337, r: '9px', rot: mr(12.27) });
      box(fxTab, { x: tc - 75.5, y: t + 87 - 116, w: 151, h: 232, r: '8px', rot: mr(13.81) });
      Object.assign(fxX.style, { left: xc - 59.99 + 'px', top: t + 90.5 - 59.99 + 'px', width: '119.975px', height: '119.975px' });
      fxX.style.setProperty('--r', 'rotate(0deg)');
      const txt = $('.fx-text-wrong'); txt.style.left = mx(276, 516) + 'px'; txt.style.top = t - 37 + 'px'; txt.style.textAlign = right ? 'right' : 'left';
      fx.classList.add('wrong');
    }
    fx.classList.add('on');
  }

  // ---------- flow ----------
  let busy = false;      // ignore taps during freezes / transitions
  let current = null;    // current indication
  let hidden = null;     // tab hidden while its feedback copy is shown

  // Screensaver: slow alternating wave on the tab widths (width range from the Figma screensaver/countdown frames)
  let waveRaf = 0;
  function startWave() {
    stopWave();
    const W = cfg.waveTabs;
    const order = cfg.products.slice().sort((a, b) => a.top - b.top);
    const t0 = performance.now();
    $('#tabs').classList.add('wave');
    const frame = now => {
      const t = (now - t0) / W.periodMs * 2 * Math.PI;
      order.forEach((p, i) => {
        const phase = i * W.phaseStep + (p.side === 'right' ? Math.PI : 0);   // left and right alternate
        const max = W.max[p.side], mid = (W.min + max) / 2, amp = (max - W.min) / 2;
        tabs[p.id].style.width = (mid + amp * Math.sin(t + phase)).toFixed(1) + 'px';
      });
      waveRaf = requestAnimationFrame(frame);
    };
    waveRaf = requestAnimationFrame(frame);
  }
  function stopWave() { cancelAnimationFrame(waveRaf); $('#tabs').classList.remove('wave'); }

  function screensaver() {
    clearAll(); stopClock(); busy = false;
    resetDisabled(); setTabs('idle');
    go('screensaver');
    Lights.resetClock();
    startWave();
    Lights.chase(cfg.chaseOrder, T.idleChaseMs);
  }

  function onboarding() {
    clearAll(); stopWave();          // tabs keep the widths the wave reached
    go('onboarding');
    Lights.allOff();
    later(countdown, T.onboardingMs);
  }

  function countdown() {
    clearAll();
    setTabs('game');          // tabs still, same size as in the game
    resetDisabled();
    go('countdown');
    const digit = $('.cd-digit');
    [3, 2, 1].forEach((n, i) => later(() => {
      digit.textContent = n;
      digit.style.marginLeft = inkOffset(digit, String(n)) + 'px';   // centre the drawn digit, not its glyph box ("1" is lopsided)
      digit.classList.remove('pop'); void digit.offsetWidth; digit.classList.add('pop');
      Lights.flashAll(800);   // on while the number is shown (pop animation .9s, fading out from .72s)
    }, i * T.countdownStepMs));
    later(startGame, 3 * T.countdownStepMs);
  }

  // Optical centre of a digit: horizontal centre of its ink (pixel weighted), so a "1" with a long flag still looks centred
  const inkCanvas = document.createElement('canvas'), inkCtx = inkCanvas.getContext('2d', { willReadFrequently: true });
  function inkOffset(el, text) {
    const cs = getComputedStyle(el), size = 200, k = parseFloat(cs.fontSize) / size;
    const font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    inkCtx.font = font;
    const w = Math.ceil(inkCtx.measureText(text).width) + 40;
    inkCanvas.width = w; inkCanvas.height = size * 1.4;
    inkCtx.font = font; inkCtx.textBaseline = 'top'; inkCtx.fillText(text, 20, 0);
    const d = inkCtx.getImageData(0, 0, w, inkCanvas.height).data;
    let sum = 0, mx = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i]) { const x = ((i - 3) / 4) % w; sum += d[i]; mx += d[i] * x; }
    if (!sum) return 0;
    const adv = inkCtx.measureText(text).width;
    return (20 + adv / 2 - mx / sum) * k;   // shift so the ink centre sits on the box centre
  }

  function startGame() {
    queue = buildQueue(); index = 0; score = 0; matches = [];
    setTotal(mainCount());
    num.textContent = String(T.roundSeconds).padStart(2, '0'); drawPie(1);
    setTabs('game');
    go('game');
    Lights.allOn();
    showIndication();
    startClock();
  }

  function showIndication() {
    current = queue[index];
    resetDisabled();
    const el = $('.indication');
    el.textContent = current.label;
    el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
    $('.card-count .n').textContent = index + 1;
    fillDashes(gameDashes, index + 1);
    busy = false;
  }

  function onTap(id) {
    if (busy || screen.dataset.state !== 'game') return;
    const tab = tabs[id];
    if (tab.classList.contains('disabled')) return;
    busy = true;
    if (current.answers.includes(id)) correct(id); else wrong(id);
  }

  function hideTab(id) { hidden = tabs[id]; hidden.style.opacity = 0; }
  function showTab() { if (hidden) hidden.style.opacity = ''; hidden = null; }

  function wrong(id) {
    const p = byId[id];
    const tab = tabs[id];
    tab.classList.remove('shake'); void tab.offsetWidth; tab.classList.add('shake');
    Lights.blinkAll(2, 350, 350, 'on');
    later(() => {
      if (!running) return;
      hideTab(id);
      setTabs('big', { glow: true });
      placeFx(p, 'wrong');
      go('wrong');
    }, T.wrongDelayMs);
    later(() => {
      if (!running) return;
      showTab();
      tab.classList.remove('shake');
      tab.classList.add('disabled');
      fx.classList.remove('on');
      setTabs('game');
      go('game');
      busy = false;
    }, T.wrongDelayMs + T.wrongMs);
  }

  function correct(id) {
    const p = byId[id];
    score++;
    matches.push({ indication: current, product: p });
    hideTab(id);
    setTabs('big', { glow: true });
    placeFx(p, 'match');
    go('correct');
    Lights.only(id);
    pauseClock();                       // time stops while "It's a match" is shown
    later(() => {
      if (!running) return;
      resumeClock();
      showTab();
      fx.classList.remove('on');
      index++;
      if (index >= queue.length) { stopClock(); timesUp(); return; }   // every indication answered
      setTabs('game');
      go('game');
      Lights.allOn();
      showIndication();
    }, T.correctMs);
  }

  function timesUp() {
    clearAll(); stopClock(); busy = true; showTab();
    fx.classList.remove('on');
    setTabs('big');
    go('timesup');
    Lights.allOff();
    later(summary, T.timesUpMs);
  }

  function summary() {
    setTabs('game');
    go('summary');
    $('.sum-count .n').textContent = 0;
    fillDashes(sumDashes, 0);
    for (let i = 1; i <= score; i++) later(() => { fillDashes(sumDashes, i); $('.sum-count .n').textContent = i; }, 500 + i * 180);
    buildTable();
    Lights.pattern(cfg.summaryPattern, T.summaryPatternMs);
    busy = false;
    later(() => go('summary2'), T.summaryStepMs);
    later(screensaver, T.summaryResetMs);
  }

  // Matches table (Figma "SUMMARY" second frame): 2 columns, rows of 137px.
  // With more matches the rows get shorter so the table always ends above PLAY AGAIN.
  function buildTable() {
    const t = $('.sum-table');
    t.innerHTML = '';
    if (!matches.length) return;
    const rows = Math.ceil(matches.length / 2);
    const top = 890, left = 279, colW = 293, tableW = 585, maxH = 1580 - top;
    const rowH = Math.min(137, maxH / rows);
    const add = (src, x, y, w, rot) => {
      const img = new Image(); img.src = src; img.className = 'line'; img.alt = '';
      Object.assign(img.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: '1px' });
      if (rot) { img.style.transformOrigin = '0 0'; img.style.transform = 'rotate(90deg)'; }
      t.appendChild(img);
    };
    for (let r = 0; r <= rows; r++) add('assets/svg/line5.svg', left, top + r * rowH, tableW);
    [0, colW, tableW].forEach(dx => add('assets/svg/line7.svg', left + dx + 1, top, rows * rowH, true));
    matches.forEach((m, i) => {
      const cell = document.createElement('div');
      cell.className = 'sum-cell';
      cell.style.left = left + 27 + (i % 2) * 291 + 'px';
      cell.style.top = top + Math.floor(i / 2) * rowH + 'px';
      cell.style.height = rowH + 'px';
      const label = document.createElement('p'); label.textContent = m.indication.label; cell.appendChild(label);
      cell.appendChild(wordmark(m.product, 1));
      t.appendChild(cell);
    });
  }

  // ---------- buttons ----------
  screen.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.action === 'play' && screen.dataset.state === 'screensaver') onboarding();
    if (b.dataset.action === 'again' && screen.dataset.state.startsWith('summary')) countdown();
  });
  document.querySelector('[data-dev="reset"]').addEventListener('click', screensaver);
  window.addEventListener('contextmenu', e => e.preventDefault());

  screensaver();
})();
