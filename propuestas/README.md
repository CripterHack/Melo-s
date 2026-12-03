# Melo’s · propuestas de landing page

Abre `comparar.html` para recorrer las ocho propuestas. Cada portada enlaza con la experiencia completa y el pie de cada diseño permite volver a su tarjeta en la galería. Las páginas, los datos del menú, las fuentes y las imágenes se sirven como archivos estáticos.

## GitHub Pages

En CripterHack/Melo-s esta carpeta se publica bajo `/Melo-s/propuestas/`. El workflow de GitHub Actions del repositorio despliega el sitio en cada cambio de `main`. El paquete de propuestas también funciona por separado en un alojamiento estático, conservando su estructura y las rutas relativas.

Para revisar localmente con las mismas rutas, desde esta carpeta ejecuta `python -m http.server 3000` y abre `http://localhost:3000/comparar.html`. La ubicación opcional del dispositivo funciona en HTTPS o localhost en navegadores compatibles.

## Sucursales y contacto

- `compartido/app.js` reúne datos de sede, menú, direcciones y selección de ciudad. La primera visita muestra ambas opciones mientras se comprueba si el navegador ya otorgó permiso de ubicación. También hay un botón para solicitarlo. La comparación de distancias sucede en el dispositivo. La elección manual tiene prioridad sobre cualquier lectura pendiente y puede cambiarse en cada diseño.
- La coincidencia automática exige que el área de incertidumbre quede dentro de una sola zona: un radio de 20 km alrededor de Toluca o 22 km alrededor de Roma Norte. Las lecturas con más de 10 km de incertidumbre pasan a selección manual. Son aproximaciones de interfaz; la zona de entrega se confirma con Melo’s.
- Se guarda el identificador de ciudad en almacenamiento local. La página no consulta servicios de ubicación por IP. Las coordenadas, los borradores y las consultas no se envían a un servidor del sitio.
- `compartido/mensajes.js` genera un recado con sede, intención y platillo opcional. En entregas se abre el WhatsApp publicado por Melo’s con el texto precargado. Para carta, visita, catering, encargos y comentarios, la persona puede copiar el recado y abrir un mensaje directo en Instagram. La fecha, el número de personas y los detalles de una consulta de servicios son opcionales. El envío ocurre en el canal elegido.
- La carta de CDMX procede del diseño de Canva consultado el 2 de diciembre de 2026. Los platos de Toluca proceden de publicaciones y del reportaje de esa sede. Los precios y horarios actuales de Toluca siguen por confirmar. El número de entregas aparece en la bio general del proyecto; la cobertura se pregunta en el propio recado.

Desde cualquier platillo de la carta se puede preparar un recado de entrega con ese nombre. «Arma tu antojo», en El cartel, conserva su composición con tres destacados como otro acceso al mismo recado. Las ocho propuestas comparten los scripts de ciudad y contacto y los estilos de los controles. Cada directorio conserva su propia composición y hoja de estilo. El comparador también funciona al abrir el paquete descargable.

## Comunidad

Las ocho páginas comparten la galería de `compartido/comunidad.js`. Las ocho muestran las mismas publicaciones en el mismo orden en `[data-feed-melos]`. Antes del feed, `#galeria` reúne las mismas cuatro fotos documentadas de las dos sedes, con composición propia por diseño y visor ampliable mediante teclado o toque. Las fotos se filtran por sucursal y se abren en un visor con acceso al original. La selección se publica como archivos locales. El perfil integrado de Instagram se conecta a Meta cuando la persona decide cargarlo. Los créditos y el procedimiento de actualización están en [el inventario de publicaciones](assets/instagram/README.md).

El borrador de catering o encargos se abre desde la sección de servicios de cada sede. El memorama de las ocho propuestas reutiliza las figuras de la carta y se monta con `[data-juego-melos]`. Las partidas tienen tres o cuatro parejas y transcurren en el dispositivo. La sección `#stories` incluye un editor local de postales. La foto, el encuadre, los cuatro stickers opcionales, la sucursal y los ocho estilos se componen en Canvas; el PNG o JPG se exporta a 1080 × 1920 px. La persona puede descargar o compartir el archivo si su dispositivo lo admite y añadir la mención de Melo’s en Instagram. Los recursos se cargan a demanda y la foto de la persona no se sube a un servidor. El botón de mención conserva su función de copia.

## Material visual

La procedencia del lettering, los recortes de producto y las figuras se documenta en [el inventario de recursos](assets/procedencia.md). El brindis y el comedor de Toluca proceden del reportaje de Escaparate!; el mural de la Roma es un fotograma del reel de @katysaneme. Las imágenes de terceros se incluyen con crédito como referencias de la propuesta. Para la versión pública se pueden sustituir por fotografías propias de las mismas escenas. [Escaparate!](https://miescaparate.com.mx/snacks-veganos-melos-vegan/) · [Visita a CDMX](https://www.instagram.com/p/DfciUcePwRd/) · [Perfil de Melo’s](https://www.instagram.com/melos.vegan/)

## Movimiento de los personajes

Para incorporar un sticker, carga `compartido/movimiento.css` y `compartido/movimiento.js` con el script en modo `defer`. Identifica la imagen o un contenedor del mismo tamaño con `data-melo-motion`. El puntero mueve sutilmente los adornos visibles desde cualquier parte de la ventana. Al entrar directamente sobre uno, tocarlo o volver a encontrarlo al hacer scroll, repite un gesto breve. El desplazamiento y el foco de teclado también dan respuesta. La preferencia de movimiento reducido y la visibilidad de la pestaña gobiernan el comportamiento.

## Arte producido con Higgsfield

Los ocho marcos del editor provienen de dos láminas de texturas generadas para las propuestas y se combinan con el lettering y los stickers originales. Las versiones pequeñas también decoran las páginas. El picnic y La sesión tienen escenas ambientales de 4 segundos reproducidas automáticamente como WebP animado en bucle mientras la portada está visible, con el producto y los controles de sucursal en HTML. Se retira la capa animada fuera de pantalla o al ocultar la pestaña, y mantiene la imagen estática cuando está activada la preferencia de movimiento reducido. La procedencia y las versiones están en [el inventario de Higgsfield](assets/higgsfield/README.md).
