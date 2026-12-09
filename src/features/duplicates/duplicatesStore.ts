import { create } from "zustand";
import { toast } from "@/design-system";
import { api, duplicateEvents, errorMessage } from "@/shared/api/commands";
import type { DuplicateGroup, DuplicateProgress, DuplicateReport } from "@/shared/api/types";

type Status = "idle" | "running" | "done";

interface DuplicatesState {
  status: Status;
  progress: DuplicateProgress | null;
  report: DuplicateReport | null;
  start: (minSize: number) => Promise<void>;
  cancel: () => Promise<void>;
  /** Quita del reporte archivos que ya se enviaron a la Papelera */
  removeFiles: (paths: string[]) => void;
}

/** Vive fuera de la pantalla para que la búsqueda siga aunque el usuario cambie de sección. */
export const useDuplicatesStore = create<DuplicatesState>((set, get) => ({
  status: "idle",
  progress: null,
  report: null,

  start: async (minSize) => {
    await bindDuplicateEvents();
    set({ status: "running", progress: null });
    try {
      await api.startDuplicates(minSize);
    } catch (error) {
      set({ status: get().report ? "done" : "idle" });
      toast.error("No se pudo buscar duplicados", errorMessage(error));
    }
  },

  cancel: async () => {
    await api.cancelDuplicates();
  },

  removeFiles: (paths) => {
    const report = get().report;
    if (!report) return;
    const removed = new Set(paths);
    const groups = report.groups
      .map((group) => withoutFiles(group, removed))
      .filter((group) => group.files.length > 1);
    set({ report: summarize(groups, report.durationMs) });
  },
}));

function withoutFiles(group: DuplicateGroup, removed: Set<string>): DuplicateGroup {
  const files = group.files.filter((file) => !removed.has(file.path));
  return { ...group, files, wasted: group.size * Math.max(files.length - 1, 0) };
}

function summarize(groups: DuplicateGroup[], durationMs: number): DuplicateReport {
  return {
    groups,
    durationMs,
    totalWasted: groups.reduce((sum, group) => sum + group.wasted, 0),
    duplicateFiles: groups.reduce((sum, group) => sum + group.files.length - 1, 0),
  };
}

let bound = false;

async function bindDuplicateEvents() {
  if (bound) return;
  bound = true;
  await duplicateEvents.onProgress((progress) => useDuplicatesStore.setState({ progress }));
  await duplicateEvents.onDone((report) => useDuplicatesStore.setState({ status: "done", report }));
  await duplicateEvents.onError((message) => {
    useDuplicatesStore.setState((state) => ({ status: state.report ? "done" : "idle" }));
    toast.info("Búsqueda detenida", message);
  });
}
