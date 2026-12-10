import { relaunch } from "@tauri-apps/plugin-process";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { create } from "zustand";
import { toast } from "@/design-system";
import { i18n } from "@/i18n";
import { errorMessage } from "@/shared/api/commands";

type UpdateStatus = "idle" | "checking" | "upToDate" | "available" | "downloading" | "error";

interface UpdateState {
  status: UpdateStatus;
  update: Update | null;
  downloaded: number;
  total: number;
  error: string | null;
  checkForUpdates: (silent?: boolean) => Promise<void>;
  installUpdate: () => Promise<void>;
}

/** Actualizaciones desde los Releases de GitHub con el plugin oficial de Tauri. */
export const useUpdateStore = create<UpdateState>((set, get) => ({
  status: "idle",
  update: null,
  downloaded: 0,
  total: 0,
  error: null,

  checkForUpdates: async (silent = false) => {
    set({ status: "checking", error: null });
    try {
      const update = await check();
      set({ update, status: update ? "available" : "upToDate" });
    } catch (error) {
      // Al revisar en segundo plano los errores (sin internet, sin releases) no se muestran
      set({ status: silent ? "idle" : "error", error: errorMessage(error) });
    }
  },

  installUpdate: async () => {
    const update = get().update;
    if (!update) return;

    set({ status: "downloading", downloaded: 0, total: 0 });
    try {
      await update.downloadAndInstall((event) => {
        if (event.event === "Started") set({ total: event.data.contentLength ?? 0 });
        if (event.event === "Progress") set((state) => ({ downloaded: state.downloaded + event.data.chunkLength }));
      });
      await relaunch();
    } catch (error) {
      set({ status: "error", error: errorMessage(error) });
      toast.error(i18n.t("updates:installError"), errorMessage(error));
    }
  },
}));
