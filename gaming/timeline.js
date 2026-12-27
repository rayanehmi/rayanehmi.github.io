(() => {
  const track = document.querySelector('#console-track');
  const controls = document.querySelector('.timeline-arrows');
  if (!track || !controls) return;
  const [back, next] = controls.querySelectorAll('button');
  const position = controls.querySelector('.timeline-position');
  const milestones = Array.from(track.querySelectorAll('.gaming-timeline-list > li'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const edge = 3;
  const limit = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const starts = () => {
    const first = milestones[0].offsetLeft;
    return milestones.map((milestone) => milestone.offsetLeft - first);
  };
  const sync = () => {
    const end = limit();
    const left = Math.max(0, track.scrollLeft);
    controls.hidden = end < edge;
    back.disabled = left < edge;
    next.disabled = left >= end - edge;
    const offsets = starts();
    const first = offsets.findIndex((x) => x >= left - edge);
    const last = offsets.findLastIndex((x, i) => (offsets[i + 1] ?? x + milestones[i].offsetWidth) <= left + track.clientWidth + edge);
    const from = Math.min(milestones.length, Math.max(1, first + 1));
    const to = Math.max(from, last + 1);
    position.textContent = (from === to ? from : from + '–' + to) + ' / ' + milestones.length;
  };
  const move = (direction) => {
    const left = track.scrollLeft;
    const end = limit();
    const offsets = starts();
    const target = direction === 'end' ? end : direction === 'home' ? 0
      : direction > 0 ? Math.min(end, offsets.find((x) => x > left + edge) ?? end)
      : offsets.findLast((x) => x < left - edge) ?? 0;
    track.scrollTo({left: target, behavior: reduced.matches ? 'instant' : 'smooth'});
  };
  back.onclick = () => move(-1);
  next.onclick = () => move(1);
  track.addEventListener('keydown', (event) => {
    if (event.target !== track || event.altKey || event.ctrlKey || event.metaKey || limit() < edge) return;
    const direction = {ArrowLeft: -1, ArrowRight: 1, Home: 'home', End: 'end'}[event.key];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  });
  track.addEventListener('scroll', sync, {passive:true});
  new ResizeObserver(sync).observe(track);
  sync();
})();
