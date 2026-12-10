import { open } from "@tauri-apps/plugin-dialog";
import { i18n } from "@/i18n";

/** Abre el selector de carpetas de Windows y devuelve la ruta elegida, o null si se cancela. */
export async function pickFolder(title = i18n.t("common:pickFolder")): Promise<string | null> {
  const selected = await open({ directory: true, multiple: false, title });
  return typeof selected === "string" ? selected : null;
}
