import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import { DevSimulator } from "./games/halli-galli/screens/DevSimulator";

const isDevRoute = window.location.pathname === "/dev" && import.meta.env.DEV;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isDevRoute ? (
      <DevSimulator />
    ) : (
      <BrowserRouter>
        <App />
      </BrowserRouter>
    )}
  </StrictMode>
);
