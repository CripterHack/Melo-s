/* Ambientaciones Higgsfield: bucle silencioso sólo mientras la portada está visible. */
(() => {
  'use strict';

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const scene of document.querySelectorAll('[data-escena]')) {
    const video = scene.querySelector('[data-escena-video]');
    if (!video || !video.canPlayType) continue;

    let visible = false;
    let active = false;
    let pending = false;
    let failed = false;
    let generation = 0;

    function suspend() {
      generation++;
      pending = false;
      video.autoplay = false;
      video.pause();
      video.removeAttribute('data-escena-visible');
    }

    function update() {
      const shouldPlay = visible && !document.hidden && !preference.matches;
      if (shouldPlay === active) return;
      active = shouldPlay;
      if (!active) {
        suspend();
        return;
      }
      if (failed) return;

      video.muted = true;
      video.autoplay = true;
      if (!video.querySelector('source')) {
        const formats = [
          [video.dataset.mp4, 'video/mp4'],
          [video.dataset.webm, 'video/webm']
        ];
        const sources = formats.map(([url, type]) =>
          Object.assign(document.createElement('source'), {src: url, type}));
        video.replaceChildren(...sources);
        video.load();
      }

      if (!video.paused || pending) return;
      pending = true;
      const attempt = ++generation;
      video.play().catch(() => {
        if (attempt === generation) video.removeAttribute('data-escena-visible');
      }).finally(() => {
        if (attempt === generation) pending = false;
      });
    }

    video.addEventListener('playing', () => {
      if (!active || document.hidden || preference.matches) {
        suspend();
        return;
      }
      video.setAttribute('data-escena-visible', '');
    });
    video.addEventListener('error', () => {
      failed = true;
      suspend();
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio > 0;
        update();
      }, {threshold: [0, .01]});
      observer.observe(scene);
    } else {
      const checkVisibility = () => {
        const bounds = scene.getBoundingClientRect();
        visible = bounds.bottom > 0 && bounds.top < innerHeight &&
          bounds.right > 0 && bounds.left < innerWidth;
        update();
      };
      window.addEventListener('scroll', checkVisibility, {passive: true});
      window.addEventListener('resize', checkVisibility);
      checkVisibility();
    }
    document.addEventListener('visibilitychange', update);
    preference.addEventListener('change', update);
  }
})();
