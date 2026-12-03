/* Un estudio de postales local: la foto se decodifica y compone en el navegador. */
(() => {
  "use strict";

  const ASSETS = new URL("../assets/", document.currentScript.src);
  const WIDTH = 1080;
  const HEIGHT = 1920;
  const HANDLE = "@melos.vegan";
  const PHOTO_LIMIT = 20 * 1024 * 1024;
  const themes = {
    cartel: { name: "El cartel", bg: "#fb5e54", paper: "#fff8e6", ink: "#35251f", accent: "#feca05", pattern: "poster" },
    barrio: { name: "De barrio", bg: "#a5e2f1", paper: "#fffef8", ink: "#163c31", accent: "#fb8071", pattern: "postcard", box: [118, 480, 844, 900] },
    calcas: { name: "Las calcas", bg: "#ffe38c", paper: "#fffef8", ink: "#35251f", accent: "#fb5e54", pattern: "dots" },
    picnic: { name: "El picnic", bg: "#feca05", paper: "#fff9e6", ink: "#43251d", accent: "#fb8271", pattern: "gingham", box: [86, 490, 908, 915] },
    pliegos: { name: "El pliego", bg: "#ffc4ab", paper: "#fff7e6", ink: "#372019", accent: "#972f2c", pattern: "fold", box: [110, 470, 860, 930] },
    sesion: { name: "La sesión", bg: "#142c25", paper: "#142c25", ink: "#fff8e6", accent: "#f7d697", pattern: "spotlight", box: [88, 570, 904, 744], white: true },
    marquesina: { name: "La marquesina", bg: "#7c282d", paper: "#7c282d", ink: "#fff8e6", accent: "#ffc77d", pattern: "lights", white: true },
    mostrador: { name: "El mostrador", bg: "#e8eee3", paper: "#fffef8", ink: "#163c31", accent: "#feca05", pattern: "tiles", box: [114, 490, 852, 760] }
  };
  const stickers = [
    { key: "vaca", label: "Vaca con banderilla", path: "figuras/vaca-con-banderilla.png" },
    { key: "gallina", label: "Gallina con vaso", path: "figuras/gallina-con-vaso.png" },
    { key: "carita", label: "Carita feliz", path: "menu/carita.webp" },
    { key: "corazon", label: "Hamburguesa corazón", path: "menu/hamburguesa-corazon.webp" }
  ];

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });
  }

  function fitImage(ctx, image, x, y, w, h) {
    const scale = Math.min(w / image.naturalWidth, h / image.naturalHeight);
    const iw = image.naturalWidth * scale;
    const ih = image.naturalHeight * scale;
    ctx.drawImage(image, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  }

  function cover(ctx, image, x, y, w, h, zoom = 1, horizontal = 0, vertical = 0) {
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight) * zoom;
    const iw = image.naturalWidth * scale;
    const ih = image.naturalHeight * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(image, x + (w - iw) * (horizontal + 1) / 2,
      y + (h - ih) * (vertical + 1) / 2, iw, ih);
    ctx.restore();
  }

  function background(ctx, theme, texture) {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (texture) cover(ctx, texture, 0, 0, WIDTH, HEIGHT);
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.fillStyle = theme.accent;
    ctx.lineWidth = 6;
    ctx.globalAlpha = .3;
    switch (theme.pattern) {
      case "poster":
        ctx.beginPath();
        ctx.arc(WIDTH, 130, 380, 0, Math.PI * 2);
        ctx.arc(20, HEIGHT - 90, 380, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "postcard":
        ctx.strokeRect(34, 34, WIDTH - 68, HEIGHT - 68);
        for (let i = 0; i < 14; ++i) ctx.fillRect(45 + i * 72, 45, 36, 20);
        for (let i = 0; i < 14; ++i) ctx.fillRect(45 + i * 72, HEIGHT - 65, 36, 20);
        break;
      case "dots":
        for (let y = 50; y < HEIGHT; y += 110)
          for (let x = 45; x < WIDTH; x += 110) {
            ctx.beginPath();
            ctx.arc(x, y, 17, 0, Math.PI * 2);
            ctx.fill();
          }
        break;
      case "gingham":
        for (let x = 0; x < WIDTH; x += 160) ctx.fillRect(x, 0, 80, HEIGHT);
        for (let y = 0; y < HEIGHT; y += 160) ctx.fillRect(0, y, WIDTH, 80);
        break;
      case "fold":
        ctx.fillRect(WIDTH / 2 - 14, 0, 28, HEIGHT);
        ctx.strokeRect(34, 34, WIDTH - 68, HEIGHT - 68);
        break;
      case "spotlight": {
        const light = ctx.createRadialGradient(540, 650, 80, 540, 850, 1180);
        light.addColorStop(0, theme.accent);
        light.addColorStop(1, theme.bg);
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        break;
      }
      case "lights":
        ctx.globalAlpha = 1;
        for (let y = 40; y < HEIGHT; y += 85) {
          for (const x of [36, WIDTH - 36]) {
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        break;
      case "tiles":
        for (let x = 0; x < WIDTH; x += 135) ctx.fillRect(x, 0, 4, HEIGHT);
        for (let y = 0; y < HEIGHT; y += 135) ctx.fillRect(0, y, WIDTH, 4);
        break;
    }
    ctx.restore();
  }

  function drawText(ctx, text, x, y, font, color) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }

  function drawFrame(ctx, theme, art, photo, crop, city, selected) {
    background(ctx, theme, art.background);

    // Fondos sólidos para mantener la firma y el texto legibles sobre todas las texturas.
    ctx.fillStyle = theme.paper;
    ctx.fillRect(86, 216, 908, 202);
    ctx.fillRect(86, 1484, 908, 214);

    const logo = theme.white ? art.logoWhite : art.logoInk;
    if (logo) fitImage(ctx, logo, 288, 226, 504, 140);
    drawText(ctx, "¡Qué rico verte!", 540, 390, "48px 'Young Serif', Georgia, serif", theme.ink);

    const [x, y, w, h] = theme.box || [86, 442, 908, 1018];
    const frame = { x, y, w, h };

    // La postal, el fotograma y la comanda tienen encuadres deliberadamente distintos.
    if (theme.pattern === "spotlight") {
      ctx.fillStyle = theme.paper;
      ctx.fillRect(58, 474, 964, 954);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(58, 474, 964, 954);
      ctx.fillStyle = theme.accent;
      for (let u = 89; u < 990; u += 76) {
        ctx.fillRect(u, 497, 40, 27);
        ctx.fillRect(u, 1374, 40, 27);
      }
    }
    if (theme.pattern === "tiles") {
      ctx.fillStyle = theme.paper;
      ctx.fillRect(86, 442, 908, 1018);
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(86, 442, 908, 1018);
      ctx.save();
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.moveTo(114, 1294);
      ctx.lineTo(966, 1294);
      ctx.stroke();
      ctx.restore();
      drawText(ctx, "Mi visita", 540, 1370, "44px Outfit, sans-serif", theme.ink);
    }
    if (theme.pattern === "postcard" || theme.pattern === "fold" || theme.pattern === "gingham") {
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(108, 1430);
      ctx.lineTo(972, 1430);
      ctx.moveTo(108, 1448);
      ctx.lineTo(972, 1448);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(WIDTH / 2, frame.y + frame.h / 2);
    if (theme.pattern === "postcard") ctx.rotate(-.022);
    if (theme.pattern === "dots") ctx.rotate(.018);
    ctx.translate(-WIDTH / 2, -(frame.y + frame.h / 2));
    ctx.fillStyle = theme.paper;
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 4;
    ctx.fillRect(frame.x, frame.y, frame.w, frame.h);
    ctx.strokeRect(frame.x, frame.y, frame.w, frame.h);
    const inside = { x: frame.x + 24, y: frame.y + 24, w: frame.w - 48, h: frame.h - 48 };
    if (photo) {
      cover(ctx, photo, inside.x, inside.y, inside.w, inside.h, crop.zoom, crop.x, crop.y);
    } else {
      ctx.fillStyle = theme.bg;
      ctx.fillRect(inside.x, inside.y, inside.w, inside.h);
      ctx.fillStyle = theme.paper;
      ctx.beginPath();
      const mid = inside.y + inside.h / 2;
      ctx.arc(540, mid, Math.min(285, inside.h * .38, inside.w * .36), 0, Math.PI * 2);
      ctx.fill();
      drawText(ctx, "Aquí se come rico.", 540, mid - 29, "52px 'Young Serif', Georgia, serif", theme.ink);
      drawText(ctx, "Comida 100 % vegetal", 540, mid + 46, "500 34px Outfit, sans-serif", theme.ink);
    }
    ctx.restore();

    drawText(ctx, city || "Melo’s", 540, 1542, "44px 'Young Serif', Georgia, serif", theme.ink);
    drawText(ctx, HANDLE, 540, 1635, "700 54px Outfit, sans-serif", theme.ink);
    const corners = [[x - 52, y + 18], [x + w - 154, y + h - 320], [x + w - 179, y - 28], [x - 48, y + h - 262]];
    stickers.forEach((sticker, i) => {
      if (selected.includes(sticker.key) && art[sticker.key]) {
        const [x, y] = corners[i];
        fitImage(ctx, art[sticker.key], x, y, 205, 255);
      }
    });
  }

  function getTheme(mount) {
    const slug = mount.dataset.storyTheme || Object.keys(themes).find(key => {
      return location.pathname.split("/").includes(key);
    }) || "cartel";
    return themes[slug] ? slug : "cartel";
  }

  function mountEditor(mount, index) {
    const initialTheme = getTheme(mount);
    let themeKey = initialTheme;
    let theme = themes[themeKey];
    const prefix = "postal-" + index;
    function setAppearance() {
      mount.style.setProperty("--postal-acento", theme.accent);
      mount.dataset.storyLook = theme.pattern;
    }
    setAppearance();
    mount.innerHTML = `
      <details class="postal-editor">
        <summary>
          <span><strong>Crea tu story</strong><small>Decora tu recuerdo con los personajes de Melo’s.</small></span>
          <span class="postal-plus" aria-hidden="true"></span>
        </summary>
        <div class="postal-cuerpo">
          <div class="postal-vista">
            <canvas width="${WIDTH}" height="${HEIGHT}" aria-label="Vista previa de tu postal vertical" role="img" tabindex="-1"></canvas>
            <p class="postal-medida">${theme.name} · 1080 × 1920 px</p>
          </div>
          <div class="postal-control">
            <p>Elige una foto de tu visita o prepara una postal ilustrada. Tu foto se queda en este dispositivo.</p>
            <label class="postal-campo" for="${prefix}-foto">Tu foto
              <span class="postal-selector-foto">
                <span class="postal-selector-etiqueta" aria-hidden="true">Elegir foto</span>
                <span data-postal-archivo aria-hidden="true">Sin foto elegida</span>
                <input id="${prefix}-foto" type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-label="Tu foto">
              </span>
            </label>
            <button class="postal-secundario" type="button" data-postal-quitar hidden>Quitar foto</button>
            <fieldset class="postal-encuadre" disabled>
              <legend>Ajusta el encuadre</legend>
              <label class="postal-campo" for="${prefix}-zoom">Acercar
                <input id="${prefix}-zoom" name="zoom" type="range" min="100" max="240" step="5" value="100">
              </label>
              <label class="postal-campo" for="${prefix}-x">Posición horizontal
                <input id="${prefix}-x" name="x" type="range" min="-100" max="100" step="5" value="0">
              </label>
              <label class="postal-campo" for="${prefix}-y">Posición vertical
                <input id="${prefix}-y" name="y" type="range" min="-100" max="100" step="5" value="0">
              </label>
            </fieldset>
            <label class="postal-campo" for="${prefix}-marco">Marco de tu postal
              <select id="${prefix}-marco" name="marco">${Object.entries(themes).map(([key, item]) =>
                `<option value="${key}" ${key === initialTheme ? "selected" : ""}>${item.name}</option>`).join("")}</select>
            </label>
            <label class="postal-campo" for="${prefix}-sede">Sucursal
              <select id="${prefix}-sede" name="sede">
                <option value="">Sin sede</option>
                <option value="Toluca">Toluca</option>
                <option value="CDMX">CDMX</option>
              </select>
            </label>
            <fieldset class="postal-stickers">
              <legend>Personajes</legend>
              <div class="postal-opciones">
                ${stickers.map((sticker, i) => `<label>
                  <input type="checkbox" value="${sticker.key}" ${i === 0 || i === 2 ? "checked" : ""}>
                  <img alt="" width="32" height="32" data-sticker-file="${sticker.path}">
                  <span>${sticker.label}</span>
                </label>`).join("")}
              </div>
            </fieldset>
            <label class="postal-campo" for="${prefix}-formato">Formato de descarga
              <select id="${prefix}-formato">
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
              </select>
              <small>JPG es más ligero; PNG conserva la nitidez.</small>
            </label>
            <div class="postal-acciones">
              <button type="button" class="postal-primario" data-postal-descargar disabled>Descargar mi story</button>
              <button type="button" class="postal-secundario" data-postal-compartir hidden>Compartir archivo</button>
              <button type="button" class="postal-secundario" data-postal-vista>Ver vista previa</button>
            </div>
            <p class="postal-guia">Después de guardar, abre Instagram y crea una story con la imagen. Añade la mención de @melos.vegan desde Instagram para etiquetarnos.</p>
            <p class="postal-estado" role="status" aria-live="polite"></p>
          </div>
        </div>
      </details>`;

    const editor = mount.querySelector("details");
    const canvas = mount.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) { mount.replaceChildren(); return; }
    const input = mount.querySelector("input[type=file]");
    const fileLabel = mount.querySelector("[data-postal-archivo]");
    const branch = mount.querySelector("[name=sede]");
    const frame = mount.querySelector("[name=marco]");
    const measure = mount.querySelector(".postal-medida");
    const format = mount.querySelector("#" + prefix + "-formato");
    const controls = mount.querySelector(".postal-encuadre");
    const remove = mount.querySelector("[data-postal-quitar]");
    const download = mount.querySelector("[data-postal-descargar]");
    const share = mount.querySelector("[data-postal-compartir]");
    const status = mount.querySelector(".postal-estado");
    const checkboxes = Array.from(mount.querySelectorAll(".postal-opciones input"));
    const art = {};
    let photo = null;
    let loadingId = 0;
    let revision = 0;
    let ready = false;
    let branchEdited = false;
    let file = null;
    let encodeTimer;
    const backgrounds = new Map();
    const backgroundConfig = mount.dataset.storyBackgrounds?.split(/[,\s]+/) || [];
    let texturePending = false;

    const syncCity = () => {
      if (!branchEdited) {
        const city = document.documentElement.dataset.city;
        branch.value = city === "cdmx" ? "CDMX" : city === "toluca" ? "Toluca" : "";
      }
    };
    syncCity();
    document.addEventListener("melos:ciudad", () => {
      if (!branchEdited) { syncCity(); refresh(); }
    });

    function refresh() {
      if (!ready) return;
      const current = ++revision;
      clearTimeout(encodeTimer);
      const crop = {
        zoom: Number(controls.querySelector("[name=zoom]").value) / 100,
        x: Number(controls.querySelector("[name=x]").value) / 100,
        y: Number(controls.querySelector("[name=y]").value) / 100
      };
      drawFrame(ctx, theme, art, photo, crop, branch.value, checkboxes.filter(c => c.checked).map(c => c.value));
      canvas.setAttribute("aria-label", "Vista previa de tu postal de Melo’s" +
        (branch.value ? " en " + branch.value : "") + (photo ? ", con tu foto" : ", ilustrada"));
      file = null;
      download.disabled = true;
      share.disabled = true;
      if (texturePending) return;
      const mime = format.value;
      const extension = mime === "image/png" ? "png" : "jpg";
      encodeTimer = setTimeout(() => {
        canvas.toBlob(blob => {
          if (current !== revision || !blob) return;
          file = new File([blob], "mi-story-melos-" + (branch.value.toLowerCase() || themeKey) + "." + extension, { type: mime });
          download.disabled = false;
          try {
            share.hidden = typeof navigator.share !== "function" || typeof navigator.canShare !== "function" || !navigator.canShare({ files: [file] });
          } catch { share.hidden = true; }
          share.disabled = share.hidden;
        }, mime, .92);
      }, 130);
    }

    function themeBackground(key) {
      if (key === initialTheme && mount.dataset.storyBackground) {
        const url = new URL(mount.dataset.storyBackground, document.baseURI);
        return url.origin === location.origin ? url : null;
      }
      if (backgroundConfig.includes("true") || backgroundConfig.includes(key))
        return new URL("higgsfield/stories/" + key + ".webp", ASSETS);
      return null;
    }

    async function updateTheme() {
      themeKey = frame.value;
      theme = themes[themeKey];
      setAppearance();
      measure.textContent = theme.name + " · 1080 × 1920 px";
      if (!ready) return;
      const key = themeKey;
      art.background = null;
      const url = themeBackground(key);
      texturePending = !!url;
      refresh();
      if (!url) return;
      if (!backgrounds.has(key)) backgrounds.set(key, loadImage(url).catch(() => null));
      const image = await backgrounds.get(key);
      if (key !== themeKey) return;
      art.background = image;
      texturePending = false;
      refresh();
    }

    function resetCrop() {
      controls.querySelector("[name=zoom]").value = 100;
      controls.querySelector("[name=x]").value = 0;
      controls.querySelector("[name=y]").value = 0;
    }

    input.addEventListener("change", async () => {
      const chosen = input.files?.[0];
      if (!chosen) return;
      const attempt = ++loadingId;
      if (!/^image\/(jpeg|png|webp|avif)$/.test(chosen.type) || chosen.size > PHOTO_LIMIT) {
        input.value = "";
        status.textContent = "Elige una imagen JPG, PNG, WebP o AVIF de hasta 20 MB.";
        return;
      }
      const url = URL.createObjectURL(chosen);
      try {
        const image = await loadImage(url);
        if (attempt !== loadingId) return;
        if (image.naturalWidth * image.naturalHeight > 48_000_000) {
          status.textContent = "La foto es demasiado grande. Elige una imagen de hasta 48 megapíxeles.";
          input.value = "";
          return;
        }
        photo = image;
        fileLabel.textContent = chosen.name;
        controls.disabled = false;
        remove.hidden = false;
        resetCrop();
        status.textContent = "¡Foto lista! Usa los controles de encuadre para ajustarla.";
        refresh();
      } catch {
        if (attempt !== loadingId) return;
        input.value = "";
        status.textContent = "No pudimos abrir esa foto. Prueba con otra imagen.";
      } finally { URL.revokeObjectURL(url); }
    });
    remove.addEventListener("click", () => {
      ++loadingId;
      photo = null;
      input.value = "";
      fileLabel.textContent = "Sin foto elegida";
      controls.disabled = true;
      remove.hidden = true;
      resetCrop();
      status.textContent = "Foto eliminada.";
      input.focus();
      refresh();
    });
    controls.addEventListener("input", refresh);
    branch.addEventListener("change", () => { branchEdited = true; refresh(); });
    frame.addEventListener("change", updateTheme);
    mount.querySelector("[data-postal-vista]").addEventListener("click", () => {
      canvas.focus({ preventScroll: true });
      canvas.scrollIntoView({ block: "center", behavior: "instant" });
    });
    format.addEventListener("change", refresh);
    checkboxes.forEach(box => box.addEventListener("change", refresh));
    download.addEventListener("click", () => {
      if (!file) return;
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.download = file.name;
      link.href = url;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = "¡Postal lista! Puedes agregarla a tus stories.";
    });
    share.addEventListener("click", async () => {
      if (!file || !navigator.share) return;
      try { await navigator.share({ files: [file] }); }
      catch (error) {
        if (error.name !== "AbortError") status.textContent = "No fue posible compartir directamente. Puedes descargar tu postal.";
      }
    });

    editor.addEventListener("toggle", async () => {
      if (!editor.open || editor.dataset.initialized) return;
      editor.dataset.initialized = "true";
      status.textContent = "Preparando tu postal…";
      const resources = [["logoInk", new URL("marca.png", ASSETS)], ["logoWhite", new URL("marca-blanca.png", ASSETS)],
        ...stickers.map(s => [s.key, new URL(s.path, ASSETS)])];
      const fonts = document.fonts ? Promise.allSettled([
        document.fonts.load("48px 'Young Serif'"),
        document.fonts.load("700 54px Outfit")
      ]) : Promise.resolve();
      await Promise.all([fonts, ...resources.map(async ([key, url]) => {
        try { art[key] = await loadImage(url); }
        catch { /* La composición local permite prescindir de una textura o adorno. */ }
      })]);
      mount.querySelectorAll("[data-sticker-file]").forEach(img => { img.src = new URL(img.dataset.stickerFile, ASSETS); });
      ready = true;
      status.textContent = "";
      await updateTheme();
    });
  }

  document.querySelectorAll("[data-stories-editor]").forEach(mountEditor);
})();
