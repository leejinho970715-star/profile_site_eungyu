/* Keep audio from overlapping when a visitor switches between short films. */
document.querySelectorAll('.shortform video').forEach(video => {
  video.addEventListener('play', () => {
    document.querySelectorAll('.shortform video').forEach(other => {
      if (other !== video) other.pause();
    });
  });
});

document.querySelectorAll('.shortform').forEach(section => {
  const track = section.querySelector('.shortform-grid');
  const cards = Array.from(track.querySelectorAll('.shortform-card'));
  const previous = section.querySelector('[data-shortform-previous]');
  const next = section.querySelector('[data-shortform-next]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function updateNavigation() {
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  }

  function move(direction) {
    const step = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({left: direction * step, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  track.addEventListener('scroll', updateNavigation, {passive: true});
  new ResizeObserver(updateNavigation).observe(track);
  updateNavigation();
});
