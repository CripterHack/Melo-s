(() => {
  "use strict";

  const assets = new URL("../assets/", document.currentScript.src);
  const coleccion = [
    {nombre: "Vaca con banderilla", imagen: "vaca", ancho: 180},
    {nombre: "Gallina con vaso", imagen: "gallina", ancho: 232},
    {nombre: "Carita feliz", imagen: "carita", ancho: 252},
    {nombre: "Burger corazón", imagen: "corazon", ancho: 252, alto: 250}
  ];

  function ilustracion(figura) {
    const imagen = new Image(figura.ancho, figura.alto || 252);
    imagen.src = new URL("juego/" + figura.imagen + ".webp", assets).href;
    imagen.alt = "";
    imagen.dataset.meloGesture = figura.imagen;
    imagen.loading = "lazy";
    imagen.decoding = "async";
    return imagen;
  }

  function barajar(figuras) {
    const cartas = [...figuras, ...figuras];
    for (let i = cartas.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
    }
    return cartas;
  }

  function montar(mesa, numero) {
    mesa.dataset.edicion = document.querySelector("#galeria[data-edicion]")?.dataset.edicion || "cartel";
    mesa.innerHTML = `
      <fieldset class="memoria-nivel">
        <legend>Elige tu partida</legend>
        <div class="memoria-opciones">
          <label><input type="radio" name="memoria-nivel-${numero}" value="3" checked><span>3 parejas</span></label>
          <label><input type="radio" name="memoria-nivel-${numero}" value="4"><span>4 parejas</span></label>
        </div>
      </fieldset>
      <ul class="memoria-muestras" aria-label="Figuras del memorama"></ul>
      <div class="memoria-cartas" role="group" aria-label="Cartas del memorama" hidden></div>
      <p class="memoria-estado" role="status" aria-atomic="true"></p>
      <div class="memoria-pie">
        <button class="memoria-accion" type="button">Barajar y jugar</button>
        <span class="memoria-cuenta" hidden></span>
      </div>
      <div class="memoria-final" hidden>
        <p>Si pudieras sumar un animal a las calcas de Melo’s, ¿cuál sería?</p>
        <a href="https://ig.me/m/melos.vegan">Proponer un animal por Instagram</a>
      </div>`;
    const nivel = mesa.querySelector(".memoria-nivel");
    const muestras = mesa.querySelector(".memoria-muestras");
    const tablero = mesa.querySelector(".memoria-cartas");
    const estado = mesa.querySelector(".memoria-estado");
    const accion = mesa.querySelector(".memoria-accion");
    const cuenta = mesa.querySelector(".memoria-cuenta");
    const final = mesa.querySelector(".memoria-final");

    let figuras = [];
    let mazo = [];
    let turno = [];
    const parejas = new Set();

    function preparar(anunciar = false) {
      const cantidad = nivel.querySelector(":checked").value;
      figuras = coleccion.slice(0, Number(cantidad));
      mesa.dataset.parejas = cantidad;
      mazo = [];
      turno = [];
      parejas.clear();
      muestras.replaceChildren(...figuras.map(figura => {
        const muestra = document.createElement("li");
        muestra.dataset.figura = figura.imagen;
        const etiqueta = document.createElement("span");
        etiqueta.textContent = figura.nombre;
        muestra.append(ilustracion(figura), etiqueta);
        return muestra;
      }));
      muestras.hidden = false;
      tablero.hidden = true;
      tablero.replaceChildren();
      cuenta.hidden = true;
      final.hidden = true;
      accion.textContent = "Barajar y jugar";
      estado.textContent = anunciar ? "Elegiste " + figuras.length + " parejas. Baraja las cartas para jugar." : "";
    }

    function pintar(indice) {
      const carta = tablero.children[indice];
      const figura = mazo[indice];
      const encontrada = parejas.has(figura);
      const visible = encontrada || turno.includes(indice);
      const numero = indice + 1;
      const etiqueta = "Carta " + numero + ", ";
      carta.setAttribute("aria-label", etiqueta + (visible ? figura.nombre : "tapada") + (encontrada ? ", pareja encontrada" : ""));
      carta.setAttribute("aria-disabled", String(encontrada || (visible && turno.length === 1)));
      carta.tabIndex = encontrada ? -1 : 0;
      carta.classList.toggle("memoria-vista", visible);
      carta.classList.toggle("memoria-pareja", encontrada);
    }

    function voltear(indice) {
      const figura = mazo[indice];
      if (parejas.has(figura) || (turno.length === 1 && turno[0] === indice)) return;
      // Las cartas distintas quedan a la vista hasta que la persona elige otra.
      if (turno.length === 2) {
        const anteriores = turno;
        turno = [];
        anteriores.forEach(pintar);
      }
      turno.push(indice);
      turno.forEach(pintar);
      if (turno.length === 1) {
        estado.textContent = figura.nombre + ". Busca su pareja.";
        return;
      }
      if (mazo[turno[0]] !== figura) {
        estado.textContent = mazo[turno[0]].nombre + " y " + figura.nombre.toLowerCase() + ". Son distintas. Elige una carta para volver a intentar.";
        return;
      }
      parejas.add(figura);
      turno.forEach(pintar);
      const completado = parejas.size === figuras.length;
      const celebrantes = completado
        ? Array.from(tablero.querySelectorAll(".memoria-pareja img"))
        : turno.map(posicion => tablero.children[posicion].querySelector("img"));
      mesa.dispatchEvent(new CustomEvent("melos:pareja", {
        bubbles: true, detail: {figuras: celebrantes, completado, pareja: figura.imagen}
      }));
      turno = [];
      cuenta.textContent = "Parejas " + parejas.size + " de " + figuras.length;
      if (completado) {
        estado.textContent = "¡La familia está completa! Encontraste las " + (figuras.length === 3 ? "tres" : "cuatro") + " parejas.";
        accion.textContent = "Volver a jugar";
        final.hidden = false;
      } else {
        estado.textContent = "¡Ahí está su pareja! Llevas " + parejas.size + " de " + figuras.length + ".";
      }
    }

    function empezar() {
      mesa.dispatchEvent(new CustomEvent("melos:partida", {bubbles: true}));
      mazo = barajar(figuras);
      turno = [];
      parejas.clear();
      muestras.hidden = true;
      final.hidden = true;
      tablero.hidden = false;
      tablero.replaceChildren();
      mazo.forEach((figura, indice) => {
        const carta = document.createElement("button");
        carta.type = "button";
        carta.className = "memoria-carta";
        carta.dataset.figura = figura.imagen;
        const posicion = document.createElement("span");
        posicion.className = "memoria-posicion";
        posicion.textContent = String(indice + 1);
        const dorso = document.createElement("span");
        dorso.className = "memoria-dorso";
        const cara = document.createElement("span");
        cara.className = "memoria-cara";
        cara.setAttribute("aria-hidden", "true");
        const nombre = document.createElement("span");
        nombre.textContent = figura.nombre;
        cara.append(ilustracion(figura), nombre);
        carta.append(posicion, dorso, cara);
        carta.addEventListener("click", () => voltear(indice));
        tablero.append(carta);
        pintar(indice);
      });
      cuenta.hidden = false;
      cuenta.textContent = "Parejas 0 de " + figuras.length;
      accion.textContent = "Barajar de nuevo";
      estado.textContent = "Voltea dos cartas para encontrar una pareja.";
      tablero.firstElementChild.focus({preventScroll: true});
      tablero.firstElementChild.scrollIntoView({block: "nearest", inline: "nearest"});
    }

    nivel.addEventListener("change", () => preparar(true));
    accion.addEventListener("click", empezar);
    preparar();
  }

  document.querySelectorAll("[data-juego-melos]").forEach(montar);
})();
