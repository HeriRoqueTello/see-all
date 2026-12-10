import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

// Configuración pensada para Tauri: puerto fijo y sin vigilar la carpeta de Rust
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    watch: { ignored: ["**/src-tauri/**"] },
  },
  build: {
    target: "es2022",
    // App de escritorio: el paquete se carga desde el disco, no por red
    chunkSizeWarningLimit: 1500,
    // Dos páginas: la app (index.html) y el instalador animado (installer.html)
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        installer: fileURLToPath(new URL("./installer.html", import.meta.url)),
      },
    },
  },
});
