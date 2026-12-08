import { defineConfig } from "vite";

export default defineConfig({
  // Las librerías y modelos se cargan como scripts clásicos desde public/
  publicDir: "public",
  server: {
    open: true,
    port: 5173,
    // sin caché en desarrollo: cada recarga usa los archivos más nuevos
    headers: { "Cache-Control": "no-store" },
    // detecta archivos nuevos aunque lleguen desde otra herramienta
    watch: { usePolling: true, interval: 400 },
  },
  build: { outDir: "dist", assetsInlineLimit: 0 },
});
