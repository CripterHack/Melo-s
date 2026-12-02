# Melo’s · propuestas para el sitio web

[Presentación del proyecto](https://cripterhack.github.io/Melo-s/) con ocho propuestas para Toluca y CDMX. El cartel es la dirección principal. El pliego, Las calcas y La marquesina comparten su paleta coral, sus fotografías y las ilustraciones originales. Cada propuesta permite elegir ciudad, consultar la carta y preparar un mensaje para Melo’s.

| Recorrido | Enlace |
| --- | --- |
| El cartel | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/) |
| El pliego | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/pliegos/) |
| Las calcas | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/calcas/) |
| La marquesina | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/marquesina/) |
| El picnic | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/picnic/) |
| La sesión | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/sesion/) |
| El mostrador | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/mostrador/) |
| De barrio | [Visitar](https://cripterhack.github.io/Melo-s/propuestas/barrio/) |
| Guía de identidad, componentes y movimiento | [Abrir la guía](https://cripterhack.github.io/Melo-s/identidad/) |
| Material descargable | [PDF y archivos ZIP](archivos/) |

## Desarrollo y publicación

El sitio usa HTML, CSS y JavaScript con recursos locales. Desde la raíz se puede ejecutar `python -m http.server 3000` y visitar `http://localhost:3000`. Los datos de las sucursales y del menú están en `propuestas/compartido/app.js`. Los canales y borradores de contacto se editan en `propuestas/compartido/mensajes.js`.

La rama de publicación es `main`. El [workflow de Pages](.github/workflows/pages.yml) prepara los archivos del sitio y los despliega mediante GitHub Actions. En la configuración de Pages, la fuente correspondiente es **GitHub Actions**.

La portada describe qué se puede probar, qué información depende de cada sucursal y qué supondría una futura tienda de mercancía con WordPress y WooCommerce. La posible campaña para apoyar a santuarios se presenta como una propuesta.
