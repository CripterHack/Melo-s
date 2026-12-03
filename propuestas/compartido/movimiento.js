/* Un solo coordinador para los adornos visibles de cualquier cartel. */
(() => {
  'use strict';

  const decorationSelector = '[data-melo-motion]';
  const selector = decorationSelector + ', [data-melo-gesture]';
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const observed = new Set();
  const visible = new Set();
  const hovered = new Set();
  const gestures = new Map();
  const sprites = new Map();
  const scriptUrl = document.currentScript?.src;
  const atlasWidths = new Map([['vaca', 180], ['gallina', 232]]);
  const atlases = new Map();
  const pendingAtlases = new Set();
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
    stopSprite(figure);
    gestures.get(figure)?.cancel();
    gestures.delete(figure);
    for (const property of ['--melo-x', '--melo-y', '--melo-giro']) {
      figure.style.removeProperty(property);
    }
  }

  function kindOf(figure) {
    if (figure.dataset.meloGesture) return figure.dataset.meloGesture;
    const image = figure.matches('img') ? figure : figure.querySelector('img');
    const resource = image?.getAttribute('src') || '';
    if (/vaca/.test(resource)) return 'vaca';
    if (/gallina/.test(resource)) return 'gallina';
    if (/carita/.test(resource)) return 'carita';
    if (/corazon/.test(resource)) return 'corazon';
    return 'sello';
  }

  function isInView(figure) {
    const rect = figure.getBoundingClientRect();
    return figure.isConnected && rect.width && rect.height && rect.bottom > 0 &&
      rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth &&
      getComputedStyle(figure).visibility === 'visible';
  }

  // Los gestos son superpuestos a la pose original. No cambian el dibujo ni su caja.
  const pose = (rotate = 0, x = 0, y = 0, scale = 1) => ({
    rotate: rotate + 'deg', translate: x + 'px ' + y + 'px', scale: String(scale)
  });

  function posesFor(figure, strength) {
    const end = pose();
    const direction = strength < 0 ? -1 : 1;
    switch (kindOf(figure)) {
      case 'vaca':
        // Paso y saludo: una inclinación breve, dos impulsos y retorno.
        return [end, {...pose(9 * direction, 0, -3, 1.03), offset: .23},
          {...pose(-5 * direction, 0, -5), offset: .48},
          {...pose(5 * direction, 0, -2), offset: .73}, end];
      case 'gallina':
        // El vaso conserva su silueta mientras toda la calca hace un brindis.
        return [end, {...pose(-10 * direction, 2 * direction, -7, 1.045), offset: .42},
          {...pose(4 * direction, 0, -2), offset: .76}, end];
      case 'carita':
        return [end, {...pose(7 * direction, 0, -3, 1.055), offset: .3},
          {...pose(-4 * direction, 0, 1, .98), offset: .63}, end];
      case 'corazon':
        // Dos pulsos sin modificar proporciones ni contornos.
        return [end, {...pose(0, 0, 0, 1.1), offset: .18},
          {...pose(), offset: .38}, {...pose(0, 0, 0, 1.07), offset: .58}, end];
      default:
        return [end, {...pose(strength), offset: .3},
          {...pose(-strength * .38), offset: .68}, end];
    }
  }

  function gesture(figure, degrees, duration = 520) {
    if (!figure.animate || !isInView(figure)) return;
    gestures.get(figure)?.cancel();
    const animation = figure.animate(posesFor(figure, degrees),
      {duration, easing: 'ease-out', composite: 'add'});

    gestures.set(figure, animation);
    animation.onfinish = () => {
      if (gestures.get(figure) === animation) gestures.delete(figure);
    };
  }

  // Las hojas generadas se solicitan al empezar la partida. Si todavía no están
  // disponibles, el acierto conserva el gesto de la figura original.
  function warmAtlas(kind) {
    if (!scriptUrl || !atlasWidths.has(kind) || atlases.has(kind) || pendingAtlases.has(kind)) return;
    pendingAtlases.add(kind);
    const image = new Image();
    image.src = new URL('../assets/higgsfield/gestos/' + kind + '.webp', scriptUrl).href;
    image.decode().then(() => { atlases.set(kind, image); }).catch(() => {}).finally(() => {
      pendingAtlases.delete(kind);
    });
  }

  function stopSprite(figure) {
    const session = sprites.get(figure);
    if (!session) return;
    window.cancelAnimationFrame(session.frame);
    session.canvas.remove();
    session.parent.classList.remove('memoria-en-secuencia');
    sprites.delete(figure);
  }

  function playAtlas(figure, kind) {
    const atlas = atlases.get(kind);
    if (!atlas || !isInView(figure) || !figure.parentElement?.classList.contains('memoria-cara')) return false;
    const [width, height, columns, frames, frameDuration] = [atlasWidths.get(kind), 252, 4, 14, 70];
    const canvas = document.createElement('canvas');
    canvas.className = 'melo-secuencia';
    canvas.width = width;
    canvas.height = height;
    canvas.setAttribute('aria-hidden', 'true');
    const context = canvas.getContext('2d');
    if (!context) return false;
    stopSprite(figure);
    const parent = figure.parentElement;
    const session = {canvas, parent, frame: 0};
    sprites.set(figure, session);
    const started = performance.now();
    let previous = -1;

    function tick(now) {
      if (!listeners || !isInView(figure)) {
        stopSprite(figure);
        return;
      }
      const index = Math.floor(Math.max(0, now - started) / frameDuration);
      if (index >= frames) {
        stopSprite(figure);
        return;
      }
      if (index !== previous) {
        context.clearRect(0, 0, width, height);
        context.drawImage(atlas, (index % columns) * width, Math.floor(index / columns) * height,
          width, height, 0, 0, width, height);
        previous = index;
      }
      session.frame = window.requestAnimationFrame(tick);
    }

    // El mismo hueco de la imagen asegura que el tablero nunca cambie de tamaño.
    parent.append(canvas);
    parent.classList.add('memoria-en-secuencia');
    tick(started);
    return true;
  }

  function celebrate(figures, animatedKind) {
    const candidates = Array.from(figures).filter(figure => figure instanceof HTMLElement);
    for (const figure of new Set(candidates)) {
      if (animatedKind && kindOf(figure) === animatedKind && playAtlas(figure, animatedKind)) continue;
      gesture(figure, -8, 720);
    }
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
    const figures = Array.from(visible)
      .filter(figure => figure.matches(decorationSelector))
      .map(figure => [figure, figure.getBoundingClientRect()]);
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
          if (!visible.has(target) && target.matches(decorationSelector)) gesture(target, 4);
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
      subtree: true, childList: true, attributes: true, attributeFilter: ['data-melo-motion', 'data-melo-gesture']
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
        if (figure.matches(decorationSelector) && includesPoint(figure.getBoundingClientRect(), point)) gesture(figure, -7);
      }
    }, options);
    document.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible')) return;
      const section = event.target.closest('section, article, header, footer, main');
      for (const figure of visible) {
        if (figure.matches(decorationSelector) && section?.contains(figure)) gesture(figure, -4);
      }
    }, options);
    document.addEventListener('melos:ciudad', () => {
      // También celebra calcas que acaban de aparecer al elegir la sede.
      celebrate(document.querySelectorAll(decorationSelector));
    }, options);
    document.addEventListener('melos:story-copy', () => {
      celebrate(document.querySelectorAll('#stories ' + decorationSelector));
    }, options);
    document.addEventListener('melos:partida', () => {
      for (const kind of atlasWidths.keys()) warmAtlas(kind);
    }, options);
    document.addEventListener('melos:pareja', event => {
      const kind = event.detail?.pareja;
      if (atlasWidths.has(kind)) warmAtlas(kind);
      celebrate(event.detail?.figuras || [], kind);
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
    for (const figure of new Set([...observed, ...gestures.keys(), ...sprites.keys()])) clearFigure(figure);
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
