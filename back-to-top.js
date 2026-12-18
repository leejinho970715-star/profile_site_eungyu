(() => {
  const navigation = document.querySelector('.back-to-top-nav');
  const button = navigation?.querySelector('button');
  if (!button) return;
  const launcher = document.querySelector('.chat-launcher,.operator-chat-launcher');
  const panels = [...document.querySelectorAll('#portfolio-chat,#operator-chat')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function update() {
    navigation.hidden = scrollY < 400 || panels.some(panel => !panel.hidden);
  }
  function position() {
    if (launcher) navigation.style.setProperty('--top-launcher-height', `${launcher.getBoundingClientRect().height}px`);
  }
  button.addEventListener('click', () => {
    if (typeof smoothScroll !== 'undefined' && smoothScroll) {
      smoothScroll.scrollTo(0, {force: true, immediate: motion.matches});
    } else {
      window.scrollTo({top: 0, left: 0, behavior: motion.matches ? 'instant' : 'smooth'});
    }
  });
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', position, {passive: true});
  if (launcher && typeof ResizeObserver !== 'undefined') new ResizeObserver(position).observe(launcher);
  const observer = new MutationObserver(update);
  panels.forEach(panel => observer.observe(panel, {attributes: true, attributeFilter: ['hidden']}));
  position();
  update();
})();
