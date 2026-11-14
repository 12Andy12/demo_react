import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite";

import { intlayer } from "vite-intlayer";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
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
