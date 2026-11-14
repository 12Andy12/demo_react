import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { IntlayerProvider } from "react-intlayer";

import "./index.css";
import App from "./App.tsx";
import { ThemeProvider } from "@/theme/theme";

createRoot(document.getElementById("root")!).render(
  <IntlayerProvider>
    <ThemeProvider>
      <StrictMode>
        <App />
      </StrictMode>
    </ThemeProvider>
  </IntlayerProvider>,
);
