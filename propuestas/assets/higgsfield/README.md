# Recursos de dirección de arte · Higgsfield

Producción del 3 de diciembre de 2026. Las texturas y escenografías son recursos decorativos de campaña; las fotografías de productos y sucursales conservan las fuentes del [inventario de recursos](../procedencia.md).

| Recurso | Generación | Uso |
| --- | --- | --- |
| `stories/{cartel,pliegos,picnic,calcas}.webp` | GPT Image 2.6 · `f21aeca6-c5fe-4c28-8909-ab60df7944ec` | Cuatro cuadrantes de una lámina de 1520 × 2688: coral, papel plegado, mantel y cuadrícula de calcas. |
| `stories/{barrio,sesion,marquesina,mostrador}.webp` | GPT Image 2.6 · `2acbda76-0eff-4e01-bd67-f1e8cfb46fd6` | Cuatro cuadrantes de una lámina de 1520 × 2688: postal, terciopelo verde, granate y azulejos. |
| `texturas/*.webp` | Derivadas de las dos láminas | Versiones pequeñas de 270 × 480 px para los soportes de las portadas y galerías. |
| `gestos/vaca.webp` | GPT Image 2.6 · `f574da1f-40cb-49fa-b16d-9ccd1d1488c0` | Saludo de la vaca. Atlas de 14 celdas de 180 × 252 px, con coral ajustado y poses auténticas de inicio y fin. |
| `gestos/gallina.webp` | GPT Image 2.6 · `2c6e7a9f-df41-4681-ab88-326a9bb59c46` | Brindis de la gallina. Atlas de 14 celdas de 232 × 252 px, con coral ajustado y poses auténticas de inicio y fin. |
| `escenas/sesion.{webm,mp4}` | Seedance 2.5 · `adef56b6-e916-466f-8940-4dc438150ce7` | Barrido de luz del escenario verde, sin producto, a partir de `sesion/escena.webp`. |
| `escenas/picnic.{webm,mp4}` | Seedance 2.5 · `d4b75433-af7f-4a0c-9298-5ed5d9d42df0` | Desplazamiento de sombra sobre el mantel, a partir de `picnic/escena.webp`. |

Las láminas se recortaron por cuadrantes y se exportaron en WebP de 540 × 960 px. El editor compone una postal de 1080 × 1920 px con fotos elegidas en el dispositivo y elementos de identidad originales. Las dos películas se sirvieron como WebM y MP4 silenciosos de 854 × 480 px y aproximadamente cuatro segundos.

Las escenas ambientales se reproducen en bucle mientras la portada está visible y la persona permite movimiento. Las versiones animadas `escenas/{picnic,sesion}.webp` se derivan de las películas de Seedance (640 × 360 px, 49 fotogramas y unos 4,08 segundos). Se utilizan como capa decorativa de reproducción continua, compatible con los tres motores de navegador probados. El sitio sólo utiliza archivos estáticos y no llama a servicios de generación en tiempo de visita.

Las secuencias de la vaca y la gallina se reproducen al encontrar sus parejas en el memorama con movimiento habilitado. Los demás gestos usan las figuras originales.
