/* Selección editorial de @melos.vegan, incluidas las colaboraciones que aparecen en su perfil. */
(() => {
  "use strict";

  const carpeta = new URL("../assets/instagram/", document.currentScript.src);
  const publicaciones = [
    {
      id: "DgbDF6pR9Ul",
      fecha: "2026-12-01",
      sede: null,
      tipo: "Reel",
      autor: "mitzi.pantojaa",
      titulo: "Después de la mordida",
      texto: "Mitzi prueba un bocado y abre la conversación. ¿Qué te gustó? ¿Qué le cambiarías?",
      alt: "Mitzi sostiene un bocado dorado junto a su cara, con una canasta amarilla en la mesa."
    },
    {
      id: "DgSkXM1qHEV",
      fecha: "2026-11-28",
      sede: "cdmx",
      tipo: "Reel",
      autor: "mitzi.pantojaa",
      titulo: "Desde la cocina de la Roma",
      texto: "Entre pinzas, salsa y papel para envolver, así se ve la sucursal de CDMX del otro lado del mostrador.",
      alt: "Una mano sostiene el recipiente de salsa junto a las pinzas y al papel estampado de Melo’s."
    },
    {
      id: "Df8A3iStiYL",
      fecha: "2026-11-19",
      sede: "toluca",
      tipo: "Foto",
      autor: "melos.vegan",
      titulo: "Las banderillas que pidieron",
      texto: "Ustedes pidieron que se quedaran. Esta fue la respuesta de la cocina de Toluca para las Flaming Hot.",
      alt: "Cartel coral de las banderillas Flaming Hot con la frase «¡Se quedan en el menú!» y comentarios de la comunidad."
    },
    {
      id: "DfpZnT9xmsm",
      fecha: "2026-11-12",
      sede: "cdmx",
      tipo: "Reel",
      autor: "mitzi.pantojaa",
      titulo: "El día que abrimos en CDMX",
      texto: "Mitzi cuenta cómo se sintió abrir la puerta de la Roma después de tantos años de imaginar ese día.",
      alt: "Mitzi se lleva la mano a la boca. El rótulo del reel dice «Inauguración Melo’s Cdmx»."
    },
    {
      id: "DfoVgDSRChy",
      fecha: "2026-11-12",
      sede: null,
      tipo: "Reel",
      autor: "buscandoun_nombre_",
      titulo: "Con el pasaporte vegano en mano",
      texto: "Una salida con pasaporte vegano y una pregunta para quienes conocen el barrio. ¿Qué otro lugar vale la visita?",
      alt: "Una mano levanta el Pasaporte Vegano frente a un estante iluminado."
    },
    {
      id: "DfiJUeSOlKl",
      fecha: "2026-11-09",
      sede: "toluca",
      tipo: "Foto",
      autor: "melos.vegan",
      titulo: "Aprender entre sartenes",
      texto: "Así invitamos a estudiantes de gastronomía a hacer sus prácticas en Toluca en noviembre de 2026.",
      alt: "Convocatoria de prácticas de gastronomía en Toluca, con el logotipo de Melo’s, la carita amarilla y la gallina."
    },
    {
      id: "DfciUcePwRd",
      fecha: "2026-11-07",
      sede: "cdmx",
      tipo: "Reel",
      autor: "katysaneme",
      titulo: "Una mesa en la Roma",
      texto: "Katy nos visitó en CDMX. En su mesa hubo una hamburguesa Melocotón y papas Melo’s.",
      alt: "Una hamburguesa envuelta en papel de Melo’s comparte mesa con una bebida y una canasta de papas."
    },
    {
      id: "De2jh4Ckdin",
      fecha: "2026-10-23",
      sede: "cdmx",
      tipo: "Carrusel",
      autor: "melos.vegan",
      titulo: "¡Vamos a Melo’s!",
      texto: "Este fue el cartel con el que invitamos a la familia Melo’s a la apertura en la Roma. Hasta la gallina se apuntó.",
      alt: "Cartel naranja con la frase «vamos a Melo’s» repetida, una gallina con vaso, una banderilla y manos brindando."
    }
  ];

  window.melosInstagram = {
    perfil: "https://www.instagram.com/melos.vegan/",
    revisado: "2026-12-02",
    publicaciones: publicaciones.map(publicacion => ({
      ...publicacion,
      foto: new URL(publicacion.id + ".webp", carpeta).href,
      url: "https://www.instagram.com/p/" + publicacion.id + "/"
    }))
  };
})();
