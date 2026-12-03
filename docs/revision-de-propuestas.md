# Revisión de las propuestas de Melo’s

**2 de diciembre de 2026**

Se revisaron la presentación, el comparador y las ocho propuestas. Cada diseño se probó desde el selector inicial y con ambas sucursales. La versión de referencia fue el commit `095d9e5`.

## Evolución de dirección de arte con Higgsfield

**3 de diciembre de 2026.** Se integraron ocho superficies gráficas derivadas de dos láminas de GPT Image 2.6, dos clips ambientales de Seedance 2.5 y secuencias de la gallina y la vaca originales para los aciertos del memorama. Las ocho propuestas incorporan el editor de postales verticales con selección de marco, foto, encuadre, sede, personajes y exportación local; los ocho tableros tienen un dorso y acabados propios. Las galerías documentales conservan sus fotografías, ofrecen ampliación y tienen composiciones diferenciadas. El catálogo y el comparador muestran una grabación real de cuatro segundos de cada portada, bajo demanda.

Las pruebas cubrieron Chromium, Firefox y WebKit, 32 combinaciones de ancho y escala, 24 exportaciones de postales, las dos partidas y las dos sedes. Axe no detectó infracciones en 52 vistas finales ni en las 64 comprobaciones adicionales de componentes abiertos. En las pruebas locales a 390 × 844 px, DPR 1, con movimiento reducido, las propuestas cargaron unos 355–743 KiB de recursos decodificados durante la entrada (antes 372–739 KiB). Con CDMX seleccionada, las páginas miden entre 7321 y 8130 px de alto (antes 8522–9317 px). Las grabaciones del catálogo y el atlas de gesto se solicitan al activar su función. Las dos escenas de fondo se reproducen como WebP animado en bucle automático sólo mientras su portada está visible y la preferencia de movimiento lo permite; el resto del tiempo se mantiene la imagen estática. Son mediciones de laboratorio.

[Inventario de recursos de Higgsfield](../propuestas/assets/higgsfield/README.md)

## Contenido común para comparar los diseños

Las ocho propuestas comparten carta, visita, servicios, recaditos por platillo, galería local, feed de Instagram, invitación a etiquetar a Melo’s en stories y memorama. Las cuatro fotografías de las sedes y las ocho publicaciones de Instagram se muestran en el mismo orden. Cada restaurante se identifica en las fotos, con sus créditos. El memorama ofrece tres o cuatro parejas, incorporando la hamburguesa corazón de la carta.

La comparación se centra en composición, tipografía, color, personajes y tratamiento de las imágenes. Los destacados especiales de cada portada siguen siendo expresiones visuales del catálogo de platillos común.

Se verificaron las dos modalidades del memorama y el contacto en ambas ciudades en Chromium, Firefox y WebKit. Las ocho propuestas permiten copiar `@melos.vegan` o consultar el perfil oficial, y la galería y la invitación en stories permanecen disponibles sin JavaScript. El empaquetado automático comprueba la presencia de las secciones comunes antes del despliegue.

## Ampliación de comunidad y contacto (etapa anterior)

Cada propuesta abre el álbum con una publicación distinta. Las ocho piezas provienen de @melos.vegan o de colaboraciones verificadas de la cuenta. Las fotos de la selección se sirven localmente, con fecha, sucursal cuando consta, crédito y enlace a la pieza original. El visitante puede pedir que se cargue el perfil oficial dentro de la página. Los textos editoriales retoman historias concretas, como la respuesta de la cocina a quienes pidieron las Flaming Hot en Toluca y la invitación de la familia Melo’s para la apertura en la Roma. [Inventario con fuentes](../propuestas/assets/instagram/README.md)

Los ocho recorridos permiten preguntar por catering, consultar un encargo o contar cómo fue una visita. Cada persona elige si quiere incluir fecha, número de personas y detalles. Los borradores se conservan por motivo y sucursal durante la visita a esa página. Las consultas se copian y se abren en el chat de Instagram. El WhatsApp publicado por la marca recibe los borradores de entregas. El equipo confirma capacidad, disponibilidad y condiciones en la conversación.

En Las calcas, El picnic y La marquesina, el memorama usa tres stickers de la carta y permite sugerir el próximo animal por mensaje directo. Se comprobaron partidas completas por teclado en Chromium, Firefox y WebKit, y los enlaces de servicios de las ocho propuestas en ambas sucursales. Se verificaron los filtros, el visor y su devolución de foco al cerrar. Axe-core 4.11.1 pasó las 32 vistas examinadas con el formulario de catering abierto.

## Recorrido para la presentación

Las dos entradas muestran las mismas ocho tarjetas en el mismo orden. La fotografía, el nombre y la descripción forman un solo enlace. En pantallas amplias se ven tres tarjetas por fila. En móvil se leen de una en una. Los textos describen lo que se ve y lo que se puede probar. Al regresar desde una propuesta, la galería sitúa a la persona en la tarjeta que abrió.

## Correcciones por propuesta

| Propuesta | Cambio que se puede comprobar |
| --- | --- |
| El cartel | El titular y la foto conservan su espacio al ampliar el texto. Preparar un antojo lleva el foco al mensaje editable. |
| De barrio | La postal y los controles se adaptan al texto ampliado. La navegación distingue el enlace a dirección y horario del enlace que abre el mapa. |
| Las calcas | Al elegir Toluca cambian la foto principal y el nombre del platillo. El coral de las etiquetas admite tinta con mayor contraste. |
| El picnic | La fotografía mantiene sus proporciones. Las imágenes de portada tienen alternativas más ligeras para móvil y el horario vuelve a caber en tableta. |
| El pliego | El pliegue decorativo queda del lado de la fotografía. La doble página cambia la Big Melo de CDMX por la Clásica documentada en Toluca cuando corresponde. |
| La sesión | El degradado del escenario mantiene legible la lista de ingredientes. Los controles y el horario se reorganizan cuando el texto crece. |
| La marquesina | El selector permite recorrer tres productos de cada sede con ratón, toque o teclado. Cada opción identifica el producto y tiene una descripción. |
| El mostrador | La comanda se adapta a tipografía ampliada. Toluca tiene una fotografía acreditada de su Meloparty. Las imágenes de sede se cargan cuando entran en el recorrido. |

## Pruebas y resultados

- **Accesibilidad automática.** Se ejecutó axe-core 4.11.1 sobre las diez páginas a 390 y 1360 px, con reglas disponibles de WCAG A, AA, AAA y buenas prácticas. La matriz comprendió 52 vistas por versión. En la versión anterior, 22 vistas presentaban infracciones de contraste mejorado. Tras los cambios, las 52 pasaron sin infracciones automáticas detectadas.
- **Comprobación visual.** Se revisaron capturas de las portadas y las dos sedes. Para texto superpuesto a fotos o degradados se muestreó el fondo bajo las letras. En La sesión, la descripción de ingredientes llegó a 5,63:1 sobre una zona clara a 390 px. Después del ajuste, las muestras de ocho anchos entre 320 y 1600 px, con texto normal y ampliado, dieron al menos 8,82:1 en los ingredientes y 7,74:1 en el titular. En las superficies coral revisadas, la tinta de las etiquetas pequeñas dio 7,07:1. El destinatario del recadito dio 8,44:1.
- **Adaptación.** Se recorrieron las ocho propuestas en Chromium a 320, 390, 768, 1100 y 1440 px. Se probaron texto al 200 %, espaciado ampliado y los puntos de quiebre de cada composición. Las dos galerías pasaron 32 combinaciones de ancho y ajustes de texto sin desbordamiento.
- **Navegación y contacto.** El recorrido desde la galería por las ocho propuestas y ambas sedes se reprodujo en Chromium y Firefox. Se probaron el salto al contenido, orden y visibilidad del foco, filtros de la carta, enlaces con fragmento, cambio de sucursal y regreso a la tarjeta. Con los scripts demorados, los botones de selección se habilitan cuando ya pueden responder al primer clic. Se verificaron la ubicación disponible, denegada e imprecisa, y la prioridad de la elección manual. El recado editado se conserva al alternar sedes dentro de la misma página. Se comprobó que el enlace a WhatsApp lleve el texto elegido, incluido con acentos y símbolos. Para consultas por Instagram se revisaron la copia y su alternativa manual.
- **Movimiento.** Se probaron respuesta al puntero desde fuera del sticker, reentrada al desplazar la página, toque y foco. Cambiar la preferencia del sistema a movimiento reducido detuvo las animaciones durante la visita.
- **Carga.** Las dos fuentes de las propuestas pasaron de 212 968 a 83 684 bytes en total mediante WOFF2. En la prueba móvil a densidad 2×, las imágenes de portada de El picnic pasaron de 516 192 a 167 180 bytes. Las de La sesión pasaron de 157 474 a 68 310 bytes. Las miniaturas de la galería se sirven en tres tamaños.
- **Portada.** En una medición móvil local con Lighthouse 13.6, la portada transfirió 409 KiB, frente a 701 KiB en la versión de referencia. La puntuación de rendimiento fue 100/100 en esa ejecución, con LCP de 0,9 s y CLS de 0. El dispositivo, la red y la caché de una visita real pueden producir otros tiempos.
- **Distribución.** El ZIP incluye las ocho propuestas y el comparador. El proceso de Pages comprueba que ambos catálogos enlacen las mismas tarjetas en el mismo orden, y regenera la descarga con los archivos del despliegue.

Las mediciones corresponden a esta versión y a las vistas indicadas. Para declarar conformidad WCAG AAA queda pendiente evaluar integralmente los criterios aplicables con tecnologías de asistencia y personas usuarias. La valoración artística para Awwwards corresponde a su jurado.
