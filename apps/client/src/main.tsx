import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { DevSimulator } from "./screens/DevSimulator";

const isDevRoute = window.location.pathname === "/dev" && import.meta.env.DEV;

createRoot(document.getElementById("root")!).render(
  <StrictMode>{isDevRoute ? <DevSimulator /> : <App />}</StrictMode>
);
