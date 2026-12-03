(() => {
  // Relación de clips locales validados. Si falta una muestra, la portada sigue disponible.
  const muestras = {
    cartel: 'El cursor recorre la ilustración y la hamburguesa del cartel coral. Al elegir CDMX, aparece la portada de esa sede y el recorrido baja hacia su carta.',
    barrio: 'La postal de bienvenida muestra un brindis. Al elegir Toluca, aparece la fotografía del comedor y el recorrido baja hacia los platillos de esa sede.',
    calcas: 'Los personajes se inclinan sobre el cartel ¡Puro antojo! al mover el cursor. Se elige CDMX y la vista se desplaza hasta su carta.',
    picnic: 'La luz y las sombras cambian suavemente en bucle sobre el mantel amarillo, detrás de los recortes fotográficos de la hamburguesa y la galleta. La escena se anima al entrar en pantalla.',
    pliegos: 'El cursor abre la carta de Toluca. La composición cambia de Doble mordida a Una clásica, con el plato fotografiado en esa sucursal.',
    sesion: 'El telón verde adquiere movimiento continuo bajo la luz de estudio al entrar en pantalla. La fotografía de la hamburguesa permanece en primer plano.',
    marquesina: 'Se elige CDMX y después Melocotón. La cartelera cambia el titular, la fotografía y el texto del producto con una transición.',
    mostrador: 'La comanda invita a elegir sede. Al abrir Toluca, se muestra el Meloparty de esa sucursal y se baja hacia su carta de platillos.'
  };
  if (!Object.keys(muestras).length || typeof HTMLDialogElement === 'undefined' ||
      !HTMLDialogElement.prototype.showModal) return;

  const video = document.createElement('video');
  if (!video.canPlayType('video/webm; codecs="vp8"')) return;

  document.querySelectorAll('[data-previa-nota]').forEach(nota => { nota.hidden = false });

  const directorio = new URL('../vistas/movimiento/', document.currentScript.src);
  const dialogo = document.createElement('dialog');
  dialogo.className = 'previa-dialog';
  dialogo.setAttribute('aria-labelledby', 'previa-titulo');
  dialogo.setAttribute('aria-describedby', 'previa-descripcion');
  dialogo.innerHTML = `
    <div class="previa-cabecera">
      <h2 id="previa-titulo"></h2>
      <form method="dialog"><button class="previa-cerrar" type="submit" autofocus>Cerrar</button></form>
    </div>
    <div data-previa-video></div>
    <div class="previa-cuerpo">
      <p id="previa-descripcion"></p>
      <p data-previa-error role="status" hidden>La muestra no está disponible ahora. Puedes abrir la propuesta completa.</p>
      <a data-previa-enlace>Explorar la propuesta ↗</a>
    </div>`;
  video.controls = true;
  video.preload = 'none';
  video.playsInline = true;
  video.setAttribute('aria-label', 'Grabación sin audio de la portada y sus interacciones');
  video.setAttribute('aria-describedby', 'previa-descripcion');
  dialogo.querySelector('[data-previa-video]').append(video);
  document.body.append(dialogo);
  const titulo = dialogo.querySelector('#previa-titulo');
  const descripcion = dialogo.querySelector('#previa-descripcion');
  const error = dialogo.querySelector('[data-previa-error]');
  const enlace = dialogo.querySelector('[data-previa-enlace]');
  let retorno;

  video.addEventListener('error', () => {
    if (dialogo.open) error.hidden = false;
  });
  dialogo.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.removeAttribute('poster');
    retorno?.focus({preventScroll: true});
  });

  for (const tarjeta of document.querySelectorAll('.galeria .concepto')) {
    const slug = tarjeta.id.replace('propuesta-', '');
    if (!Object.hasOwn(muestras, slug)) continue;
    const nombre = tarjeta.querySelector('.nombre :is(h2,h3)').textContent;
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'ver-movimiento';
    boton.textContent = 'Ver en movimiento';
    boton.setAttribute('aria-label', 'Ver en movimiento: ' + nombre);
    boton.setAttribute('aria-haspopup', 'dialog');
    boton.addEventListener('click', () => {
      retorno = boton;
      titulo.textContent = nombre + ' en movimiento';
      descripcion.textContent = muestras[slug] + ' Grabación real de cuatro segundos, sin audio.';
      enlace.href = tarjeta.href;
      error.hidden = true;
      video.poster = tarjeta.querySelector('.vista img').src;
      video.src = new URL(slug + '.webm', directorio).href;
      dialogo.showModal();
    });
    tarjeta.after(boton);
  }
})();
