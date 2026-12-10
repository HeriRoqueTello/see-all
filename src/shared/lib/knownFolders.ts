import { Download, FileText, Film, Image, Monitor, Music, type LucideIcon } from "lucide-react";
import { i18n } from "@/i18n";
import type { KnownFolderId } from "../api/types";

function translated(key: string, icon: LucideIcon) {
  return {
    get label() {
      return i18n.t(`common:${key}`);
    },
    icon,
  };
}

/** Nombre visible e ícono de cada carpeta personal. */
export const KNOWN_FOLDER_META: Record<KnownFolderId, { label: string; icon: LucideIcon }> = {
  downloads: translated("knownFolders.downloads", Download),
  desktop: translated("knownFolders.desktop", Monitor),
  documents: translated("knownFolders.documents", FileText),
  pictures: translated("knownFolders.pictures", Image),
  videos: translated("knownFolders.videos", Film),
  music: translated("knownFolders.music", Music),
};
