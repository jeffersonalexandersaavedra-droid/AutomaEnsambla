// Gamas del equipo (alta, media y baja): piezas, fichas e instrucciones detalladas.
// Se aplica sobre window.COMPONENTES sin cambiar la cantidad de pasos.
(function () {
  const C = window.COMPONENTES;
  if (!C) return;
  const buscar = (nombre) =>
    "https://www.google.com/search?q=" + encodeURIComponent(nombre);

  // Instrucciones comunes a todas las gamas (frases cortas, para cualquier edad)
  const COMUNES = {
    psu: [
      "Acuesta el case de lado, con el lado abierto hacia ti.",
      "Mira el piso del case: debajo de donde va la fuente hay una rejilla (chapa con agujeritos y filtro de polvo). Por ahí respira.",
      "Mete la fuente en el hueco de abajo, al fondo, con su ventilador mirando hacia esa rejilla.",
      "Atrás del case hay un hueco rectangular: la parte de atrás de la fuente (con el enchufe) debe quedar justo ahí.",
      "Haz coincidir sus 4 agujeros con los 4 del case y pon los 4 tornillos desde afuera.",
    ],
    mobo: [
      "Mira la pared del case donde va la placa: tiene postes dorados de seis lados (separadores). La placa se apoya sobre ellos, nunca directo sobre el metal.",
      "Baja la placa con cuidado, con los puertos hacia la parte de atrás.",
      "Cada agujero plateado de la placa debe quedar encima de un poste, y los puertos deben salir por la ventana de atrás.",
      "Pon un tornillo en cada poste: primero el del centro y después las esquinas, sin apretar demasiado.",
    ],
    ssd: [
      "Quita el tornillo y la tapa de metal de la ranura M.2 (está cerca del procesador).",
      "Mete el SSD inclinado, como una rampa, con la muesca de los contactos alineada.",
      "Bájalo hasta que quede plano sobre la placa.",
      "Pon su tornillo y vuelve a colocar la tapa.",
    ],
    glass: [
      "Revisa que no quede ningún cable suelto ni estorbando a los ventiladores.",
      "Apoya el panel de vidrio en las guías de abajo.",
      "Deslízalo hasta que cierre.",
      "Pon los tornillos de atrás con la mano. No aprietes mucho: es vidrio.",
    ],
    cables: [
      "Los cables salen de la fuente por detrás de la pared de la placa y pasan al frente por los agujeros con goma negra (pasacables).",
      "Cable de 24 pines (el más ancho): sale por el pasacables de la derecha y va al conector largo del borde derecho de la placa. Empuja hasta oír «clic».",
      "Cable de 8 pines del procesador (dice CPU o EPS): sale por el pasacables de arriba y va a la esquina de arriba a la izquierda de la placa.",
      "Cables del panel frontal (botón de encendido, luces, USB y audio): van en los pines de abajo de la placa, como muestra el manual.",
      "Ventiladores del case: a los pines que dicen SYS_FAN.",
    ],
    kb: [
      "Busca el cable USB que sale de atrás del teclado.",
      "Conéctalo a un puerto USB del frente o de arriba del case.",
    ],
    mouse: [
      "Busca el cable USB del mouse.",
      "Conéctalo a otro puerto USB libre del case.",
    ],
    mon: [
      "Conecta el cable DisplayPort o HDMI a la tarjeta de video. No a la placa madre.",
      "Conecta el otro extremo al monitor.",
      "Enchufa el monitor a la corriente.",
    ],
    spk: [
      "Pon un parlante a cada lado del monitor.",
      "Conecta su cable de audio al enchufe verde de atrás del equipo (o a un USB, según el modelo).",
      "Si tienen enchufe, conéctalos a la corriente.",
    ],
    end: [
      "Enchufa el cable de corriente a la fuente.",
      "Pon el interruptor de la fuente en «I».",
      "Aprieta el botón de encendido del case.",
      "Si en el monitor aparece la imagen de inicio, ¡lo lograste!",
    ],
  };

  const CPU_LGA = [
    "Empuja la palanca del zócalo un poquito hacia afuera y súbela: la tapa de metal se abre.",
    "Busca el triángulo dorado en una esquina del procesador y la misma marca en el zócalo.",
    "Toma el procesador por los bordes y apóyalo, triángulo con triángulo. No lo empujes: debe caer solo.",
    "Baja la tapa de metal y luego la palanca hasta que quede trabada.",
  ];
  const RAM = (modulos, ranuras, tipo) => [
    "Abre los seguros: las pestañitas de los extremos de " +
      (modulos === 4 ? "las cuatro ranuras" : "las ranuras " + ranuras) +
      ". Empújalas hacia afuera.",
    "Mira la muesca (el cortecito) en los contactos del módulo " +
      tipo +
      ": solo entra en un sentido.",
    "Pon el módulo derecho sobre la ranura, con la muesca alineada.",
    "Empuja con los dos pulgares en ambos extremos hasta oír «clic». Los seguros se cierran solos.",
    modulos === 4
      ? "Repite con los 4 módulos."
      : "Repite con el segundo módulo en la otra ranura " + ranuras.split(" y ")[1] + ".",
  ];
  const GPU = (cable) => [
    "Quita 2 tapitas de metal de la parte de atrás del case, a la altura de la ranura larga.",
    "Abre la traba de la ranura PCIe x16: es la ranura más larga, la de arriba.",
    "Pon la tarjeta derecha y empuja hasta oír «clic».",
    "Atornilla la chapa de la tarjeta al case.",
    "Conecta " + cable + " desde la fuente, hasta el fondo.",
  ];

  // En gama media y baja no hay tarjeta de video: el paso explica los gráficos integrados.
  const IGPU = (nombre) => ({
    n: "Gráficos integrados",
    t: "Este procesador ya trae gráficos " + nombre + ": no se instala tarjeta de video.",
    piezas: [],
    fig: "igpu",
    voz: "igpu",
    sub: [
      "El procesador tiene una «tarjeta de video» dentro del mismo chip: se llama gráficos integrados (" + nombre + ").",
      "Por eso no se compra ni se instala tarjeta de video: ahorras dinero, energía y calor.",
      "La imagen sale por los puertos HDMI o DisplayPort de la placa madre.",
      "Los gráficos integrados usan parte de la RAM como memoria de video: por eso conviene tener 2 módulos (doble canal).",
    ],
  });
  const MON_PLACA = {
    t: "Conecta el cable HDMI del monitor a la salida de video de la placa madre.",
    fig: "monPlaca",
    voz: "mon-placa",
    sub: [
      "Busca los puertos HDMI o DisplayPort en la parte de atrás de la placa madre.",
      "Conecta ahí el cable de video. Como no hay tarjeta de video, la imagen sale de la placa.",
      "Conecta el otro extremo al monitor.",
      "Enchufa el monitor a la corriente.",
    ],
  };

  const GAMAS = {
    alta: {
      nombre: "Gama alta",
      descripcion: "Para juegos exigentes, edición de video y diseño 3D.",
      pasos: {
        psu: { t: "Coloca la fuente de 1000 W abajo del case y fíjala con 4 tornillos." },
        cpu: { t: "Abre el zócalo, alinea el triángulo dorado y apoya el procesador sin presionar.", sub: CPU_LGA },
        aio: {
          n: "Refrigeración líquida RGB",
          t: "Pon pasta térmica, coloca la bomba y aprieta sus tornillos en cruz. El radiador va al frente.",
          sub: [
            "Pon un punto de pasta térmica, del tamaño de una arveja, en el centro del procesador.",
            "Atornilla el radiador con sus 2 ventiladores en el frente del case.",
            "Apoya la bomba recta sobre el procesador.",
            "Aprieta sus 4 tornillos en cruz y poco a poco: 1, 2, 3, 4.",
            "Conecta el cable de la bomba al pin CPU_FAN o AIO_PUMP de la placa, y el cable RGB.",
          ],
        },
        ram: { n: "Memoria RAM RGB (×4)", t: "Abre los seguros, alinea la muesca y presiona cada módulo hasta el «clic».", sub: RAM(4, "", "DDR5") },
        gpu: { t: "Abre la traba de la ranura larga, encaja la tarjeta y conecta su cable de 16 pines.", sub: GPU("el cable de 16 pines (12V-2x6)") },
      },
      productos: {
        psu: "Corsair RM1000e", mobo: "MSI MAG Z790 TOMAHAWK MAX WIFI", cpu: "Intel Core i9-14900K",
        aio: "Corsair iCUE H100i RGB ELITE", ram: "Corsair Vengeance RGB DDR5 64 GB (4 × 16 GB)",
        ssd: "Samsung 990 PRO 2 TB", gpu: "MSI GeForce RTX 4080 SUPER 16G VENTUS 3X OC",
        glass: "Corsair 5000D AIRFLOW", kb: "HyperX Alloy Origins", mouse: "Logitech G502 HERO",
        mon: "GIGABYTE M27Q", spk: "Logitech Z407",
      },
      porque: {
        psu: "1000 W Gold con cables modulares: energía de sobra y estable para un procesador y una tarjeta de video muy potentes.",
        mobo: "Z790 permite aprovechar al máximo el i9 y trae 4 ranuras DDR5, varias M.2 y buenos reguladores de energía.",
        cpu: "24 núcleos para editar video, renderizar en 3D y jugar al máximo al mismo tiempo.",
        aio: "Un procesador de hasta 253 W necesita refrigeración líquida para no calentarse ni bajar su velocidad.",
        ram: "64 GB en 4 módulos para trabajar con proyectos enormes sin que el equipo se ponga lento.",
        ssd: "NVMe PCIe 4.0 de 7450 MB/s: carga juegos y proyectos pesados casi al instante.",
        gpu: "La RTX 4080 SUPER juega en 1440p y 4K con todo al máximo y acelera la edición de video y el 3D.",
        glass: "Case grande con mucho flujo de aire para mantener frescas las piezas potentes.",
        kb: "Teclado mecánico, rápido y duradero.",
        mouse: "Mouse gamer preciso con botones extra.",
        mon: "27 pulgadas QHD a 170 Hz para aprovechar la tarjeta de video.",
        spk: "Sistema 2.1 con buen sonido para juegos y películas.",
      },
      ficha: null, // usa la ficha original de componentes.js
    },
    media: {
      nombre: "Gama media",
      descripcion: "Para estudiar, programar, diseñar y jugar títulos populares, sin tarjeta de video.",
      pasos: {
        psu: { t: "Coloca la fuente de 550 W abajo del case y fíjala con 4 tornillos." },
        mobo: { t: "Pon la placa Micro-ATX sobre los separadores y atorníllala." },
        cpu: { t: "Abre el zócalo AM5, alinea el triángulo dorado y apoya el procesador sin presionar.", sub: CPU_LGA },
        aio: {
          n: "Disipador de torre",
          t: "Pon pasta térmica, apoya el disipador y aprieta sus tornillos en cruz.",
          sub: [
            "Coloca los soportes de montaje del disipador alrededor del zócalo.",
            "Pon un punto de pasta térmica, del tamaño de una arveja, en el centro del procesador.",
            "Apoya el disipador recto, con el ventilador soplando hacia atrás del case.",
            "Aprieta sus tornillos en cruz y poco a poco.",
            "Conecta el cable del ventilador al pin CPU_FAN de la placa.",
          ],
        },
        ram: { n: "Memoria RAM (×2)", t: "Usa las ranuras 2 y 4: abre los seguros y presiona hasta el «clic».", sub: RAM(2, "2 y 4", "DDR5") },
        gpu: IGPU("Radeon 780M"),
        glass: { n: "Panel lateral" },
        kb: { n: "Teclado" },
        mouse: { n: "Mouse" },
        mon: MON_PLACA,
      },
      productos: {
        psu: "Corsair CX550", mobo: "MSI PRO B650M-A WIFI", cpu: "AMD Ryzen 7 8700G",
        aio: "Thermalright Assassin X 120 Refined SE", ram: "Kingston FURY Beast DDR5 32 GB (2 × 16 GB) 6000 MT/s",
        ssd: "WD Blue SN580 1 TB", gpu: "Sin tarjeta de video (usa los gráficos Radeon 780M del procesador)",
        glass: "Cooler Master MasterBox Q300L", kb: "Logitech MK295 (teclado)", mouse: "Logitech MK295 (mouse)",
        mon: "LG 24MR400", spk: "Logitech Z313",
      },
      porque: {
        psu: "Sin tarjeta de video, el equipo consume poco: 550 W con certificación Bronze sobra y deja margen para agregar una tarjeta más adelante.",
        mobo: "B650M es económica, usa el zócalo AM5 (sirve para procesadores futuros) y trae salidas HDMI y DisplayPort para los gráficos integrados.",
        cpu: "El 8700G tiene 8 núcleos y unos gráficos Radeon 780M muy potentes: hace el trabajo de una tarjeta de video de entrada sin comprarla.",
        aio: "Un disipador de torre enfría mejor y hace menos ruido que el de fábrica, y cuesta mucho menos que una refrigeración líquida.",
        ram: "Los gráficos integrados usan la RAM como memoria de video: 2 módulos rápidos (doble canal a 6000 MT/s) les dan mucho más rendimiento.",
        ssd: "1 TB NVMe arranca Windows en segundos y tiene espacio de sobra para programas y proyectos.",
        gpu: "No hace falta: ahorras dinero, energía y calor. Si un día necesitas más potencia, puedes agregar una tarjeta.",
        glass: "Case Micro-ATX compacto con buena ventilación; no necesita luces ni vidrio para funcionar bien.",
        kb: "Combo silencioso, cómodo para escribir muchas horas.",
        mouse: "Mouse sencillo y preciso del mismo combo.",
        mon: "24 pulgadas Full HD a 100 Hz: imagen nítida y fluida, ideal para los gráficos integrados.",
        spk: "Sistema 2.1 con subwoofer para clases, videos y música.",
      },
      ficha: {
        psu: ["Entrega energía estable a todo el equipo.", ["550 W · 80 PLUS Bronze", "Protecciones contra sobrecarga y cortocircuito", "Suficiente para un equipo sin tarjeta de video"]],
        mobo: ["Tarjeta principal que conecta todos los componentes.", ["Chipset B650 · Micro-ATX · zócalo AM5", "4 ranuras DDR5", "Salidas HDMI y DisplayPort para gráficos integrados", "2 ranuras M.2 y Wi-Fi"]],
        cpu: ["Procesador con gráficos integrados (APU).", ["Zócalo AM5 · 8 núcleos · 16 hilos", "Hasta 5,1 GHz · 65 W", "Gráficos Radeon 780M integrados", "No necesita tarjeta de video"]],
        aio: ["Disipador de aire de una torre.", ["4 tubos de calor", "1 ventilador de 120 mm", "Compatible con AM5", "Se conecta al pin CPU_FAN"]],
        ram: ["Memoria de acceso rápido para los programas abiertos.", ["32 GB (2 × 16 GB) DDR5", "6000 MT/s", "Ranuras 2 y 4 (doble canal)", "También sirve de memoria de video"]],
        ssd: ["Disco de estado sólido: guarda datos sin partes móviles.", ["M.2 NVMe PCIe 4.0 · 1 TB", "Lectura de hasta 4150 MB/s"]],
        gpu: ["Gráficos integrados en el procesador.", ["Radeon 780M", "Juegos populares en 1080p con calidad media o baja", "La imagen sale por la placa madre"]],
        glass: ["Case Micro-ATX compacto.", ["Panel lateral transparente", "Buena ventilación frontal", "Se fija con tornillos"]],
        kb: ["Teclado de tamaño completo y silencioso.", ["Teclas de bajo ruido", "Conexión USB (receptor)"]],
        mouse: ["Mouse óptico silencioso.", ["Clics de bajo ruido", "Conexión USB (receptor)"]],
        mon: ["Monitor IPS de 24 pulgadas.", ["Full HD 1920 × 1080", "Hasta 100 Hz", "Entrada HDMI"]],
        spk: ["Sistema de parlantes 2.1.", ["Dos parlantes y un subwoofer", "Audio por enchufe de 3,5 mm"]],
      },
    },
    baja: {
      nombre: "Gama baja",
      descripcion: "Para clases virtuales, ofimática, internet y juegos ligeros, sin tarjeta de video.",
      pasos: {
        psu: { t: "Coloca la fuente de 450 W abajo del case y fíjala con 4 tornillos." },
        mobo: { t: "Pon la placa Micro-ATX sobre los separadores y atorníllala." },
        cpu: {
          t: "Sube la palanca, alinea el triángulo dorado y deja caer el procesador sin presionar.",
          sub: [
            "Sube la palanca del zócalo hasta arriba, bien derecha.",
            "Busca el triángulo dorado del procesador y la flechita del zócalo.",
            "Apóyalo, triángulo con flechita. No lo empujes: sus patitas son delicadas y se doblan fácil.",
            "Baja la palanca hasta que quede trabada.",
          ],
        },
        aio: {
          n: "Disipador de fábrica",
          t: "El disipador ya trae pasta: apóyalo sobre el procesador y aprieta sus 4 tornillos en cruz.",
          sub: [
            "No pongas pasta: este disipador ya la trae puesta abajo.",
            "Apóyalo recto sobre el procesador, con los tornillos sobre sus agujeros.",
            "Aprieta los 4 tornillos en cruz y poco a poco: 1, 2, 3, 4.",
            "Conecta su cable al pin CPU_FAN de la placa.",
          ],
        },
        ram: {
          n: "Memoria RAM (×2)",
          t: "Esta placa tiene 2 ranuras: abre los seguros y pon un módulo en cada una.",
          sub: [
            "Abre los seguros de las dos ranuras de memoria: empújalos hacia afuera.",
            "Mira la muesca de los contactos del módulo DDR4: solo entra en un sentido.",
            "Pon el módulo derecho sobre la primera ranura, con la muesca alineada.",
            "Empuja con los dos pulgares hasta oír «clic».",
            "Repite con el segundo módulo en la otra ranura. Con dos módulos los gráficos integrados rinden mucho más.",
          ],
        },
        gpu: IGPU("Radeon Vega 7"),
        glass: { n: "Panel lateral" },
        kb: { n: "Teclado" },
        mouse: { n: "Mouse" },
        mon: MON_PLACA,
      },
      productos: {
        psu: "Corsair CV450", mobo: "ASUS PRIME A520M-K", cpu: "AMD Ryzen 5 5600G",
        aio: "AMD Wraith Stealth (incluido con el procesador)", ram: "Kingston FURY Beast DDR4 16 GB (2 × 8 GB) 3200 MT/s",
        ssd: "Kingston NV2 500 GB", gpu: "Sin tarjeta de video (usa los gráficos Radeon Vega 7 del procesador)",
        glass: "Thermaltake Versa H18", kb: "Logitech MK120 (teclado)", mouse: "Logitech MK120 (mouse)",
        mon: "LG 22MR410", spk: "Logitech Z120",
      },
      porque: {
        psu: "Este equipo consume menos de 150 W: una fuente de 450 W certificada es segura y barata.",
        mobo: "A520M es la placa AM4 más económica y trae salida HDMI para los gráficos integrados. Tiene 2 ranuras de RAM, suficiente para este uso.",
        cpu: "El 5600G tiene 6 núcleos y gráficos Vega 7 integrados: con un solo chip tienes procesador y video, y ahorras la tarjeta.",
        aio: "Viene gratis con el procesador y enfría bien sus 65 W: no hace falta gastar en otro disipador.",
        ram: "16 GB alcanzan para clases y ofimática. Van en 2 módulos para tener doble canal, lo que casi duplica la velocidad de los gráficos integrados.",
        ssd: "Un SSD NVMe es la mejora que más se nota: el equipo enciende y abre programas varias veces más rápido que con un disco duro.",
        gpu: "Para clases, ofimática, videos y juegos ligeros, los gráficos integrados bastan. Así el equipo cuesta mucho menos.",
        glass: "Case Micro-ATX económico con ventilación suficiente.",
        kb: "Teclado de oficina resistente a salpicaduras y fácil de reemplazar.",
        mouse: "Mouse sencillo y confiable del mismo combo.",
        mon: "22 pulgadas Full HD a 100 Hz, económico y con entrada HDMI para conectarlo a la placa.",
        spk: "Parlantes 2.0 que se alimentan por USB: no necesitan otro enchufe.",
      },
      ficha: {
        psu: ["Entrega energía estable a todo el equipo.", ["450 W · 80 PLUS", "Protecciones contra sobrecarga y cortocircuito"]],
        mobo: ["Tarjeta principal que conecta todos los componentes.", ["Chipset A520 · Micro-ATX · zócalo AM4", "2 ranuras DDR4", "Salida HDMI para gráficos integrados", "1 ranura M.2"]],
        cpu: ["Procesador con gráficos integrados (APU).", ["Zócalo AM4 · 6 núcleos · 12 hilos", "Hasta 4,4 GHz · 65 W", "Gráficos Radeon Vega 7 integrados", "Trae su propio disipador"]],
        aio: ["Disipador de fábrica que viene con el procesador.", ["Pasta térmica ya aplicada", "Un ventilador", "Se conecta al pin CPU_FAN"]],
        ram: ["Memoria de acceso rápido para los programas abiertos.", ["16 GB (2 × 8 GB) DDR4", "3200 MT/s", "Doble canal en las 2 ranuras"]],
        ssd: ["Disco de estado sólido: guarda datos sin partes móviles.", ["M.2 NVMe PCIe 4.0 · 500 GB", "Lectura de hasta 3500 MB/s"]],
        gpu: ["Gráficos integrados en el procesador.", ["Radeon Vega 7", "Ofimática, videos y juegos ligeros en 1080p", "La imagen sale por la placa madre"]],
        glass: ["Case Micro-ATX económico.", ["Panel lateral transparente", "Se fija con tornillos"]],
        kb: ["Teclado de oficina de tamaño completo.", ["Resistente a salpicaduras", "Conexión USB"]],
        mouse: ["Mouse óptico sencillo.", ["Tres botones y rueda", "Conexión USB"]],
        mon: ["Monitor IPS de 22 pulgadas.", ["Full HD 1920 × 1080", "Hasta 100 Hz", "Entrada HDMI"]],
        spk: ["Parlantes 2.0 compactos.", ["Se alimentan por USB", "Audio por enchufe de 3,5 mm"]],
      },
    },
  };

  // Copias de los datos originales (gama alta) para poder volver a ellos
  const FICHA_ALTA = JSON.parse(JSON.stringify(C.FICHA));
  const FUENTES_ALTA = {};
  Object.keys(C.PRODUCTOS).forEach((k) => (FUENTES_ALTA[k] = C.PRODUCTOS[k].fuente));
  const PASOS_ALTA = C.PASOS.map((p) => ({ n: p.n, t: p.t }));

  function aplicarGama(id) {
    const g = GAMAS[id] || GAMAS.alta;
    C.PASOS.forEach((p, i) => {
      const k = p.k;
      const cambio = g.pasos[k] || {};
      p.n = cambio.n || PASOS_ALTA[i].n;
      p.t = cambio.t || PASOS_ALTA[i].t;
      p.sub = cambio.sub || COMUNES[k] || [];
      if (!p.piezasOriginales) p.piezasOriginales = p.p.slice();
      p.p.length = 0;
      (cambio.piezas || p.piezasOriginales).forEach((x) => p.p.push(x));
      p.fig = cambio.fig || k;
      p.voz = cambio.voz || k;
      p.porque = (g.porque && g.porque[k]) || "";
    });
    const ficha = g.ficha || FICHA_ALTA;
    Object.keys(C.FICHA).forEach((k) => {
      C.FICHA[k] = JSON.parse(JSON.stringify(ficha[k] || FICHA_ALTA[k]));
    });
    Object.keys(C.PRODUCTOS).forEach((k) => {
      C.PRODUCTOS[k].nombre = g.productos[k];
      C.PRODUCTOS[k].fuente = id === "alta" ? FUENTES_ALTA[k] : buscar(g.productos[k]);
    });
    if (C.FUNCION && C.FUNCION.aio) {
      C.FUNCION.aio =
        id === "alta"
          ? "Enfría el procesador: un líquido absorbe su calor y lo lleva al radiador, donde los ventiladores lo sacan del equipo."
          : "Enfría el procesador: el metal del disipador absorbe su calor y el ventilador lo saca del equipo.";
    }
    C.GAMA = id in GAMAS ? id : "alta";
    try {
      localStorage.setItem("gama", C.GAMA);
    } catch (e) {}
    document.documentElement.dataset.gama = C.GAMA;
    if (window.alCambiarGama) window.alCambiarGama(C.GAMA);
  }

  let inicial = "alta";
  try {
    inicial = localStorage.getItem("gama") || "alta";
  } catch (e) {}
  C.GAMAS = GAMAS;
  window.aplicarGama = aplicarGama;
  aplicarGama(inicial);
})();
