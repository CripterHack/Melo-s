/* Ambientaciones Higgsfield: sólo se solicitan archivos al activar el movimiento. */
(() => {
  'use strict';

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = document.querySelectorAll('[data-escena]');
  for (const scene of scenes) {
    const video = scene.querySelector('[data-escena-video]');
    const button = scene.querySelector('[data-escena-play]');
    const status = scene.querySelector('[data-escena-status]');
    if (!video || !button || !status || !video.canPlayType) continue;

    const initial = button.textContent.trim();
    let loading = false;
    let activated = false;
    let failed = false;

    function update() {
      button.hidden = preference.matches;
      button.textContent = loading || !video.paused ? 'Pausar animación'
        : failed ? 'Reintentar animación'
        : video.ended ? 'Repetir animación'
        : activated ? 'Continuar animación' : initial;
    }

    function pause(reset = false) {
      loading = false;
      video.pause();
      if (reset) {
        video.removeAttribute('data-escena-visible');
        if (video.readyState) video.currentTime = 0;
        activated = false;
      }
      update();
    }

    function showError() {
      loading = false;
      activated = false;
      failed = true;
      video.removeAttribute('data-escena-visible');
      status.textContent = 'No se pudo reproducir la animación. Puedes intentarlo otra vez.';
      update();
    }

    video.addEventListener('playing', () => {
      if (preference.matches || document.hidden) {
        pause(true);
        return;
      }
      loading = false;
      activated = true;
      video.setAttribute('data-escena-visible', '');
      update();
    });
    video.addEventListener('pause', () => { loading = false; update(); });
    video.addEventListener('ended', () => {
      video.removeAttribute('data-escena-visible');
      update();
    });
    video.addEventListener('error', showError);

    button.addEventListener('click', () => {
      if (preference.matches) return;
      if (loading || !video.paused) {
        pause();
        return;
      }
      status.textContent = '';
      if (!video.querySelector('source') || failed) {
        const formats = [
          [video.dataset.webm, 'video/webm'],
          [video.dataset.mp4, 'video/mp4']
        ];
        const sources = formats.map(([url, type]) => Object.assign(document.createElement('source'), {src: url, type}));
        video.replaceChildren(...sources);
        video.load();
      }
      failed = false;
      loading = true;
      update();
      video.play().catch(error => {
        if (error.name !== 'AbortError') showError();
      });
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && (loading || !video.paused)) pause();
      });
      observer.observe(scene);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && (loading || !video.paused)) pause();
    });
    preference.addEventListener('change', () => {
      if (preference.matches) pause(true);
      else update();
    });
    update();
  }
})();
