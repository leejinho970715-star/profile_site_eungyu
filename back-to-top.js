(() => {
  const navigation = document.querySelector('.back-to-top-nav');
  const button = navigation?.querySelector('button');
  if (!button) return;
  const launcher = document.querySelector('.chat-launcher,.operator-chat-launcher');
  const panels = [...document.querySelectorAll('#portfolio-chat,#operator-chat')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 800px)');
  const header = document.querySelector('header.nav,header.header');
  const originalParent = navigation.parentNode;
  const launcherParent = launcher?.parentNode;
  const launcherSibling = launcher?.nextSibling;
  function mount() {
    if (mobile.matches && header) {
      header.insertBefore(navigation, header.querySelector('.menu-toggle'));
      if (launcher) header.insertBefore(launcher, navigation);
    } else {
      originalParent.append(navigation);
      if (launcher && launcherParent) launcherParent.insertBefore(launcher, launcherSibling);
    }
    position();
  }
  function update() {
    navigation.hidden = scrollY < 400 || panels.some(panel => !panel.hidden);
  }
  function position() {
    if (launcher) navigation.style.setProperty('--top-launcher-height', `${launcher.getBoundingClientRect().height}px`);
  }
  button.addEventListener('click', () => {
    const menu = document.querySelector('#mobile-menu');
    if (menu) {
      menu.hidden = true;
      header?.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
    }
    if (typeof smoothScroll !== 'undefined' && smoothScroll) {
      smoothScroll.scrollTo(0, {force: true, immediate: motion.matches});
    } else {
      window.scrollTo({top: 0, left: 0, behavior: motion.matches ? 'instant' : 'smooth'});
    }
  });
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', position, {passive: true});
  mobile.addEventListener('change', mount);
  if (launcher && typeof ResizeObserver !== 'undefined') new ResizeObserver(position).observe(launcher);
  const observer = new MutationObserver(update);
  panels.forEach(panel => observer.observe(panel, {attributes: true, attributeFilter: ['hidden']}));
  mount();
  update();
})();
