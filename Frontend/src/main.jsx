import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { NotificationProvider } from "./components/common/NotificationStack.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>
        <ReactQueryDevtools />
        <App />
      </NotificationProvider>
    </QueryClientProvider>
  </StrictMode>,
);
