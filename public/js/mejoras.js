(() => {
  const $ = (id) => document.getElementById(id);
  const N1 =
    "En un ensamblaje real, el procesador, la RAM y el SSD M.2 se instalan sobre la placa madre <b>antes</b> de atornillarla al case: hay más espacio y es más seguro. Aquí se muestran después para ver cada pieza en su lugar final. Antes de tocar componentes, descarga la electricidad estática tocando una superficie metálica.";
  const NOTA = {
    psu: "Muchos armadores instalan la fuente después de la placa madre; ambos órdenes son válidos según el case.",
    cpu: N1,
    ram: N1,
    ssd: N1,
    glass: "Es lo último que se coloca para que no estorbe durante el montaje.",
  };
  let md = null;
  let focoPrevio = null;
  function modal(h) {
    cerrar();
    focoPrevio = document.activeElement;
    md = document.createElement("div");
    md.id = "mod";
    md.innerHTML = '<div class="card" tabindex="-1">' + h + "</div>";
    document.body.appendChild(md);
    const tarjeta = md.firstElementChild;
    tarjeta.setAttribute("role", "dialog");
    tarjeta.setAttribute("aria-modal", "true");
    const titulo = tarjeta.querySelector("h2, h3");
    if (titulo) {
      titulo.id = "titulo-modal";
      tarjeta.setAttribute("aria-labelledby", titulo.id);
    }
    const primerControl = tarjeta.querySelector("button");
    (primerControl || tarjeta).focus();
  }
  function cerrar() {
    if (md && md.querySelector(".auper-quiz") && window.SKY && window.SKY.callar) window.SKY.callar();
    if (md && md.querySelector(".guia")) setTimeout(() => dispatchEvent(new Event("ayuda-cerrada")), 0);
    if (md) {
      md.remove();
      md = null;
      if (focoPrevio && focoPrevio.isConnected) focoPrevio.focus();
      focoPrevio = null;
    }
  }
  addEventListener("keydown", (e) => {
    if (!md) return;
    if (e.key === "Escape") {
      cerrar();
      return;
    }
    if (e.key !== "Tab") return;
    const controles = md.querySelectorAll(
      'a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
    );
    if (!controles.length) {
      e.preventDefault();
      md.firstElementChild.focus();
      return;
    }
    const primero = controles[0],
      ultimo = controles[controles.length - 1];
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero.focus();
    }
  });
  let EST = { t0: 0, t1: 0, ints: 0, ayudas: 0 },
    tF = 0;
  const fmt = (ms) => {
    const s = Math.floor(ms / 1000);
    return (
      String(Math.floor(s / 60)).padStart(2, "0") +
      ":" +
      String(s % 60).padStart(2, "0")
    );
  };
  const nuevo = () => {
    EST = { t0: 0, t1: 0, ints: 0, ayudas: 0 };
    clearTimeout(tF);
    $("mhud").innerHTML = ICONOS.reloj + " <b>00:00</b> · Intentos fallidos: <b>0</b>";
  };
  $("rst").addEventListener("click", nuevo);
  $("auto").addEventListener("click", () => {
    if (cur >= PASOS.length - 1) nuevo();
  });
  setInterval(() => {
    const h = $("mhud");
    if (!h || !EST.t0) return;
    h.innerHTML =
      ICONOS.reloj + " <b>" +
      fmt((EST.t1 || performance.now()) - EST.t0) +
      "</b> · Intentos fallidos: <b>" +
      EST.ints +
      "</b>" +
      (EST.ayudas ? " · Ayudas: <b>" + EST.ayudas + "</b>" : "");
  }, 500);
  const _im = iniciarManual;
  iniciarManual = function (...a) {
    if (!EST.t0) EST.t0 = performance.now();
    if (innerWidth < 900) $("panel").classList.add("min");
    return _im(...a);
  };
  let dr = 0;
  addEventListener(
    "pointerdown",
    () => {
      if (man && man.drag) dr = 1;
    },
    true,
  );
  addEventListener("pointerup", () => {
    if (!dr) return;
    dr = 0;
    if (man && man.act && !man.snap) EST.ints++;
  });
  $("mauto").addEventListener(
    "click",
    () => {
      if (man) EST.ayudas++;
    },
    true,
  );
  const _paso = paso;
  paso = function (inst, fa) {
    const antes = cur;
    _paso(inst, fa);
    if (cur === antes) return;
    const p = PASOS[cur],
      n = NOTA[p.p[0]];
    if (n)
      info.insertAdjacentHTML(
        "beforeend",
        '<div class="nota">' + ICONOS.idea + ' <b>En la vida real:</b> ' + n + "</div>",
      );
    if (p.end) {
      info.insertAdjacentHTML(
        "beforeend",
        '<div style="margin-top:8px"><button id="qzi">' + ICONOS.gorro + ' Hacer el quiz</button></div>',
      );
      $("qzi").onclick = quiz;
      if (!inst) {
        clearTimeout(tF);
        tF = setTimeout(() => {
          if (cur >= PASOS.length - 1) felicitar();
        }, 2600);
      }
    }
  };
  function felicitar() {
    EST.t1 = EST.t1 || performance.now();
    let h =
      "<h2>" + ICONOS.trofeo + " ¡Ensamblaje completo!</h2><p>La torre, los periféricos y el monitor están listos.</p>";
    if (EST.t0)
      h +=
        '<div class="stats"><div><b>' +
        fmt(EST.t1 - EST.t0) +
        "</b>Tiempo</div><div><b>" +
        EST.ints +
        "</b>Intentos fallidos</div><div><b>" +
        EST.ayudas +
        "</b>Ayudas</div></div><p>" +
        (EST.ayudas
          ? "Buen trabajo. Repítelo sin usar «Colocar por mí» para mejorar tu marca."
          : EST.ints <= 5
            ? "¡Excelente! Lo armaste tú solo y con muy pocos errores."
            : "Muy bien: lo lograste sin ayudas. Con práctica reducirás los intentos.") +
        "</p>";
    else
      h +=
        "<p>Para practicar tú mismo, abre la configuración (el engranaje) y activa <b>Armar con mis manos</b> para colocar cada pieza con el mouse o el dedo.</p>";
    h +=
      '<div class="bt"><button id="q1">' + ICONOS.gorro + ' Hacer el quiz</button><button class="sec" id="c1">Cerrar</button></div>';
    modal(h);
    $("q1").onclick = quiz;
    $("c1").onclick = cerrar;
  }
  // Guía de ayuda: frases cortas y un dibujo por idea.
  function ayuda() {
    const tarjeta = (icono, titulo, texto) =>
      '<div class="guia-item"><div class="guia-icono">' + icono + "</div><div><b>" + titulo + "</b><p>" + texto + "</p></div></div>";
    const raton =
      '<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="7" y="3" width="10" height="16" rx="5"/><path d="M12 7v3M3 12h2M19 12h2M4 9l-2 3 2 3M20 9l2 3-2 3"/></svg>';
    const siguienteIcono =
      '<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="7" width="20" height="10" rx="5"/><path d="M10 9l3 3-3 3"/></svg>';
    const globo =
      '<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>';
    modal(
      "<h2>¿Cómo se usa?</h2>" +
        '<div class="guia">' +
        tarjeta(siguienteIcono, "1. Toca «Siguiente»", "Cada vez que lo tocas, se pone una pieza nueva.") +
        tarjeta(globo, "2. Lee y mira el dibujo", "AUPER te dice qué hacer y el dibujo te muestra cómo.") +
        tarjeta(raton, "3. Mira desde todos lados", "Arrastra con el mouse (o el dedo) para girar. La rueda acerca y aleja.") +
        tarjeta(ICONOS.engranaje, "4. El engranaje", "Arriba a la derecha: elige gama baja, media o alta, silencia o prende la voz de AUPER y más.") +
        tarjeta(ICONOS.gorro, "5. Al final, el quiz", "Responde 10 preguntas. AUPER te explica por qué cada respuesta está bien o mal.") +
        "</div>" +
        '<div class="bt"><button id="ok1">¡Entendido!</button></div>',
    );
    $("ok1").onclick = cerrar;
  }
  function registrarAccionesExtra() {
    const util = document.querySelector("#bar .toolbar-utilities");
    if (!util) return false;
    if (!util.querySelector("#ayu")) {
      util.insertAdjacentHTML(
        "beforeend",
        '<button id="ayu">' + ICONOS.libro + ' Ayuda</button><button id="qzb">' + ICONOS.gorro + ' Quiz</button>',
      );
    }
    if (!$("ayu")) return false;
    $("ayu").onclick = ayuda;
    $("qzb").onclick = quiz;
    return true;
  }
  window.mostrarAyuda = ayuda;
  window.hacerQuiz = quiz;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", registrarAccionesExtra, {
      once: true,
    });
  } else {
    registrarAccionesExtra();
  }
  const mez = (a) =>
    a
      .map((v) => [Math.random(), v])
      .sort((x, y) => x[0] - y[0])
      .map((x) => x[1]);
  // Caja de AUPER dentro de la ventana del quiz
  const cajaAuper = () =>
    '<div class="auper-quiz"><img src="images/auper.webp" alt="" width="56" height="56" /><p id="auper-quiz-texto"></p></div>';
  const auperDice = (frases, alTerminar) => {
    const destino = () => $("auper-quiz-texto");
    if (destino()) destino().textContent = frases.map((f) => f.texto).join(" ");
    if (window.SKY && window.SKY.decirSecuencia)
      window.SKY.decirSecuencia(frases, {
        soloVoz: true,
        alDecir: (f) => destino() && (destino().textContent = f.texto),
        alTerminar,
      });
    else if (alTerminar) alTerminar();
  };
  function quiz() {
    const QS = window.QUIZ || [];
    let i = 0,
      ok = 0;
    const salir = () => {
      if (window.SKY && window.SKY.callar) window.SKY.callar();
      cerrar();
    };
    const ver = () => {
      if (i >= QS.length) {
        const clave = ok >= 9 ? "quiz-excelente" : ok >= 6 ? "quiz-bien" : "quiz-practica";
        const texto =
          ok >= 9
            ? "¡Excelente! Dominas el ensamblaje de una computadora. La Universidad Autónoma está orgullosa de ti."
            : ok >= 6
              ? "¡Muy bien! Repasa las preguntas que fallaste y la próxima será perfecta."
              : "Sigue practicando. Arma la computadora otra vez con calma y vuelve a intentarlo. ¡Tú puedes!";
        modal(
          "<h2>" + ICONOS.trofeo + " Resultado: " + ok + " / " + QS.length + "</h2>" +
            cajaAuper() +
            '<div class="bt"><button id="r1">Reintentar</button><button class="sec" id="c2">Cerrar</button></div>',
        );
        auperDice([{ clave, texto, expresion: ok >= 6 ? "contento" : "pensando" }]);
        $("r1").onclick = quiz;
        $("c2").onclick = salir;
        return;
      }
      const q = QS[i],
        malas = Object.keys(q.mal),
        op = mez([q.ok, ...malas]);
      modal(
        '<div class="bt" style="justify-content: space-between; margin-bottom: 8px;"><small>Pregunta ' +
          (i + 1) + " de " + QS.length +
          '</small><button id="skipq-pregunta" class="sec">Salir del quiz</button></div><div class="pb"><i style="width:' +
          (i / QS.length) * 100 + '%"></i></div>' +
          cajaAuper() +
          "<h3>" + q.p + "</h3>" +
          op.map((o, k) => '<button class="op" data-k="' + k + '">' + o + "</button>").join("") +
          '<div id="fb"></div>',
      );
      const inicio = i === 0 ? [{ clave: "quiz-inicio", texto: "¡Hora del quiz! Te acompaño en cada pregunta." }] : [];
      auperDice([...inicio, { clave: "quiz-" + q.id, texto: q.p, expresion: "pensando" }]);
      $("skipq-pregunta").onclick = salir;
      md.querySelectorAll(".op").forEach(
        (b) =>
          (b.onclick = () => {
            const elegida = op[b.dataset.k];
            const bien = elegida === q.ok;
            if (bien) ok++;
            md.querySelectorAll(".op").forEach((x) => {
              x.disabled = true;
              const texto = op[x.dataset.k];
              if (texto === q.ok) x.classList.add("good");
              // explicación corta debajo de cada opción
              const razon = texto === q.ok ? "Correcta: " + q.bien : q.mal[texto];
              x.insertAdjacentHTML("beforeend", '<span class="op-razon">' + razon + "</span>");
            });
            if (!bien) b.classList.add("bad");
            $("fb").innerHTML =
              "<p>" + (bien ? ICONOS.bien + " ¡Correcto! " : ICONOS.mal + " No es esa. ") + "</p>" +
              '<div class="bt"><button id="nx">' + (i + 1 < QS.length ? "Siguiente pregunta" : "Ver resultado") + "</button></div>";
            const indiceMal = malas.indexOf(elegida) + 1;
            const frases = bien
              ? [
                  { clave: "quiz-correcto", texto: "¡Correcto!", expresion: "contento" },
                  { clave: "quiz-" + q.id + "-bien", texto: q.bien, expresion: "feliz" },
                ]
              : [
                  { clave: "quiz-incorrecto", texto: "Mmm, no es esa.", expresion: "triste" },
                  { clave: "quiz-" + q.id + "-mal" + indiceMal, texto: q.mal[elegida], expresion: "pensando" },
                  { clave: "quiz-" + q.id + "-bien", texto: q.bien, expresion: "feliz" },
                ];
            auperDice(frases);
            $("nx").onclick = () => {
              i++;
              ver();
            };
          }),
      );
    };
    ver();
  }
  registrarAccionesExtra();
  $("panel-toggle").onclick = (e) => {
    const panel = $("panel");
    const oculto = panel.classList.toggle("min");
    const boton = e.currentTarget;
    boton.textContent = oculto ? "⌄" : "⌃";
    boton.setAttribute("aria-expanded", String(!oculto));
    boton.setAttribute(
      "aria-label",
      oculto ? "Mostrar panel del simulador" : "Ocultar panel del simulador",
    );
    boton.title = oculto ? "Mostrar panel" : "Ocultar panel";
  };
})();
