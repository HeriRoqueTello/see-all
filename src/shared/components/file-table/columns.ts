import type { SortKey } from "../../api/types";

/** Columna de fecha que muestra la tabla. */
export type DateColumn = "modified" | "lastUsed";

/** Plantilla de columnas compartida entre encabezado y filas. */
export const GRID_TEMPLATE = "36px minmax(0,1fr) 180px 140px 110px 104px";

export const DATE_COLUMN_LABEL: Record<DateColumn, string> = {
  modified: "Modificado",
  lastUsed: "Último uso",
};

export const DATE_COLUMN_SORT: Record<DateColumn, SortKey> = {
  modified: "modified",
  lastUsed: "lastUsed",
};
