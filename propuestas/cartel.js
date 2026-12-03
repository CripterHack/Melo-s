(() => {
  "use strict";

  const selections = {
    cdmx: [
      ["Big Melo", "./assets/producto/big-melo.webp"],
      ["Meloparty", "./assets/producto/meloparty.webp"],
      ["Galleta", "./assets/producto/galleta.webp"]
    ],
    toluca: [
      ["Meloburger clásica", "./compartido/toluca/clasica.webp"],
      ["Papas Melo’s", "./compartido/toluca/papas.webp"],
      ["Meloparty", "./compartido/toluca/meloparty.webp"]
    ]
  };

  const choices = document.querySelector("[data-antojos]");
  const image = document.querySelector("[data-foto-antojo]");
  const caption = document.querySelector("[data-nombre-antojo]");
  const prepareLink = document.querySelector("[data-preparar]");

  function showChoice(radio) {
    image.src = radio.dataset.photo;
    caption.textContent = radio.value;
  }

  function loadCity(city) {
    if (!selections[city]) return;
    const labels = selections[city].map(([name, photo], index) => {
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "antojo";
      radio.value = name;
      radio.dataset.photo = photo;
      radio.checked = index === 0;
      if (radio.checked) showChoice(radio);
      const label = document.createElement("label");
      label.append(radio, name);
      return label;
    });
    choices.replaceChildren(...labels);
  }

  choices.addEventListener("change", event => showChoice(event.target));
  document.addEventListener("melos:ciudad", event => loadCity(event.detail.city));
  prepareLink.addEventListener("click", event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const choice = choices.querySelector("input:checked");
    const form = document.querySelector("[data-contact] form");
    if (!choice || !form) return;
    form.dispatchEvent(new CustomEvent("melos:consulta", {
      detail: { intent: "entrega", dish: choice.value }
    }));
    requestAnimationFrame(() => form.querySelector("textarea").focus());
  });

  // Los planos del póster acompañan la mirada, sin afectar al texto ni a los controles.
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  for (const poster of document.querySelectorAll('.ct-poster')) {
    let frame = 0;
    let point;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      poster.style.removeProperty('--ct-x');
      poster.style.removeProperty('--ct-y');
    };
    poster.addEventListener('pointermove', event => {
      if (!motion.matches || !['mouse', 'pen'].includes(event.pointerType)) return;
      point = {x: event.clientX, y: event.clientY};
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = poster.getBoundingClientRect();
        poster.style.setProperty('--ct-x', Math.max(-8, Math.min(8, (point.x - rect.left - rect.width / 2) / rect.width * 16)) + 'px');
        poster.style.setProperty('--ct-y', Math.max(-5, Math.min(5, (point.y - rect.top - rect.height / 2) / rect.height * 10)) + 'px');
      });
    }, {passive: true});
    poster.addEventListener('pointerleave', reset);
    motion.addEventListener('change', reset);
  }

  loadCity(document.documentElement.dataset.city);
})();
