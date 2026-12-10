import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export type Language = "es" | "en" | "pt";

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: "es", label: "Español" },
  { code: "en", label: "English" },
  { code: "pt", label: "Português" },
];

/** Locale para fechas y números de cada idioma. */
const LOCALES: Record<Language, string> = { es: "es-ES", en: "en-US", pt: "pt-BR" };

// Carga todos los archivos locales/<idioma>/<namespace>.json sin tener que registrarlos a mano
const modules = import.meta.glob<{ default: Record<string, unknown> }>("./locales/*/*.json", { eager: true });
const resources: Record<string, Record<string, Record<string, unknown>>> = {};
for (const [path, module] of Object.entries(modules)) {
  const match = path.match(/\.\/locales\/([a-z]+)\/([\w-]+)\.json$/);
  if (!match) continue;
  const [, language, namespace] = match;
  (resources[language] ??= {})[namespace] = module.default;
}

/** Idioma del sistema si es uno de los soportados; si no, español. */
export function detectLanguage(): Language {
  const code = navigator.language.slice(0, 2).toLowerCase();
  return code === "en" || code === "pt" ? code : "es";
}

void i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: "es",
  defaultNS: "common",
  interpolation: { escapeValue: false },
});

export function setLanguage(language: Language) {
  void i18n.changeLanguage(language);
  document.documentElement.lang = language;
}

export function currentLanguage(): Language {
  const language = i18n.language.slice(0, 2);
  return language === "en" || language === "pt" ? language : "es";
}

/** "es-ES", "en-US" o "pt-BR", para Intl y toLocaleString. */
export function currentLocale(): string {
  return LOCALES[currentLanguage()];
}

export { i18n };
