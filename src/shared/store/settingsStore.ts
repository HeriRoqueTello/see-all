import { create } from "zustand";
import { toast } from "@/design-system";
import { api, errorMessage } from "../api/commands";
import { detectLanguage, i18n, setLanguage, type Language } from "@/i18n";
import type { Settings } from "../api/types";

const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  language: "",
  excludedPaths: [],
  autoOrganizeDownloads: false,
  organizeByDate: false,
  organizeRules: [],
  closeToTray: true,
  startWithWindows: false,
  explorerContextMenu: false,
  diskAlerts: true,
  diskAlertPercent: 90,
  includeOnlineFiles: false,
};

interface SettingsState {
  settings: Settings;
  loaded: boolean;
  load: () => Promise<void>;
  update: (changes: Partial<Settings>) => Promise<void>;
}

/** Preferencias del usuario. Se guardan en el motor y el tema se aplica al documento. */
export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loaded: false,

  load: async () => {
    const settings = await api.getSettings();
    applyTheme(settings);
    set({ settings, loaded: true });
    // La primera vez se usa el idioma del sistema y se guarda para el motor
    if (!settings.language) {
      await get().update({ language: detectLanguage() });
    } else {
      setLanguage(settings.language as Language);
    }
  },

  update: async (changes) => {
    const previous = get().settings;
    const next = { ...previous, ...changes };
    // Se aplica al instante y se revierte si el motor no pudo guardar
    applyTheme(next);
    if (changes.language) setLanguage(changes.language as Language);
    set({ settings: next });
    try {
      set({ settings: await api.updateSettings(next) });
    } catch (error) {
      applyTheme(previous);
      set({ settings: previous });
      toast.error(i18n.t("settingsStore.saveError"), errorMessage(error));
    }
  },
}));

function applyTheme(settings: Settings) {
  document.documentElement.dataset.theme = settings.theme;
}
