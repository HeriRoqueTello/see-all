import "./i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { useTranslation } from "react-i18next";
import { App } from "./app/App";
import "./design-system/styles/global.css";

/** Vuelve a montar la app al cambiar de idioma para que todos los textos se actualicen. */
function LocalizedApp() {
  const { i18n } = useTranslation();
  return <App key={i18n.language} />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LocalizedApp />
  </StrictMode>,
);
