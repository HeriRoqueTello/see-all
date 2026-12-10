import { invoke } from "@tauri-apps/api/core";
import { i18n } from "@/i18n";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  AppCache,
  AutoOrganized,
  CleanupReport,
  DirStat,
  Drive,
  DuplicateProgress,
  DuplicateReport,
  ExecutionResult,
  FilePage,
  FileQuery,
  HistoryItem,
  HistoryPoint,
  InstalledProgram,
  KnownFolder,
  LaunchRequest,
  MoveResult,
  OrganizePlan,
  OrganizeRequest,
  PreviewInfo,
  RecycleBinInfo,
  ScanComparison,
  ScanProgress,
  Settings,
  SimilarProgress,
  SimilarReport,
  Summary,
  SystemFile,
  TrashResult,
  TreeLevel,
  UndoResult,
} from "./types";

// Cada función envuelve un comando de Rust con su tipo de entrada y salida.

export const api = {
  startScan: (root: string) => invoke<void>("start_scan", { root }),
  cancelScan: () => invoke<void>("cancel_scan"),
  getSummary: () => invoke<Summary | null>("get_summary"),
  rescanFolder: (path: string) => invoke<Summary>("rescan_folder", { path }),

  startDuplicates: (minSize: number) => invoke<void>("start_duplicates", { minSize }),
  cancelDuplicates: () => invoke<void>("cancel_duplicates"),
  startSimilar: () => invoke<void>("start_similar"),
  cancelSimilar: () => invoke<void>("cancel_similar"),

  scanHistory: (root: string) => invoke<HistoryPoint[]>("scan_history", { root }),
  compareScans: (root: string) => invoke<ScanComparison | null>("compare_scans", { root }),

  analyzeCleanup: () => invoke<CleanupReport>("analyze_cleanup"),
  findCaches: () => invoke<AppCache[]>("find_caches"),
  recycleBinInfo: () => invoke<RecycleBinInfo>("recycle_bin_info"),
  emptyRecycleBin: () => invoke<void>("empty_recycle_bin"),
  systemFiles: () => invoke<SystemFile[]>("system_files"),
  listPrograms: () => invoke<InstalledProgram[]>("list_programs"),
  uninstallProgram: (id: string) => invoke<void>("uninstall_program", { id }),
  thumbnailCacheSize: () => invoke<number>("thumbnail_cache_size"),
  clearThumbnailCache: () => invoke<void>("clear_thumbnail_cache"),

  getSettings: () => invoke<Settings>("get_settings"),
  updateSettings: (settings: Settings) => invoke<Settings>("update_settings", { settings }),

  queryFiles: (query: FileQuery) => invoke<FilePage>("query_files", { query }),
  topDirs: (limit: number) => invoke<DirStat[]>("top_dirs", { limit }),
  dirChildren: (path?: string) => invoke<TreeLevel>("dir_children", { path: path ?? null }),
  trashFiles: (paths: string[]) => invoke<TrashResult>("trash_files", { paths }),
  movePaths: (paths: string[], destination: string) => invoke<MoveResult>("move_paths", { paths, destination }),
  renamePath: (path: string, newName: string) => invoke<string>("rename_path", { path, newName }),
  exportCsv: (query: FileQuery, destination: string) => invoke<number>("export_csv", { query, destination }),
  getPreview: (path: string) => invoke<PreviewInfo>("get_preview", { path }),
  openPath: (path: string) => invoke<void>("open_path", { path }),
  revealPath: (path: string) => invoke<void>("reveal_path", { path }),

  organizePreview: (request: OrganizeRequest) => invoke<OrganizePlan>("organize_preview", { request }),
  organizeApply: (request: OrganizeRequest) => invoke<ExecutionResult>("organize_apply", { request }),
  organizeUndo: (id: string) => invoke<UndoResult>("organize_undo", { id }),
  organizeHistory: () => invoke<HistoryItem[]>("organize_history"),

  listDrives: () => invoke<Drive[]>("list_drives"),
  knownFolders: () => invoke<KnownFolder[]>("known_folders"),
  takeLaunchRequest: () => invoke<LaunchRequest | null>("take_launch_request"),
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

// Eventos de la búsqueda de duplicados.

export const duplicateEvents = {
  onProgress: (handler: (progress: DuplicateProgress) => void): Promise<UnlistenFn> =>
    listen<DuplicateProgress>("duplicates://progress", (event) => handler(event.payload)),
  onDone: (handler: (report: DuplicateReport) => void): Promise<UnlistenFn> =>
    listen<DuplicateReport>("duplicates://done", (event) => handler(event.payload)),
  onError: (handler: (message: string) => void): Promise<UnlistenFn> =>
    listen<string>("duplicates://error", (event) => handler(event.payload)),
};

/** Aviso cuando el orden automático movió un archivo de Descargas. */
export const onAutoOrganized = (handler: (moved: AutoOrganized) => void): Promise<UnlistenFn> =>
  listen<AutoOrganized>("organizer://auto", (event) => handler(event.payload));

/** Pedido de abrir algo cuando la app ya estaba abierta (clic derecho en el Explorador). */
export const onLaunchRequest = (handler: (request: LaunchRequest) => void): Promise<UnlistenFn> =>
  listen<LaunchRequest>("app://launch-request", (event) => handler(event.payload));

// Eventos de la búsqueda de imágenes parecidas.

export const similarEvents = {
  onProgress: (handler: (progress: SimilarProgress) => void): Promise<UnlistenFn> =>
    listen<SimilarProgress>("similar://progress", (event) => handler(event.payload)),
  onDone: (handler: (report: SimilarReport) => void): Promise<UnlistenFn> =>
    listen<SimilarReport>("similar://done", (event) => handler(event.payload)),
  onError: (handler: (message: string) => void): Promise<UnlistenFn> =>
    listen<string>("similar://error", (event) => handler(event.payload)),
};

/** Convierte cualquier error de invoke en un texto legible. */
export function errorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  return i18n.t("common:errors.unexpected");
}
