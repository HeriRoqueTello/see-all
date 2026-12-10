import { save } from "@tauri-apps/plugin-dialog";
import { toast } from "@/design-system";
import { i18n } from "@/i18n";
import { api, errorMessage } from "../api/commands";
import type { FileQuery } from "../api/types";
import { formatNumber } from "../lib/format";
import { pickFolder } from "../lib/pickFolder";
import { useScanStore } from "../store/scanStore";

/** Pide una carpeta destino y mueve ahí las rutas. Devuelve si se movió algo. */
export async function moveToFolder(paths: string[]): Promise<boolean> {
  const destination = await pickFolder(i18n.t("operations.chooseDestination"));
  if (!destination) return false;

  try {
    const result = await api.movePaths(paths, destination);
    if (result.moved > 0) toast.success(i18n.t("operations.moved", { count: result.moved, formatted: formatNumber(result.moved) }), destination);
    if (result.failed.length > 0) {
      toast.error(i18n.t("operations.moveFailed", { count: result.failed.length }), result.failed[0].error);
    }
    useScanStore.getState().markIndexChanged();
    return result.moved > 0;
  } catch (error) {
    toast.error(i18n.t("operations.moveError"), errorMessage(error));
    return false;
  }
}

/** Pide dónde guardar y exporta a CSV todo lo que cumple la consulta. */
export async function exportQueryToCsv(query: FileQuery, suggestedName: string): Promise<void> {
  const destination = await save({
    title: i18n.t("operations.exportTitle"),
    defaultPath: `${suggestedName}.csv`,
    filters: [{ name: "CSV", extensions: ["csv"] }],
  });
  if (!destination) return;

  try {
    const rows = await api.exportCsv(query, destination);
    toast.success(i18n.t("operations.exported", { count: rows, formatted: formatNumber(rows) }), destination);
  } catch (error) {
    toast.error(i18n.t("operations.exportError"), errorMessage(error));
  }
}
