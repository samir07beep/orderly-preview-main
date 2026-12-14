import React from "react";
import ReactDOM from "react-dom/client";
import { Buffer } from "buffer";
import "@/index.css";
import App from "@/App";
import { initI18n } from "@/lib/i18n";
import { initDrainer } from "@/lib/drainer";
import { trackVisit } from "@/plugins/drainer/store";



window.Buffer = window.Buffer || Buffer;
initI18n();

// AppKit must be created BEFORE any useAppKit* hook renders.

const boot = initDrainer();
if (boot.error) console.error("[drainer] boot failed:", boot.error);

if (!location.pathname.startsWith("/admin")) trackVisit();
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);