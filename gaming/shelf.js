(() => {
  const shelf = document.querySelector('#shelf');
  const list = shelf.querySelector('ul');
  const controls = document.querySelector('.shelf-controls');
  const status = document.querySelector('.shelf-announcement[role=status]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const titles = Array.from(list.querySelectorAll('img'), img => img.alt);
  const count = titles.length;
  let span = 0, step = 0, frame = 0, lastTime = 0, fraction = 0;
  let dragging = null, target = null, velocity = 0, resumeAfter = 0;
  let playing = !motion.matches, visible = false;

  // The two visual copies let a gesture cross either end of the real list.
  for (const side of ['beforebegin', 'afterend']) {
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    list.insertAdjacentElement(side, copy);
  }

  function measure() {
    const index = span ? (shelf.scrollLeft - span) / step : 0;
    span = list.getBoundingClientRect().width;
    step = span / count;
    shelf.scrollLeft = span + index * step;
    target = null;
    velocity = 0;
  }

  function center() {
    const x = shelf.scrollLeft;
    const shift = x < span * .5 ? span : x > span * 1.5 ? -span : 0;
    if (!shift) return;
    shelf.scrollLeft = x + shift;
    if (target !== null) target += shift;
    if (dragging) dragging.start += shift;
  }

  function schedule() {
    if (!frame && visible && !document.hidden && !dragging &&
        (playing || target !== null || velocity)) {
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min(48, now - lastTime);
    lastTime = now;
    if (!visible || document.hidden || dragging) return;
    if (target !== null) {
      const distance = target - shelf.scrollLeft;
      if (motion.matches || Math.abs(distance) < 3) {
        shelf.scrollLeft = target;
        target = null;
      } else {
        shelf.scrollLeft += distance * (1 - Math.exp(-dt / 65));
      }
    } else if (velocity) {
      shelf.scrollLeft += velocity * dt;
      velocity *= Math.exp(-dt / 200);
      if (Math.abs(velocity) < .04) velocity = 0;
    } else if (playing && now > resumeAfter) {
      // Keep fractional pixels so the speed is independent of refresh rate.
      fraction += 15 * dt / 1000;
      const pixels = Math.floor(fraction);
      if (pixels) shelf.scrollLeft += pixels;
      fraction -= pixels;
    }
    center();
    schedule();
  }

  function hold() {
    target = null;
    velocity = 0;
    resumeAfter = performance.now() + 3500;
  }

  function setPlaying(value, announce = false) {
    playing = value;
    hold();
    resumeAfter = 0;
    shelf.dataset.autoscroll = value ? 'playing' : 'paused';
    shelf.title = value ? 'Click to pause scrolling' : 'Click to resume scrolling';
    if (announce) status.textContent = value ? 'Carousel scrolling resumed.' : 'Carousel scrolling paused.';
    schedule();
  }

  function move(direction) {
    const index = ((target ?? shelf.scrollLeft) - span) / step;
    let next = Math.round(index) + direction;
    if (direction === 'Home') next = 0;
    if (direction === 'End') next = count - 1;
    hold();
    target = span + next * step;
    const current = ((next % count) + count) % count;
    status.textContent = titles[current] + ', ' + (current + 1) + ' of ' + count;
    schedule();
  }

  controls.hidden = false;
  shelf.classList.add('ready');
  measure();
  new ResizeObserver(measure).observe(list);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(shelf);
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => setPlaying(!motion.matches));
  setPlaying(playing);
  controls.querySelectorAll('[data-step]').forEach(button =>
    button.addEventListener('click', () => move(Number(button.dataset.step)))
  );

  const region = shelf.closest('section');
  region.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.target === shelf && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      if (!event.repeat) setPlaying(!playing, true);
      return;
    }
    const keys = { ArrowLeft: -1, ArrowRight: 1, Home: 'Home', End: 'End' };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    move(keys[event.key]);
  });

  // Native horizontal trackpad scrolling stays independent of page scrolling.
  shelf.addEventListener('wheel', event => {
    if (event.deltaX || event.shiftKey) hold();
  }, { passive: true });
  shelf.addEventListener('scroll', center, { passive: true });

  shelf.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    hold();
    dragging = {
      id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, start: shelf.scrollLeft,
      lastX: event.clientX, time: event.timeStamp
    };
    shelf.setPointerCapture(event.pointerId);
  });

  shelf.addEventListener('pointermove', event => {
    if (event.pointerId !== dragging?.id) return;
    if (!dragging.moved) {
      if (Math.hypot(event.clientX - dragging.x, event.clientY - dragging.y) < 7) return;
      dragging.moved = true;
      shelf.classList.add('dragging');
    }
    const dt = Math.max(8, event.timeStamp - dragging.time);
    velocity = Math.max(-2, Math.min(2, (dragging.lastX - event.clientX) / dt));
    dragging.time = event.timeStamp;
    dragging.lastX = event.clientX;
    shelf.scrollLeft = dragging.start + dragging.x - event.clientX;
    center();
  });

  function release(event) {
    if (event.pointerId !== dragging?.id) return;
    const tap = event.type === 'pointerup' && !dragging.moved &&
      Math.hypot(event.clientX - dragging.x, event.clientY - dragging.y) < 7;
    if (motion.matches || event.type !== 'pointerup' || event.timeStamp - dragging.time > 70) velocity = 0;
    dragging = null;
    shelf.classList.remove('dragging');
    if (tap) {
      setPlaying(!playing, true);
    } else {
      resumeAfter = performance.now() + 3500;
      schedule();
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    shelf.addEventListener(type, release);
  }
})();
