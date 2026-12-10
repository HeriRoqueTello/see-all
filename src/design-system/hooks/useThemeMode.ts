import { useEffect, useState } from "react";

export type ThemeMode = "dark" | "light";

const read = (): ThemeMode => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Tema activo leído del atributo data-theme de <html>. Los componentes de React Bits lo reciben como prop. */
export function useThemeMode(): ThemeMode {
  const [mode, setMode] = useState<ThemeMode>(read);

  useEffect(() => {
    const observer = new MutationObserver(() => setMode(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  return mode;
}
