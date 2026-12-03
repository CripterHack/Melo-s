/* Galería local con visor. Instagram sólo se conecta al abrir su perfil integrado. */
(() => {
  'use strict';

  // También se puede copiar la mención para usarla como sticker de Instagram.
  for (const control of document.querySelectorAll('[data-copy-handle]')) {
    const estado = control.closest('#stories')?.querySelector('[data-story-status]');
    if (!estado) continue;
    control.hidden = false;
    control.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('@melos.vegan');
        estado.textContent = '¡Listo! Pega @melos.vegan en una mención de tu story.';
        document.dispatchEvent(new CustomEvent('melos:story-copy'));
      } catch {
        estado.textContent = 'Copia @melos.vegan a mano y agrégalo a tu story.';
      }
    });
  }

  const feed = window.melosInstagram;
  const sedes = {toluca: 'Toluca', cdmx: 'CDMX'};
  const fechas = new Intl.DateTimeFormat('es-MX', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'});
  const lote = 3;

  function elemento(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto) nodo.textContent = texto;
    return nodo;
  }

  function boton(clase, texto) {
    const control = elemento('button', clase, texto);
    control.type = 'button';
    return control;
  }

  function fecha(post) {
    const nodo = elemento('time', '', fechas.format(new Date(post.fecha + 'T12:00:00Z')));
    nodo.dateTime = post.fecha;
    return nodo;
  }

  function foto(post, miniatura) {
    const imagen = elemento('img');
    imagen.width = 540;
    imagen.height = 675;
    imagen.decoding = 'async';
    imagen.loading = miniatura ? 'lazy' : 'eager';
    if (miniatura) {
      imagen.srcset = post.foto.replace(/\.webp$/, '-270.webp') + ' 270w, ' + post.foto + ' 540w';
      imagen.sizes = 'auto, (max-width: 650px) 30vw, 31vw';
    }
    imagen.src = post.foto;
    imagen.alt = miniatura ? '' : post.alt;
    return imagen;
  }

  // El álbum documental conserva sus fotos y sus créditos también sin JavaScript.
  function montarFotos(galeria) {
    const visor = elemento('dialog', 'ig-visor fotos-visor');
    if (typeof visor.showModal !== 'function') return;
    const figuras = [...galeria.querySelectorAll('.fotos-pareja figure')];
    if (!figuras.length) return;
    const fotos = figuras.map(figura => ({
      imagen: figura.querySelector('img'),
      titulo: figura.querySelector('strong').textContent.trim(),
      sede: figura.closest('.fotos-sede').querySelector('h3').textContent.trim(),
      fuente: figura.querySelector('figcaption a')
    }));
    const titulo = elemento('h2', 'ig-titulo');
    titulo.id = 'fotos-visor-titulo';
    visor.setAttribute('aria-labelledby', titulo.id);
    const cerrar = boton('ig-control', 'Cerrar');
    cerrar.autofocus = true;
    cerrar.addEventListener('click', () => visor.close());
    const barra = elemento('div', 'ig-barra-visor');
    barra.append(elemento('span', 'ig-firma', 'Álbum de las sucursales'), cerrar);
    const lamina = elemento('div', 'ig-lamina');
    const ilustracion = elemento('div', 'ig-imagen-grande');
    const detalle = elemento('div', 'ig-detalle');
    const metadata = elemento('p', 'ig-meta');
    const descripcion = elemento('p', 'ig-descripcion');
    const credito = elemento('a', 'ig-original');
    const anterior = boton('ig-control', 'Anterior');
    const siguiente = boton('ig-control', 'Siguiente');
    const cuenta = elemento('span', 'ig-cuenta');
    const pasos = elemento('div', 'ig-pasos');
    const aviso = elemento('p', 'melos-sr-only');
    aviso.setAttribute('role', 'status');
    pasos.append(anterior, cuenta, siguiente);
    detalle.append(metadata, titulo, descripcion, credito, pasos);
    lamina.append(ilustracion, detalle);
    visor.append(barra, lamina, aviso);
    let actual = 0;

    function mostrar(indice, anunciar = false) {
      actual = (indice + fotos.length) % fotos.length;
      const foto = fotos[actual];
      const imagen = foto.imagen.cloneNode();
      imagen.removeAttribute('srcset');
      imagen.removeAttribute('sizes');
      imagen.loading = 'eager';
      ilustracion.replaceChildren(imagen);
      titulo.textContent = foto.titulo;
      metadata.textContent = foto.sede;
      descripcion.textContent = foto.imagen.alt;
      credito.href = foto.fuente.href;
      credito.textContent = foto.fuente.textContent + ' · Ver fuente';
      cuenta.textContent = (actual + 1) + ' / ' + fotos.length;
      if (anunciar) aviso.textContent = foto.titulo + ', foto ' + (actual + 1) + ' de ' + fotos.length;
    }
    anterior.addEventListener('click', () => mostrar(actual - 1, true));
    siguiente.addEventListener('click', () => mostrar(actual + 1, true));
    visor.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      mostrar(actual + (event.key === 'ArrowRight' ? 1 : -1), true);
    });
    visor.addEventListener('click', event => {
      if (event.target !== visor) return;
      const caja = visor.getBoundingClientRect();
      if (event.clientX < caja.left || event.clientX > caja.right ||
          event.clientY < caja.top || event.clientY > caja.bottom) visor.close();
    });
    // Los enlaces de crédito siguen siendo enlaces independientes.
    fotos.forEach((foto, indice) => {
      const abrir = boton('fotos-ampliar');
      abrir.setAttribute('aria-label', 'Ampliar foto: ' + foto.titulo + ', ' + foto.sede);
      abrir.setAttribute('aria-haspopup', 'dialog');
      foto.imagen.before(abrir);
      const icono = elemento('span', 'ig-ampliar', '+');
      icono.setAttribute('aria-hidden', 'true');
      abrir.append(foto.imagen, icono);
      abrir.addEventListener('click', () => {
        mostrar(indice);
        visor.showModal();
      });
    });
    galeria.append(visor);
  }

  function montar(mount, indice) {
    const seleccion = feed.publicaciones;
    let resultados = seleccion;
    let visibles = 0;
    let actual = 0;

    const filtros = elemento('div', 'ig-filtros');
    filtros.setAttribute('role', 'group');
    filtros.setAttribute('aria-label', 'Filtrar publicaciones por sucursal');
    const lista = elemento('ul', 'ig-lista');
    lista.id = 'ig-publicaciones-' + indice;
    lista.setAttribute('role', 'list');
    const aviso = elemento('p', 'melos-sr-only');
    aviso.setAttribute('role', 'status');
    const mas = boton('ig-control', 'Ver más publicaciones');
    mas.setAttribute('aria-controls', lista.id);

    const visor = elemento('dialog', 'ig-visor');
    const titulo = elemento('h2', 'ig-titulo');
    titulo.id = 'ig-titulo-' + indice;
    visor.setAttribute('aria-labelledby', titulo.id);
    const cerrar = boton('ig-control', 'Cerrar');
    cerrar.autofocus = true;
    cerrar.addEventListener('click', () => visor.close());
    const barra = elemento('div', 'ig-barra-visor');
    const etiqueta = elemento('span', 'ig-firma', '@melos.vegan');
    barra.append(etiqueta, cerrar);
    const lamina = elemento('div', 'ig-lamina');
    const ilustracion = elemento('div', 'ig-imagen-grande');
    const detalle = elemento('div', 'ig-detalle');
    const metadata = elemento('p', 'ig-meta');
    const texto = elemento('p', 'ig-descripcion');
    const credito = elemento('p', 'ig-credito');
    const original = elemento('a', 'ig-original', 'Ver publicación en Instagram');
    const contador = elemento('span', 'ig-cuenta');
    const estadoVisor = elemento('span', 'melos-sr-only');
    estadoVisor.setAttribute('role', 'status');
    const anterior = boton('ig-control', 'Anterior');
    const siguiente = boton('ig-control', 'Siguiente');
    const pasos = elemento('div', 'ig-pasos');
    pasos.append(anterior, contador, siguiente);
    detalle.append(metadata, titulo, texto, credito, original, pasos);
    lamina.append(ilustracion, detalle);
    visor.append(barra, lamina, estadoVisor);

    function mostrar(posicion, anunciar) {
      actual = (posicion + resultados.length) % resultados.length;
      const post = resultados[actual];
      ilustracion.replaceChildren(foto(post, false));
      metadata.replaceChildren(post.tipo + ' · ', fecha(post), ' · ' + (sedes[post.sede] || 'Comunidad'));
      titulo.textContent = post.titulo;
      texto.textContent = post.texto;
      credito.textContent = post.autor === 'melos.vegan'
        ? 'Publicado por @melos.vegan'
        : 'En colaboración con @' + post.autor;
      original.textContent = ({Reel: 'Ver el reel', Carrusel: 'Ver el carrusel', Foto: 'Ver la foto'}[post.tipo] || 'Ver la publicación') + ' en Instagram';
      original.href = post.url;
      contador.textContent = (actual + 1) + ' / ' + resultados.length;
      pasos.hidden = resultados.length < 2;
      if (anunciar) estadoVisor.textContent = post.titulo + ', publicación ' + (actual + 1) + ' de ' + resultados.length + '.';
    }

    anterior.addEventListener('click', () => mostrar(actual - 1, true));
    siguiente.addEventListener('click', () => mostrar(actual + 1, true));
    visor.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      mostrar(actual + (event.key === 'ArrowRight' ? 1 : -1), true);
    });
    visor.addEventListener('click', event => {
      if (event.target !== visor) return;
      const caja = visor.getBoundingClientRect();
      if (event.clientX < caja.left || event.clientX > caja.right ||
          event.clientY < caja.top || event.clientY > caja.bottom) visor.close();
    });

    function tarjeta(post, posicion) {
      const item = elemento('li');
      const abre = elemento('a', 'ig-ficha');
      abre.href = post.url;
      const marco = elemento('span', 'ig-marco');
      const ampliar = elemento('span', 'ig-ampliar', '+');
      ampliar.setAttribute('aria-hidden', 'true');
      marco.append(foto(post, true));
      if (typeof visor.showModal === 'function') {
        abre.setAttribute('aria-haspopup', 'dialog');
        abre.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          mostrar(posicion, false);
          visor.showModal();
        });
        marco.append(ampliar);
      }
      const pie = elemento('span', 'ig-pie');
      const datos = elemento('span', 'ig-meta');
      datos.append(fecha(post), ' · ' + (sedes[post.sede] || 'Comunidad'));
      pie.append(datos, elemento('span', 'ig-nombre', post.titulo));
      abre.append(marco, pie);
      item.append(abre);
      return item;
    }

    function agregarLote(darFoco) {
      const inicioLote = visibles;
      const nuevos = resultados.slice(inicioLote, inicioLote + lote);
      lista.append(...nuevos.map((post, i) => tarjeta(post, inicioLote + i)));
      visibles += nuevos.length;
      mas.hidden = visibles >= resultados.length;
      if (darFoco) {
        lista.children[inicioLote]?.querySelector('a').focus();
        aviso.textContent = visibles + ' de ' + resultados.length + ' publicaciones visibles.';
      }
    }

    for (const [valor, nombre] of [['', 'Todas'], ...Object.entries(sedes)]) {
      const control = boton('ig-filtro', nombre);
      control.setAttribute('aria-controls', lista.id);
      control.setAttribute('aria-pressed', String(!valor));
      control.addEventListener('click', () => {
        if (control.getAttribute('aria-pressed') === 'true') return;
        for (const otro of filtros.children) otro.setAttribute('aria-pressed', String(otro === control));
        resultados = valor ? seleccion.filter(post => post.sede === valor) : seleccion;
        lista.replaceChildren();
        visibles = 0;
        agregarLote(false);
        aviso.textContent = nombre + ', ' + resultados.length + ' publicaciones.';
      });
      filtros.append(control);
    }
    mas.addEventListener('click', () => agregarLote(true));
    const perfil = elemento('details', 'ig-en-vivo');
    const cargar = elemento('summary', '', 'Cargar el perfil de Instagram');
    const enlace = elemento('a', '', 'Abrir el perfil en Instagram');
    enlace.href = feed.perfil;
    const alternativa = elemento('p', 'ig-alternativa');
    alternativa.append('También puedes verlo en la app. ', enlace);
    perfil.append(cargar, alternativa);
    perfil.addEventListener('toggle', () => {
      if (!perfil.open || perfil.querySelector('iframe')) return;
      const marco = elemento('iframe', 'ig-perfil');
      marco.title = 'Perfil oficial de Melo’s en Instagram';
      marco.src = new URL('embed/', feed.perfil).href;
      marco.referrerPolicy = 'strict-origin-when-cross-origin';
      perfil.append(marco);
    });

    agregarLote(false);
    mount.append(filtros, lista, mas, perfil, aviso, visor);
  }

  document.querySelectorAll('.galeria-local').forEach(montarFotos);
  if (feed?.publicaciones?.length) document.querySelectorAll('[data-feed-melos]').forEach(montar);
})();
