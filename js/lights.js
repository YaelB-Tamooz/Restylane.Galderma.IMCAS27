/*
 * Lightbox controller.
 * The game only sends high-level commands. The same commands will later be sent
 * to the Arduino (see docs/LIGHTS.md); in the browser they drive the simulator.
 *
 * Commands:
 *   ALL_OFF · ALL_ON · ONLY {id}
 *   CHASE {order, intervalMs}            one lightbox at a time, looping
 *   BLINK_ALL {times, onMs, offMs, then} all lightboxes blink, then 'on' | 'off'
 *   FLASH_ALL {onMs}                     all lightboxes on now, off after onMs
 *   PATTERN {sets, intervalMs}           alternate between sets of lightboxes, looping
 */
FTM.Lights = (function () {
  const ids = FTM.config.products.map(p => p.id);
  const state = Object.fromEntries(ids.map(id => [id, false]));
  const listeners = [];
  const cmdListeners = [];
  let timers = [];
  let t0 = performance.now();

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function apply(next) {
    let changed = false;
    ids.forEach(id => {
      const v = !!next[id];
      if (state[id] !== v) { state[id] = v; changed = true; }
    });
    if (changed) listeners.forEach(fn => fn({ ...state }));
  }
  const all = v => Object.fromEntries(ids.map(id => [id, v]));
  const only = list => Object.fromEntries(ids.map(id => [id, list.includes(id)]));

  function emit(name, args) {
    const ms = Math.round(performance.now() - t0);
    cmdListeners.forEach(fn => fn({ name, args: args || {}, ms }));
  }

  const api = {
    state: () => ({ ...state }),
    onChange(fn) { listeners.push(fn); fn({ ...state }); },
    onCommand(fn) { cmdListeners.push(fn); },
    resetClock() { t0 = performance.now(); },

    allOff() { clearTimers(); emit('ALL_OFF'); apply(all(false)); },
    allOn()  { clearTimers(); emit('ALL_ON');  apply(all(true)); },
    only(id) { clearTimers(); emit('ONLY', { id }); apply(only([id])); },

    chase(order, intervalMs, onStep) {
      clearTimers(); emit('CHASE', { order, intervalMs });
      let i = 0;
      const step = () => {
        const id = order[i % order.length];
        apply(only([id]));
        if (onStep) onStep(id);
        i++;
        later(step, intervalMs);
      };
      step();
    },

    blinkAll(times, onMs, offMs, then) {
      clearTimers(); emit('BLINK_ALL', { times, onMs, offMs, then });
      let t = 0;
      for (let k = 0; k < times; k++) {
        later(() => apply(all(false)), t); t += offMs;
        later(() => apply(all(true)), t);  t += onMs;
      }
      later(() => apply(all(then === 'on')), t);
    },

    flashAll(onMs) {
      clearTimers(); emit('FLASH_ALL', { onMs });
      apply(all(true));
      later(() => apply(all(false)), onMs);
    },

    pattern(sets, intervalMs) {
      clearTimers(); emit('PATTERN', { sets, intervalMs });
      let i = 0;
      const step = () => { apply(only(sets[i % sets.length])); i++; later(step, intervalMs); };
      step();
    },
  };
  return api;
})();
