(() => {
  'use strict';

  const spread = document.querySelector('.spread');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let animations = [];
  function reset() {
    for (const animation of animations) animation.cancel();
    animations = [];
  }
  document.addEventListener('melos:ciudad', event => {
    reset();
    if (!motion.matches || document.hidden || event.detail.source === 'guardada') return;
    const bounds = spread.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight) return;
    animations = [
      spread.querySelector('.photo').animate([
        {transform: 'perspective(900px) rotateY(-13deg) translateX(-7px)', opacity: .82},
        {transform: 'perspective(900px) rotateY(0deg) translateX(0)', opacity: 1}
      ], {duration: 440, easing: 'cubic-bezier(.2,.75,.2,1)'}),
      spread.querySelector('.spread-copy').animate([
        {translate: '-5px 0'},
        {translate: '0 0'}
      ], {duration: 280, easing: 'ease-out'})
    ];
  });
  motion.addEventListener('change', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
})();
