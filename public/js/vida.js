// Movimiento "vivo" del armado: cada pieza se acerca, se alinea y encaja como en la vida real;
// después aparecen los tornillos girando, los seguros de la RAM se cierran, los cables se
// tienden desde la fuente y, al encender, giran los ventiladores.
(() => {
  if (!window.THREE || typeof P === "undefined" || typeof T === "undefined") return;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const gama = () => (window.COMPONENTES && window.COMPONENTES.GAMA) || "alta";
  const suave = (k) => k * k * (3 - 2 * k);
  const salida = (k) => 1 - Math.pow(1 - k, 3);
  const tramo = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));

  // ---------- Trayectorias: se acerca, se alinea y encaja ----------
  // Las piezas se mueven dentro de la torre: +z sale de la placa hacia el vidrio.
  const TRAYECTORIAS = {
    psu: { dur: 1.3, previo: V(1.8, 0.15, 0) }, // entra por dentro y se desliza hacia atrás
    mobo: { dur: 1.4, previo: V(0, 0, 0.9) }, // se apoya sobre los postes
    cpu: { dur: 1.7, previo: V(0, 0, 0.7), giro: 0.6 }, // se alinea el triángulo y baja suave
    aio: { dur: 1.4, previo: V(0, 0, 1.3) },
    ram: { dur: 1.4, previo: V(0, 0, 0.9), presion: true }, // baja y se presiona hasta el clic
    ssd: { dur: 1.3, previo: V(0, 0, 0.5), giro: 0.35 },
    gpu: { dur: 1.4, previo: V(0, 0, 1.1), presion: true },
    glass: { dur: 1.2, previo: V(0, 0, 1.3) },
  };
  window.trayectoriaPieza = (id) => {
    const t = TRAYECTORIAS[id];
    if (!t) return null;
    const previo = new THREE.Vector3();
    return {
      dur: t.dur,
      mover(o, a, b, k) {
        previo.copy(b).add(t.previo);
        const fin1 = t.giro ? 0.42 : 0.5;
        const fin2 = t.giro ? 0.68 : fin1;
        if (k < fin1) {
          // 1) llega flotando hasta quedar justo encima de su lugar
          o.position.lerpVectors(a, previo, salida(tramo(k, 0, fin1)));
          o.rotation.set(0, 0, t.giro || 0);
        } else if (k < fin2) {
          // 2) gira un poco para alinearse (triángulo del procesador, ranura del SSD)
          o.position.copy(previo);
          o.rotation.set(0, 0, (t.giro || 0) * (1 - suave(tramo(k, fin1, fin2))));
        } else {
          // 3) baja despacio y encaja (la RAM y la tarjeta se presionan al final)
          o.rotation.set(0, 0, 0);
          let m = suave(tramo(k, fin2, 1));
          if (t.presion) m = m < 0.8 ? m * 0.9 / 0.8 : 0.9 + (m - 0.8) * 0.5;
          o.position.lerpVectors(previo, b, Math.min(1, m));
        }
      },
    };
  };

  // ---------- pequeño motor de animaciones propio ----------
  const animaciones = [];
  const animar = (dur, fn, retardo = 0) => {
    const a = { dur, fn, t: -retardo };
    animaciones.push(a);
    return a;
  };

  // ---------- materiales ----------
  const matMetal = new THREE.MeshStandardMaterial({ color: 0xc3c8d0, metalness: 0.9, roughness: 0.28 });
  const matOscuro = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.6 });
  const matCable = new THREE.MeshStandardMaterial({ color: 0x0d0e10, roughness: 0.85, metalness: 0.05 });
  const matConector = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.5 });
  const matSeguro = new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.5 });

  // Tornillo de cabeza redonda con ranura en cruz, apuntando a -y (se gira a su dirección).
  const geoCabeza = new THREE.CylinderGeometry(0.085, 0.085, 0.05, 20);
  const geoCuerpo = new THREE.CylinderGeometry(0.035, 0.035, 0.26, 10).translate(0, -0.15, 0);
  const geoRanuraA = new THREE.BoxGeometry(0.13, 0.012, 0.022).translate(0, 0.026, 0);
  const geoRanuraB = new THREE.BoxGeometry(0.022, 0.012, 0.13).translate(0, 0.026, 0);
  function tornillo() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geoCabeza, matMetal));
    g.add(new THREE.Mesh(geoCuerpo, matMetal));
    g.add(new THREE.Mesh(geoRanuraA, matOscuro));
    g.add(new THREE.Mesh(geoRanuraB, matOscuro));
    return g;
  }

  // ---------- estado de los extras de cada pieza ----------
  const extras = {}; // id -> { grupo, colocado }
  // Luz suave que acompaña a la cámara: se ven los detalles desde cualquier lado.
  const luzCamara = new THREE.DirectionalLight(0xffffff, 0.2);
  S.add(luzCamara);
  S.add(luzCamara.target);
  const raiz = new THREE.Group();
  raiz.name = "Detalles animados del armado";
  T.add(raiz);

  function cajaLocal(obj, excluir) {
    const caja = new THREE.Box3();
    T.updateMatrixWorld(true);
    obj.traverse((m) => {
      if (!m.isMesh || !m.visible || (excluir && excluir(m))) return;
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
      caja.union(b);
    });
    const inv = new THREE.Matrix4().copy(T.matrixWorld).invert();
    return caja.applyMatrix4(inv);
  }
  function nuevoGrupo(id) {
    if (extras[id]) raiz.remove(extras[id].grupo);
    const grupo = new THREE.Group();
    raiz.add(grupo);
    extras[id] = { grupo, colocado: true };
    return grupo;
  }

  // Coloca tornillos que llegan girando y se aprietan.
  function atornillar(grupo, puntos, dir, inst, retardo = 0.15) {
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), dir.clone().normalize());
    puntos.forEach((p, i) => {
      const t = tornillo();
      t.quaternion.copy(q);
      grupo.add(t);
      const fin = p.clone();
      const inicio = p.clone().addScaledVector(dir, -0.55);
      const eje = V(0, 1, 0);
      if (inst) {
        t.position.copy(fin);
        return;
      }
      t.position.copy(inicio);
      t.visible = false;
      animar(
        0.7,
        (k) => {
          t.visible = true;
          t.position.lerpVectors(inicio, fin, salida(k));
          t.quaternion.copy(q);
          t.rotateOnAxis(eje, (1 - k) * Math.PI * 6);
        },
        retardo + i * 0.18,
      );
    });
  }

  // ---------- qué pasa al encajar cada pieza ----------
  const HOYOS_MATX = [
    [-4.05, 8.2], [-1.8, 8.2], [0.35, 8.2],
    [-4.05, 3.8], [-1.8, 3.8], [0.35, 3.8],
  ];
  const HOYOS_ATX = [
    [-4.05, 8.2], [-1.8, 8.2], [0.35, 8.2],
    [-4.05, 5.6], [-1.8, 5.6], [0.35, 5.6],
    [-4.05, 2.95], [-1.8, 2.95], [0.35, 2.95],
  ];

  function ocultarMazo() {
    // El mazo de cables de la fuente se muestra recién en el paso «Conectar los cables».
    if (P.psu) P.psu.traverse((m) => m.isMesh && m.name === "Mazo" && (m.visible = false));
  }

  const AL_COLOCAR = {
    psu(grupo, inst) {
      ocultarMazo();
      // En la gama alta la pieza trae la cubierta: se usa solo la cara trasera de la fuente.
      let trasera = null;
      P.psu.traverse((m) => m.isMesh && /psuback/i.test(m.name) && (trasera = m));
      const c = trasera ? cajaLocal(trasera) : cajaLocal(P.psu, (m) => m.name === "Mazo");
      const x = c.min.x - 0.02;
      const pts = [];
      [c.min.y + 0.2, c.max.y - 0.2].forEach((y) =>
        [c.min.z + 0.15, c.max.z - 0.15].forEach((z) => pts.push(V(x, y, z))),
      );
      atornillar(grupo, pts, V(1, 0, 0), inst);
    },
    mobo(grupo, inst) {
      const c = cajaLocal(P.mobo);
      const hoyos = gama() === "alta" ? HOYOS_ATX : HOYOS_MATX;
      const z = -2.33;
      // solo los agujeros que caen dentro de la placa real
      const dentro = hoyos.filter(([x, y]) => x > c.min.x && x < c.max.x && y > c.min.y && y < c.max.y);
      atornillar(grupo, dentro.map(([x, y]) => V(x, y, z)), V(0, 0, -1), inst);
    },
    aio(grupo, inst) {
      const cpu = typeof GLBMETA !== "undefined" ? V(...GLBMETA.cpu) : V(-1.77, 6.81, -1.78);
      const z = cpu.z - 0.42;
      const pts = [V(-0.8, 0.8, 0), V(0.8, 0.8, 0), V(-0.8, -0.8, 0), V(0.8, -0.8, 0)].map((d) =>
        V(cpu.x + d.x, cpu.y + d.y, z),
      );
      atornillar(grupo, pts, V(0, 0, -1), inst);
    },
    ssd(grupo, inst) {
      const c = cajaLocal(P.ssd);
      const largoX = c.max.x - c.min.x > c.max.y - c.min.y;
      const p = largoX
        ? V(c.max.x - 0.05, (c.min.y + c.max.y) / 2, c.max.z + 0.01)
        : V((c.min.x + c.max.x) / 2, c.min.y + 0.05, c.max.z + 0.01);
      atornillar(grupo, [p], V(0, 0, -1), inst);
    },
    gpu(grupo, inst) {
      const c = cajaLocal(P.gpu);
      atornillar(grupo, [V(-4.47, (c.min.y + c.max.y) / 2, c.max.z - 0.2)], V(1, 0, 0), inst);
    },
    ram(grupo, inst) {
      // Un seguro blanco en cada extremo de cada módulo: empiezan abiertos y se cierran con el clic.
      // ¿En qué ranuras quedó un módulo? Se buscan sus vértices junto a cada ranura.
      const caja = cajaLocal(P.ram);
      const inv = new THREE.Matrix4().copy(T.matrixWorld).invert();
      const v = new THREE.Vector3();
      const ranuras = [-0.55, -0.36, -0.17, 0.02].filter((xr) => {
        let hay = false;
        P.ram.traverse((m) => {
          if (hay || !m.isMesh || !m.visible) return;
          const pos = m.geometry.attributes.position;
          const paso = Math.max(1, Math.floor(pos.count / 150));
          for (let i = 0; i < pos.count && !hay; i += paso) {
            v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
            if (Math.abs(v.x - xr) < 0.05) hay = true;
          }
        });
        return hay;
      });
      const unidos = ranuras.map((xr) => new THREE.Box3(V(xr - 0.03, caja.min.y, caja.min.z), V(xr + 0.03, caja.max.y, caja.max.z)));
      unidos.forEach((c, i) => {
        const x = (c.min.x + c.max.x) / 2;
        [
          [c.min.y - 0.06, 1],
          [c.max.y + 0.06, -1],
        ].forEach(([y, lado]) => {
          const bisagra = new THREE.Group();
          bisagra.position.set(x, y, -2.33);
          const pieza = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.34), matSeguro);
          pieza.position.set(0, 0, 0.17);
          bisagra.add(pieza);
          grupo.add(bisagra);
          const abierto = -lado * 0.75;
          if (inst) return;
          bisagra.rotation.x = abierto;
          animar(0.25, (k) => (bisagra.rotation.x = abierto * (1 - salida(k))), 0.05 + i * 0.1);
        });
      });
    },
    glass(grupo, inst) {
      if (inst) return;
      // los tornillos de mano del panel entran girando
      P.glass.traverse((m) => {
        if (!m.isMesh || !m.geometry.parameters || m.geometry.parameters.radiusTop !== 0.075) return;
        const fin = m.position.z;
        m.position.z = fin + 0.45;
        animar(0.6, (k) => (m.position.z = fin + 0.45 * (1 - salida(k))), 0.1);
      });
    },
  };

  window.vidaPieza = (id, inst) => {
    const accion = AL_COLOCAR[id];
    if (!accion || !P[id]) return;
    const grupo = nuevoGrupo(id);
    try {
      accion(grupo, inst);
    } catch (e) {
      console.warn("vida.js", id, e);
    }
  };

  // ---------- cables de la fuente ----------
  let cables = null;
  let indiceCables = -1;
  let indiceFinal = -1;
  function tubo(puntos, radio) {
    const curva = new THREE.CatmullRomCurve3(puntos, false, "catmullrom", 0.2);
    const geo = new THREE.TubeGeometry(curva, 48, radio, 6, false);
    const m = new THREE.Mesh(geo, matCable);
    m.userData.total = geo.index.count;
    return m;
  }
  function conector(ancho, alto, fondo, p) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, fondo), matConector);
    m.position.copy(p);
    const traba = new THREE.Mesh(new THREE.BoxGeometry(Math.min(ancho, 0.12), Math.min(alto, 0.12), 0.08), matConector);
    traba.position.set(0, 0, fondo / 2 + 0.03);
    m.add(traba);
    return m;
  }
  function construirCables() {
    if (cables) raiz.remove(cables);
    cables = new THREE.Group();
    cables.name = "Cables de la fuente";
    raiz.add(cables);
    const placa = cajaLocal(P.mobo);
    if (placa.isEmpty()) return;
    const conectores = [];
    // 24 pines: borde derecho de la placa, entra por el pasacables de goma de al lado
    const y24 = placa.min.y + 0.55 * (placa.max.y - placa.min.y);
    const x24 = placa.max.x - 0.2;
    const gx = placa.max.x + 0.62;
    for (let i = 0; i < 8; i++) {
      const y = y24 - 0.42 + i * 0.12;
      cables.add(
        tubo(
          [V(gx, y, -2.85), V(gx, y, -2.45), V(gx - 0.12, y, -2.0), V(x24 + 0.25, y, -1.86), V(x24, y, -1.92), V(x24, y, -2.05)],
          0.032,
        ),
      );
    }
    conectores.push(conector(0.24, 1.05, 0.3, V(x24, y24, -2.18)));
    // 8 pines del procesador (EPS): esquina de arriba a la izquierda, por el pasacables superior
    const xE = placa.min.x + 0.55;
    const yE = placa.max.y - 0.16;
    for (let i = 0; i < 4; i++) {
      const x = xE - 0.18 + i * 0.12;
      cables.add(
        tubo([V(x, placa.max.y + 0.55, -2.85), V(x, placa.max.y + 0.45, -2.45), V(x, placa.max.y + 0.2, -1.88), V(x, yE, -1.92), V(x, yE, -2.05)], 0.032),
      );
    }
    conectores.push(conector(0.5, 0.24, 0.3, V(xE, yE, -2.18)));
    // tarjeta de video (gama alta): cables PCIe desde la cubierta de la fuente
    if (gama() === "alta" && P.gpu && PASOS.some((p) => p.p.includes("gpu"))) {
      const g = cajaLocal(P.gpu);
      if (!g.isEmpty()) {
        const xg = g.max.x - 1.6;
        const yg = (g.min.y + g.max.y) / 2;
        for (let i = 0; i < 3; i++) {
          const x = xg - 0.15 + i * 0.13;
          cables.add(tubo([V(x, 2.4, g.max.z - 0.4), V(x, (yg + 2.4) / 2, g.max.z + 0.35), V(x, yg, g.max.z + 0.32), V(x, yg, g.max.z + 0.12)], 0.034));
        }
        conectores.push(conector(0.45, 0.24, 0.25, V(xg, yg, g.max.z)));
      }
    }
    conectores.forEach((c) => cables.add(c));
    cables.userData.conectores = conectores;
  }
  function tenderCables(inst) {
    construirCables();
    const tubos = cables.children.filter((m) => m.userData.total);
    const conectores = cables.userData.conectores || [];
    if (inst) return;
    tubos.forEach((m) => m.geometry.setDrawRange(0, 0));
    conectores.forEach((c) => c.scale.setScalar(0.001));
    tubos.forEach((m, i) =>
      animar(1.3, (k) => {
        const n = Math.floor((salida(k) * m.userData.total) / 6) * 6;
        m.geometry.setDrawRange(0, n);
      }, 0.3 + (i % 8) * 0.05),
    );
    conectores.forEach((c, i) => animar(0.3, (k) => c.scale.setScalar(Math.max(0.001, salida(k))), 1.5 + i * 0.15));
  }

  window.vidaPaso = (p, inst) => {
    indiceCables = PASOS.findIndex((q) => q.k === "cables");
    indiceFinal = PASOS.findIndex((q) => q.end);
    if (p && p.k === "cables") tenderCables(inst);
  };

  // ---------- ventiladores que giran al encender ----------
  const rotores = [];
  function prepararRotores() {
    rotores.length = 0;
    T.traverse((m) => {
      if (!m.isMesh || !/E_rotor|E_aspa/.test(m.name)) return;
      if (!m.userData.rotorListo) {
        m.geometry = m.geometry.clone();
        m.geometry.computeBoundingBox();
        const b = m.geometry.boundingBox;
        const c = b.getCenter(new THREE.Vector3());
        const s = b.getSize(new THREE.Vector3());
        m.geometry.translate(-c.x, -c.y, -c.z);
        m.position.add(c);
        m.userData.eje = s.x < s.y && s.x < s.z ? "x" : s.y < s.z ? "y" : "z";
        m.userData.rotorListo = true;
      }
      rotores.push(m);
    });
  }

  // ---------- precompilar shaders ----------
  // La primera vez que aparece un material nuevo, la GPU tiene que compilar su shader y
  // la pantalla se congela un instante. Se compilan todos de antemano (con todo visible
  // un momento), mientras se ve la portada o justo después de cambiar de gama.
  const muestras = new THREE.Group();
  [matMetal, matOscuro, matCable, matConector, matSeguro].forEach((m) =>
    muestras.add(new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), m)),
  );
  function precompilar() {
    if (typeof R === "undefined" || typeof cam === "undefined") return;
    const ocultos = [];
    raiz.add(muestras);
    S.traverse((o) => {
      if (!o.visible) {
        ocultos.push(o);
        o.visible = true;
      }
    });
    try {
      R.compile(S, cam);
    } catch (e) {
      console.warn("precompilar", e);
    }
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
    ocultos.forEach((o) => (o.visible = false));
    raiz.remove(muestras);
    // un cuadro normal de prueba compila también los pasos del resplandor (bloom)
    try {
      if (typeof comp !== "undefined" && typeof bloom !== "undefined") {
        const antes = bloom.enabled;
        bloom.enabled = true;
        comp.render();
        bloom.enabled = antes;
      }
    } catch (e) {}
  }
  let precompilarPendiente = 0;
  window.precompilarEscena = (espera = 60) => {
    clearTimeout(precompilarPendiente);
    precompilarPendiente = setTimeout(precompilar, espera);
  };
  window.precompilarEscena(300);
  addEventListener("aula-lista", () => window.precompilarEscena(50));
  if (window.cambiarPiezasGama && !window.cambiarPiezasGama.conPrecompilado) {
    const original = window.cambiarPiezasGama;
    window.cambiarPiezasGama = async (...args) => {
      const r = await original(...args);
      window.precompilarEscena(30);
      return r;
    };
    window.cambiarPiezasGama.conPrecompilado = true;
  }

  // ---------- bucle ----------
  let ultimo = performance.now();
  let encendidoAntes = false;
  function bucle(ahora) {
    requestAnimationFrame(bucle);
    if (typeof cam !== "undefined") {
      luzCamara.position.copy(cam.position);
      luzCamara.target.position.copy(ctl.target);
    }
    const dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    for (let i = animaciones.length - 1; i >= 0; i--) {
      const a = animaciones[i];
      a.t += dt;
      if (a.t < 0) continue;
      const k = Math.min(1, a.t / a.dur);
      a.fn(k);
      if (k >= 1) animaciones.splice(i, 1);
    }
    // los extras siguen a su pieza y desaparecen si la pieza se quita
    Object.keys(extras).forEach((id) => {
      const e = extras[id];
      const o = P[id];
      const enSuLugar = o && o.visible && o.position.distanceToSquared(o.userData.to) < 1e-4;
      if (o && !o.visible) e.colocado = false;
      e.grupo.visible = e.colocado && enSuLugar;
    });
    const paso = window.pasoActualMontaje ?? -1;
    if (cables) cables.visible = indiceCables >= 0 && paso >= indiceCables && P.mobo && P.mobo.visible;
    if (P.psu && P.psu.visible) ocultarMazo();
    // al encender la PC giran los ventiladores
    const encendido = indiceFinal >= 0 && paso >= indiceFinal;
    if (encendido && !encendidoAntes) prepararRotores();
    encendidoAntes = encendido;
    if (encendido) rotores.forEach((m) => (m.rotation[m.userData.eje] += dt * 14));
  }
  requestAnimationFrame(bucle);
})();
