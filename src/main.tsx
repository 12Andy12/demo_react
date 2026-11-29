import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { IntlayerProvider } from "react-intlayer";

import { ThemeProvider } from "@/theme/theme";
import App from "./App.tsx";
import "./index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient.tsx";
import { ChatSocketProvider } from "./lib/chatSocket.tsx";
import { scheduleLogoCleanup } from "./lib/db.ts";
import { bindVisualViewport } from "./lib/visualViewport.ts";
import { bindPullToRefresh } from "./lib/pullToRefresh.ts";

scheduleLogoCleanup();
bindVisualViewport();
bindPullToRefresh();

createRoot(document.getElementById("root")!).render(
  <IntlayerProvider>
    <QueryClientProvider client={queryClient}>
      <ChatSocketProvider>
        <ThemeProvider>
          <StrictMode>
            <App />
          </StrictMode>
        </ThemeProvider>
      </ChatSocketProvider>
    </QueryClientProvider>
  </IntlayerProvider>,
);
