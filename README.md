# Simulador de Ensamblaje en 3D

Proyecto universitario — Universidad Autónoma del Perú.

## Cómo ejecutarlo

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173
npm test         # pruebas de los datos de componentes
npm run build    # genera la carpeta dist/ para subir a la web
```

## Publicar en Cloudflare Pages
1. En Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** y elige este repositorio.
2. Framework preset: **None** (o Vite).
3. Build command: `npm run build` · Build output directory: `dist`.
4. Variable de entorno opcional: `NODE_VERSION = 20`.

El archivo `public/_headers` configura la caché (scripts, modelos, audios y fuentes).

## Estructura
- `index.html` — página principal (PC de escritorio)
- `public/js/` — lógica del simulador y librerías de Three.js
- `public/models/` — modelos 3D comprimidos (.glb con Meshopt y WebP), incluida el aula
- `public/ensamblaje3d_con_laptop/` — modo laptop
- `public/audio/auper/` — voz de AUPER, la guía (ver `GUION-AUPER.txt`)
- `blender/` — archivos de Blender del aula y de AUPER (`aula.blend`, `auper.blend`)
- `tests/` — pruebas automáticas

## Créditos
Modelo base: «Gaming Desktop PC» por Yolala1232 (Sketchfab), licencia CC-BY-4.0.
Guía AUPER: modelada en Blender para este proyecto.

## Novedades
- Gamas baja, media y alta con piezas e instrucciones propias.
- Instrucciones paso a paso con dibujos y paso de conexión de cables.
- AUPER: guía de la Universidad Autónoma del Perú; habla por defecto y se puede silenciar (parlante junto a AUPER o engranaje).
- Configuración en el engranaje (arriba a la derecha).
- Cases propios por gama (media y baja) modelados en Blender: rejilla bajo la fuente, postes de bronce, pasacables de goma, huecos traseros reales.
- Armado animado: cada pieza se acerca, se alinea y encaja; los tornillos entran girando, los seguros de la RAM se cierran, los cables se tienden y los ventiladores giran al encender.
- AUPER 3D en el aula con cara animada (parpadea, mira, habla y salta cuando una pieza encaja).
