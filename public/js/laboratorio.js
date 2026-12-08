// Aula de cómputo de la Universidad Autónoma del Perú (modelada en Blender: models/aula.glb)
(() => {
  const scene = S;
  const root = new THREE.Group();
  root.name = "Aula de cómputo - Universidad Autónoma del Perú";
  scene.add(root);
  const backgroundOriginal = scene.background;
  const fogOriginal = scene.fog;
  const FONDO = 0xd9d6d1;

  // El renderizador trabaja en lineal: se ajustan colores y texturas para verse como en Blender.
  const ajustarMaterial = (m) => {
    if (!m || m.userData.ajustado) return;
    m.userData.ajustado = true;
    if (m.color) m.color.convertLinearToSRGB();
    if (m.emissive) m.emissive.convertLinearToSRGB();
    ["map", "emissiveMap"].forEach((k) => {
      if (m[k]) m[k].encoding = THREE.LinearEncoding;
    });
    if (m.map) m.map.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  };
  // Ruta base (la página de la laptop está dos carpetas más adentro).
  const RAIZ = window.RAIZ_SIMULADOR || "";
  // El aula se carga de a poco: recién cuando se cierra la portada y mientras se leen
  // las instrucciones, así la página arranca rápido y sin trabas.
  const pendientes = [];
  let puedeCargar = !window.introAbierta;
  if (!puedeCargar)
    addEventListener("intro-cerrada", () => {
      setTimeout(() => {
        puedeCargar = true;
        pendientes.splice(0).forEach((f, i) => setTimeout(f, i * 400));
      }, 350);
    }, { once: true });
  const cargarGLB = (url, alCargar) => {
    if (!puedeCargar) {
      pendientes.push(() => cargarGLB(url, alCargar));
      return;
    }
    if (!THREE.GLTFLoader) return;
    const loader = new THREE.GLTFLoader();
    if (window.MeshoptDecoder) loader.setMeshoptDecoder(window.MeshoptDecoder);
    loader.load(url, alCargar, undefined, () => console.warn("No se pudo cargar " + url));
  };

  cargarGLB(RAIZ + "models/aula.glb?v=" + (window.VERSION_SIMULADOR || "1"), (gltf) => {
    const aula = gltf.scene;
    aula.traverse((o) => {
      if (!o.isMesh) return;
      o.userData.decorativoLaboratorio = true;
      o.matrixAutoUpdate = false;
      o.updateMatrix();
      ajustarMaterial(o.material);
      const nombre = o.material.name;
      if (/luz/i.test(nombre)) o.material.emissiveIntensity = 0.75;
      else if (/exterior/i.test(nombre)) o.material.emissiveIntensity = 0.55;
      else if (!o.material.userData.oscurecido) {
        // evita que las paredes blancas brillen demasiado con el resplandor (bloom)
        o.material.userData.oscurecido = true;
        o.material.color.multiplyScalar(/piso/i.test(nombre) ? 0.62 : 0.74);
      }
      // las superficies grandes ceden en profundidad a lo que está pegado sobre ellas
      // (franjas, cuadros, zócalos): así no parpadean en celulares
      if (/pared|piso|techo/i.test(nombre)) {
        o.material.polygonOffset = true;
        o.material.polygonOffsetFactor = 2;
        o.material.polygonOffsetUnits = 2;
      }
      // menos reflejo del entorno: el aula no debe verse lavada
      o.material.envMapIntensity = /pared/i.test(nombre) ? 0.12 : 0.3;
      if (/pared/i.test(nombre)) o.material.color.multiplyScalar(0.9);
      if (/piso/i.test(nombre)) o.material.roughness = 0.82;
      // el techo mira hacia abajo y casi no recibe luz: se le da un brillo propio suave
      if (/techo/i.test(nombre)) {
        o.material.emissive.setRGB(0.42, 0.41, 0.4);
        o.material.emissiveIntensity = 1;
      }
      if (/vidrio/i.test(o.material.name)) {
        o.material.transparent = true;
        o.material.opacity = 0.18;
        o.material.depthWrite = false;
      }
    });
    root.add(aula);
    decorarParedTrasera();
    dispatchEvent(new Event("aula-lista"));
  });

  // Pared del fondo del aula (detrás de los alumnos): antes era un muro blanco liso
  // que con la luz parecía no existir. Se le da zócalo, franja naranja, letrero de la
  // Universidad Autónoma, un periódico mural y un reloj que marca la hora real.
  function lienzo(w, h, dibujar) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    dibujar(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.LinearEncoding;
    t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
    return t;
  }
  function placa(ancho, alto, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), material);
    m.position.set(x, y, z);
    m.rotation.y = Math.PI; // mira hacia el interior del aula
    m.userData.decorativoLaboratorio = true;
    root.add(m);
    return m;
  }
  function redondeado(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function decorarParedTrasera() {
    const Z = 39.75;
    // polygonOffset negativo: las placas pegadas a la pared siempre quedan delante (sin parpadeo)
    const mate = (opc) =>
      new THREE.MeshStandardMaterial(
        Object.assign({ roughness: 0.9, metalness: 0, envMapIntensity: 0.15, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, opc),
      );
    // zócalo gris y franja naranja
    placa(100, 6.4, mate({ color: 0x6f7682 }), 0, -1.75, Z);
    placa(100, 0.55, mate({ color: 0xff6a00, emissive: 0x401000 }), 0, 1.7, Z - 0.02);
    placa(100, 0.18, mate({ color: 0xff6a00 }), 0, 16.6, Z - 0.02);

    // letrero institucional
    const letrero = lienzo(2048, 640, (g, w, h) => {
      g.fillStyle = "#1d2433";
      redondeado(g, 0, 0, w, h, 40);
      g.fill();
      g.fillStyle = "#ff6a00";
      g.fillRect(0, h - 26, w, 26);
      g.fillStyle = "#ffffff";
      g.font = "700 120px Poppins, Arial, sans-serif";
      g.fillText("Laboratorio de Cómputo", 560, 250);
      g.fillStyle = "#ffb27a";
      g.font = "500 70px Poppins, Arial, sans-serif";
      g.fillText("Universidad Autónoma del Perú", 566, 370);
      g.fillStyle = "#c9d0dc";
      g.font = "italic 56px Georgia, serif";
      g.fillText("Pasión por tu futuro", 566, 470);
    });
    const matLetrero = mate({ map: letrero });
    placa(30, 9.4, matLetrero, 0, 10, Z - 0.05);
    const logo = new Image();
    logo.onload = () => {
      const g = letrero.image.getContext("2d");
      const escala = Math.min(400 / logo.width, 380 / logo.height);
      const ancho = logo.width * escala;
      const alto = logo.height * escala;
      g.drawImage(logo, 90 + (400 - ancho) / 2, (614 - alto) / 2, ancho, alto);
      letrero.needsUpdate = true;
    };
    logo.src = RAIZ + "images/ua-simbolo.png";

    // periódico mural de corcho con avisos
    const mural = lienzo(1024, 640, (g, w, h) => {
      g.fillStyle = "#8a5a32";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#c89a63";
      g.fillRect(24, 24, w - 48, h - 48);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = Math.random() < 0.5 ? "rgba(120,80,40,0.25)" : "rgba(240,210,160,0.25)";
        g.fillRect(24 + Math.random() * (w - 48), 24 + Math.random() * (h - 48), 3, 3);
      }
      const nota = (x, y, rot, fondo, titulo, lineas) => {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.fillStyle = "rgba(0,0,0,0.25)";
        g.fillRect(8, 8, 280, 230);
        g.fillStyle = fondo;
        g.fillRect(0, 0, 280, 230);
        g.fillStyle = "#d32f2f";
        g.beginPath();
        g.arc(140, 16, 10, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#1d2433";
        g.font = "700 30px Poppins, Arial, sans-serif";
        g.fillText(titulo, 20, 66);
        g.font = "400 22px Poppins, Arial, sans-serif";
        lineas.forEach((l, i) => g.fillText(l, 20, 106 + i * 32));
        g.restore();
      };
      nota(60, 70, -0.05, "#fff8c4", "Normas", ["No comer ni beber", "junto a los equipos.", "Apaga tu PC al salir."]);
      nota(380, 50, 0.04, "#ffffff", "Antes de armar", ["Toca metal para", "descargar la estática.", "Desconecta la fuente."]);
      nota(690, 80, -0.03, "#d9f2ff", "Horario", ["Lunes a viernes", "8:00 a. m. - 10:00 p. m.", "Sábados 8:00 - 2:00"]);
      nota(230, 340, 0.03, "#ffe0cc", "Taller AUPER", ["Ensamblaje de PC", "paso a paso.", "¡Inscríbete!"]);
      nota(560, 350, -0.04, "#e8ffd9", "Recuerda", ["La RAM tiene una", "muesca: no la fuerces.", ""]);
    });
    placa(16, 10, mate({ map: mural }), -30, 9, Z - 0.05);

    // reloj de pared con la hora real
    const reloj = lienzo(512, 512, () => {});
    reloj.image.width = reloj.image.height = 256;
    reloj.image.getContext("2d").scale(0.5, 0.5);
    const dibujarReloj = () => {
      const g = reloj.image.getContext("2d");
      const ahora = new Date();
      g.setTransform(0.5, 0, 0, 0.5, 0, 0);
      g.clearRect(0, 0, 512, 512);
      g.fillStyle = "#1d2433";
      g.beginPath();
      g.arc(256, 256, 250, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#f7f7f5";
      g.beginPath();
      g.arc(256, 256, 222, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const largo = i % 5 === 0 ? 30 : 12;
        g.strokeStyle = i % 5 === 0 ? "#1d2433" : "#8a93a3";
        g.lineWidth = i % 5 === 0 ? 8 : 3;
        g.beginPath();
        g.moveTo(256 + Math.sin(a) * 205, 256 - Math.cos(a) * 205);
        g.lineTo(256 + Math.sin(a) * (205 - largo), 256 - Math.cos(a) * (205 - largo));
        g.stroke();
      }
      g.fillStyle = "#ff6a00";
      g.font = "700 28px Poppins, Arial, sans-serif";
      g.textAlign = "center";
      g.fillText("UA", 256, 175);
      const aguja = (angulo, largo, ancho, color) => {
        g.strokeStyle = color;
        g.lineWidth = ancho;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(256, 256);
        g.lineTo(256 + Math.sin(angulo) * largo, 256 - Math.cos(angulo) * largo);
        g.stroke();
      };
      const h = ahora.getHours() % 12, m = ahora.getMinutes(), s = ahora.getSeconds();
      aguja(((h + m / 60) / 12) * Math.PI * 2, 120, 14, "#1d2433");
      aguja(((m + s / 60) / 60) * Math.PI * 2, 175, 9, "#1d2433");
      aguja((s / 60) * Math.PI * 2, 190, 3, "#ff6a00");
      g.fillStyle = "#ff6a00";
      g.beginPath();
      g.arc(256, 256, 12, 0, Math.PI * 2);
      g.fill();
      reloj.needsUpdate = true;
    };
    dibujarReloj();
    setInterval(() => {
      if (root.visible && !document.hidden) dibujarReloj();
    }, 1000);
    const matReloj = mate({ map: reloj, transparent: true });
    placa(5, 5, matReloj, 26, 11, Z - 0.05);
  }

  const windowLight = new THREE.DirectionalLight(0xfff1e0, 0.35);
  windowLight.position.set(40, 14, -10);
  root.add(windowLight);

  // AUPER en 3D, flotando junto a la pizarra
  const auper = new THREE.Group();
  auper.position.set(23, -1.6, -1);
  auper.userData.decorativoLaboratorio = true;
  root.add(auper);
  {
    const luz = new THREE.PointLight(0xff7a1a, 0.45, 8, 2);
    luz.position.set(0, 2.5, 2);
    auper.add(luz);
  }
  {
    cargarGLB(
      RAIZ + "models/auper.glb?v=" + (window.VERSION_SIMULADOR || "1"),
      (gltf) => {
        const modelo = gltf.scene;
        modelo.scale.setScalar(2.4);
                modelo.traverse((o) => {
          if (!o.isMesh) return;
          o.userData.decorativoLaboratorio = true;
          ajustarMaterial(o.material);
          // el brillo naranja de la antena y el anillo
          const m = o.material;
          if (m && m.emissive && m.emissive.getHex() !== 0) {
            m.emissive.set(0xe04400);
            m.emissiveIntensity = 0.55;
            m.color.set(0xff5a00);
          }
        });
        auper.add(modelo);
        dispatchEvent(new Event("aula-lista"));
        // Cara en la pantalla del visor: ojos que parpadean y miran, boca que habla.
        const cara = document.createElement("canvas");
        cara.width = 256;
        cara.height = 170;
        const gc = cara.getContext("2d");
        gc.scale(0.5, 0.5);
        const texCara = new THREE.CanvasTexture(cara);
        texCara.encoding = THREE.LinearEncoding;
        const pantalla = new THREE.Mesh(
          new THREE.PlaneGeometry(1.24, 0.82),
          new THREE.MeshBasicMaterial({ map: texCara, transparent: true }),
        );
        pantalla.position.set(0, 1.56, 0.86);
        pantalla.userData.decorativoLaboratorio = true;
        modelo.add(pantalla);
        const anillo = modelo.getObjectByName("Anillo");
        const figura2D = document.getElementById("sky-figure");

        const ojos = { abiertos: 1, proximoParpadeo: 2, mirarX: 0, mirarY: 0, objetivoX: 0, objetivoY: 0, cambioMirada: 0 };
        let feliz = 0;
        let saltoHasta = 0;
        const dibujarCara = (t, habla) => {
          gc.setTransform(0.5, 0, 0, 0.5, 0, 0);
          gc.clearRect(0, 0, 512, 340);
          gc.fillStyle = "#0b1020";
          gc.beginPath();
          gc.moveTo(60, 0);
          gc.arcTo(512, 0, 512, 340, 60);
          gc.arcTo(512, 340, 0, 340, 60);
          gc.arcTo(0, 340, 0, 0, 60);
          gc.arcTo(0, 0, 512, 0, 60);
          gc.fill();
          // líneas de pantalla
          gc.fillStyle = "rgba(255,255,255,0.03)";
          for (let y = 0; y < 340; y += 8) gc.fillRect(0, y, 512, 3);
          const ox = ojos.mirarX * 22;
          const oy = ojos.mirarY * 14;
          gc.fillStyle = "#ff7a1a";
          [176, 336].forEach((x) => {
            const alto = 92 * ojos.abiertos;
            if (feliz > 0.5) {
              // ojos sonrientes en forma de arco
              gc.lineWidth = 22;
              gc.strokeStyle = "#ff7a1a";
              gc.lineCap = "round";
              gc.beginPath();
              gc.arc(x + ox, 150 + oy, 34, Math.PI * 1.1, Math.PI * 1.9);
              gc.stroke();
            } else {
              gc.beginPath();
              gc.ellipse(x + ox, 138 + oy, 34, Math.max(4, alto / 2), 0, 0, Math.PI * 2);
              gc.fill();
            }
          });
          // boca: se abre y cierra mientras AUPER habla
          const abre = habla ? 6 + Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3)) * 30 : 0;
          gc.lineWidth = 12;
          gc.strokeStyle = "#ffb27a";
          gc.lineCap = "round";
          if (abre > 2) {
            gc.fillStyle = "#ffb27a";
            gc.beginPath();
            gc.ellipse(256 + ox * 0.5, 252, 40, abre / 2 + 4, 0, 0, Math.PI * 2);
            gc.fill();
          } else {
            gc.beginPath();
            gc.arc(256 + ox * 0.5, 226, 44, Math.PI * 0.2, Math.PI * 0.8);
            gc.stroke();
          }
          texCara.needsUpdate = true;
        };

        // Salta y sonríe cuando una pieza encaja.
        const infoPanel = document.getElementById("info");
        if (infoPanel) {
          new MutationObserver(() => {
            if (/colocada correctamente/i.test(infoPanel.textContent || "")) {
              saltoHasta = reloj.getElapsedTime() + 1.2;
              feliz = 1;
            }
          }).observe(infoPanel, { childList: true, subtree: true });
        }

        const reloj = new THREE.Clock();
        let ultimoDibujo = 0;
        const flotar = () => {
          requestAnimationFrame(flotar);
          if (!root.visible || document.hidden) return;
          const t = reloj.getElapsedTime();
          const habla = !!(figura2D && figura2D.classList.contains("speaking"));
          // parpadeo y mirada
          if (t > ojos.proximoParpadeo) {
            const fase = (t - ojos.proximoParpadeo) / 0.16;
            ojos.abiertos = fase < 1 ? Math.abs(1 - fase * 2) : 1;
            if (fase >= 1) ojos.proximoParpadeo = t + 2 + Math.random() * 3;
          }
          if (t > ojos.cambioMirada) {
            ojos.objetivoX = (Math.random() - 0.5) * 1.6;
            ojos.objetivoY = (Math.random() - 0.5) * 1.2;
            ojos.cambioMirada = t + 1.5 + Math.random() * 2.5;
          }
          ojos.mirarX += (ojos.objetivoX - ojos.mirarX) * 0.08;
          ojos.mirarY += (ojos.objetivoY - ojos.mirarY) * 0.08;
          feliz = Math.max(0, feliz - 0.004);
          // flotar; da un saltito si una pieza encajó
          const salto = t < saltoHasta ? Math.sin(((saltoHasta - t) / 1.2) * Math.PI) * 1.4 : 0;
          auper.position.y = -1.6 + Math.sin(t * 1.6) * 0.3 + salto;
          // mira a la cámara, asiente al hablar y gira de alegría al saltar
          const giro = t < saltoHasta ? ((saltoHasta - t) / 1.2) * Math.PI * 2 : 0;
          modelo.rotation.y =
            Math.atan2(cam.position.x - auper.position.x, cam.position.z - auper.position.z) +
            Math.sin(t * 0.5) * 0.18 + giro;
          modelo.rotation.x = habla ? Math.sin(t * 4) * 0.05 : Math.sin(t * 0.8) * 0.02;
          modelo.rotation.z = Math.sin(t * 1.1) * 0.04;
          if (anillo && anillo.material.emissive) {
            anillo.material.emissiveIntensity = 0.45 + (habla ? 0.35 : 0.15) * (0.5 + 0.5 * Math.sin(t * (habla ? 9 : 2.5)));
          }
          // la cara se redibuja ~15 veces por segundo y solo si la cámara está cerca
          if (t - ultimoDibujo > 0.066 && cam.position.distanceToSquared(auper.position) < 3600) {
            ultimoDibujo = t;
            dibujarCara(t, habla);
          }
        };
        flotar();
      },
    );
  }

  scene.background = new THREE.Color(FONDO);
  scene.fog = new THREE.Fog(FONDO, 70, 160);

  window.setLaboratorioVisible = (visible) => {
    root.visible = visible;
    scene.background = visible ? new THREE.Color(FONDO) : backgroundOriginal;
    scene.fog = visible ? new THREE.Fog(FONDO, 70, 160) : fogOriginal;
    const button = document.getElementById("laboratorio-toggle");
    if (!button) return;
    button.setAttribute("aria-pressed", String(visible));
    button.textContent = visible ? "Sí" : "No";
  };
  const botonLab = document.getElementById("laboratorio-toggle");
  if (botonLab)
    botonLab.addEventListener("click", () => {
      window.setLaboratorioVisible(!root.visible);
    });
})();
