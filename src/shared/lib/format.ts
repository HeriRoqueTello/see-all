const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"];
const SECONDS_PER_DAY = 86_400;

/** 1536 -> "1.5 KB" */
export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), BYTE_UNITS.length - 1);
  const value = bytes / 1024 ** exponent;
  const digits = exponent === 0 || value >= 100 ? 0 : decimals;
  return `${value.toFixed(digits)} ${BYTE_UNITS[exponent]}`;
}

/** 12345 -> "12.345" */
export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString("es");
}

/** Fecha Unix (segundos) -> "9 dic 2026" */
export function formatDate(unixSeconds: number): string {
  if (!unixSeconds) return "Sin fecha";
  return new Date(unixSeconds * 1000).toLocaleDateString("es", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Fecha Unix (segundos) -> "hace 3 meses" */
export function formatRelative(unixSeconds: number, now = Date.now() / 1000): string {
  if (!unixSeconds) return "Sin fecha";
  const days = Math.floor((now - unixSeconds) / SECONDS_PER_DAY);
  if (days < 1) return "hoy";
  if (days < 2) return "ayer";
  if (days < 30) return `hace ${days} días`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "hace 1 mes" : `hace ${months} meses`;
  const years = Math.floor(days / 365);
  return years === 1 ? "hace 1 año" : `hace ${years} años`;
}

/** Milisegundos -> "1 min 12 s" */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 1) return `${ms} ms`;
  if (totalSeconds < 60) return `${totalSeconds} s`;
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes} min ${totalSeconds % 60} s`;
}

/** Fecha más reciente entre modificación y último acceso. */
export function lastUsed(file: { modified: number; accessed: number }): number {
  return Math.max(file.modified, file.accessed);
}

/** "C:\\Users\\Ana\\foto.jpg" -> "C:\\Users\\Ana" */
export function parentPath(path: string): string {
  const index = Math.max(path.lastIndexOf("\\"), path.lastIndexOf("/"));
  return index > 0 ? path.slice(0, index) : path;
}

/** Último segmento de una ruta, o la ruta completa si es una raíz como "C:\\". */
export function baseName(path: string): string {
  const trimmed = path.replace(/[\\/]+$/, "");
  const index = Math.max(trimmed.lastIndexOf("\\"), trimmed.lastIndexOf("/"));
  return index >= 0 ? trimmed.slice(index + 1) || path : trimmed || path;
}
