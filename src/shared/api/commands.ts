import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  DirStat,
  Drive,
  ExecutionResult,
  FilePage,
  FileQuery,
  HistoryItem,
  KnownFolder,
  OrganizePlan,
  OrganizeRequest,
  ScanProgress,
  Summary,
  TrashResult,
  UndoResult,
} from "./types";

// Cada función envuelve un comando de Rust con su tipo de entrada y salida.

export const api = {
  startScan: (root: string) => invoke<void>("start_scan", { root }),
  cancelScan: () => invoke<void>("cancel_scan"),
  getSummary: () => invoke<Summary | null>("get_summary"),

  queryFiles: (query: FileQuery) => invoke<FilePage>("query_files", { query }),
  topDirs: (limit: number) => invoke<DirStat[]>("top_dirs", { limit }),
  trashFiles: (paths: string[]) => invoke<TrashResult>("trash_files", { paths }),
  openPath: (path: string) => invoke<void>("open_path", { path }),
  revealPath: (path: string) => invoke<void>("reveal_path", { path }),

  organizePreview: (request: OrganizeRequest) => invoke<OrganizePlan>("organize_preview", { request }),
  organizeApply: (request: OrganizeRequest) => invoke<ExecutionResult>("organize_apply", { request }),
  organizeUndo: (id: string) => invoke<UndoResult>("organize_undo", { id }),
  organizeHistory: () => invoke<HistoryItem[]>("organize_history"),

  listDrives: () => invoke<Drive[]>("list_drives"),
  knownFolders: () => invoke<KnownFolder[]>("known_folders"),
};

// Eventos que emite el escaneo en segundo plano.

export const scanEvents = {
  onProgress: (handler: (progress: ScanProgress) => void): Promise<UnlistenFn> =>
    listen<ScanProgress>("scan://progress", (event) => handler(event.payload)),
  onDone: (handler: (summary: Summary) => void): Promise<UnlistenFn> =>
    listen<Summary>("scan://done", (event) => handler(event.payload)),
  onError: (handler: (message: string) => void): Promise<UnlistenFn> =>
    listen<string>("scan://error", (event) => handler(event.payload)),
};

/** Convierte cualquier error de invoke en un texto legible. */
export function errorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  return "Ocurrió un error inesperado";
}
