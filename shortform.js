/* Keep audio from overlapping when a visitor switches between short films. */
document.querySelectorAll('.shortform video').forEach(video => {
  video.addEventListener('play', () => {
    document.querySelectorAll('.shortform video').forEach(other => {
      if (other !== video) other.pause();
    });
  });
});
