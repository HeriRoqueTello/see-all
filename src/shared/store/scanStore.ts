import { create } from "zustand";
import { api, errorMessage, scanEvents } from "../api/commands";
import type { ScanProgress, Summary } from "../api/types";

type ScanStatus = "idle" | "scanning" | "done";

interface ScanState {
  status: ScanStatus;
  target: string | null;
  progress: ScanProgress | null;
  summary: Summary | null;
  error: string | null;
  /** Cambia cada vez que el índice se modifica, para que las vistas recarguen */
  revision: number;

  startScan: (root: string) => Promise<void>;
  cancelScan: () => Promise<void>;
  refreshSummary: () => Promise<void>;
  /** Vuelve a leer solo una carpeta del escaneo actual */
  rescanFolder: (path: string) => Promise<void>;
  markIndexChanged: () => void;
}

export const useScanStore = create<ScanState>((set, get) => ({
  status: "idle",
  target: null,
  progress: null,
  summary: null,
  error: null,
  revision: 0,

  startScan: async (root) => {
    set({ status: "scanning", target: root, progress: null, error: null });
    try {
      await api.startScan(root);
    } catch (error) {
      set({ status: get().summary ? "done" : "idle", error: errorMessage(error) });
    }
  },

  cancelScan: async () => {
    await api.cancelScan();
  },

  refreshSummary: async () => {
    const summary = await api.getSummary();
    set((state) => ({
      summary,
      revision: state.revision + 1,
      status: state.status === "scanning" ? "scanning" : summary ? "done" : "idle",
    }));
  },

  rescanFolder: async (path) => {
    const summary = await api.rescanFolder(path);
    set((state) => ({ summary, revision: state.revision + 1 }));
  },

  markIndexChanged: () => {
    void get().refreshSummary();
  },
}));

let listenersBound = false;

/** Conecta los eventos del escaneo con el store. Se llama una sola vez al iniciar la app. */
export async function bindScanEvents(): Promise<void> {
  if (listenersBound) return;
  listenersBound = true;

  await scanEvents.onProgress((progress) => useScanStore.setState({ progress }));
  await scanEvents.onDone((summary) =>
    useScanStore.setState((state) => ({
      status: "done",
      summary,
      error: null,
      revision: state.revision + 1,
    })),
  );
  await scanEvents.onError((message) =>
    useScanStore.setState((state) => ({
      status: state.summary ? "done" : "idle",
      error: message,
    })),
  );

  // El último escaneo guardado puede haberse cargado antes de conectar los eventos
  await useScanStore.getState().refreshSummary();
}
