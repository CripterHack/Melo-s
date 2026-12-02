/* Las propuestas comparten sucursales y carta. Precios y horarios de CDMX según el menú de Canva, v48. */
(() => {
  "use strict";

  const storageKey = "melos.ciudad.v1";
  const assets = new URL("../assets/", document.currentScript.src);
  const tolucaPhotos = new URL("./toluca/", document.currentScript.src);
  const menuUrl = "https://www.canva.com/design/DAHZbkPM8tQ/40b_9G0ukKI1S8_QPehpIQ/view";
  const cities = {
    toluca: {
      key: "toluca",
      name: "Toluca",
      address: "Eduardo González y Pichardo 1213, Morelos Segunda Sección, Toluca de Lerdo.",
      // City centres for approximate selection. Map directions use the full street address.
      centre: [19.2826, -99.6557],
      radiusKm: 20
    },
    cdmx: {
      key: "cdmx",
      name: "CDMX",
      address: "Zacatecas 117, Roma Norte, Cuauhtémoc, Ciudad de México.",
      centre: [19.4151, -99.1616],
      radiusKm: 22
    }
  };

  function dish(name, description, price, image, recommended = false) {
    return {name, description, price, image, recommended};
  }

  const menuCDMX = [
    {
      name: "Meloburgers",
      note: "El combo incluye 150 g de papas y una chaparrita.",
      dishes: [
        dish("Clásica", "Carne vegetal, queso, cebolla caramelizada, jitomate, lechuga, mostaza y mayonesa con chipotle.", "Sola $149 · Combo $209", "clasica", true),
        dish("Melocotón", "Poio frito con salsa agridulce de melocotón, un toque picante, mayonesa y lechuga.", "Sola $159 · Combo $219", "melocoton", true),
        dish("BBQ", "Poio frito, aros de cebolla, tocino vegetal, queso, lechuga, mayonesa y BBQ.", "Sola $169 · Combo $229", "bbq", true),
        dish("Big Melo", "Doble carne vegetal y doble queso con cebolla caramelizada, jitomate, lechuga, mostaza y mayonesa con chipotle.", "Sola $179 · Combo $239", "big-melo")
      ]
    },
    {
      name: "Snacks",
      dishes: [
        dish("Papas sencillas", "Lemon pepper. Chicas de 150 g o medianas de 200 g.", "Chicas $69 · Medianas $79"),
        dish("Papas búfalo", "Papas con salsa búfalo y queso derretido.", "$119"),
        dish("Papas Melo’s", "Papas con carne vegetal, queso, chiles en vinagre, cebolla caramelizada y mayonesa con chipotle.", "$169"),
        dish("Sándwich", "Jamón de trigo y soya, verduras, queso amarillo y mayonesa chipotle. Agrega poio asado por $45.", "Solo $90 · Combo $160"),
        dish("Banderilla", "Con salchicha de 57 g por pieza.", "Una $55 · Orden de tres $130"),
        dish("Alitas de coliflor", "Búfalo, BBQ o melocotón con zanahorias y ranch.", "$120"),
        dish("Alitas de poio", "Búfalo, BBQ o melocotón con zanahorias y ranch.", "$145")
      ]
    },
    {
      name: "Combos",
      dishes: [
        dish("Meloparty", "Seis mini banderillas, alitas de coliflor o de poio y papas búfalo.", "Coliflor $280 · Poio $310", "meloparty", true),
        dish("Minimelos", "Tres mini meloburgers, alitas de poio, cuatro mini banderillas y papas Melo’s mini. Este combo tarda un poquito más.", "$340", null, true),
        dish("Paquete especial", "Meloburger clásica, una banderilla y una galleta.", "$210")
      ]
    },
    {
      name: "Bebidas",
      dishes: [
        dish("Chaparritas", "255 ml.", "$35", "chaparrita"),
        dish("Alma Quieta", "355 ml.", "$80"),
        dish("Kombucha", "473 ml.", "$80"),
        dish("Piñada", "260 ml.", "$70"),
        dish("Malteada", "Chocolate y matcha · 260 ml.", "$120")
      ]
    },
    {
      name: "Postres",
      dishes: [
        dish("Galleta", "71 g.", "$45", "galleta"),
        dish("Helado", "Un cono sencillo de 70 g o doble de 140 g.", "Sencillo $65 · Doble $90", "helado")
      ]
    }
  ];

  // Published in Melo’s Toluca Instagram posts and the Escaparate! Toluca feature.
  const tolucaDishes = [
    dish("Banderillas Flaming Hot", "Las banderillas picantes que la comunidad pidió para Toluca.", "", "banderillas"),
    dish("Meloburger clásica", "Carne vegetal, queso, cebolla caramelizada y mayonesa con chipotle.", "", "clasica"),
    dish("Papas Melo’s", "Con carne vegetal, cebolla caramelizada y mayonesa con chipotle.", "", "papas"),
    dish("Meloparty", "Una canasta de snacks para compartir.", "", "meloparty")
  ];

  const all = selector => Array.from(document.querySelectorAll(selector));
  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
  }

  function link(label, url, className) {
    const item = node("a", className, label);
    item.href = url;
    return item;
  }

  function renderCard(item, imageBase) {
    const card = node("article", "dish-card");
    if (item.image) {
      const image = node("img", "dish-photo");
      image.src = new URL(item.image + ".webp", imageBase).href;
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      card.append(image);
    }
    const info = node("div", "dish-info");
    info.append(node("h3", "", item.name), node("p", "dish-description", item.description));
    if (item.price) info.append(node("p", "dish-price", item.price));
    if (item.recommended) info.append(node("p", "dish-pick", "★ Recomendación Melosa"));
    const pedido = link("Preparar recado", "#contacto", "dish-message");
    pedido.dataset.consulta = "entrega";
    pedido.dataset.platillo = item.name;
    pedido.setAttribute("aria-label", "Preparar recado para " + item.name);
    card.append(info, pedido);
    return card;
  }

  function contactLink(label, intent) {
    const action = link(label, "#contacto", "visit-link");
    action.addEventListener("click", () => {
      document.querySelector("[data-contact] form")?.dispatchEvent(new CustomEvent("melos:consulta", {detail: intent}));
    });
    return action;
  }

  function renderMenu(mount, city) {
    const grid = node("div", "menu-grid");
    grid.id = "platillos-" + city.key;
    if (city === cities.toluca) {
      grid.append(...tolucaDishes.map(item => renderCard(item, tolucaPhotos)));
      const note = node("p", "menu-note", "Pregunta por la carta de hoy, disponibilidad y precios de Toluca.");
      const credit = node("p", "menu-note");
      credit.append("Fotos de Toluca · ", link("Juan José Pérez para Escaparate!", "https://miescaparate.com.mx/snacks-veganos-melos-vegan/"), " y ", link("Melo’s", "https://www.instagram.com/p/Df8A3iStiYL/"), ".");
      mount.replaceChildren(grid, note, contactLink("Preguntar por la carta", "carta"), credit);
      return;
    }

    const tabs = node("div", "menu-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Categoría del menú");
    const note = node("p", "menu-note");
    const announce = node("p", "melos-sr-only");
    announce.setAttribute("role", "status");
    function select(category, notify) {
      for (const button of tabs.children) {
        button.setAttribute("aria-pressed", String(button.textContent === category.name));
      }
      grid.replaceChildren(...category.dishes.map(item => renderCard(item, new URL("producto/", assets))));
      note.textContent = [category.note, "Precios en MXN con IVA incluido."].filter(Boolean).join(" ");
      if (notify) announce.textContent = category.name + ", " + category.dishes.length + " opciones.";
    }
    for (const category of menuCDMX) {
      const button = node("button", "", category.name);
      button.type = "button";
      button.setAttribute("aria-controls", grid.id);
      button.addEventListener("click", () => select(category, true));
      tabs.append(button);
    }
    select(menuCDMX[0], false);
    mount.replaceChildren(tabs, note, grid, link("Ver la carta completa en Canva", menuUrl, "visit-link"), announce);
  }

  function renderVisit(mount, city) {
    const address = node("address", "visit-address", city.address);
    const hours = node("div", "visit-hours");
    if (city === cities.cdmx) {
      const times = node("dl", "visit-times");
      for (const [days, time] of [
        ["Lunes", "Cerrado"], ["Martes a jueves", "1–8"], ["Viernes y sábado", "1–9:30"], ["Domingo", "1–8"]
      ]) times.append(node("dt", "", days), node("dd", "", time));
      hours.append(node("h3", "", "Horario"), times, node("p", "", "Los últimos 20 minutos, sólo para llevar."));
    } else {
      hours.append(contactLink("Consultar el horario de hoy", "visita"));
    }
    const mapURL = new URL("https://www.google.com/maps/search/");
    mapURL.searchParams.set("api", "1");
    mapURL.searchParams.set("query", "Melo's Vegan " + city.address + " México");
    mount.replaceChildren(address, link("Cómo llegar", mapURL.href, "visit-link"), hours);
  }

  let attempt = 0;
  let locating = false;
  function report(message, pending = false) {
    locating = pending;
    for (const status of all("[data-location-status]")) status.textContent = message;
    for (const button of all("[data-locate]")) button.setAttribute("aria-disabled", String(pending));
  }

  function focusInView(target, section) {
    if (!target) return;
    if (!target.matches("button, a, input, select, textarea, [tabindex]")) target.tabIndex = -1;
    target.focus({preventScroll: true});
    (section || target).scrollIntoView({block: section ? "start" : "nearest", inline: "nearest", behavior: "instant"});
  }

  function branchFragment() {
    try {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target?.closest("[data-branch-content]")) return target;
    } catch { /* Un fragmento inválido conserva la entrada habitual. */ }
  }

  function readCity() {
    try { return localStorage.getItem(storageKey); } catch { /* Storage is optional. */ }
  }

  function showCity(city, source) {
    if (!city) return;
    ++attempt;
    report("");
    for (const mount of all("[data-menu]")) renderMenu(mount, city);
    for (const mount of all("[data-visit]")) renderVisit(mount, city);
    const dishNames = city === cities.cdmx
      ? menuCDMX.flatMap(category => category.dishes.map(item => item.name))
      : tolucaDishes.map(item => item.name);
    for (const mount of all("[data-contact]")) window.melosMensaje(mount, city, dishNames);
    for (const label of all("[data-city-name]")) label.textContent = city.name;
    for (const gate of all("[data-city-gate]")) gate.hidden = true;
    document.documentElement.dataset.city = city.key;
    for (const panel of all("[data-branch-content]")) panel.hidden = false;
    try { localStorage.setItem(storageKey, city.key); } catch { /* Private browsing. */ }
    if (source !== "guardada") {
      const section = branchFragment();
      if (section) {
        focusInView(section.querySelector("h1, h2") || section, section);
      } else {
        focusInView(document.querySelector("[data-branch-content] h1, [data-branch-content] [data-branch-title]") ||
          document.querySelector("[data-change-city]"));
      }
    }
    document.dispatchEvent(new CustomEvent("melos:ciudad", {detail: {city: city.key, source}}));
  }

  function showGate() {
    ++attempt;
    report("");
    delete document.documentElement.dataset.city;
    for (const panel of all("[data-branch-content]")) panel.hidden = true;
    for (const gate of all("[data-city-gate]")) gate.hidden = false;
  }

  function chooseAgain() {
    try { localStorage.removeItem(storageKey); } catch { /* Manual selection remains available. */ }
    showGate();
    if (location.hash) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch { /* file:// preview */ }
    }
    focusInView(document.querySelector("[data-city-gate] [data-choose-city]"));
  }

  function distanceKm(a, b) {
    const rad = degrees => degrees * Math.PI / 180;
    const halfLat = rad(b[0] - a[0]) / 2;
    const halfLon = rad(b[1] - a[1]) / 2;
    const h = Math.sin(halfLat) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(halfLon) ** 2;
    return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
  }

  function nearbyCity({latitude, longitude, accuracy}) {
    if (![latitude, longitude, accuracy].every(Number.isFinite) || accuracy < 0 || accuracy > 10000) return;
    const matches = Object.values(cities).filter(city =>
      distanceKm(city.centre, [latitude, longitude]) + accuracy / 1000 <= city.radiusKm
    );
    if (matches.length === 1) return matches[0];
  }

  function locate() {
    if (locating) return;
    const request = ++attempt;
    if (!navigator.geolocation) {
      report("Este navegador no ofrece ubicación. Elige tu ciudad.");
      return;
    }
    report("Buscando tu sucursal cercana…", true);
    const onError = error => {
      if (request !== attempt) return;
      report(error.code === 1 ? "El acceso a tu ubicación está desactivado. Elige tu ciudad." : "No pudimos ubicarte. Elige tu ciudad.");
    };
    try {
      navigator.geolocation.getCurrentPosition(position => {
        if (request !== attempt) return;
        const city = nearbyCity(position.coords);
        if (city) showCity(city, "ubicacion");
        else report("No pudimos identificar una sucursal cercana. Elige tu ciudad.");
      }, onError, {enableHighAccuracy: false, timeout: 7000, maximumAge: 300000});
    } catch {
      onError({code: 2});
    }
  }

  for (const button of all("[data-choose-city]")) button.addEventListener("click", () => showCity(cities[button.dataset.chooseCity], "manual"));
  for (const button of all("[data-change-city]")) button.addEventListener("click", chooseAgain);
  for (const button of all("[data-locate]")) button.addEventListener("click", locate);
  for (const status of all("[data-location-status]")) status.setAttribute("role", "status");
  for (const button of all("[data-choose-city], [data-locate]")) button.disabled = false;

  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    const stored = readCity();
    if (stored === document.documentElement.dataset.city || stored === undefined) return;
    if (Object.hasOwn(cities, stored)) showCity(cities[stored], "guardada");
    else showGate();
  });

  // Si la visita empezó en la presentación, la tarjeta también sirve de punto de regreso.
  const returnLink = document.querySelector("[data-gallery-return]");
  if (returnLink && document.referrer) {
    const presentation = new URL("../../", document.currentScript.src);
    const from = new URL(document.referrer);
    if (from.origin === presentation.origin &&
        [presentation.pathname, presentation.pathname + "index.html"].includes(from.pathname)) {
      presentation.hash = returnLink.hash;
      returnLink.href = presentation.href;
    }
  }

  const stored = readCity();
  if (Object.hasOwn(cities, stored)) {
    showCity(cities[stored], "guardada");
  } else if (navigator.permissions && navigator.geolocation) {
    const idleAtStart = attempt;
    navigator.permissions.query({name: "geolocation"}).then(permission => {
      if (attempt === idleAtStart && permission.state === "granted") locate();
    }).catch(() => { /* The location button works without the Permissions API. */ });
  }
})();
