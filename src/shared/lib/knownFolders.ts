import { Download, FileText, Film, Image, Monitor, Music, type LucideIcon } from "lucide-react";
import type { KnownFolderId } from "../api/types";

/** Nombre visible e ícono de cada carpeta personal. */
export const KNOWN_FOLDER_META: Record<KnownFolderId, { label: string; icon: LucideIcon }> = {
  downloads: { label: "Descargas", icon: Download },
  desktop: { label: "Escritorio", icon: Monitor },
  documents: { label: "Documentos", icon: FileText },
  pictures: { label: "Imágenes", icon: Image },
  videos: { label: "Videos", icon: Film },
  music: { label: "Música", icon: Music },
};
