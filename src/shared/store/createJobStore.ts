import type { UnlistenFn } from "@tauri-apps/api/event";
import { create } from "zustand";
import { toast } from "@/design-system";
import { i18n } from "@/i18n";
import { errorMessage } from "../api/commands";

type JobStatus = "idle" | "running" | "done";

export interface JobState<P, R, A extends unknown[]> {
  status: JobStatus;
  progress: P | null;
  report: R | null;
  start: (...args: A) => Promise<void>;
  cancel: () => Promise<void>;
  setReport: (report: R) => void;
}

interface JobEvents<P, R> {
  onProgress: (handler: (progress: P) => void) => Promise<UnlistenFn>;
  onDone: (handler: (report: R) => void) => Promise<UnlistenFn>;
  onError: (handler: (message: string) => void) => Promise<UnlistenFn>;
}

interface JobConfig<P, R, A extends unknown[]> {
  events: JobEvents<P, R>;
  start: (...args: A) => Promise<void>;
  cancel: () => Promise<void>;
  /** Título del aviso si no se pudo iniciar */
  startErrorTitle: string;
}

/** Store para una tarea larga del motor (progreso, resultado y cancelación).
 *  Vive fuera de las pantallas para que la tarea siga aunque el usuario navegue. */
export function createJobStore<P, R, A extends unknown[] = []>(config: JobConfig<P, R, A>) {
  let bound = false;

  const store = create<JobState<P, R, A>>((set, get) => ({
    status: "idle",
    progress: null,
    report: null,

    start: async (...args) => {
      await bindEvents();
      set({ status: "running", progress: null });
      try {
        await config.start(...args);
      } catch (error) {
        set({ status: get().report ? "done" : "idle" });
        toast.error(config.startErrorTitle, errorMessage(error));
      }
    },

    cancel: config.cancel,
    setReport: (report) => set({ report }),
  }));

  async function bindEvents() {
    if (bound) return;
    bound = true;
    await config.events.onProgress((progress) => store.setState({ progress }));
    await config.events.onDone((report) => store.setState({ status: "done", report }));
    await config.events.onError((message) => {
      store.setState((state) => ({ status: state.report ? "done" : "idle" }));
      toast.info(i18n.t("jobs.stopped"), message);
    });
  }

  return store;
}
