// Arranque: carga los scripts en orden, luego los modelos 3D comprimidos y al final el resto.
(function () {
  // Versión de los archivos: al cambiarla, el navegador descarga todo de nuevo (evita copias viejas en caché).
  const VERSION = "2026-12-08-6";
  window.VERSION_SIMULADOR = VERSION;
  const conVersion = (ruta) => ruta + (ruta.includes("?") ? "&" : "?") + "v=" + VERSION;
  const pantallaCarga = document.getElementById("carga");
  const barraProgreso = document.getElementById("cb");
  const textoProgreso = document.getElementById("ct");

  // Fase 1: librerías, datos y escena
  const FASE1 = [
    "js/three.min.js",
    "js/OrbitControls.js",
    "js/GLTFLoader.js",
    "js/meshopt_decoder.js",
    "js/CopyShader.js",
    "js/LuminosityHighPassShader.js",
    "js/EffectComposer.js",
    "js/MaskPass.js",
    "js/ShaderPass.js",
    "js/RenderPass.js",
    "js/UnrealBloomPass.js",
    "js/luces.js",
    "js/animaciones.js",
    "images/facultad-data.js",
    "js/figuras.js",
    "js/componentes.js",
    "js/gamas.js",
    "js/app.js",
    "js/laboratorio.js",
    "js/detalle.js",
    "models/meta.js",
    "js/modelos-glb.js",
  ];
  // Fase 3: piezas, ayuda, AUPER y configuración (después de los modelos)
  const FASE3 = ["js/cargador.js", "js/vida.js", "js/quiz-datos.js", "js/mejoras.js", "js/sky.js", "js/ajustes.js"];
  const PESO_MODELOS = 10; // los modelos cuentan como 10 pasos en la barra
  const TOTAL = FASE1.length + PESO_MODELOS + FASE3.length;
  let hechos = 0;
  let errorCarga = false;
  let tecladoSolicitado = false;

  // El teclado detallado (1 MB) se carga solo cuando llega su paso.
  window.cargarModeloTeclado = () => {
    if (window.hayModelo && window.hayModelo("kb")) {
      if (window.aplicarModeloTeclado) window.aplicarModeloTeclado();
      return;
    }
    if (tecladoSolicitado || !window.cargarModeloExtra) return;
    tecladoSolicitado = true;
    window
      .cargarModeloExtra("kb")
      .then(() => window.aplicarModeloTeclado && window.aplicarModeloTeclado())
      .catch(() => {
        document.getElementById("info").insertAdjacentHTML(
          "beforeend",
          '<div class="modelo-nota">No se pudo cargar el teclado detallado; se mantiene el modelo simple.</div>',
        );
      });
  };

  function mostrarError(mensaje) {
    if (errorCarga) return;
    errorCarga = true;
    pantallaCarga.classList.add("err");
    textoProgreso.innerHTML = "<b>Atención:</b> " + mensaje;
  }

  try {
    const canvas = document.createElement("canvas");
    if (!(canvas.getContext("webgl2") || canvas.getContext("webgl"))) {
      mostrarError("Tu navegador o dispositivo no tiene WebGL activado. Prueba con Chrome, Edge o Firefox actualizados.");
      return;
    }
  } catch (error) {
    mostrarError("No se pudo comprobar la compatibilidad con WebGL.");
    return;
  }

  addEventListener("error", (evento) => {
    if (!pantallaCarga.classList.contains("listo") && evento.message) {
      mostrarError("Ocurrió un error al cargar (" + evento.message + "). Recarga la página.");
    }
  });

  function avanzar(texto) {
    const porcentaje = Math.min(100, Math.round((hechos / TOTAL) * 100));
    barraProgreso.style.width = porcentaje + "%";
    barraProgreso.setAttribute("aria-valuenow", String(porcentaje));
    if (texto) textoProgreso.textContent = texto;
  }

  function cargarLista(lista) {
    return new Promise((listo) => {
      let pendientes = lista.length;
      lista.forEach((ruta) => {
        const script = document.createElement("script");
        script.async = false;
        script.src = conVersion(ruta);
        script.onload = () => {
          if (errorCarga) return;
          hechos++;
          avanzar("Preparando el simulador… " + Math.round((hechos / TOTAL) * 100) + "%");
          if (--pendientes === 0) listo();
        };
        script.onerror = () =>
          mostrarError("No se pudo cargar " + ruta + ". Revisa que las carpetas js/, models/ e images/ estén completas.");
        document.head.appendChild(script);
      });
    });
  }

  function finalizarCarga() {
    hechos = TOTAL;
    avanzar("¡Listo!");
    setTimeout(() => {
      pantallaCarga.classList.add("listo");
      setTimeout(() => {
        pantallaCarga.remove();
        if (window.mostrarAyuda) mostrarAyuda();
      }, 400);
    }, 200);
  }

  async function arrancar() {
    await cargarLista(FASE1);
    if (errorCarga) return;
    const base = hechos;
    avanzar("Cargando las piezas 3D…");
    await window.prepararModelos((n, total) => {
      hechos = base + Math.round((n / total) * PESO_MODELOS);
      avanzar("Cargando las piezas 3D… " + n + " de " + total);
    });
    hechos = base + PESO_MODELOS;
    await cargarLista(FASE3);
    if (!errorCarga) finalizarCarga();
  }

  requestAnimationFrame(arrancar);
})();
