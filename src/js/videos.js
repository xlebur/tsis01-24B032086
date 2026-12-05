// 3D work videos.
// 1. The files are attached only when a video comes near the screen (<source data-src>), so a visitor who
//    never scrolls to the projects downloads none of them.
// 2. A video plays (muted) while at least half of it is on screen and pauses when it leaves.
//    Nothing starts by itself for visitors who ask for reduced motion, and a video the visitor paused stays paused.
const NEAR = '400px';

function attachSources(video) {
  if (video.dataset.loaded) return;
  video.dataset.loaded = 'true';
  for (const source of video.querySelectorAll('source[data-src]')) source.src = source.dataset.src;
  video.load();
}

export function initVideos(root = document) {
  const videos = [...root.querySelectorAll('video[data-autoplay]')];
  if (!videos.length) return;
  if (!('IntersectionObserver' in window)) {
    videos.forEach(attachSources);
    return;
  }

  const loader = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        attachSources(target);
        loader.unobserve(target);
      }
    }
  }, { rootMargin: NEAR });
  videos.forEach((video) => loader.observe(video));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ourPause = new WeakSet();
  for (const video of videos) {
    video.muted = true;
    video.addEventListener('pause', () => {
      if (ourPause.has(video)) ourPause.delete(video);
      else video.dataset.userPaused = 'true';
    });
    video.addEventListener('play', () => { delete video.dataset.userPaused; });
  }

  const player = new IntersectionObserver((entries) => {
    for (const { target: video, isIntersecting } of entries) {
      if (isIntersecting) {
        attachSources(video);
        if (!video.dataset.userPaused) video.play().catch(() => { /* no codec or blocked: the poster stays */ });
      } else if (!video.paused) {
        ourPause.add(video);
        video.pause();
      }
    }
  }, { threshold: 0.5 });
  videos.forEach((video) => player.observe(video));
}
