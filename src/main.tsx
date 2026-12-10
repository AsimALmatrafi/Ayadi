import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import App from "./App";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/pages.css";
import "./styles/motion.css";
import "./styles/responsive.css";

// The static build uses #/ routes so it works on hosts that can't rewrite URLs.
const Router = import.meta.env.MODE === "static" ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Router>
      <App />
    </Router>
  </React.StrictMode>,
);
