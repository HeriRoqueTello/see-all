import "../i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../design-system/styles/global.css";
import { InstallerApp } from "./InstallerApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <InstallerApp />
  </StrictMode>,
);
