(() => {
  const viewer = document.querySelector('.track-viewer');
  const links = [...document.querySelectorAll('.track-gallery figure a')];
  if (!viewer || !links.length || typeof viewer.showModal !== 'function') return;
  const image = viewer.querySelector('.track-viewer-image');
  const caption = viewer.querySelector('.track-viewer-caption');
  const counter = viewer.querySelector('.track-viewer-count');
  let active = 0;
  let opener = null;
  let pressTarget = null;

  function show(index) {
    active = (index + links.length) % links.length;
    const link = links[active];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent.trim();
    counter.textContent = `${active + 1} / ${links.length}`;
  }

  links.forEach((link, index) => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      show(index);
      viewer.showModal();
    });
  });
  viewer.querySelector('.track-viewer-close').addEventListener('click', () => viewer.close());
  viewer.querySelectorAll('[data-track-step]').forEach(button => {
    button.addEventListener('click', () => show(active + Number(button.dataset.trackStep)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(active + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  viewer.addEventListener('pointerdown', event => { pressTarget = event.target; });
  viewer.addEventListener('click', event => {
    if (event.target === viewer && pressTarget === viewer) viewer.close();
    pressTarget = null;
  });
  viewer.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
    opener = null;
  });
  document.querySelector('.track-gallery')?.classList.add('has-track-viewer');
})();
