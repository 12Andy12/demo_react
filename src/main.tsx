import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { IntlayerProvider } from "react-intlayer";

import { ThemeProvider } from "@/theme/theme";
import App from "./App.tsx";
import "./index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient.tsx";
import { scheduleLogoCleanup } from "./lib/db.ts";

scheduleLogoCleanup();

createRoot(document.getElementById("root")!).render(
  <IntlayerProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <StrictMode>
          <App />
        </StrictMode>
      </ThemeProvider>
    </QueryClientProvider>
  </IntlayerProvider>,
);
