// Menú de configuración (engranaje), iconos SVG y selector de gama.
(function () {
  const $ = (id) => document.getElementById(id);

  // Iconos: cualquier elemento con data-icono="nombre" recibe su SVG
  const pintarIconos = (raiz = document) => {
    if (!window.ICONOS) return;
    raiz.querySelectorAll("[data-icono]").forEach((el) => {
      const svg = window.ICONOS[el.dataset.icono];
      if (svg && !el.querySelector("svg")) el.insertAdjacentHTML("afterbegin", svg);
    });
  };
  pintarIconos();

  // Volver a la pantalla principal (portada)
  const inicio = $("ir-inicio");
  if (inicio) inicio.addEventListener("click", () => location.assign(location.pathname));

  // Abrir y cerrar el panel
  const boton = $("ajustes-btn");
  const panel = $("ajustes");
  if (!boton || !panel) return;
  const abrir = (si) => {
    panel.hidden = !si;
    boton.setAttribute("aria-expanded", String(si));
  };
  boton.addEventListener("click", (e) => {
    e.stopPropagation();
    abrir(panel.hidden);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!panel.hidden && !panel.contains(e.target) && e.target !== boton && !boton.contains(e.target)) abrir(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      abrir(false);
      boton.focus();
    }
  });

  // Gama del equipo
  const marcarGama = (gama) => {
    panel.querySelectorAll("[data-gama]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.gama === gama));
    });
  };
  marcarGama((window.COMPONENTES && window.COMPONENTES.GAMA) || "alta");
  panel.querySelectorAll("[data-gama]").forEach((b) => {
    b.addEventListener("click", () => {
      if (window.aplicarGama) window.aplicarGama(b.dataset.gama);
      marcarGama(b.dataset.gama);
    });
  });
  // Las piezas de cada gama se cambian en cargador.js (modelos de Blender)
  const gamaInicial = (window.COMPONENTES && window.COMPONENTES.GAMA) || "alta";
  if (window.cambiarPiezasGama && gamaInicial !== "alta") window.cambiarPiezasGama(gamaInicial);

  const previo = window.alCambiarGama;
  window.alCambiarGama = (gama) => {
    if (previo) previo(gama);
    marcarGama(gama);
    if (window.cambiarPiezasGama) window.cambiarPiezasGama(gama);
  };

  // Voz de AUPER (por defecto prendida; se puede silenciar)
  const botonVoz = $("auper-voz");
  const pintarVoz = (activa) => {
    botonVoz.textContent = activa ? "Sí" : "No";
    botonVoz.setAttribute("aria-pressed", String(activa));
  };
  pintarVoz(window.SKY ? window.SKY.voz() : false);
  botonVoz.addEventListener("click", () => {
    if (window.SKY) window.SKY.alternarVoz();
  });
  window.addEventListener("auper-voz", (e) => pintarVoz(e.detail));
})();

// En celulares el menú de pasos empieza plegado para que se vea la PC.
(() => {
  if (window.innerWidth >= 700) return;
  const panel = document.getElementById("panel");
  const boton = document.getElementById("panel-toggle");
  if (!panel || !boton || panel.classList.contains("min")) return;
  panel.classList.add("min");
  boton.textContent = "⌄";
  boton.setAttribute("aria-expanded", "false");
})();

// En celulares la explicación ocupa media pantalla: al pasar de paso se pliega y deja
// un aviso «Toca aquí para ver cómo se hace»; al tocarlo se despliega.
(() => {
  const panel = document.getElementById("detalle-pieza");
  const boton = document.getElementById("detalle-toggle");
  const info = document.getElementById("info");
  if (!panel || !boton || !info) return;
  const cabecera = panel.querySelector(".info-panel-header");
  const titulo = cabecera && cabecera.querySelector("span");
  const movil = () => window.innerWidth < 700;
  const pintar = () => {
    if (!titulo) return;
    const plegado = panel.classList.contains("collapsed");
    titulo.textContent = plegado && movil() ? "Toca aquí para ver cómo se hace" : "Información";
    panel.classList.toggle("aviso-movil", plegado && movil());
  };
  boton.addEventListener("click", () => setTimeout(pintar, 0));
  if (cabecera)
    cabecera.addEventListener("click", (e) => {
      if (e.target === boton || !panel.classList.contains("collapsed")) return;
      boton.click();
    });
  new MutationObserver(() => {
    if (!movil() || panel.classList.contains("collapsed")) return;
    boton.click();
  }).observe(info, { childList: true });
  if (movil() && !panel.classList.contains("collapsed")) boton.click();
})();
