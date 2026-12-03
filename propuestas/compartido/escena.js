/* Ambientaciones Higgsfield: bucle WebP sólo mientras la portada está visible. */
(() => {
  'use strict';

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const scene of document.querySelectorAll('[data-escena]')) {
    const template = scene.querySelector('template[data-escena-src]');
    if (!template?.content.firstElementChild) continue;

    let visible = false;
    let active = false;
    let picture;

    function removePicture() {
      if (!picture) return;
      const previous = picture;
      picture = undefined;
      previous.remove();
      previous.removeAttribute('src');
    }

    function update() {
      const shouldShow = visible && !document.hidden && !preference.matches;
      if (shouldShow === active) return;
      active = shouldShow;
      if (!active) {
        removePicture();
        return;
      }

      // La imagen dentro del template es inerte hasta que la escena entra en vista.
      const image = template.content.firstElementChild.cloneNode(true);
      picture = image;
      const show = () => {
        if (picture === image && active) image.setAttribute('data-escena-visible', '');
      };
      image.addEventListener('load', show, {once: true});
      image.addEventListener('error', () => {
        if (picture === image) removePicture();
      }, {once: true});
      template.before(image);
      image.src = image.dataset.src;
      if (image.complete && image.naturalWidth) show();
    }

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
