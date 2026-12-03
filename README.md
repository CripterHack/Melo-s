# Melo’s · propuestas para el sitio web

[Presentación del proyecto](https://cripterhack.github.io/Melo-s/) con ocho propuestas para Toluca y CDMX. Las portadas se alternan en una sola galería para que sea fácil comparar su aspecto. Cada propuesta permite elegir ciudad, consultar la carta, preparar recados, recorrer las fotos de ambas sedes, explorar Instagram y jugar al memorama. La galería facilita comparar sus estilos con el mismo contenido. Las muestras de video muestran interacciones reales; el editor de stories compone archivos verticales de 1080 × 1920 px en el navegador. Los [recursos generados con Higgsfield](propuestas/assets/higgsfield/README.md) se sirven localmente.

| Recorrido | Enlace |
| --- | --- |
| El cartel | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/) |
| De barrio | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/barrio/) |
| Las calcas | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/calcas/) |
| El picnic | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/picnic/) |
| El pliego | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/pliegos/) |
| La sesión | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/sesion/) |
| La marquesina | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/marquesina/) |
| El mostrador | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/mostrador/) |
| Guía de identidad, componentes y movimiento | [Abrir la guía](https://cripterhack.github.io/Melo-s/identidad/) |
| Material descargable | [PDF y archivos ZIP](archivos/) |

## Desarrollo y publicación

El sitio usa HTML, CSS y JavaScript con recursos locales. Desde la raíz se puede ejecutar `python -m http.server 3000` y visitar `http://localhost:3000`. Los datos de las sucursales y del menú están en `propuestas/compartido/app.js`. Los canales y borradores de contacto se editan en `propuestas/compartido/mensajes.js`.

La rama de publicación es `main`. El [workflow de Pages](.github/workflows/pages.yml) prepara los archivos del sitio y los despliega mediante GitHub Actions. En la configuración de Pages, la fuente correspondiente es **GitHub Actions**.

Para regenerar la descarga local se puede ejecutar `python3 scripts/empaquetar-propuestas.py`. El despliegue realiza el mismo paso.

La portada describe qué se puede probar, qué información depende de cada sucursal y qué supondría una futura tienda de mercancía con WordPress y WooCommerce. La posible campaña para apoyar a santuarios se presenta como una propuesta.

La [revisión de las ocho propuestas](docs/revision-de-propuestas.md) documenta los cambios por diseño y las pruebas realizadas.
