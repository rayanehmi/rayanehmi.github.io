(() => {
  const track = document.querySelector('#console-track');
  const controls = document.querySelector('.timeline-arrows');
  const [back, next] = controls.querySelectorAll('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sync = () => {
    const limit = track.scrollWidth - track.clientWidth;
    controls.hidden = limit < 3;
    back.disabled = track.scrollLeft < 3;
    next.disabled = track.scrollLeft >= limit - 3;
  };
  const page = (direction) => {
    track.scrollBy({left: direction * track.clientWidth * .76, behavior: reduced.matches ? 'instant' : 'smooth'});
  };
  back.onclick = () => page(-1);
  next.onclick = () => page(1);
  track.addEventListener('scroll', sync, {passive:true});
  new ResizeObserver(sync).observe(track);
  sync();
})();
