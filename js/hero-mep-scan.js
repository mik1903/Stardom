(() => {
  const media = document.getElementById('hero-mep-scan');
  if (!media) return;
  const cutaway = media.querySelector('.mep-scan-layer img');
  const label = media.querySelector('.mep-scan-label');
  const button = document.querySelector('.mep-scan-control');
  if (!cutaway || !label || !button) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let progress = 0;
  let destination = 0;
  let frame = 0;
  let observer;
  let interacted = false;

  function draw(value) {
    progress = value;
    media.style.setProperty('--scan-position', `${value * 100}%`);
  }

  function finish(value) {
    draw(value);
    media.dataset.view = value ? 'cutaway' : 'exterior';
    label.textContent = value ? 'Illustrative MEP cutaway' : 'Exterior';
  }

  function scanTo(value) {
    cancelAnimationFrame(frame);
    destination = value;
    const from = progress;
    button.textContent = value ? 'Show exterior' : 'Show MEP cutaway';
    if (reduceMotion.matches || from === value) {
      finish(value);
      return;
    }

    media.dataset.view = 'scanning';
    label.textContent = value ? 'Revealing MEP cutaway' : 'Restoring exterior';
    const duration = Math.max(180, Math.abs(from - value) * 2400);
    let start;
    function tick(time) {
      start ??= time;
      const t = Math.min(1, (time - start) / duration);
      const eased = t * t * (3 - 2 * t);
      draw(from + (value - from) * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
      else finish(value);
    }
    frame = requestAnimationFrame(tick);
  }

  function ready() {
    if (!cutaway.naturalWidth) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      interacted = true;
      observer?.disconnect();
      scanTo(1 - destination);
    });
    reduceMotion.addEventListener?.('change', () => {
      if (reduceMotion.matches && media.dataset.view === 'scanning') {
        cancelAnimationFrame(frame);
        finish(destination);
      }
    });
    if (reduceMotion.matches || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < .45) return;
      observer.disconnect();
      if (!interacted && !reduceMotion.matches) scanTo(1);
    }, { threshold: .45 });
    observer.observe(media);
  }

  if (typeof cutaway.decode === 'function') cutaway.decode().then(ready, () => {});
  else if (cutaway.complete) ready();
  else cutaway.addEventListener('load', ready, { once: true });
})();
