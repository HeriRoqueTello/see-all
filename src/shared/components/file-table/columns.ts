import { i18n } from "@/i18n";
import type { SortKey } from "../../api/types";

/** Columna de fecha que muestra la tabla. */
export type DateColumn = "modified" | "lastUsed";

/** Plantilla de columnas compartida entre encabezado y filas. */
export const GRID_TEMPLATE = "36px minmax(0,1fr) 180px 140px 110px 140px";

/** Título de la columna de fecha en el idioma actual. */
export function dateColumnLabel(column: DateColumn): string {
  return i18n.t(`common:fileTable.columns.${column}`);
}

export const DATE_COLUMN_SORT: Record<DateColumn, SortKey> = {
  modified: "modified",
  lastUsed: "lastUsed",
};
