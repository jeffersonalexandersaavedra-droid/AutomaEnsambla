// Funciones de la PC llevadas a la laptop: botón Inicio, engranaje de configuración,
// ayuda al empezar, quiz con AUPER, pasos detallados, aula 3D que se carga de a poco,
// tornillos que entran girando y shaders precompilados para que no se trabe.
(() => {
  const RAIZ = window.RAIZ_SIMULADOR || "../../";
  const $ = (id) => document.getElementById(id);
  const ICON = window.ICONOS || {};
  const ver = (window.VERSION_SIMULADOR || "1");

  // ---------- estilos compartidos con la página de la PC ----------
  const css = document.createElement("style");
  css.textContent = `
    .icono { width: 1.1em; height: 1.1em; vertical-align: -0.2em; flex: none; }
    #mod { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; padding: 18px; background: rgba(2, 6, 12, 0.72); }
    #mod .card { width: min(560px, calc(100vw - 24px)); max-height: min(82vh, 720px); overflow: auto; background: rgba(14, 17, 27, 0.96); border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; padding: 20px 18px 16px; box-shadow: 0 24px 70px rgba(0,0,0,0.42); color: #e6e8ed; }
    #mod .card h2, #mod .card h3 { margin-bottom: 10px; }
    #mod .card p { color: #dfe6f3; }
    #mod .card .bt { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
    #mod .card button { padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.06); color: #edf0f6; cursor: pointer; font: inherit; }
    #mod .card .bt button:first-child { background: #ff6a00; border-color: #ff6a00; color: #fff; }
    #mod .card .bt button.sec { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.14); }
    #mod .card .op { display: block; width: 100%; text-align: left; margin: 8px 0; }
    #mod .card .good { border-color: rgba(0,255,163,0.8); background: rgba(0,255,163,0.12); }
    #mod .card .bad { border-color: rgba(255,77,77,0.8); background: rgba(255,77,77,0.12); }
    #mod .pb { height: 6px; border-radius: 9px; background: rgba(255,255,255,0.08); overflow: hidden; margin-bottom: 8px; }
    #mod .pb i { display: block; height: 100%; background: #ff6a00; }
    .op-razon { display: block; margin-top: 4px; font-size: 0.78rem; opacity: 0.85; line-height: 1.35; }
    .guia { display: grid; gap: 10px; margin: 6px 0 14px; }
    .guia-item { display: flex; gap: 12px; align-items: flex-start; padding: 10px; border-radius: 12px; background: rgba(255,255,255,0.04); }
    .guia-item p { margin: 2px 0 0; opacity: 0.85; font-size: 0.9rem; line-height: 1.4; }
    .guia-icono { flex: none; width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: rgba(255,106,0,0.16); color: #ff9a4d; }
    .guia-icono .icono { width: 26px; height: 26px; }
    .auper-quiz { display: flex; gap: 12px; align-items: center; margin: 6px 0 12px; padding: 10px 12px; border-radius: 14px; background: rgba(255,106,0,0.1); border: 1px solid rgba(255,138,31,0.3); }
    .auper-quiz img { flex: none; border-radius: 50%; background: rgba(255,255,255,0.06); }
    .auper-quiz p { margin: 0; font-size: 0.92rem; line-height: 1.45; }
    .subpasos { margin: 8px 0 0; padding-left: 0; list-style: none; counter-reset: sp; }
    .subpasos li { counter-increment: sp; position: relative; padding: 4px 0 4px 32px; line-height: 1.45; }
    .subpasos li::before { content: counter(sp); position: absolute; left: 0; top: 4px; width: 22px; height: 22px; border-radius: 50%; background: #ff6a00; color: #fff; font-size: 0.75rem; font-weight: 700; display: grid; place-items: center; }
    .porque { margin-top: 10px; padding: 10px 12px; border-radius: 12px; background: rgba(56,212,131,0.08); border: 1px solid rgba(56,212,131,0.28); font-size: 0.86rem; line-height: 1.45; }
    .porque b { color: #6ee7a8; display: block; margin-bottom: 2px; }
    #ir-inicio { display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 10px; border: 1px solid rgba(255,138,31,0.4); background: rgba(255,106,0,0.12); color: #ffb27a; font-weight: 600; font-size: 0.78rem; cursor: pointer; flex: none; margin-right: 8px; }
    #ir-inicio:hover { background: #ff6a00; color: #fff; }
    #ajustes-btn { position: fixed; top: 18px; right: 18px; z-index: 16; width: 46px; height: 46px; padding: 0; border-radius: 50%; display: grid; place-items: center; background: rgba(20,15,11,0.82); border: 1px solid rgba(255,138,31,0.45); color: #ffb27a; cursor: pointer; transition: transform 0.3s, background 0.2s; }
    #ajustes-btn .icono { width: 24px; height: 24px; }
    #ajustes-btn:hover, #ajustes-btn[aria-expanded="true"] { background: #ff6a00; color: #fff; transform: rotate(45deg); }
    #ajustes { position: fixed; top: 74px; right: 16px; z-index: 2000; width: min(320px, calc(100vw - 32px)); padding: 16px 16px 12px; border-radius: 16px; background: rgba(20,15,11,0.94); border: 1px solid rgba(255,138,31,0.35); box-shadow: 0 18px 40px rgba(0,0,0,0.45); color: #f5ece4; }
    #ajustes h2 { margin: 0 0 10px; font-size: 1rem; color: #ff9a4d; }
    #ajustes .ajuste { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 0; border-top: 1px solid rgba(255,255,255,0.07); font-size: 0.88rem; }
    #ajustes .interruptor { min-width: 58px; padding: 6px 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.06); color: #cfc4ba; font-weight: 600; cursor: pointer; }
    #ajustes .interruptor[aria-pressed="true"] { background: #ff6a00; border-color: #ff6a00; color: #fff; }
    #ajustes .ajuste-nota { margin: 6px 0 0; font-size: 0.72rem; opacity: 0.6; }
    @media (max-width: 700px) {
      #info { max-height: 40vh !important; }
      #ajustes-btn { top: 10px; right: 10px; width: 40px; height: 40px; }
      #ajustes { top: 58px; }
      #mod .card { padding: 16px 14px 12px; }
      .guia-item { padding: 8px; }
    }
  `;
  document.head.appendChild(css);

  // ---------- botón Inicio (igual que en la PC) ----------
  const cabecera = document.querySelector("#panel .panel-header");
  if (cabecera && !$("ir-inicio")) {
    cabecera.insertAdjacentHTML(
      "afterbegin",
      '<button id="ir-inicio" type="button" title="Volver a la pantalla principal" aria-label="Volver a la pantalla principal">' +
        (ICON.casa || "") + " Inicio</button>",
    );
    $("ir-inicio").onclick = () => location.assign(new URL(RAIZ, location.href).href);
  }
  if ($("volver-menu")) $("volver-menu").remove();

  // ---------- engranaje de configuración ----------
  document.body.insertAdjacentHTML(
    "beforeend",
    '<button id="ajustes-btn" type="button" aria-expanded="false" aria-controls="ajustes" title="Configuración">' +
      (ICON.engranaje || "⚙") + "</button>" +
      '<div id="ajustes" role="dialog" aria-label="Configuración" hidden>' +
      "<h2>Configuración</h2>" +
      '<div class="ajuste"><span>Voz de AUPER</span><button id="auper-voz" class="interruptor" type="button" aria-pressed="false">No</button></div>' +
      '<div class="ajuste"><span>Mostrar el aula</span><button id="laboratorio-toggle" class="interruptor" type="button" aria-pressed="true">Sí</button></div>' +
      '<div class="ajuste"><span>Ayuda</span><button id="aj-ayuda" class="interruptor" type="button">Ver</button></div>' +
      '<p class="ajuste-nota">AUPER habla al empezar. Si prefieres solo texto, apágala aquí o con el parlante junto a AUPER.</p>' +
      "</div>",
  );
  const panelAjustes = $("ajustes");
  const botonAjustes = $("ajustes-btn");
  botonAjustes.onclick = (e) => {
    e.stopPropagation();
    panelAjustes.hidden = !panelAjustes.hidden;
    botonAjustes.setAttribute("aria-expanded", String(!panelAjustes.hidden));
  };
  addEventListener("click", (e) => {
    if (!panelAjustes.hidden && !panelAjustes.contains(e.target) && e.target !== botonAjustes) {
      panelAjustes.hidden = true;
      botonAjustes.setAttribute("aria-expanded", "false");
    }
  });
  const botonVoz = $("auper-voz");
  const pintarVoz = () => {
    const activa = !!(window.SKY && window.SKY.voz());
    botonVoz.textContent = activa ? "Sí" : "No";
    botonVoz.setAttribute("aria-pressed", String(activa));
  };
  botonVoz.onclick = () => {
    if (window.SKY) window.SKY.ponerVoz(!window.SKY.voz());
    pintarVoz();
  };
  addEventListener("auper-voz", pintarVoz);
  pintarVoz();
  if ($("voice-toggle")) $("voice-toggle").remove();

  // ---------- modal ----------
  let md = null;
  function cerrar() {
    if (md && md.querySelector(".auper-quiz") && window.SKY && window.SKY.callar) window.SKY.callar();
    if (md && md.querySelector(".guia")) setTimeout(() => dispatchEvent(new Event("ayuda-cerrada")), 0);
    if (md) md.remove();
    md = null;
  }
  function modal(html) {
    if (md) md.remove();
    md = document.createElement("div");
    md.id = "mod";
    md.innerHTML = '<div class="card" role="dialog" aria-modal="true">' + html + "</div>";
    document.body.appendChild(md);
    const b = md.querySelector("button");
    if (b) b.focus();
  }
  addEventListener("keydown", (e) => md && e.key === "Escape" && cerrar());

  // ---------- ayuda ----------
  const tarjeta = (icono, titulo, texto) =>
    '<div class="guia-item"><div class="guia-icono">' + (icono || "") + "</div><div><b>" + titulo + "</b><p>" + texto + "</p></div></div>";
  function ayuda() {
    modal(
      "<h2>¿Cómo se usa?</h2>" +
        '<div class="guia">' +
        tarjeta(ICON.pieza, "1. Toca «Siguiente»", "Cada vez que lo tocas, entra una pieza nueva de la laptop.") +
        tarjeta(ICON.libro, "2. Lee los pasos", "A la derecha verás qué hacer, paso por paso. AUPER te lo explica.") +
        tarjeta(ICON.mano, "3. Mira desde todos lados", "Arrastra con el mouse (o el dedo) para girar. La rueda acerca y aleja.") +
        tarjeta(ICON.engranaje, "4. El engranaje", "Arriba a la derecha: silencia la voz de AUPER o esconde el aula.") +
        tarjeta(ICON.gorro, "5. Al final, el quiz", "Responde 10 preguntas. AUPER te explica por qué cada respuesta está bien o mal.") +
        "</div>" +
        '<div class="bt"><button id="ok1">¡Entendido!</button></div>',
    );
    $("ok1").onclick = cerrar;
  }
  $("aj-ayuda").onclick = () => {
    panelAjustes.hidden = true;
    ayuda();
  };

  // ---------- quiz con AUPER (mismas preguntas y audios que la PC) ----------
  const mezclar = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const cajaAuper = () =>
    '<div class="auper-quiz"><img src="' + RAIZ + 'images/auper.webp" alt="" width="56" height="56" /><p id="auper-quiz-texto"></p></div>';
  const auperDice = (frases) => {
    const destino = () => $("auper-quiz-texto");
    if (destino()) destino().textContent = frases.map((f) => f.texto).join(" ");
    if (window.SKY && window.SKY.decirSecuencia)
      window.SKY.decirSecuencia(frases, { soloVoz: true, alDecir: (f) => destino() && (destino().textContent = f.texto) });
  };
  function quiz() {
    const QS = window.QUIZ || [];
    let i = 0;
    let ok = 0;
    const salir = () => {
      if (window.SKY && window.SKY.callar) window.SKY.callar();
      cerrar();
    };
    const mostrar = () => {
      if (i >= QS.length) {
        const clave = ok >= 9 ? "quiz-excelente" : ok >= 6 ? "quiz-bien" : "quiz-practica";
        const texto =
          ok >= 9
            ? "¡Excelente! Dominas el ensamblaje de una computadora. La Universidad Autónoma está orgullosa de ti."
            : ok >= 6
              ? "¡Muy bien! Repasa las preguntas que fallaste y la próxima será perfecta."
              : "Sigue practicando. Arma la computadora otra vez con calma y vuelve a intentarlo. ¡Tú puedes!";
        modal(
          "<h2>" + (ICON.trofeo || "") + " Resultado: " + ok + " / " + QS.length + "</h2>" + cajaAuper() +
            '<div class="bt"><button id="r1">Reintentar</button><button class="sec" id="c2">Cerrar</button></div>',
        );
        auperDice([{ clave, texto, expresion: ok >= 6 ? "contento" : "pensando" }]);
        $("r1").onclick = quiz;
        $("c2").onclick = salir;
        return;
      }
      const q = QS[i];
      const malas = Object.keys(q.mal);
      const op = mezclar([q.ok, ...malas]);
      modal(
        '<div class="bt" style="justify-content: space-between; margin: 0 0 8px;"><small>Pregunta ' + (i + 1) + " de " + QS.length +
          '</small><button id="salirq" class="sec">Salir del quiz</button></div><div class="pb"><i style="width:' + (i / QS.length) * 100 + '%"></i></div>' +
          cajaAuper() + "<h3>" + q.p + "</h3>" +
          op.map((o, k) => '<button class="op" data-k="' + k + '">' + o + "</button>").join("") + '<div id="fb"></div>',
      );
      const inicio = i === 0 ? [{ clave: "quiz-inicio", texto: "¡Hora del quiz! Te acompaño en cada pregunta." }] : [];
      auperDice([...inicio, { clave: "quiz-" + q.id, texto: q.p, expresion: "pensando" }]);
      $("salirq").onclick = salir;
      md.querySelectorAll(".op").forEach((b) => {
        b.onclick = () => {
          const elegida = op[b.dataset.k];
          const bien = elegida === q.ok;
          if (bien) ok++;
          md.querySelectorAll(".op").forEach((x) => {
            x.disabled = true;
            const t = op[x.dataset.k];
            if (t === q.ok) x.classList.add("good");
            x.insertAdjacentHTML("beforeend", '<span class="op-razon">' + (t === q.ok ? "Correcta: " + q.bien : q.mal[t]) + "</span>");
          });
          if (!bien) b.classList.add("bad");
          $("fb").innerHTML =
            "<p>" + (bien ? (ICON.bien || "") + " ¡Correcto!" : (ICON.mal || "") + " No es esa.") + "</p>" +
            '<div class="bt"><button id="nx">' + (i + 1 < QS.length ? "Siguiente pregunta" : "Ver resultado") + "</button></div>";
          const k = malas.indexOf(elegida) + 1;
          auperDice(
            bien
              ? [
                  { clave: "quiz-correcto", texto: "¡Correcto!", expresion: "contento" },
                  { clave: "quiz-" + q.id + "-bien", texto: q.bien, expresion: "feliz" },
                ]
              : [
                  { clave: "quiz-incorrecto", texto: "Mmm, no es esa.", expresion: "triste" },
                  { clave: "quiz-" + q.id + "-mal" + k, texto: q.mal[elegida], expresion: "pensando" },
                  { clave: "quiz-" + q.id + "-bien", texto: q.bien, expresion: "feliz" },
                ],
          );
          $("nx").onclick = () => {
            i++;
            mostrar();
          };
        };
      });
    };
    mostrar();
  }
  window.hacerQuiz = quiz;
  window.mostrarAyuda = ayuda;

  // botones Ayuda y Quiz en el panel, como en la PC
  const opciones = document.querySelector("#bar .toolbar-options");
  if (opciones) {
    opciones.insertAdjacentHTML(
      "beforeend",
      '<button id="ayu" type="button">' + (ICON.libro || "") + " Ayuda</button>" +
        '<button id="qzb" type="button">' + (ICON.gorro || "") + " Quiz</button>",
    );
    $("ayu").onclick = ayuda;
    $("qzb").onclick = quiz;
  }

  // ---------- pasos detallados ----------
  const SUB = {
    base: [
      "Pon el chasis inferior boca arriba sobre una mesa limpia y sin polvo.",
      "Mira sus partes: rejillas para que entre el aire, postes con rosca para los tornillos y huecos para los puertos.",
      "Antes de tocar las piezas, toca algo de metal para descargar la electricidad estática.",
    ],
    mobo: [
      "Toma la placa por los bordes, nunca por los chips.",
      "Bájala recta, con sus puertos (USB, HDMI, carga) frente a los huecos del costado del chasis.",
      "Cada agujero plateado de la placa debe quedar sobre un poste del chasis.",
      "Pon los tornillos y apriétalos suave, en cruz.",
    ],
    cpu: [
      "Ubica el zócalo del procesador en la placa.",
      "Busca el triángulo dorado de una esquina del procesador y la misma marca en el zócalo.",
      "Apóyalo sin empujar, triángulo con triángulo, y asegúralo.",
      "Dato: en muchas laptops modernas el procesador viene soldado a la placa y no se cambia.",
    ],
    ram: [
      "Ubica las ranuras SO-DIMM: son más cortas que las de una PC.",
      "Mira la muesca de los contactos: solo entra en un sentido.",
      "Mete el módulo inclinado, a unos 30 grados, hasta el fondo.",
      "Bájalo hasta que los seguros de los costados hagan «clic».",
    ],
    ssd: [
      "Quita el tornillo de la ranura M.2.",
      "Mete el SSD inclinado, con la muesca alineada.",
      "Bájalo hasta que quede plano y pon su tornillo.",
    ],
    cool: [
      "Limpia la pasta térmica vieja del procesador y del chip de video.",
      "Pon una gotita de pasta nueva, del tamaño de un grano de arroz, en cada chip.",
      "Apoya el sistema de tubos de cobre y ventiladores encima.",
      "Aprieta sus tornillos en el orden de los números grabados (1, 2, 3, 4) y conecta los ventiladores.",
    ],
    bat: [
      "Desconecta siempre la batería antes de trabajar dentro de una laptop.",
      "Coloca la batería en la parte de adelante, en su hueco.",
      "Pon sus tornillos y conecta su cable a la placa, sin forzarlo.",
    ],
    deck: [
      "Conecta los cables planos del teclado y del touchpad a la placa (se traban con una pestañita).",
      "Baja la carcasa superior con cuidado para no pellizcar ningún cable.",
      "Presiona los bordes hasta que todos los ganchitos encajen.",
    ],
    lid: [
      "Une la pantalla a la base por las dos bisagras.",
      "Atornilla las bisagras.",
      "Conecta el cable plano de video (eDP) a la placa.",
    ],
  };
  const POR_QUE = {
    cpu: "Una laptop tiene poco espacio y poca ventilación: por eso usa procesadores que gastan menos energía.",
    ram: "Con dos módulos la memoria trabaja en doble canal y la laptop rinde más.",
    cool: "En una laptop todo está muy junto: si el calor no sale, el procesador baja su velocidad para no quemarse.",
    bat: "La batería guarda energía para usar la laptop sin enchufe.",
  };
  if (typeof PASOS !== "undefined")
    PASOS.forEach((p) => {
      if (p.id && SUB[p.id]) p.sub = SUB[p.id];
      if (p.id && POR_QUE[p.id]) p.porque = POR_QUE[p.id];
    });
  // el panel de información muestra los pasos numerados (se completa sobre lo que pone la laptop)
  const info = $("info-content");
  if (info && typeof PASOS !== "undefined") {
    new MutationObserver(() => {
      if (info.querySelector(".subpasos")) return;
      const titulo = (info.querySelector("b") || {}).textContent || "";
      const p = PASOS.find((q) => q.n === titulo.trim());
      if (!p || !p.sub) return;
      info.insertAdjacentHTML(
        "beforeend",
        '<ol class="subpasos">' + p.sub.map((x) => "<li>" + x + "</li>").join("") + "</ol>" +
          (p.porque ? '<div class="porque"><b>¿Por qué importa?</b> ' + p.porque + "</div>" : ""),
      );
    }).observe(info, { childList: true });
  }

  // ---------- tornillos que entran girando ----------
  const matMetal = new THREE.MeshStandardMaterial({ color: 0xc3c8d0, metalness: 0.9, roughness: 0.28 });
  const matOscuro = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.6 });
  const geoCabeza = new THREE.CylinderGeometry(0.11, 0.11, 0.05, 18);
  const geoRanuraA = new THREE.BoxGeometry(0.16, 0.012, 0.03).translate(0, 0.026, 0);
  const geoRanuraB = new THREE.BoxGeometry(0.03, 0.012, 0.16).translate(0, 0.026, 0);
  const tornillo = () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geoCabeza, matMetal));
    g.add(new THREE.Mesh(geoRanuraA, matOscuro));
    g.add(new THREE.Mesh(geoRanuraB, matOscuro));
    return g;
  };
  const conTornillos = { mobo: 6, ssd: 1, cool: 4, bat: 3, lid: 2 };
  const estado = {};
  const animaciones = [];
  function ponerTornillos(id) {
    const g = P[id];
    if (estado[id]) g.remove(estado[id]);
    const grupo = new THREE.Group();
    g.add(grupo);
    estado[id] = grupo;
    g.updateMatrixWorld(true);
    const caja = new THREE.Box3();
    g.traverse((m) => {
      if (m.isMesh && m.parent !== grupo && !(m.parent && m.parent.parent === grupo)) caja.expandByObject(m);
    });
    if (caja.isEmpty()) return;
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
    caja.applyMatrix4(inv);
    const n = conTornillos[id];
    const y = id === "lid" ? caja.min.y + 0.3 : caja.max.y + 0.03;
    const mx = 0.35, mz = 0.35;
    const pts = [];
    if (n === 1) pts.push([caja.max.x - mx, (caja.min.z + caja.max.z) / 2]);
    else if (n === 2) pts.push([caja.min.x + 1.2, caja.min.z + mz], [caja.max.x - 1.2, caja.min.z + mz]);
    else if (n === 3) pts.push([caja.min.x + mx, caja.min.z + mz], [(caja.min.x + caja.max.x) / 2, caja.min.z + mz], [caja.max.x - mx, caja.min.z + mz]);
    else {
      pts.push([caja.min.x + mx, caja.min.z + mz], [caja.max.x - mx, caja.min.z + mz], [caja.min.x + mx, caja.max.z - mz], [caja.max.x - mx, caja.max.z - mz]);
      if (n === 6) pts.push([(caja.min.x + caja.max.x) / 2, caja.min.z + mz], [(caja.min.x + caja.max.x) / 2, caja.max.z - mz]);
    }
    pts.forEach(([x, z], i) => {
      const t = tornillo();
      t.position.set(x, y + 0.6, z);
      t.visible = false;
      grupo.add(t);
      animaciones.push({
        t: -0.1 - i * 0.15,
        dur: 0.6,
        fn: (k) => {
          t.visible = true;
          const e = 1 - Math.pow(1 - k, 3);
          t.position.y = y + 0.6 * (1 - e);
          t.rotation.y = (1 - k) * Math.PI * 6;
        },
      });
    });
  }

  // ---------- mesa del aula y precompilado ----------
  let mesa = null;
  function crearMesa() {
    if (mesa || typeof L === "undefined") return;
    const caja = new THREE.Box3();
    Object.values(P).forEach((g) => caja.expandByObject(g));
    if (caja.isEmpty()) return;
    const ancho = caja.max.x - caja.min.x + 10;
    const fondo = caja.max.z - caja.min.z + 8;
    const cx = (caja.min.x + caja.max.x) / 2;
    const cz = (caja.min.z + caja.max.z) / 2;
    const tope = Math.min(caja.min.y, 0) - 0.05;
    mesa = new THREE.Group();
    const madera = new THREE.MeshStandardMaterial({ color: 0x8a7258, roughness: 0.7, metalness: 0.05 });
    const borde = new THREE.MeshStandardMaterial({ color: 0xff6a00, roughness: 0.5 });
    const tablero = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.3, fondo), madera);
    tablero.position.set(cx, tope - 0.15, cz);
    mesa.add(tablero);
    const canto = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.02, 0.1, 0.06), borde);
    canto.position.set(cx, tope - 0.08, cz + fondo / 2);
    mesa.add(canto);
    const alto = tope - 0.3 + 5;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.4, alto, 0.4), madera);
      pata.position.set(cx + sx * (ancho / 2 - 0.6), tope - 0.3 - alto / 2, cz + sz * (fondo / 2 - 0.6));
      mesa.add(pata);
    });
    S.add(mesa);
  }

  function precompilar() {
    const ocultos = [];
    S.traverse((o) => {
      if (!o.visible) {
        ocultos.push(o);
        o.visible = true;
      }
    });
    const muestra = tornillo();
    S.add(muestra);
    try {
      R.compile(S, cam);
    } catch (e) {}
    // Además se dibuja todo una vez en una imagen pequeña fuera de pantalla: así la GPU
    // sube de antemano la geometría y las texturas de cada pieza (si no, lo hace la primera
    // vez que la pieza aparece y la pantalla da un tirón).
    try {
      const sinRecorte = [];
      S.traverse((o) => {
        if (o.isMesh && o.frustumCulled) {
          sinRecorte.push(o);
          o.frustumCulled = false;
        }
      });
      const destino = new THREE.WebGLRenderTarget(32, 32);
      const previo = R.getRenderTarget();
      R.setRenderTarget(destino);
      R.render(S, cam);
      R.setRenderTarget(previo);
      destino.dispose();
      sinRecorte.forEach((o) => (o.frustumCulled = true));
    } catch (e) {}
    S.remove(muestra);
    ocultos.forEach((o) => (o.visible = false));
  }

  // ---------- carga progresiva: primero la ayuda, después el aula ----------
  function cargarScript(src) {
    return new Promise((ok) => {
      const s = document.createElement("script");
      s.src = RAIZ + src + "?v=" + ver;
      s.onload = ok;
      s.onerror = ok;
      document.head.appendChild(s);
    });
  }
  async function cargarAula() {
    if (!THREE.GLTFLoader) await cargarScript("js/GLTFLoader.js");
    if (!window.MeshoptDecoder) await cargarScript("js/meshopt_decoder.js");
    crearMesa();
    await cargarScript("js/laboratorio.js");
    const grilla = S.children.find((o) => o.isGridHelper || o.type === "GridHelper");
    // luces propias de la laptop: en el aula se bajan para que el piso no se vea quemado
    const lucesLaptop = S.children.filter((o) => o.isHemisphereLight || o.isDirectionalLight);
    lucesLaptop.forEach((l) => (l.userData.base = l.intensity));
    const mostrarAula = window.setLaboratorioVisible;
    if (mostrarAula) {
      window.setLaboratorioVisible = (v) => {
        mostrarAula(v);
        if (grilla) grilla.visible = !v;
        if (mesa) mesa.visible = v;
        lucesLaptop.forEach((l) => (l.intensity = l.userData.base * (v ? 0.55 : 1)));
      };
      window.setLaboratorioVisible(true);
    }
  }
  addEventListener("aula-lista", () => setTimeout(precompilar, 50));

  // La cámara no sale del aula
  if (typeof ctl !== "undefined") {
    ctl.maxDistance = Math.min(ctl.maxDistance || 60, 45);
    ctl.addEventListener("change", () => {
      const p = cam.position;
      p.y = Math.min(15.6, Math.max(-4.2, p.y));
      p.x = Math.min(47.5, Math.max(-47.5, p.x));
      p.z = Math.min(37.5, Math.max(-39.5, p.z));
    });
  }

  // ---------- calidad automática (celulares y PCs modestas) ----------
  const esMovil = matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 700;
  const resplandor = typeof comp !== "undefined" ? comp.passes.find((p) => THREE.UnrealBloomPass && p instanceof THREE.UnrealBloomPass) : null;
  if (resplandor && esMovil) resplandor.enabled = false;
  let cuadros = 0, tiempo = 0, nivel = 0;
  function calidad(dt) {
    if (!dt || document.hidden) return;
    cuadros++;
    tiempo += dt;
    if (tiempo < 2.5) return;
    const fps = cuadros / tiempo;
    cuadros = 0;
    tiempo = 0;
    if (fps >= 42 || nivel >= 4) return;
    nivel++;
    if (resplandor) resplandor.enabled = false;
    if (nivel >= 2) {
      const nuevo = Math.max(0.75, R.getPixelRatio() - 0.25);
      R.setPixelRatio(nuevo);
      dispatchEvent(new Event("resize"));
    }
  }

  // ---------- bucle: tornillos tras encajar cada pieza ----------
  let ultimo = performance.now();
  const antes = {};
  (function bucle(ahora) {
    requestAnimationFrame(bucle);
    const dt = Math.min(0.05, (ahora - ultimo) / 1000 || 0);
    ultimo = ahora;
    calidad(dt);
    if (typeof P !== "undefined")
      Object.keys(conTornillos).forEach((id) => {
        const g = P[id];
        if (!g) return;
        const listo = g.visible && g.userData.t >= 1;
        if (listo && !antes[id]) ponerTornillos(id);
        if (!g.visible && estado[id]) {
          g.remove(estado[id]);
          estado[id] = null;
        }
        antes[id] = listo;
      });
    for (let i = animaciones.length - 1; i >= 0; i--) {
      const a = animaciones[i];
      a.t += dt;
      if (a.t < 0) continue;
      const k = Math.min(1, a.t / a.dur);
      a.fn(k);
      if (k >= 1) animaciones.splice(i, 1);
    }
  })(performance.now());

  // Al abrir: primero las instrucciones; mientras se leen, se precompila y se carga el aula.
  ayuda();
  setTimeout(precompilar, 200);
  setTimeout(cargarAula, 600);
})();
