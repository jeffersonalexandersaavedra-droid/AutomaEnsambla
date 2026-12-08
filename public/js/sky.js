(function () {
  "use strict";
  if (window.SKY) return;

  const infoEl = document.getElementById("info");
  if (!infoEl) return;

  const BASE = new URL(
    "../",
    (document.currentScript && document.currentScript.src) || location.href,
  ).href;
  const resolve = (path) => new URL(path, BASE).href;

  const SKY_IMAGE_PRIMARY = resolve("images/auper.webp");
  const SKY_IMAGE_FALLBACK = resolve("images/auper.webp");
  const SKY_EXPRESSIONS = {
    feliz: { eyes: "open", mouth: "tiny", brow: "happy" },
    sorp: { eyes: "round", mouth: "smallo", brow: "raised" },
    triste: { eyes: "sad", mouth: "frown", brow: "sad" },
    contento: { eyes: "laugh", mouth: "smile", brow: "happy" },
    nervioso: { eyes: "worried", mouth: "smallo", brow: "worried" },
    enojado: { eyes: "angry", mouth: "flat", brow: "angry" },
    pensando: { eyes: "curious", mouth: "softsmile", brow: "curious" },
    dormido: { eyes: "closed", mouth: "softsmile", brow: "none" },
  };
  const SKY_STEP_EXPRESSIONS = {
    bienvenida: "feliz",
    psu: "nervioso",
    mobo: "feliz",
    cpu: "feliz",
    aio: "pensando",
    ram: "nervioso",
    ssd: "pensando",
    gpu: "pensando",
    cables: "pensando",
    glass: "nervioso",
    kb: "feliz",
    mouse: "feliz",
    mon: "pensando",
    spk: "contento",
    final: "contento",
  };
  // Frases de AUPER. Cada clave tiene su audio en audio/auper/<clave>.mp3.
  // Si falta un audio, AUPER lee la frase con la mejor voz del navegador.
  const AUPER_INTRO =
    "¡Hola! Soy AUPER, tu guía de ensamblaje. Vengo de parte de la Universidad Autónoma del Perú para acompañarte a armar tu computadora, paso a paso. ¿Empezamos?";
  const MENSAJES = {
    bienvenida: AUPER_INTRO,
    psu: "Empecemos por la fuente de alimentación. Colócala en la parte de abajo del case, con el ventilador mirando hacia la rejilla, y fíjala con sus cuatro tornillos.",
    mobo: "Ahora va la placa madre. Apóyala sobre los separadores, revisa que los puertos encajen atrás y atorníllala con cuidado.",
    cpu: "Sigue el procesador. Levanta la palanca del zócalo, haz coincidir el triangulito dorado con la marca y déjalo caer suavemente, sin presionar. Luego baja la palanca.",
    aio: "Toca enfriar el procesador. Coloca el disipador recto encima, aprieta sus tornillos en cruz y conecta su cable al pin que dice CPU FAN.",
    ram: "Vamos con la memoria RAM. Primero abre los seguros de la ranura. Alinea la muesca del módulo y empuja de los dos lados hasta escuchar el clic.",
    ssd: "Ahora el disco SSD. Mételo inclinado en la ranura M punto dos, bájalo hasta que quede plano y asegúralo con su tornillo.",
    gpu: "Llegó la tarjeta de video. Abre la traba de la ranura más larga, empuja la tarjeta hasta el clic, atorníllala al case y conecta su cable de energía.",
    cables: "Hora de los cables. El más ancho, de veinticuatro pines, va al borde derecho de la placa. El de ocho pines va arriba, para el procesador. Y los cablecitos del frente, en los pines de abajo.",
    igpu: "Aquí no va tarjeta de video. Este procesador ya trae los gráficos dentro del mismo chip, así ahorras dinero y energía. La imagen sale por la placa madre.",
    "mon-placa": "Sigue el monitor. Como no hay tarjeta de video, conecta el cable HDMI a la salida de video de la placa madre.",
    glass: "Para cerrar la torre, desliza el panel de vidrio por sus guías y asegúralo con los tornillos de atrás.",
    kb: "Pasemos a los periféricos. Conecta el cable USB del teclado a un puerto del case.",
    mouse: "Ahora el mouse. Conéctalo a otro puerto USB libre.",
    mon: "Sigue el monitor. Conecta el cable de video a la tarjeta gráfica, no a la placa madre. Así aprovechas toda su potencia.",
    spk: "Casi terminamos. Coloca los parlantes a cada lado del monitor y conéctalos a la computadora.",
    final: "¡Lo lograste! Tu computadora está completa. Conéctala a la corriente y enciéndela. Desde la Universidad Autónoma del Perú, te felicito. ¡Sigue aprendiendo!",
    encajo: "¡Perfecto, encajó! Vamos con la siguiente pieza.",
    siguiente: "Sigue con el siguiente paso del montaje.",
    "lap-base": "Empecemos con el chasis inferior de la laptop. Es la base donde van todos los componentes.",
    "lap-mobo": "Coloca la placa base sobre el chasis y fíjala con sus tornillos.",
    "lap-cpu": "Ahora el procesador. Alinéalo con su zócalo y verifica que quede bien firme.",
    "lap-ram": "Sigue la memoria RAM. Inserta cada módulo inclinado y bájalo hasta que haga clic.",
    "lap-ssd": "Coloca el SSD en su ranura M punto dos y asegúralo con el tornillo.",
    "lap-cool": "Instala el sistema de enfriamiento sobre el procesador y la tarjeta gráfica, para que no se calienten.",
    "lap-bat": "Coloca la batería en la parte delantera del chasis y conecta su cable a la placa.",
    "lap-deck": "Ahora cierra la base con la carcasa superior, donde están el teclado y el touchpad.",
    "lap-lid": "Por último, une la pantalla con las bisagras y conecta su cable plano.",
    "lap-bienvenida": "¡Hola! Soy AUPER, de la Universidad Autónoma del Perú. Hoy vamos a abrir una laptop y armarla por dentro, pieza por pieza. Toca «Siguiente» y empezamos.",
    "lap-final": "¡Excelente! Tu laptop está armada y encendida. La Universidad Autónoma del Perú está orgullosa de ti.",
  };
  // AUPER solo habla con su voz grabada (audio/auper/<clave>.mp3).
  // Si una frase no tiene audio, se muestra solo el texto: nunca voz robótica.
  const AUDIO_MANIFEST = {};
  function buscarAudio(clave, texto) {
    const entrada = { clip: null, subtitle: texto };
    const url = resolve("audio/auper/" + clave + ".mp3");
    entrada.listo = fetch(url, { method: "HEAD" })
      .then((r) => {
        const tipo = r.headers.get("content-type") || "";
        if (r.ok && /audio|mpeg/i.test(tipo)) entrada.clip = url;
      })
      .catch(() => {});
    AUDIO_MANIFEST[clave] = entrada;
  }
  Object.keys(MENSAJES).forEach((clave) => buscarAudio(clave, MENSAJES[clave]));
  const ES_LAPTOP = !window.COMPONENTES;

  const STYLE = document.createElement("style");
  STYLE.textContent = `
    /* Celular: AUPER solo muestra la cabeza (ocupa menos pantalla); tocándola se abre su menú */
    @media (max-width: 700px) {
      #sky-sticker { width: 70px !important; height: 62px !important; }
      #sky-sticker .sky-shell { align-items: flex-start; justify-content: flex-start; }
      #sky-sticker .sky-figure { width: 64px; height: 58px; overflow: hidden; border-radius: 18px; place-items: start center; background: rgba(28, 17, 9, 0.55); border: 1px solid rgba(255, 138, 31, 0.45); }
      #sky-sticker .sky-figure canvas { width: 96px; height: 96px; margin-top: -6px; flex: none; }
      #sky-sticker .auper-mute { left: 44px; top: 36px; width: 26px; height: 26px; }
      #sky-sticker .sky-bubble { left: 74px; top: 0; width: calc(100vw - 92px); max-width: none; font-size: 12px; padding: 8px 10px; }
      #sky-sticker.izquierda .sky-bubble { left: 74px; right: auto; }
      #sky-sticker .sky-menu { left: 0; top: 66px; }
      /* filtros y animaciones encima del 3D hacen parpadear la pantalla en celulares */
      #sky-sticker .sky-figure, #sky-sticker .sky-figure.speaking { filter: none !important; animation: none !important; }
      #sky-sticker .sky-figure.speaking { border-color: #ff8a1f; box-shadow: 0 0 0 2px rgba(255, 138, 31, 0.6); }
    }`;
  STYLE.textContent += `
    :root {
      --sky-accent: #ff8a1f;
      --sky-accent-strong: #ffb066;
      --sky-panel: rgba(15, 20, 28, 0.72);
      --sky-border: rgba(255, 138, 31, 0.45);
      --sky-shadow: rgba(17, 194, 255, 0.33);
      --sky-text: #fff6ee;
    }

    #sky-sticker {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 90;
      width: 140px;
      height: 140px;
      pointer-events: auto;
      user-select: none;
      touch-action: none;
    }

    #sky-sticker.hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .sky-shell {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: auto;
    }

    .sky-figure {
      position: relative;
      width: 120px;
      height: 120px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: transparent;
      filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.22));
      animation: skyFloat 4.5s ease-in-out infinite;
      cursor: grab;
      touch-action: none;
      transition: transform 220ms ease;
    }

    .sky-figure:active {
      cursor: grabbing;
    }

    .sky-figure.speaking {
      filter: drop-shadow(0 0 0 rgba(0,0,0,0)) drop-shadow(0 0 18px rgba(255, 122, 26, 0.7));
    }

    .sky-figure canvas {
      display: block;
      width: 100%;
      height: 100%;
      background: transparent;
      pointer-events: none;
    }

    .auper-mute {
      position: absolute;
      left: 84px;
      top: 92px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 1px solid var(--sky-border);
      background: rgba(28, 17, 9, 0.9);
      color: var(--sky-accent-strong);
      display: grid;
      place-items: center;
      cursor: pointer;
      padding: 0;
      pointer-events: auto;
      z-index: 2;
    }
    .auper-mute .icono { width: 17px; height: 17px; }
    .auper-mute[aria-pressed="true"] { background: var(--sky-accent); color: #1c1009; }
    #sky-sticker.izquierda .sky-bubble {
      left: auto;
      right: 120px;
      border-radius: 16px 16px 6px 16px;
    }
    #sky-sticker.izquierda .sky-menu {
      left: auto;
      right: 120px;
    }
    .sky-bubble {
      position: absolute;
      left: 120px;
      top: 16px;
      width: min(280px, calc(100vw - 180px));
      max-width: 280px;
      padding: 11px 12px;
      border-radius: 16px 16px 16px 6px;
      background: rgba(28, 17, 9, 0.88);
      border: 1px solid var(--sky-border);
      box-shadow: 0 12px 24px rgba(0,0,0,0.28);
      color: var(--sky-text);
      font-size: 12.4px;
      line-height: 1.45;
      backdrop-filter: blur(10px);
      pointer-events: auto;
      transition: opacity 180ms ease;
      z-index: 2;
    }

    .sky-bubble[hidden] {
      display: none;
    }

    .sky-bubble strong {
      color: var(--sky-accent-strong);
    }

    .sky-menu {
      position: absolute;
      left: 110px;
      top: 110px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 8px;
      border-radius: 12px;
      background: rgba(11, 19, 28, 0.92);
      border: 1px solid var(--sky-border);
      box-shadow: 0 12px 24px rgba(0,0,0,0.28);
      min-width: 170px;
      pointer-events: auto;
      z-index: 3;
    }

    .sky-menu[hidden] {
      display: none;
    }

    .sky-menu button,
    #sky-reveal {
      appearance: none;
      border: 1px solid rgba(255, 160, 80, 0.32);
      background: rgba(27, 42, 57, 0.85);
      color: var(--sky-text);
      font: inherit;
      font-size: 11px;
      padding: 6px 8px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 120ms ease, border-color 120ms ease, transform 120ms ease;
    }

    .sky-menu button:hover,
    #sky-reveal:hover {
      background: rgba(36, 59, 77, 0.96);
      border-color: rgba(255, 160, 80, 0.75);
    }

    .sky-menu button:focus-visible,
    #sky-reveal:focus-visible,
    .sky-figure:focus-visible {
      outline: 2px solid rgba(255, 150, 60, 0.9);
      outline-offset: 2px;
    }

    #sky-reveal {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 85;
      display: none;
      background: rgba(11, 19, 28, 0.9);
      border-radius: 999px;
      padding: 7px 10px;
      box-shadow: 0 8px 18px rgba(0,0,0,0.3);
      pointer-events: auto;
    }

    #sky-reveal.visible {
      display: inline-flex;
    }

    @keyframes skyFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-8px); }
    }

    @media (max-width: 720px) {
      #sky-sticker {
        width: 110px;
        height: 110px;
      }
      .sky-figure {
        width: 92px;
        height: 92px;
      }
      .sky-bubble {
        left: 95px;
        width: min(210px, calc(100vw - 120px));
        max-width: 210px;
        font-size: 11.5px;
      }
      .sky-menu {
        left: 92px;
        min-width: 160px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .sky-figure { animation: none; }
    }
  `;
  document.head.appendChild(STYLE);

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // ignore storage restrictions
    }
  }

  const tooltip = document.createElement("div");
  tooltip.id = "sky-sticker";
  tooltip.setAttribute("aria-live", "polite");
  tooltip.innerHTML = `
    <div class="sky-shell">
      <div class="sky-figure" id="sky-figure" tabindex="0" role="button" aria-label="AUPER, guía de ensamblaje de la Universidad Autónoma del Perú">
        <canvas id="sky-canvas" width="160" height="160"></canvas>
      </div>
      <button type="button" class="auper-mute" id="auper-mute"></button>
      <div class="sky-bubble" id="sky-bubble" hidden></div>
      <div class="sky-menu" id="sky-menu" hidden>
        <button type="button" data-action="repeat">Repetir</button>
        <button type="button" data-action="voice">Voz: on</button>
        <button type="button" data-action="subtitles">Subtítulos</button>
        <button type="button" data-action="hide">Ocultar</button>
        <button type="button" data-action="reset">Restaurar</button>
      </div>
    </div>
  `;
  document.body.appendChild(tooltip);

  const skySticker = document.getElementById("sky-sticker");
  const skyFigure = document.getElementById("sky-figure");
  const skyBubble = document.getElementById("sky-bubble");
  const skyMenu = document.getElementById("sky-menu");
  const canvas = document.getElementById("sky-canvas");
  const ctx = canvas.getContext("2d");
  const revealButton = document.createElement("button");
  revealButton.id = "sky-reveal";
  revealButton.type = "button";
  revealButton.textContent = "AUPER";
  revealButton.setAttribute("aria-label", "Mostrar a AUPER");
  document.body.appendChild(revealButton);

  const state = {
    // Por defecto AUPER solo muestra texto; la voz se activa con el botón.
    // AUPER habla por defecto; quien quiera puede silenciarlo (se recuerda su elección).
    voiceEnabled: readStorage("auper.voz", true) !== false,
    subtitles: true,
    hidden: false,
    speaking: false,
    expression: "feliz",
    suspended: false,
    currentText: "",
    currentKey: null,
    currentMessageKey: null,
    currentAudio: null,
    currentUtterance: null,
    currentToken: 0,
    hideTimer: null,
    drag: null,
    position: { x: 0, y: 0 },
  };

  const botonMute = document.getElementById("auper-mute");
  botonMute.addEventListener("pointerdown", (e) => e.stopPropagation());
  botonMute.addEventListener("click", (e) => {
    e.stopPropagation();
    const activa = setVoz(!state.voiceEnabled);
    if (activa && state.currentText) speakText(state.currentText, state.currentKey || "bienvenida", true);
  });
  setTimeout(() => setVoz(state.voiceEnabled), 0);

  function setPosition(x, y) {
    const maxX = Math.max(0, window.innerWidth - 140);
    const maxY = Math.max(0, window.innerHeight - 140);
    state.position.x = clamp(x, 0, maxX);
    state.position.y = clamp(y, 0, maxY);
    skySticker.style.transform =
      "translate(" + state.position.x + "px, " + state.position.y + "px)";
    // Si a la derecha no cabe el globo y a la izquierda hay más espacio, se abre hacia la izquierda.
    const espacioDerecha = window.innerWidth - state.position.x - 120;
    skySticker.classList.toggle(
      "izquierda",
      espacioDerecha < 300 && state.position.x - 120 > espacioDerecha,
    );
    writeStorage("auper.posicion", {
      x: state.position.x / Math.max(window.innerWidth, 1),
      y: state.position.y / Math.max(window.innerHeight, 1),
    });
  }

  function restorePosition() {
    const stored = readStorage("auper.posicion", { x: 0.245, y: 0.6 });
    const x = clamp(
      Number(stored.x || 0.245) * window.innerWidth,
      0,
      Math.max(0, window.innerWidth - 140),
    );
    const y = clamp(
      Number(stored.y || 0.6) * window.innerHeight,
      0,
      Math.max(0, window.innerHeight - 140),
    );
    setPosition(x, y);
  }

  function resetPosition() {
    // En celular AUPER va pegado a la izquierda y su globo usa el ancho libre.
    const movil = window.innerWidth < 700;
    const x = movil ? 4 : clamp(window.innerWidth * 0.245, 0, Math.max(0, window.innerWidth - 140));
    const y = movil ? 92 : clamp(window.innerHeight * 0.6, 0, Math.max(0, window.innerHeight - 140));
    setPosition(x, y);
  }

  function setHidden(value) {
    state.hidden = value;
    skySticker.classList.toggle("hidden", value);
    revealButton.classList.toggle("visible", value);
  }

  // Activa o silencia la voz de AUPER y avisa al resto de la página.
  function setVoz(activa) {
    state.voiceEnabled = activa;
    writeStorage("auper.voz", activa);
    if (!activa) {
      stopAudio();
      setSpeaking(false);
    }
    updateMenu();
    const boton = document.getElementById("auper-mute");
    if (boton && window.ICONOS) {
      boton.innerHTML = activa ? window.ICONOS.vozOn : window.ICONOS.vozOff;
      boton.setAttribute("aria-pressed", String(activa));
      boton.setAttribute("aria-label", activa ? "Silenciar a AUPER" : "Activar la voz de AUPER");
      boton.title = activa ? "Silenciar a AUPER" : "Activar la voz de AUPER";
    }
    window.dispatchEvent(new CustomEvent("auper-voz", { detail: activa }));
    return activa;
  }

  function updateMenu() {
    const voiceButton = skyMenu.querySelector('[data-action="voice"]');
    const subtitleButton = skyMenu.querySelector('[data-action="subtitles"]');
    if (voiceButton)
      voiceButton.textContent = "Voz: " + (state.voiceEnabled ? "sí" : "no");
    if (subtitleButton)
      subtitleButton.textContent =
        "Subtítulos: " + (state.subtitles ? "sí" : "no");
  }

  function hideBubble() {
    if (!state.subtitles && !state.speaking) {
      skyBubble.hidden = true;
    }
  }

  function showBubble(text, keepOpen) {
    if (!text) {
      skyBubble.hidden = true;
      return;
    }
    state.currentText = text;
    skyBubble.innerHTML = text.replace(/\n/g, "<br>");
    skyBubble.hidden = false;
    if (state.hideTimer) {
      clearTimeout(state.hideTimer);
      state.hideTimer = null;
    }
    if (!keepOpen && !state.subtitles) {
      state.hideTimer = setTimeout(() => {
        skyBubble.hidden = true;
      }, 4200);
    }
  }

  function stopAudio() {
    state.alTerminar = null;
    if (state.currentAudio) {
      try {
        state.currentAudio.pause();
      } catch (error) {}
      state.currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    state.currentUtterance = null;
  }

  function setSpeaking(value) {
    state.speaking = value;
    skyFigure.classList.toggle("speaking", value);
    if (!value && !state.subtitles) {
      hideBubble();
    }
  }

  function setExpression(expression) {
    state.expression = SKY_EXPRESSIONS[expression] ? expression : "feliz";
  }

  function finaliseSpeaking() {
    setSpeaking(false);
    const alTerminar = state.alTerminar;
    state.alTerminar = null;
    if (alTerminar) setTimeout(alTerminar, 250);
    if (state.subtitles) {
      if (state.currentText) {
        skyBubble.hidden = false;
      }
    } else {
      hideBubble();
    }
  }

  // Prefiere voces neuronales ("Natural"/"Online", p. ej. en Edge) y de Latinoamérica.
  function elegirMejorVoz() {
    const voces = window.speechSynthesis.getVoices().filter((v) => /^es/i.test(v.lang));
    if (!voces.length) return null;
    const puntaje = (v) => {
      let p = 0;
      if (/natural|online|neural/i.test(v.name)) p += 100;
      if (/google/i.test(v.name)) p += 40;
      if (/es[-_](PE)/i.test(v.lang)) p += 30;
      else if (/es[-_](MX|US|CO|AR|CL|419)/i.test(v.lang)) p += 20;
      else if (/es[-_]ES/i.test(v.lang)) p += 5;
      if (/female|mujer|camila|dalia|elena|paloma|helena|sabina|laura|lupe/i.test(v.name)) p += 3;
      return p;
    };
    return voces.sort((a, b) => puntaje(b) - puntaje(a))[0];
  }

  // Sin audio grabado: AUPER solo muestra el texto.
  function speakWithBrowserVoice() {
    finaliseSpeaking();
  }

  function vozDelNavegadorNoUsada(text) {
    if (
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      finaliseSpeaking();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-PE";
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.voice = elegirMejorVoz();
    state.currentUtterance = utterance;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => {
      if (state.currentUtterance === utterance) state.currentUtterance = null;
      finaliseSpeaking();
    };
    utterance.onerror = () => {
      if (state.currentUtterance === utterance) state.currentUtterance = null;
      finaliseSpeaking();
    };
    try {
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      state.currentUtterance = null;
      finaliseSpeaking();
    }
  }

  function playAudio(url, text, key) {
    if (!url || !state.voiceEnabled) {
      finaliseSpeaking();
      return;
    }

    const audio = new Audio(url);
    state.currentAudio = audio;
    audio.volume = 1;
    audio.preload = "auto";
    audio.onplay = () => setSpeaking(true);
    audio.onended = () => {
      if (state.currentAudio === audio) {
        state.currentAudio = null;
      }
      finaliseSpeaking();
    };
    audio.onerror = () => {
      if (state.currentAudio === audio) {
        state.currentAudio = null;
        speakWithBrowserVoice(text);
      }
    };
    audio.play().catch((error) => {
      if (state.currentAudio !== audio) return;
      // El navegador bloquea el sonido hasta el primer toque: se reproduce entonces.
      if (error && error.name === "NotAllowedError") {
        const reintentar = () => {
          if (state.currentAudio === audio) audio.play().catch(() => {});
        };
        window.addEventListener("pointerdown", reintentar, { once: true, capture: true });
        window.addEventListener("keydown", reintentar, { once: true, capture: true });
        return;
      }
      state.currentAudio = null;
      finaliseSpeaking();
    });
  }

  function getCurrentStep() {
    const pasos =
      window.COMPONENTES && window.COMPONENTES.PASOS
        ? window.COMPONENTES.PASOS
        : [];
    const titulo = (
      (document.querySelector("#info b") ||
        document.querySelector("#info strong") ||
        {}).textContent || ""
    ).trim();
    const texto = (infoEl.textContent || "").trim();
    // Primero por título exacto, luego por título dentro del texto.
    return (
      pasos.find((paso) => paso.n && titulo && titulo.includes(paso.n)) ||
      pasos.find((paso) => paso.n && texto.includes(paso.n)) ||
      null
    );
  }

  function claveLaptop(texto) {
    if (/encender|ensamblaje completo|equipo listo/.test(texto)) return "lap-final";
    if (/chasis inferior|base de la laptop/.test(texto)) return "lap-base";
    if (/placa base|motherboard/.test(texto)) return "lap-mobo";
    if (/ryzen|procesador|\bcpu\b/.test(texto)) return "lap-cpu";
    if (/memoria ram|\bram\b/.test(texto)) return "lap-ram";
    if (/ssd|nvme|m\.2/.test(texto)) return "lap-ssd";
    if (/enfriamiento|ventiladores/.test(texto)) return "lap-cool";
    if (/bater[ií]a/.test(texto)) return "lap-bat";
    if (/teclado|carcasa superior/.test(texto)) return "lap-deck";
    if (/pantalla/.test(texto)) return "lap-lid";
    return "siguiente";
  }

  // Decide qué frase de MENSAJES corresponde a lo que muestra el panel.
  function claveActual() {
    const texto = (infoEl.textContent || "").replace(/\s+/g, " ").trim();
    if (!texto || /listo para empezar/i.test(texto)) return ES_LAPTOP ? "lap-bienvenida" : "bienvenida";
    if (/colocada correctamente|encajó/i.test(texto)) return "encajo";
    // En la laptop se decide por el título del paso (el texto incluye pasos detallados).
    if (ES_LAPTOP)
      return claveLaptop(((document.querySelector("#info-content b") || {}).textContent || texto).toLowerCase());
    const paso = getCurrentStep();
    if (paso && paso.end) return "final";
    if (paso && paso.voz && MENSAJES[paso.voz]) return paso.voz;
    if (paso && paso.k && MENSAJES[paso.k]) return paso.k;
    if (paso && paso.p && paso.p[0] && MENSAJES[paso.p[0]]) return paso.p[0];
    return "siguiente";
  }

  function conciseGuideMessage() {
    return MENSAJES[claveActual()];
  }

  function getAudioEntryForKey(key) {
    const entry = AUDIO_MANIFEST[key];
    if (entry && entry.clip) {
      return entry;
    }
    return null;
  }

  function speakText(text, key, force) {
    const safeKey = key || "bienvenida";
    const manifest = getAudioEntryForKey(safeKey);
    const entry = manifest && manifest.subtitle === text ? manifest : null;
    const subtitle = text;
    const messageKey = safeKey + "::" + text;

    if (!force && state.currentMessageKey === messageKey && state.speaking) {
      return;
    }

    stopAudio();
    state.currentKey = safeKey;
    state.currentMessageKey = messageKey;
    setExpression(
      /correctamente|encajó|excelente|muy bien|ensamblaje completo|equipo listo/i.test(
        text,
      )
        ? "contento"
        : SKY_STEP_EXPRESSIONS[safeKey] || "pensando",
    );
    showBubble(subtitle, true);

    if (!state.voiceEnabled) {
      setSpeaking(false);
      return;
    }

    const pendiente = (manifest && manifest.listo) || Promise.resolve();
    pendiente.then(() => {
      if (state.currentMessageKey !== messageKey || !state.voiceEnabled) return;
      if (entry && entry.clip) {
        setSpeaking(true);
        playAudio(entry.clip, subtitle, safeKey);
      } else {
        setSpeaking(false);
      }
    });
  }

  function handleMessageFromInfo() {
    if (window.introAbierta || !state.saludo) return;
    const key = claveActual();
    const text = MENSAJES[key];
    const messageKey = key + "::" + text;
    if (lastMessageKey && lastMessageKey === messageKey) {
      return;
    }
    lastMessageKey = messageKey;
    speakText(text, key, false);
  }

  let lastMessageKey = "";

  function triggerIntro() {
    state.saludo = true;
    const clave = ES_LAPTOP ? "lap-bienvenida" : "bienvenida";
    const text = MENSAJES[clave] || AUPER_INTRO;
    lastMessageKey = clave + "::" + text;
    setExpression("feliz");
    speakText(text, clave, true);
  }

  function setSkyVoiceLabel() {
    const voiceButton = skyMenu.querySelector('[data-action="voice"]');
    if (voiceButton) {
      voiceButton.textContent = "Voz: " + (state.voiceEnabled ? "on" : "off");
    }
  }

  function bindActionButtons() {
    skyMenu.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const action = button.dataset.action;

      if (action === "repeat") {
        if (state.currentText) {
          speakText(state.currentText, state.currentKey || "bienvenida", true);
        }
      }
      if (action === "voice") {
        setVoz(!state.voiceEnabled);
      }
      if (action === "subtitles") {
        state.subtitles = !state.subtitles;
        if (state.subtitles) {
          showBubble(state.currentText || "AUPER te acompaña.", true);
        } else {
          skyBubble.hidden = true;
        }
        updateMenu();
      }
      if (action === "hide") {
        setHidden(true);
      }
      if (action === "reset") {
        resetPosition();
      }
      skyMenu.hidden = true;
    });

    skyFigure.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        skyMenu.hidden = !skyMenu.hidden;
      }
    });

    skyFigure.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      skyMenu.hidden = !skyMenu.hidden;
    });

    revealButton.addEventListener("click", () => {
      setHidden(false);
      skyMenu.hidden = true;
    });

    skySticker.addEventListener(
      "pointerdown",
      (event) => {
        if (event.target.closest("button")) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        state.drag = {
          offsetX: event.clientX - state.position.x,
          offsetY: event.clientY - state.position.y,
          moved: false,
        };
        skySticker.setPointerCapture(event.pointerId);
      },
      { passive: false },
    );

    skySticker.addEventListener(
      "pointermove",
      (event) => {
        if (!state.drag) return;
        event.preventDefault();
        state.drag.moved = true;
        setPosition(
          event.clientX - state.drag.offsetX,
          event.clientY - state.drag.offsetY,
        );
      },
      { passive: false },
    );

    function endDrag(event) {
      if (!state.drag) return;
      if (event && event.pointerId !== undefined) {
        try {
          skySticker.releasePointerCapture(event.pointerId);
        } catch (error) {}
      }
      if (!state.drag.moved) {
        skyMenu.hidden = !skyMenu.hidden;
      }
      state.drag = null;
    }

    skySticker.addEventListener("pointerup", endDrag);
    skySticker.addEventListener("pointercancel", endDrag);
    window.addEventListener("resize", () => {
      setPosition(state.position.x, state.position.y);
    });
  }

  function paintSkyPortrait() {
    const image = new Image();
    let imageLoaded = false;
    let imageFailed = false;
    image.onload = () => {
      imageLoaded = true;
    };
    image.onerror = () => {
      imageFailed = true;
    };

    function drawFallback() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(255, 138, 31, 0.85)";
      ctx.beginPath();
      ctx.arc(80, 80, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#071218";
      ctx.beginPath();
      ctx.arc(63, 70, 7, 0, Math.PI * 2);
      ctx.arc(97, 70, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(80, 92, 18, 0, Math.PI, false);
      ctx.strokeStyle = "#071218";
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    function line(points, width) {
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let index = 1; index < points.length; index++) {
        ctx.lineTo(points[index][0], points[index][1]);
      }
      ctx.stroke();
    }

    function arc(x, y, radiusX, radiusY, start, end, width) {
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.ellipse(x, y, radiusX, radiusY, 0, start, end);
      ctx.stroke();
    }

    function eye(x, y, radiusX, radiusY, blink) {
      ctx.beginPath();
      ctx.ellipse(
        x,
        y,
        radiusX,
        Math.max(3, radiusY * blink),
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      if (blink > 0.5) {
        ctx.fillStyle = "rgba(246, 255, 255, 0.94)";
        ctx.beginPath();
        ctx.ellipse(
          x + radiusX * 0.28,
          y - radiusY * 0.38,
          radiusX * 0.25,
          radiusY * 0.25,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.fillStyle = "#ffb15c";
      }
    }

    function drawExpression(time) {
      const expression = SKY_EXPRESSIONS[state.expression] || SKY_EXPRESSIONS.feliz;
      const blink =
        expression.eyes === "closed"
          ? 0.08
          : (time % 4.3 > 4.16 ? 0.06 : 1);
      const leftX = 515;
      const rightX = 725;
      const baseY = 482;

      ctx.save();
      ctx.scale(canvas.width / 1254, canvas.height / 1254);
      ctx.translate(0, 41);
      ctx.shadowColor = "#ff7a1a";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#ffb15c";
      ctx.strokeStyle = "#ffa040";

      if (expression.eyes === "laugh") {
        arc(leftX, 478, 34, 22, Math.PI * 1.04, Math.PI * 1.96, 12);
        arc(rightX, 478, 34, 22, Math.PI * 1.04, Math.PI * 1.96, 12);
      } else if (expression.eyes === "closed") {
        arc(leftX, 485, 38, 13, Math.PI * 1.05, Math.PI * 1.95, 10);
        arc(rightX, 485, 38, 13, Math.PI * 1.05, Math.PI * 1.95, 10);
      } else if (expression.eyes === "curious") {
        eye(leftX, 474, 25, 38, blink);
        eye(rightX, 488, 29, 31, blink);
      } else if (expression.eyes === "round") {
        eye(leftX, baseY, 36, 46, blink);
        eye(rightX, baseY, 36, 46, blink);
      } else if (expression.eyes === "happy") {
        arc(leftX, 476, 35, 25, Math.PI * 1.03, Math.PI * 1.97, 13);
        arc(rightX, 476, 35, 25, Math.PI * 1.03, Math.PI * 1.97, 13);
      } else {
        const eyeY = expression.eyes === "open" ? baseY : 486;
        const eyeRadiusX =
          expression.eyes === "open"
            ? 28
            : expression.eyes === "angry"
              ? 26
              : expression.eyes === "curious"
                ? 25
                : 24;
        const eyeRadiusY =
          expression.eyes === "open"
            ? 50
            : expression.eyes === "angry"
              ? 30
              : expression.eyes === "curious"
                ? 38
                : expression.eyes === "worried"
                  ? 32
                  : 36;
        eye(leftX, eyeY, eyeRadiusX, eyeRadiusY, blink);
        eye(rightX, eyeY, eyeRadiusX, eyeRadiusY, blink);
      }

      if (expression.brow !== "none") {
        ctx.shadowBlur = 8;
        if (expression.brow === "angry") {
          line([[486, 401], [548, 420]], 9);
          line([[702, 420], [760, 399]], 9);
        } else if (expression.brow === "sad") {
          line([[484, 398], [545, 386]], 8);
          line([[705, 386], [763, 398]], 8);
        } else if (expression.brow === "worried") {
          arc(516, 392, 28, 9, Math.PI * 1.06, Math.PI * 1.93, 8);
          arc(738, 392, 28, 9, Math.PI * 1.06, Math.PI * 1.93, 8);
        } else if (expression.brow === "curious") {
          arc(516, 389, 26, 8, Math.PI * 1.06, Math.PI * 1.93, 8);
          line([[704, 397], [760, 390]], 8);
        } else {
          const raised = expression.brow === "raised";
          arc(
            520,
            raised ? 382 : 399,
            34,
            12,
            Math.PI * 1.1,
            Math.PI * 1.9,
            9,
          );
          arc(
            739,
            raised ? 384 : 402,
            34,
            12,
            Math.PI * 1.1,
            Math.PI * 1.9,
            9,
          );
        }
      }

      ctx.shadowBlur = 12;
      const mouth = state.speaking
        ? ["smallo", "open", "tiny", "open"][Math.floor(time * 9) % 4]
        : expression.mouth;
      if (mouth === "o" || mouth === "smallo" || mouth === "open") {
        ctx.beginPath();
        ctx.ellipse(
          625,
          mouth === "open" ? 548 : mouth === "o" ? 547 : 546,
          mouth === "open" ? 18 : mouth === "o" ? 12 : 10,
          mouth === "open" ? 12 : mouth === "o" ? 17 : 12,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      } else if (mouth === "smile") {
        arc(624, 536, 30, 18, 0.18, Math.PI - 0.18, 9);
      } else if (mouth === "softsmile") {
        arc(625, 541, 18, 9, 0.22, Math.PI - 0.22, 7);
      } else if (mouth === "frown") {
        arc(625, 560, 22, 13, Math.PI * 1.12, Math.PI * 1.88, 8);
      } else if (mouth === "flat") {
        line([[610, 545], [640, 545]], 7);
      } else if (mouth === "zigzag") {
        line([[600, 542], [612, 549], [625, 542], [638, 549], [650, 542]], 7);
      } else {
        ctx.beginPath();
        ctx.moveTo(614, 540);
        ctx.quadraticCurveTo(625, 538, 636, 540);
        ctx.quadraticCurveTo(636, 551, 625, 554);
        ctx.quadraticCurveTo(614, 551, 614, 540);
        ctx.fill();
      }

      if (
        ["feliz", "contento", "pensando"].includes(state.expression)
      ) {
        ctx.save();
        ctx.globalAlpha = state.expression === "contento" ? 0.18 : 0.12;
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffb870";
        ctx.beginPath();
        ctx.ellipse(448, 548, 14, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(804, 555, 14, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (state.expression === "triste") {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(782, 565, 5, 11, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      if (!state.speaking) {
        ctx.save();
        ctx.fillStyle = "#ffb870";
        ctx.shadowColor = "#ff7a1a";
        ctx.shadowBlur = 10;
        if (state.expression === "pensando") {
          ctx.font = "700 42px system-ui";
          ctx.fillText(
            "?",
            846 + Math.sin(time * 1.5) * 4,
            354 + Math.cos(time * 1.8) * 3,
          );
        } else if (state.expression === "nervioso") {
          ctx.font = "700 40px system-ui";
          ctx.fillText("!", 850, 351 + Math.sin(time * 2) * 2);
        } else if (state.expression === "contento") {
          ctx.font = "700 30px system-ui";
          ctx.fillText("♥", 847, 350);
          ctx.fillText("♥", 885, 378);
        } else if (state.expression === "dormido") {
          ctx.font = "bold 42px system-ui";
          ctx.fillText("Z", 865 + Math.sin(time) * 10, 325 - ((time * 12) % 65));
        } else if (state.expression === "sorp") {
          ctx.font = "700 42px system-ui";
          ctx.fillText("!", 850, 351);
        }
        ctx.restore();
      }
    }

    let ultimoCuadro = 0;
    function draw(time) {
      window.requestAnimationFrame(draw);
      // 20 cuadros por segundo bastan para la carita; nada si está oculta
      if (time - ultimoCuadro < 50 || state.hidden || document.hidden) return;
      ultimoCuadro = time;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (imageLoaded) {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      } else if (imageFailed) {
        drawFallback();
      }
      drawExpression(time);
    }

    window.requestAnimationFrame(draw);
    image.src = SKY_IMAGE_PRIMARY;
  }

  function bindInfoObserver() {
    const observer = new MutationObserver(() => {
      if (state.hidden || state.suspended) return;
      clearTimeout(handleInfoObserverTimer);
      handleInfoObserverTimer = setTimeout(() => {
        if (!state.suspended) handleMessageFromInfo();
      }, 180);
    });
    observer.observe(infoEl, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return observer;
  }

  let handleInfoObserverTimer = 0;

  bindActionButtons();
  bindInfoObserver();
  updateMenu();
  setSkyVoiceLabel();
  resetPosition();
  paintSkyPortrait();
  revealButton.classList.remove("visible");

  // Agrega frases nuevas (por ejemplo, las del quiz) y busca su audio.
  function registrarFrase(clave, texto) {
    if (AUDIO_MANIFEST[clave]) return;
    buscarAudio(clave, texto);
  }
  // Dice varias frases seguidas. Con la voz apagada no suena nada y termina enseguida.
  function decirSecuencia(lista, opciones = {}) {
    const token = (state.tokenSecuencia = (state.tokenSecuencia || 0) + 1);
    lista.forEach((f) => registrarFrase(f.clave, f.texto));
    stopAudio();
    if (!state.voiceEnabled) {
      if (!opciones.soloVoz) showBubble(lista.map((f) => f.texto).join(" "), true);
      if (opciones.alTerminar) opciones.alTerminar();
      return;
    }
    let i = 0;
    const siguiente = () => {
      if (token !== state.tokenSecuencia) return;
      if (i >= lista.length) {
        if (opciones.alTerminar) opciones.alTerminar();
        return;
      }
      const f = lista[i++];
      const entrada = AUDIO_MANIFEST[f.clave];
      if (!opciones.soloVoz) showBubble(f.texto, true);
      if (opciones.alDecir) opciones.alDecir(f, i - 1);
      setExpression(f.expresion || "feliz");
      state.alTerminar = siguiente;
      ((entrada && entrada.listo) || Promise.resolve()).then(() => {
        if (token !== state.tokenSecuencia) return;
        if (entrada && entrada.clip) {
          setSpeaking(true);
          playAudio(entrada.clip, f.texto, f.clave);
        } else {
          // sin audio: deja el texto el tiempo de leerlo
          setTimeout(() => token === state.tokenSecuencia && finaliseSpeaking(), 1500 + f.texto.length * 45);
        }
      });
    };
    siguiente();
  }

  window.SKY = {
    decirSecuencia,
    callar: () => {
      state.tokenSecuencia = (state.tokenSecuencia || 0) + 1;
      stopAudio();
      setSpeaking(false);
    },
    hablando: () => state.speaking,
    decir: (texto, expr) => {
      if (!texto) return;
      state.currentKey = (expr || "bienvenida") + "::" + texto;
      showBubble(texto, true);
      setSpeaking(true);
      setTimeout(() => {
        setSpeaking(false);
        if (!state.subtitles) {
          skyBubble.hidden = true;
        }
      }, 1600);
    },
    detener: () => {
      stopAudio();
      setSpeaking(false);
      if (!state.subtitles) {
        skyBubble.hidden = true;
      }
    },
    suspender: () => {
      if (state.suspended) return;
      state.suspended = true;
      stopAudio();
      setSpeaking(false);
      skyBubble.hidden = true;
      skyMenu.hidden = true;
      skySticker.hidden = true;
      revealButton.hidden = true;
    },
    reanudar: () => {
      if (!state.suspended) return;
      state.suspended = false;
      skySticker.hidden = false;
      revealButton.hidden = false;
      setHidden(state.hidden);
    },
    repetir: () => {
      if (state.currentText) {
        speakText(state.currentText, state.currentKey || "bienvenida", true);
      }
    },
    mostrar: () => setHidden(false),
    ocultar: () => setHidden(true),
    resetearPosicion: resetPosition,
    voz: () => state.voiceEnabled,
    alternarVoz: () => setVoz(!state.voiceEnabled),
    ponerVoz: (activa) => setVoz(!!activa),
    subtitulos: () => state.subtitles,
  };

  // AUPER no habla mientras se ve la portada ni mientras se leen las instrucciones:
  // saluda recién cuando se cierra la ventana «¿Cómo se usa?».
  function saludarDespuesDeAyuda() {
    if (document.querySelector("#mod .guia") || window.ayudaPendiente) {
      window.addEventListener("ayuda-cerrada", triggerIntro, { once: true });
    } else {
      triggerIntro();
    }
  }
  if (window.introAbierta) {
    window.addEventListener("intro-cerrada", () => setTimeout(saludarDespuesDeAyuda, 200), { once: true });
  } else {
    setTimeout(saludarDespuesDeAyuda, 600);
  }
})();
