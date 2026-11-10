const backgroundVideo = document.querySelector('.space-backdrop video');
const motionButton = document.querySelector('.space-motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function playBackground() {
  if (!backgroundVideo.src) backgroundVideo.src = backgroundVideo.dataset.src;
  backgroundVideo.play().catch(() => {
    motionButton.textContent = '배경 영상 재생';
  });
}

motionButton.hidden = false;
backgroundVideo.addEventListener('play', () => {
  motionButton.textContent = '배경 영상 일시 정지';
});
backgroundVideo.addEventListener('pause', () => {
  motionButton.textContent = '배경 영상 재생';
});
backgroundVideo.addEventListener('error', () => {
  motionButton.hidden = true;
});
motionButton.addEventListener('click', () => {
  if (backgroundVideo.paused) playBackground();
  else backgroundVideo.pause();
});
reducedMotion.addEventListener('change', event => {
  if (event.matches) backgroundVideo.pause();
});

if (!reducedMotion.matches) playBackground();
