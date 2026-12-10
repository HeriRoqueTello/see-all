// Tipos que reflejan exactamente las estructuras que devuelve el motor en Rust.

export type Category =
  | "image"
  | "video"
  | "audio"
  | "document"
  | "sheet"
  | "archive"
  | "installer"
  | "code"
  | "font"
  | "other";

export interface FileEntry {
  path: string;
  name: string;
  extension: string;
  size: number;
  modified: number;
  accessed: number;
  created: number;
  category: Category;
  hidden: boolean;
  /** Vive en el celular vinculado o en la nube: abrirlo lo descarga */
  online: boolean;
}

export interface DirStat {
  path: string;
  name: string;
  size: number;
  files: number;
  /** Último uso más reciente de cualquier archivo dentro */
  newest: number;
}

export interface Bucket {
  count: number;
  bytes: number;
}

export interface CategoryStat extends Bucket {
  category: Category;
}

export interface Summary {
  root: string;
  totalFiles: number;
  totalBytes: number;
  dirCount: number;
  errors: number;
  scannedAt: number;
  durationMs: number;
  categories: CategoryStat[];
  unusedOverYear: Bucket;
  installers: Bucket;
  emptyFiles: number;
  largestFiles: FileEntry[];
  largestDirs: DirStat[];
}

export interface ScanProgress {
  files: number;
  dirs: number;
  bytes: number;
  current: string;
  elapsedMs: number;
}

export type SortKey = "size" | "name" | "extension" | "category" | "modified" | "accessed" | "lastUsed";

export interface FileQuery {
  search?: string;
  categories?: Category[];
  minSize?: number;
  maxSize?: number;
  unusedDays?: number;
  includeHidden?: boolean;
  sort?: SortKey;
  descending?: boolean;
  offset?: number;
  limit?: number;
}

export interface FilePage {
  total: number;
  totalBytes: number;
  items: FileEntry[];
}

export interface TrashResult {
  trashed: string[];
  failed: string[];
}

export interface Drive {
  name: string;
  mountPoint: string;
  fileSystem: string;
  totalBytes: number;
  freeBytes: number;
  removable: boolean;
}

export type KnownFolderId = "downloads" | "desktop" | "documents" | "pictures" | "videos" | "music";

export interface KnownFolder {
  id: KnownFolderId;
  path: string;
}

export interface OrganizeOptions {
  byDate: boolean;
  includeFolders: boolean;
  recursive: boolean;
}

/** Regla propia: los archivos que cumplen van a `folder` en vez de a la carpeta de su tipo. */
export interface OrganizeRule {
  id: string;
  enabled: boolean;
  folder: string;
  contains: string;
  extensions: string[];
}

export interface OrganizeSelection {
  from: string;
  category: Category | null;
}

export interface OrganizeRequest {
  folder: string;
  options: OrganizeOptions;
  selection?: OrganizeSelection[];
}

export interface PlannedMove {
  from: string;
  to: string;
  name: string;
  group: string;
  relativeDestination: string;
  category: Category | null;
  size: number;
  modified: number;
  isDir: boolean;
  renamed: boolean;
  sourceFolder: string;
}

export interface SkippedItem {
  name: string;
  reason: string;
}

export interface GroupStat {
  name: string;
  category: Category | null;
  count: number;
  bytes: number;
}

export interface OrganizePlan {
  folder: string;
  moves: PlannedMove[];
  skipped: SkippedItem[];
  groups: GroupStat[];
}

export interface FailedMove {
  path: string;
  error: string;
}

export interface ExecutionResult {
  journalId: string;
  moved: number;
  failed: FailedMove[];
}

export interface UndoResult {
  restored: number;
  failed: FailedMove[];
}

export interface HistoryItem {
  id: string;
  folder: string;
  createdAt: number;
  moved: number;
  undone: boolean;
}

export type Theme = "dark" | "light";

export interface Settings {
  theme: Theme;
  /** "es", "en" o "pt"; vacío hasta detectar el idioma del sistema */
  language: string;
  excludedPaths: string[];
  autoOrganizeDownloads: boolean;
  organizeByDate: boolean;
  organizeRules: OrganizeRule[];
  closeToTray: boolean;
  startWithWindows: boolean;
  explorerContextMenu: boolean;
  diskAlerts: boolean;
  diskAlertPercent: number;
  /** Incluir en Duplicados y Fotos parecidas lo del celular vinculado o la nube */
  includeOnlineFiles: boolean;
}

/** Pedido recibido al abrir la app desde el clic derecho del Explorador. */
export type LaunchRequest = { action: "scan"; path: string } | { action: "organize"; path: string };

export interface DuplicateProgress {
  stage: "partial" | "full";
  done: number;
  total: number;
}

export interface DuplicateGroup {
  id: string;
  size: number;
  wasted: number;
  files: FileEntry[];
}

export interface DuplicateReport {
  groups: DuplicateGroup[];
  totalWasted: number;
  duplicateFiles: number;
  durationMs: number;
}

export type CleanupKind =
  | "temp"
  | "logs"
  | "devArtifacts"
  | "oldInstallers"
  | "emptyFiles"
  | "emptyFolders"
  | "suspicious";

export interface CleanupItem {
  path: string;
  name: string;
  size: number;
  isDir: boolean;
  lastUsed: number;
}

export interface CleanupGroup {
  kind: CleanupKind;
  count: number;
  bytes: number;
  items: CleanupItem[];
}

export interface CleanupReport {
  groups: CleanupGroup[];
  totalBytes: number;
}

export interface TreeNode {
  path: string;
  name: string;
  size: number;
  files: number;
  isDir: boolean;
  category: Category | null;
  isRest: boolean;
}

export interface TreeLevel {
  path: string;
  size: number;
  nodes: TreeNode[];
}

export interface AutoOrganized {
  name: string;
  destination: string;
}

export type PreviewKind = "image" | "video" | "audio" | "pdf" | "text" | "folder" | "none";

export interface PreviewInfo {
  kind: PreviewKind;
  name: string;
  size: number;
  modified: number;
  created: number;
  category: Category;
  text: string | null;
  truncated: boolean;
  photo: PhotoInfo | null;
}

export interface PhotoInfo {
  takenAt: number | null;
  camera: string | null;
  width: number | null;
  height: number | null;
}

export interface MoveResult {
  moved: number;
  failed: { path: string; error: string }[];
}

export interface AppCache {
  app: string;
  path: string;
  size: number;
  files: number;
  /** La aplicación está abierta */
  running: boolean;
}

export interface RecycleBinInfo {
  size: number;
  items: number;
}

export type SystemFileKind = "hibernation" | "pagefile" | "swapfile";

export interface SystemFile {
  kind: SystemFileKind;
  path: string;
  size: number;
}

export interface InstalledProgram {
  id: string;
  name: string;
  publisher: string;
  version: string;
  installDate: string;
  size: number;
  installLocation: string;
  uninstallCommand: string;
}

export interface HistoryPoint {
  scannedAt: number;
  totalBytes: number;
  totalFiles: number;
}

export interface DirChange {
  path: string;
  before: number;
  after: number;
  delta: number;
}

export interface ScanComparison {
  previousAt: number;
  currentAt: number;
  deltaBytes: number;
  deltaFiles: number;
  grown: DirChange[];
  shrunk: DirChange[];
}

export interface SimilarProgress {
  done: number;
  total: number;
}

export interface SimilarImage {
  file: FileEntry;
  width: number;
  height: number;
}

export interface SimilarGroup {
  id: string;
  images: SimilarImage[];
  reclaimable: number;
}

export interface SimilarReport {
  groups: SimilarGroup[];
  analyzed: number;
  reclaimable: number;
  durationMs: number;
}
