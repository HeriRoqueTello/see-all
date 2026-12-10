import { save } from "@tauri-apps/plugin-dialog";
import { toast } from "@/design-system";
import { api, errorMessage } from "../api/commands";
import type { FileQuery } from "../api/types";
import { formatNumber } from "../lib/format";
import { pickFolder } from "../lib/pickFolder";
import { useScanStore } from "../store/scanStore";

/** Pide una carpeta destino y mueve ahí las rutas. Devuelve si se movió algo. */
export async function moveToFolder(paths: string[]): Promise<boolean> {
  const destination = await pickFolder("Elige a dónde mover");
  if (!destination) return false;

  try {
    const result = await api.movePaths(paths, destination);
    if (result.moved > 0) toast.success(`${formatNumber(result.moved)} elementos movidos`, destination);
    if (result.failed.length > 0) {
      toast.error(`${result.failed.length} no se pudieron mover`, result.failed[0].error);
    }
    useScanStore.getState().markIndexChanged();
    return result.moved > 0;
  } catch (error) {
    toast.error("No se pudo mover", errorMessage(error));
    return false;
  }
}

/** Pide dónde guardar y exporta a CSV todo lo que cumple la consulta. */
export async function exportQueryToCsv(query: FileQuery, suggestedName: string): Promise<void> {
  const destination = await save({
    title: "Exportar a CSV",
    defaultPath: `${suggestedName}.csv`,
    filters: [{ name: "CSV", extensions: ["csv"] }],
  });
  if (!destination) return;

  try {
    const rows = await api.exportCsv(query, destination);
    toast.success(`${formatNumber(rows)} filas exportadas`, destination);
  } catch (error) {
    toast.error("No se pudo exportar", errorMessage(error));
  }
}
