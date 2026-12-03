import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite";

import { intlayer } from "vite-intlayer";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  server: {
    // Прод-сборка ходит на /api/v1 того же хоста. В dev Vite пересылает это на локальный API.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
        ws: true,
        // API собирает ссылку в письме из этих заголовков, а не из своего порта 8000.
        xfwd: true,
      },
    },
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    intlayer(),
    tailwindcss(),
  ],
  resolve: {
    // Нативно связывает пути Vite с tsconfig.app.json без плагинов и path.resolve
    tsconfigPaths: true, 
  },
});
