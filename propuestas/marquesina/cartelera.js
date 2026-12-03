// La carta compartida aporta las fotos y descripciones vigentes de Toluca.
(() => {
  const cartelera = document.querySelector(".cartelera");
  const laminas = [...cartelera.querySelectorAll(".lamina")];
  const radios = [...cartelera.querySelectorAll('.franja input')];
  const muestrasCDMX = laminas.map(lamina => lamina.cloneNode(true));
  const nombresCDMX = radios.map(radio => radio.nextElementSibling.textContent);

  let ciudadMostrada = "CDMX";

  const marco = cartelera.querySelector(".marco");
  const movimiento = window.matchMedia("(prefers-reduced-motion: no-preference)");
  function transicion() {
    if (!movimiento.matches || document.hidden) return;
    const bounds = marco.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight) return;
    marco.removeAttribute("data-proyeccion");
    // Repetir la misma entrada decorativa en cada cambio de cartel, incluso con teclado.
    void marco.offsetWidth;
    marco.setAttribute("data-proyeccion", "");
  }
  for (const radio of radios) radio.addEventListener("change", transicion);
  marco.addEventListener("animationend", event => {
    if (event.animationName === "proyeccion-entrada") marco.removeAttribute("data-proyeccion");
  });
  movimiento.addEventListener("change", () => marco.removeAttribute("data-proyeccion"));

  function actualizar() {
    const enToluca = document.documentElement.dataset.city === "toluca";
    const procedencia = enToluca ? "Toluca" : "CDMX";
    if (procedencia === ciudadMostrada) return;
    ciudadMostrada = procedencia;
    cartelera.setAttribute("aria-label", "Productos destacados de " + procedencia);
    laminas.forEach((lamina, indice) => {
      const original = muestrasCDMX[indice];
      const imagen = enToluca && document.querySelector(
        `[data-menu] .dish-photo[src$="/${lamina.dataset.tolucaFoto}.webp"]`
      );
      const tarjeta = imagen && imagen.closest("article");
      lamina.replaceChildren(...[...original.children].map(hijo => hijo.cloneNode(true)));
      const nombre = tarjeta ? lamina.dataset.tolucaNombre : nombresCDMX[indice];
      radios[indice].nextElementSibling.textContent = nombre;
      if (!tarjeta) return;
      lamina.querySelector(".origen").textContent = "En Melo’s Toluca";
      const titulo = lamina.querySelector("h2");
      titulo.replaceChildren(nombre, titulo.lastElementChild);
      lamina.querySelector(".sabor").textContent = tarjeta.querySelector(".dish-description").textContent;
      const foto = lamina.querySelector(".fotografia img");
      foto.src = imagen.src;
      foto.alt = "";
      foto.width = 640;
      foto.height = 427;
    });
    radios[0].checked = true;
    transicion();
  }

  document.addEventListener("melos:ciudad", actualizar);
  document.querySelector("[data-change-city]").addEventListener("click", actualizar);
  if (document.documentElement.dataset.city === "toluca") actualizar();
})();
