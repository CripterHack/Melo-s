/* La preparación del recado recibe un gesto breve de papel, sin demorar el formulario. */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  document.addEventListener('click', event => {
    const choice = event.target.closest?.('.dish-message');
    if (!choice || reduced.matches || document.hidden) return;
    const postcard = document.querySelector('#contacto .message-postcard');
    if (!postcard?.animate) return;
    active?.cancel();
    active = postcard.animate(
      [{ translate: '0 -8px' }, { translate: '0 2px', offset: .65 }, { translate: '0 0' }],
      { duration: 360, easing: 'ease-out', composite: 'add' }
    );
  });
  reduced.addEventListener('change', () => { if (reduced.matches) active?.cancel(); });
})();
