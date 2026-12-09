import { open } from "@tauri-apps/plugin-dialog";

/** Abre el selector de carpetas de Windows y devuelve la ruta elegida, o null si se cancela. */
export async function pickFolder(title = "Elige una carpeta"): Promise<string | null> {
  const selected = await open({ directory: true, multiple: false, title });
  return typeof selected === "string" ? selected : null;
}
