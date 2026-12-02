/* Un solo coordinador para los adornos visibles de cualquier cartel. */
(() => {
  'use strict';

  const selector = '[data-melo-motion]';
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const observed = new Set();
  const visible = new Set();
  const hovered = new Set();
  const gestures = new Map();
  let listeners;
  let visibility;
  let changes;
  let pointer;
  let frame = 0;
  let scrollTimer = 0;
  let scrollTilt = 0;
  let previousScroll = window.scrollY;

  function clearFigure(figure) {
    hovered.delete(figure);
    gestures.get(figure)?.cancel();
    gestures.delete(figure);
    for (const property of ['--melo-x', '--melo-y', '--melo-giro']) {
      figure.style.removeProperty(property);
    }
  }

  // Un paso corto sobre la pose ya compuesta. La siguiente entrada puede repetirlo.
  function gesture(figure, degrees) {
    if (!figure.animate) return;
    gestures.get(figure)?.cancel();
    const animation = figure.animate([
      {rotate: '0deg'},
      {rotate: degrees + 'deg', offset: .3},
      {rotate: (-degrees * .38) + 'deg', offset: .68},
      {rotate: '0deg'}
    ], {duration: 440, easing: 'ease-out', composite: 'add'});
    gestures.set(figure, animation);
    animation.onfinish = () => {
      if (gestures.get(figure) === animation) gestures.delete(figure);
    };
  }

  function includesPoint(rect, point, margin = 0) {
    return rect.width > 0 && rect.height > 0 &&
      point.x >= rect.left - margin && point.x <= rect.right + margin &&
      point.y >= rect.top - margin && point.y <= rect.bottom + margin;
  }

  function draw() {
    frame = 0;
    const x = pointer ? (2 * pointer.x / window.innerWidth - 1) : 0;
    const y = pointer ? (2 * pointer.y / window.innerHeight - 1) : 0;
    // Leer todas las posiciones antes de las escrituras evita relayouts entre figuras.
    const figures = Array.from(visible, figure => [figure, figure.getBoundingClientRect()]);
    for (const [figure, rect] of figures) {
      const wasInside = hovered.has(figure);
      const inside = pointer && includesPoint(rect, pointer, wasInside ? 5 : 0);
      if (inside && !wasInside) {
        hovered.add(figure);
        gesture(figure, -7);
      } else if (!inside) {
        hovered.delete(figure);
      }
      figure.style.setProperty('--melo-x', (x * 5).toFixed(2) + 'px');
      figure.style.setProperty('--melo-y', (y * 3 - scrollTilt * 3).toFixed(2) + 'px');
      figure.style.setProperty('--melo-giro', (x * 2.2 + scrollTilt * 3).toFixed(2) + 'deg');
    }
  }

  function schedule() {
    if (visible.size && !frame) frame = window.requestAnimationFrame(draw);
  }

  function syncFigures() {
    const current = new Set(document.querySelectorAll(selector));
    for (const figure of observed) {
      if (current.has(figure)) continue;
      visibility.unobserve(figure);
      observed.delete(figure);
      visible.delete(figure);
      clearFigure(figure);
    }
    for (const figure of current) {
      if (observed.has(figure)) continue;
      observed.add(figure);
      visibility.observe(figure);
    }
  }

  function start() {
    listeners = new AbortController();
    const options = {passive: true, signal: listeners.signal};
    visibility = new IntersectionObserver((entries, observer) => {
      if (!listeners || observer !== visibility) return;
      for (const {target, isIntersecting, intersectionRect} of entries) {
        if (isIntersecting && intersectionRect.height && intersectionRect.width) {
          if (!visible.has(target)) gesture(target, 4);
          visible.add(target);
        } else {
          visible.delete(target);
          clearFigure(target);
        }
      }
      schedule();
    }, {threshold: [0, 0.01]});
    syncFigures();
    changes = new MutationObserver(syncFigures);
    changes.observe(document.body, {
      subtree: true, childList: true, attributes: true, attributeFilter: ['data-melo-motion']
    });

    document.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      pointer = {x: event.clientX, y: event.clientY};
      schedule();
    }, options);
    document.addEventListener('pointerout', event => {
      if (event.relatedTarget) return;
      pointer = undefined;
      schedule();
    }, options);
    document.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') return;
      const point = {x: event.clientX, y: event.clientY};
      for (const figure of visible) {
        if (includesPoint(figure.getBoundingClientRect(), point)) gesture(figure, -7);
      }
    }, options);
    document.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible')) return;
      const section = event.target.closest('section, article, header, footer, main');
      for (const figure of visible) {
        if (section?.contains(figure)) gesture(figure, -4);
      }
    }, options);
    previousScroll = window.scrollY;
    window.addEventListener('scroll', () => {
      const delta = window.scrollY - previousScroll;
      previousScroll = window.scrollY;
      scrollTilt = Math.max(-1, Math.min(1, delta / 32));
      schedule();
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        scrollTilt = 0;
        schedule();
      }, 150);
    }, options);
    window.addEventListener('resize', schedule, options);
  }

  function stop() {
    listeners.abort();
    listeners = undefined;
    visibility.disconnect();
    changes.disconnect();
    window.clearTimeout(scrollTimer);
    window.cancelAnimationFrame(frame);
    for (const figure of observed) clearFigure(figure);
    observed.clear();
    visible.clear();
    pointer = undefined;
    frame = 0;
    scrollTilt = 0;
  }

  function updatePreference() {
    if (preference.matches || document.hidden) {
      if (listeners) stop();
    } else if (!listeners && 'IntersectionObserver' in window) {
      start();
    }
  }

  preference.addEventListener('change', updatePreference);
  document.addEventListener('visibilitychange', updatePreference);
  updatePreference();
})();
