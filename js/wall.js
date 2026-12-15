/*
 * View setup: screen only (default, for the 55" panel) or wall preview (?view=wall, or the "Wall view" button).
 * On the real panel open index.html?kiosk to hide the "Wall view" button.
 * In wall preview the lightboxes from the Figma storyboard are drawn around the screen
 * and driven by FTM.Lights, exactly like the physical ones will be.
 */
FTM.View = (function () {
  const cfg = FTM.config;
  const isWall = new URLSearchParams(location.search).get('view') === 'wall' || location.hash === '#wall';
  window.addEventListener('hashchange', () => location.reload());
  const screen = document.getElementById('screen');
  const viewport = document.getElementById('viewport');

  function fit() {
    const vw = window.innerWidth - (isWall ? 330 : 0), vh = window.innerHeight;
    if (isWall) {
      const canvas = document.getElementById('wall-canvas');
      const s = Math.min(vw / cfg.wall.width, vh / cfg.wall.height);
      canvas.style.transform = `scale(${s})`;
      screen.style.transform = 'none';
    } else {
      const s = Math.min(vw / cfg.screen.width, vh / cfg.screen.height);
      screen.style.transform = `scale(${s})`;
    }
  }

  function buildWall() {
    document.body.classList.add('wall-view');
    const wall = document.getElementById('wall');
    const canvas = document.getElementById('wall-canvas');
    wall.hidden = false;

    // Move the live screen into the wall
    viewport.style.left = cfg.wall.screenX + 'px';
    viewport.style.top = cfg.wall.screenY + 'px';
    canvas.appendChild(viewport);

    const els = {};
    cfg.products.forEach(p => {
      const lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.style.left = p.wall.x + 'px';
      lb.style.top = p.wall.y + 'px';
      lb.style.setProperty('--c', p.wall.bg);
      lb.innerHTML = '<div class="lb-bg"></div>';
      canvas.appendChild(lb);

      const L = p.wall.logo;
      const logo = document.createElement('div');
      logo.className = 'lb-logo' + (L.rot ? ' rot' : '');
      Object.assign(logo.style, { left: L.x + 'px', top: L.y + 'px', width: L.w + 'px', height: L.h + 'px' });
      const img = new Image();
      img.src = L.src; img.alt = p.name;
      if (L.rot) { img.style.width = L.h + 'px'; img.style.height = L.w + 'px'; }
      logo.appendChild(img);
      canvas.appendChild(logo);
      els[p.id] = [lb, logo];
    });

    FTM.Lights.onChange(state => {
      Object.entries(state).forEach(([id, on]) => els[id].forEach(e => e.classList.toggle('on', on)));
    });

    // Dev bar + command log
    document.getElementById('devbar').hidden = false;
    const log = document.getElementById('lightlog');
    log.hidden = false;
    FTM.Lights.onCommand(c => {
      const li = document.createElement('li');
      const args = Object.keys(c.args).length ? ' ' + JSON.stringify(c.args) : '';
      li.innerHTML = `<b>${(c.ms / 1000).toFixed(2)}s</b>${c.name}${args}`;
      log.prepend(li);
      while (log.children.length > 80) log.lastChild.remove();
    });
  }

  if (isWall) buildWall();
  else if (!new URLSearchParams(location.search).has('kiosk')) document.getElementById('viewbtn').hidden = false;
  window.addEventListener('resize', fit);
  fit();
  return { isWall };
})();
