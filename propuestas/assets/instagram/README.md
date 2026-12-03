# Publicaciones de la familia Melo’s

Las ocho imágenes acompañan una selección editorial del perfil de Melo’s. Se revisaron el 2 de diciembre de 2026. El perfil público embebido mostraba seis publicaciones. Sus seis portadas se volvieron a descargar con la skill de CripterHack en modo `--toon-file`. La selección incluye además el carrusel de apertura de la marca y una visita publicada en colaboración. La firma de cada reel procede de su publicación individual y la coautoría de Melo’s se comprobó en los datos públicos del perfil. [Perfil oficial](https://www.instagram.com/melos.vegan/) · [Skill de descarga](https://github.com/CripterHack/ig-downloader-skill)

Los titulares y descripciones del sitio son textos editoriales basados en las publicaciones. El pie de Instagram se conserva en la pieza original. Las fechas del inventario corresponden a la publicación en UTC cuando Instagram proporcionó la hora. La sede se indica cuando el material la identifica. Los avisos de apertura y prácticas se describen en pasado.

| Publicación | Autor que abre la publicación | Imagen de la tarjeta |
| --- | --- | --- |
| [Después de la mordida](https://www.instagram.com/p/DgbDF6pR9Ul/) | @mitzi.pantojaa, en colaboración con Melo’s | Fotograma de la degustación, 1 min 06 s |
| [Desde la cocina de la Roma](https://www.instagram.com/p/DgSkXM1qHEV/) | @mitzi.pantojaa, en colaboración con Melo’s | Portada del reel |
| [Las banderillas que pidieron](https://www.instagram.com/p/Df8A3iStiYL/) | @melos.vegan | Anuncio de Toluca completo |
| [El día que abrimos en CDMX](https://www.instagram.com/p/DfpZnT9xmsm/) | @mitzi.pantojaa, en colaboración con Melo’s | Portada vertical del reel |
| [Con el pasaporte vegano en mano](https://www.instagram.com/p/DfoVgDSRChy/) | @buscandoun_nombre_, en colaboración con Melo’s, @pasaporteveganomx y @abastovegano | Portada del reel |
| [Aprender entre sartenes](https://www.instagram.com/p/DfiJUeSOlKl/) | @melos.vegan | Cartel de la convocatoria de noviembre de 2026 |
| [Una mesa en la Roma](https://www.instagram.com/p/DfciUcePwRd/) | @katysaneme, en colaboración con Melo’s y @mitzi.pantojaa | Fotograma de la hamburguesa Melocotón, 12 s |
| [¡Vamos a Melo’s!](https://www.instagram.com/p/De2jh4Ckdin/) | @melos.vegan | Segunda lámina del carrusel |

## Cambiar la selección

1. Abre la publicación en Instagram y comprueba el autor, la coautoría de Melo’s cuando corresponda y la fecha. Copia el código que sigue a `/p/` o `/reel/` en su enlace.
2. Descarga la foto o el reel con la skill. Para obtener el archivo se puede usar un dataset exportado con `--toon-file`, o una sesión propia en el equipo de quien mantiene el sitio. Para los reels elige una portada o un fotograma que se entienda sin sonido.
3. Desde la raíz del repositorio, con Python y Pillow instalados, ejecuta `python scripts/preparar-foto-instagram.py foto.jpg CODIGO`. Si la pieza incluye un cartel con texto, añade `--lamina` para conservarlo completo. Para ajustar un recorte vertical, añade por ejemplo `--foco 0.65`. Revisa el WebP de 540 × 675 px que queda en esta carpeta.
4. Añade la ficha con el crédito, la fecha, el texto alternativo y la sede comprobada a `propuestas/compartido/publicaciones.js`. Ordena las fichas por fecha y cambia `revisado` al día de la revisión. Comprueba en el sitio que cada tarjeta abre su propio post y que la imagen coincide con su descripción. El cambio llega a las ocho propuestas en el siguiente despliegue de Pages.

Las imágenes y las fichas se sirven desde el sitio. La selección local se actualiza al editar y publicar estos archivos. El perfil oficial permite consultar las publicaciones que aparezcan entretanto.

El preparador también genera la variante `-270.webp` para las tarjetas pequeñas. El visor abre la portada original de 540 × 675.
