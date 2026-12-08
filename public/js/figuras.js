// Ilustraciones de cada paso e iconos de la interfaz (SVG, sin emojis).
(function () {
  const N = "#ff6a00"; // naranja Autónoma
  const C = "#ffb27a"; // trazo claro
  const G = "#7a6f66"; // gris de la marca
  const V = "#38d483"; // verde "correcto"
  const svg = (contenido, alto = 150) =>
    `<svg class="figura" viewBox="0 0 260 ${alto}" role="img" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">` +
    `<defs><marker id="fl" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${N}"/></marker></defs>` +
    contenido +
    "</svg>";
  const t = (x, y, texto, color = C, tam = 11, ancla = "middle") =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${tam}" font-family="Poppins,Segoe UI,sans-serif" text-anchor="${ancla}">${texto}</text>`;
  const flecha = (x1, y1, x2, y2) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="3" marker-end="url(#fl)"/>`;
  const tornillo = (x, y, n) =>
    `<circle cx="${x}" cy="${y}" r="6" stroke="${C}" stroke-width="2"/><path d="M${x - 3} ${y}h6M${x} ${y - 3}v6" stroke="${C}" stroke-width="1.5"/>` +
    (n ? t(x, y - 10, n, N, 10) : "");

  const FIGURAS = {
    psu: svg(
      `<rect x="40" y="12" width="180" height="126" rx="8" stroke="${G}" stroke-width="3"/>` +
        t(130, 30, "case (vista lateral)", G, 10) +
        `<rect x="56" y="92" width="96" height="38" rx="4" stroke="${N}" stroke-width="3"/>` +
        `<circle cx="104" cy="122" r="12" stroke="${C}" stroke-width="2"/>` +
        t(104, 86, "fuente", N, 11) +
        `<path d="M66 134h76" stroke="${C}" stroke-width="2" stroke-dasharray="3 4"/>` +
        t(104, 148, "ventilador mirando a la rejilla", C, 9) +
        flecha(214, 111, 160, 111) +
        tornillo(200, 96) + tornillo(200, 126) + tornillo(180, 96) + tornillo(180, 126) +
        t(190, 80, "4 tornillos", C, 10),
      152,
    ),
    mobo: svg(
      `<rect x="30" y="16" width="200" height="120" rx="6" stroke="${G}" stroke-width="3"/>` +
        `<rect x="58" y="26" width="140" height="92" rx="4" stroke="${N}" stroke-width="3"/>` +
        t(128, 76, "placa madre", N, 12) +
        [[66, 34], [190, 34], [66, 110], [190, 110], [128, 34], [128, 110]]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C}"/>`)
          .join("") +
        `<rect x="34" y="26" width="16" height="34" rx="2" stroke="${C}" stroke-width="2"/>` +
        t(42, 72, "puertos", C, 9) +
        t(130, 148, "los puntos son los separadores: cada agujero va sobre uno", C, 9),
      152,
    ),
    cpu: svg(
      `<rect x="30" y="30" width="96" height="96" rx="6" stroke="${G}" stroke-width="3"/>` +
        `<rect x="44" y="44" width="68" height="68" rx="3" stroke="${C}" stroke-width="2" stroke-dasharray="2 4"/>` +
        `<path d="M44 44l14 0l-14 14z" fill="${N}"/>` +
        `<path d="M128 120 L128 22" stroke="${C}" stroke-width="4"/>` +
        t(128, 16, "palanca arriba", C, 9) +
        t(78, 140, "zócalo", G, 10) +
        `<rect x="160" y="40" width="70" height="70" rx="6" stroke="${N}" stroke-width="3"/>` +
        `<path d="M162 42l14 0l-14 14z" fill="${N}"/>` +
        t(195, 80, "CPU", N, 13) +
        t(195, 128, "triángulo con triángulo", C, 9) +
        flecha(156, 60, 116, 60) +
        t(140, 146, "se apoya solo, sin presionar", V, 10),
      150,
    ),
    aio: svg(
      `<rect x="20" y="20" width="110" height="110" rx="8" stroke="${G}" stroke-width="3"/>` +
        `<circle cx="75" cy="75" r="9" fill="${C}"/>` +
        t(75, 104, "pasta: un punto", C, 9) +
        tornillo(34, 34, "1") + tornillo(116, 116, "2") + tornillo(116, 34, "3") + tornillo(34, 116, "4") +
        t(75, 146, "aprieta en cruz: 1, 2, 3, 4", N, 10) +
        `<rect x="160" y="52" width="70" height="46" rx="6" stroke="${N}" stroke-width="3"/>` +
        t(195, 80, "disipador", N, 10) +
        flecha(195, 102, 195, 128) +
        `<rect x="176" y="130" width="38" height="12" rx="2" stroke="${C}" stroke-width="2"/>` +
        t(195, 40, "cable a CPU_FAN", C, 9),
      150,
    ),
    ram: svg(
      `<rect x="30" y="98" width="200" height="16" rx="3" stroke="${G}" stroke-width="3"/>` +
        `<path d="M30 98 L18 76" stroke="${N}" stroke-width="4"/><path d="M230 98 L242 76" stroke="${N}" stroke-width="4"/>` +
        t(22, 70, "seguro abierto", N, 9) +
        t(234, 70, "seguro abierto", N, 9) +
        `<rect x="40" y="30" width="180" height="38" rx="3" stroke="${C}" stroke-width="2.5"/>` +
        `<rect x="44" y="34" width="24" height="18" fill="${G}"/><rect x="74" y="34" width="24" height="18" fill="${G}"/><rect x="150" y="34" width="24" height="18" fill="${G}"/><rect x="180" y="34" width="24" height="18" fill="${G}"/>` +
        `<path d="M118 68v-10h8v10" stroke="${N}" stroke-width="2.5"/>` +
        `<path d="M122 98v8" stroke="${N}" stroke-width="3"/>` +
        t(130, 92, "la muesca coincide", N, 9) +
        flecha(52, 10, 52, 28) + flecha(208, 10, 208, 28) +
        t(130, 140, "empuja los dos extremos hasta oír «clic»", V, 10),
      150,
    ),
    ssd: svg(
      `<rect x="20" y="96" width="220" height="30" rx="4" stroke="${G}" stroke-width="3"/>` +
        t(130, 142, "placa madre", G, 10) +
        `<rect x="26" y="90" width="18" height="12" rx="2" stroke="${C}" stroke-width="2"/>` +
        t(35, 84, "ranura M.2", C, 9) +
        `<g transform="rotate(-25 44 96)"><rect x="44" y="88" width="150" height="16" rx="3" stroke="${N}" stroke-width="3"/></g>` +
        t(128, 34, "1. entra inclinado", N, 10) +
        flecha(186, 30, 196, 80) +
        t(222, 60, "2. bájalo", C, 9) +
        tornillo(204, 94, "3"),
      150,
    ),
    gpu: svg(
      `<rect x="20" y="104" width="190" height="10" rx="2" stroke="${G}" stroke-width="3"/>` +
        `<path d="M210 104 L226 92" stroke="${N}" stroke-width="4"/>` +
        t(226, 86, "traba", N, 9) +
        t(110, 128, "ranura PCIe x16 (la más larga)", G, 9) +
        `<rect x="34" y="40" width="170" height="44" rx="5" stroke="${N}" stroke-width="3"/>` +
        `<circle cx="80" cy="62" r="14" stroke="${C}" stroke-width="2"/><circle cx="120" cy="62" r="14" stroke="${C}" stroke-width="2"/><circle cx="160" cy="62" r="14" stroke="${C}" stroke-width="2"/>` +
        `<rect x="22" y="30" width="10" height="74" stroke="${C}" stroke-width="2"/>` +
        tornillo(27, 22) +
        flecha(120, 86, 120, 100) +
        `<rect x="186" y="26" width="18" height="12" rx="2" stroke="${V}" stroke-width="2"/>` +
        t(196, 18, "cable de energía", V, 9) +
        t(130, 146, "empuja hasta el «clic» y atornilla la chapa", C, 9),
      150,
    ),
    glass: svg(
      `<rect x="40" y="16" width="160" height="120" rx="6" stroke="${G}" stroke-width="3"/>` +
        `<rect x="62" y="24" width="160" height="104" rx="4" stroke="${N}" stroke-width="3" fill="${N}" fill-opacity="0.08"/>` +
        flecha(236, 76, 214, 76) +
        tornillo(196, 30) + tornillo(196, 122) +
        t(130, 148, "apóyalo en las guías, deslízalo y atornilla atrás", C, 9),
      152,
    ),
    cables: svg(
      `<rect x="40" y="10" width="170" height="124" rx="6" stroke="${G}" stroke-width="3"/>` +
        t(125, 78, "placa madre", G, 11) +
        `<rect x="190" y="40" width="12" height="54" rx="2" stroke="${N}" stroke-width="3"/>` +
        t(196, 34, "24", N, 11) +
        `<rect x="52" y="18" width="30" height="12" rx="2" stroke="${N}" stroke-width="3"/>` +
        t(67, 44, "8 (CPU)", N, 10) +
        `<rect x="168" y="118" width="30" height="10" rx="2" stroke="${C}" stroke-width="2"/>` +
        t(150, 126, "panel", C, 9, "end") +
        `<path d="M8 138 C 40 120, 200 150, 202 94" stroke="${C}" stroke-width="2" stroke-dasharray="4 4"/>` +
        `<path d="M8 138 C 10 60, 30 30, 52 24" stroke="${C}" stroke-width="2" stroke-dasharray="4 4"/>` +
        t(14, 150, "desde la fuente", C, 9, "start"),
      152,
    ),
    igpu: svg(
      `<rect x="70" y="20" width="120" height="100" rx="10" stroke="${N}" stroke-width="3"/>` +
        `<rect x="86" y="36" width="42" height="68" rx="4" stroke="${C}" stroke-width="2"/>` +
        t(107, 74, "CPU", C, 11) +
        `<rect x="136" y="36" width="40" height="68" rx="4" stroke="${V}" stroke-width="2"/>` +
        t(156, 68, "video", V, 10) + t(156, 82, "integrado", V, 8) +
        t(130, 14, "un solo chip", N, 10) +
        `<rect x="8" y="50" width="46" height="34" rx="4" stroke="${G}" stroke-width="2" stroke-dasharray="4 4"/>` +
        `<path d="M10 52l42 30M52 52l-42 30" stroke="#ff4d4d" stroke-width="2.5"/>` +
        t(31, 100, "sin tarjeta", C, 9) +
        t(130, 142, "ahorras dinero, energía y calor", C, 10),
      150,
    ),
    monPlaca: svg(
      `<rect x="18" y="20" width="90" height="62" rx="5" stroke="${G}" stroke-width="3"/>` +
        t(63, 56, "monitor", G, 11) +
        `<rect x="150" y="60" width="90" height="70" rx="4" stroke="${V}" stroke-width="3"/>` +
        t(195, 84, "placa madre", V, 10) +
        `<rect x="160" y="96" width="22" height="12" rx="2" fill="${V}"/>` + t(171, 122, "HDMI", V, 9) +
        `<path d="M108 50 C 140 50, 140 102, 160 102" stroke="${V}" stroke-width="3"/>` +
        t(130, 146, "sin tarjeta de video: el cable va a la placa", C, 9),
      150,
    ),
    kb: svg(
      `<rect x="16" y="84" width="130" height="44" rx="6" stroke="${G}" stroke-width="3"/>` +
        t(81, 112, "teclado", G, 11) +
        `<path d="M146 100 C 176 100, 170 52, 196 52" stroke="${C}" stroke-width="2.5"/>` +
        `<rect x="196" y="44" width="22" height="16" rx="2" stroke="${N}" stroke-width="3"/>` +
        `<rect x="226" y="20" width="22" height="110" rx="4" stroke="${G}" stroke-width="3"/>` +
        `<rect x="230" y="46" width="14" height="10" fill="${C}"/>` +
        flecha(200, 34, 226, 46) +
        t(206, 146, "USB del case", C, 9),
      150,
    ),
    mouse: svg(
      `<path d="M60 60 C 60 30, 110 30, 110 60 L110 110 C 110 140, 60 140, 60 110 Z" stroke="${G}" stroke-width="3"/>` +
        `<path d="M85 40v28" stroke="${G}" stroke-width="2"/>` +
        `<path d="M85 38 C 85 10, 160 10, 186 52" stroke="${C}" stroke-width="2.5"/>` +
        `<rect x="186" y="44" width="22" height="16" rx="2" stroke="${N}" stroke-width="3"/>` +
        `<rect x="226" y="20" width="22" height="110" rx="4" stroke="${G}" stroke-width="3"/>` +
        `<rect x="230" y="64" width="14" height="10" fill="${C}"/>` +
        flecha(210, 52, 228, 66) +
        t(206, 146, "otro USB libre", C, 9),
      150,
    ),
    mon: svg(
      `<rect x="18" y="20" width="90" height="62" rx="5" stroke="${G}" stroke-width="3"/>` +
        t(63, 56, "monitor", G, 11) +
        `<rect x="150" y="18" width="90" height="34" rx="4" stroke="${V}" stroke-width="3"/>` +
        t(195, 40, "tarjeta de video", V, 10) +
        `<rect x="150" y="96" width="90" height="34" rx="4" stroke="${G}" stroke-width="3"/>` +
        t(195, 118, "placa madre", G, 10) +
        `<path d="M108 50 C 130 50, 128 35, 150 35" stroke="${V}" stroke-width="3"/>` +
        `<path d="M243 100l-12 12M231 100l12 12" stroke="#ff4d4d" stroke-width="3"/>` +
        `<path d="M241 22l-6 8-4-4" stroke="${V}" stroke-width="3"/>` +
        t(130, 146, "el cable va a la tarjeta de video", C, 10),
      150,
    ),
    spk: svg(
      `<rect x="20" y="40" width="40" height="70" rx="6" stroke="${G}" stroke-width="3"/><circle cx="40" cy="86" r="12" stroke="${C}" stroke-width="2"/>` +
        `<rect x="200" y="40" width="40" height="70" rx="6" stroke="${G}" stroke-width="3"/><circle cx="220" cy="86" r="12" stroke="${C}" stroke-width="2"/>` +
        `<rect x="92" y="30" width="76" height="50" rx="4" stroke="${G}" stroke-width="3"/>` +
        t(130, 60, "monitor", G, 10) +
        `<circle cx="130" cy="118" r="9" fill="${V}"/>` +
        t(130, 144, "enchufe verde de audio (o USB)", C, 9) +
        `<path d="M40 110 C 40 130, 110 120, 121 118" stroke="${C}" stroke-width="2"/>`,
      150,
    ),
    end: svg(
      `<rect x="70" y="14" width="110" height="122" rx="8" stroke="${G}" stroke-width="3"/>` +
        `<circle cx="125" cy="40" r="14" stroke="${N}" stroke-width="3"/><path d="M125 30v10" stroke="${N}" stroke-width="3"/>` +
        t(125, 70, "botón de encendido", N, 9) +
        `<rect x="84" y="100" width="40" height="26" rx="3" stroke="${C}" stroke-width="2"/>` +
        t(104, 117, "I / O", C, 10) +
        `<path d="M10 113 L84 113" stroke="${C}" stroke-width="3"/>` +
        t(40, 104, "corriente", C, 9) +
        t(226, 78, "1. cable", C, 10) + t(226, 94, "2. interruptor I", C, 10) + t(226, 110, "3. botón", N, 10),
      150,
    ),
  };

  // Iconos pequeños para botones y avisos
  const i = (d, extra = "") =>
    `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${extra}>${d}</svg>`;
  const ICONOS = {
    engranaje: i('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    vozOn: i('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
    vozOff: i('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>'),
    mano: i('<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0"/>'),
    reloj: i('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>'),
    ojo: i('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    rayo: i('<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>'),
    bien: i('<path d="M20 6 9 17l-5-5"/>'),
    mal: i('<path d="M18 6 6 18M6 6l12 12"/>'),
    idea: i('<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>'),
    alerta: i('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>'),
    trofeo: i('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
    libro: i('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>'),
    gorro: i('<path d="m22 10-10-5-10 5 10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
    pc: i('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
    laptop: i('<rect x="4" y="5" width="16" height="11" rx="1"/><path d="M2 19h20"/>'),
    // miniaturas de la galería de piezas
    psu: i('<rect x="3" y="7" width="18" height="11" rx="1"/><circle cx="10" cy="12.5" r="3"/><path d="M17 10v5"/>'),
    mobo: i('<rect x="4" y="3" width="16" height="18" rx="1"/><rect x="8" y="7" width="5" height="5"/><path d="M16 7v10M8 15h5"/>'),
    cpu: i('<rect x="6" y="6" width="12" height="12" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
    aio: i('<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/>'),
    ram: i('<rect x="2" y="7" width="20" height="9" rx="1"/><path d="M6 16v3M10 16v3M14 16v3M18 16v3M5 10h3M10 10h3M15 10h3"/>'),
    ssd: i('<rect x="2" y="9" width="20" height="6" rx="1"/><path d="M5 12h8M18 12h.01"/>'),
    gpu: i('<rect x="2" y="6" width="20" height="10" rx="1"/><circle cx="8" cy="11" r="2.5"/><circle cx="15" cy="11" r="2.5"/><path d="M4 16v3"/>'),
    glass: i('<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 7l4-2M8 12l7-4"/>'),
    kb: i('<rect x="2" y="7" width="20" height="10" rx="1"/><path d="M6 11h.01M10 11h.01M14 11h.01M18 11h.01M7 14h10"/>'),
    mouse: i('<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v3"/>'),
    mon: i('<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4"/>'),
    spk: i('<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><circle cx="12" cy="7" r="1"/>'),
    casa: i('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
    pieza: i('<path d="M12 2 2 7l10 5 10-5z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>'),
  };

  window.FIGURAS = FIGURAS;
  window.ICONOS = ICONOS;
})();
