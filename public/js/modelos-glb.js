// Carga los modelos .glb comprimidos (Meshopt + WebP) y los deja listos
// con la misma forma que usaba el lector anterior: una malla por nodo,
// con la transformación ya aplicada y el nombre original del nodo.
(function () {
  const PIEZAS = ["case", "glass", "psu", "mobo", "aio", "ram", "gpu", "mouse", "mon", "spk"];
  const BASE = {};
  let cargador = null;

  function nuevoCargador() {
    if (cargador) return cargador;
    cargador = new THREE.GLTFLoader();
    if (window.MeshoptDecoder) cargador.setMeshoptDecoder(window.MeshoptDecoder);
    return cargador;
  }

  // Convierte atributos cuantizados a Float32 para poder aplicar la transformación del nodo.
  function aFlotante(geo) {
    Object.keys(geo.attributes).forEach((nombre) => {
      const a = geo.attributes[nombre];
      if (!a.isInterleavedBufferAttribute && !a.normalized && a.array instanceof Float32Array) return;
      const n = a.count, s = a.itemSize, arr = new Float32Array(n * s);
      const lee = [a.getX, a.getY, a.getZ, a.getW];
      for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) arr[i * s + j] = lee[j].call(a, i);
      geo.setAttribute(nombre, new THREE.BufferAttribute(arr, s));
    });
    return geo;
  }

  function prepararTexturas(mat) {
    // Se mantienen en lineal, igual que el lector anterior, para conservar los colores.
    ["map", "emissiveMap", "metalnessMap", "roughnessMap", "normalMap"].forEach((k) => {
      if (mat[k]) mat[k].encoding = THREE.LinearEncoding;
    });
    // Chapas perforadas (rejillas y filtros): los agujeros se recortan, no se mezclan.
    if (/perforada/i.test(mat.name || "")) {
      mat.transparent = false;
      mat.alphaTest = 0.5;
      mat.depthWrite = true;
      mat.side = THREE.DoubleSide;
      if (mat.map) {
        mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping;
        mat.map.anisotropy = 4;
      }
    }
    if (mat.emissive && mat.emissive.r + mat.emissive.g + mat.emissive.b > 0) {
      const es = (mat.userData && mat.userData.es) || 1;
      mat.emissiveIntensity = Math.min(es, 1.6);
    }
  }

  async function cargarUno(id) {
    const datos = await fetch("models/" + id + ".glb?v=" + (window.VERSION_SIMULADOR || "1")).then((r) => {
      if (!r.ok) throw new Error("No se encontró models/" + id + ".glb");
      return r.arrayBuffer();
    });
    const gltf = await new Promise((ok, mal) => nuevoCargador().parse(datos, "", ok, mal));
    const parser = gltf.parser;
    const json = parser.json;
    const nodos = await parser.getDependencies("node");
    const mats = await parser.getDependencies("material");
    mats.forEach(prepararTexturas);
    // Las piezas modeladas en Blender (gama media y baja) guardan colores lineales:
    // se pasan a sRGB para verse como en Blender con el renderizador lineal.
    if (/-/.test(id))
      mats.forEach((m) => {
        if (m.color) m.color.convertLinearToSRGB();
      });
    // Cases de gama media y baja: tonos un poco más claros para que se vean
    // la rejilla, los postes, los pasacables y los huecos de atrás.
    if (/-case$/.test(id))
      mats.forEach((m) => {
        const tono = { E_negro: 0x24272d, E_interior: 0x6a707b, E_frente: 0x2a2d33, E_goma: 0x101113 }[m.name];
        if (tono) m.color.setHex(tono);
        if (/perforada/i.test(m.name)) m.color.setHex(0x9aa0aa);
      });
    const lista = json.nodes.map((n, i) => {
      const obj = nodos[i];
      const malla = obj.isMesh ? obj : obj.children.find((c) => c.isMesh);
      const geo = aFlotante(malla.geometry.clone());
      obj.updateMatrix();
      geo.applyMatrix4(obj.matrix);
      geo.computeBoundingBox();
      const prim = json.meshes[n.mesh].primitives[0];
      return { geo, mat: prim.material || 0, nombre: n.name || "" };
    });
    BASE[id] = { lista, mats };
  }

  // Devuelve mallas nuevas (con materiales propios) cada vez que se pide una pieza.
  window.modeloPieza = (id) => {
    const b = BASE[id];
    if (!b) return null;
    const mats = b.mats.map((m) => m.clone());
    const meshes = b.lista.map((n) => {
      const m = new THREE.Mesh(n.geo, mats[n.mat]);
      m.name = n.nombre;
      return m;
    });
    return { meshes, mats };
  };
  window.hayModelo = (id) => !!BASE[id];

  window.prepararModelos = (alAvanzar) => {
    let listos = 0;
    return Promise.all(
      PIEZAS.map((id) =>
        cargarUno(id)
          .catch((e) => console.warn(e.message))
          .finally(() => alAvanzar && alAvanzar(++listos, PIEZAS.length)),
      ),
    );
  };
  window.cargarModeloExtra = (id) => cargarUno(id);
})();
