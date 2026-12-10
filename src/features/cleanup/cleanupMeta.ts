import {
  AppWindow,
  FileX2,
  FolderX,
  Package,
  ScrollText,
  ShieldAlert,
  ThermometerSnowflake,
  type LucideIcon,
} from "lucide-react";
import { i18n } from "@/i18n";
import type { CleanupKind } from "@/shared/api/types";

interface CleanupMeta {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

/** Título y explicación en el idioma actual; ícono y color fijos. */
function translatedMeta(kind: CleanupKind, icon: LucideIcon, color: string): CleanupMeta {
  return {
    get title() {
      return i18n.t(`cleanup:groups.${kind}.title`);
    },
    get description() {
      return i18n.t(`cleanup:groups.${kind}.description`);
    },
    icon,
    color,
  };
}

/** Título, explicación, ícono y color de cada grupo de limpieza. */
export const CLEANUP_META: Record<CleanupKind, CleanupMeta> = {
  temp: translatedMeta("temp", ThermometerSnowflake, "var(--color-accent-2)"),
  logs: translatedMeta("logs", ScrollText, "var(--color-cat-document)"),
  devArtifacts: translatedMeta("devArtifacts", Package, "var(--color-cat-code)"),
  oldInstallers: translatedMeta("oldInstallers", AppWindow, "var(--color-cat-installer)"),
  emptyFiles: translatedMeta("emptyFiles", FileX2, "var(--color-cat-other)"),
  emptyFolders: translatedMeta("emptyFolders", FolderX, "var(--color-cat-folder)"),
  suspicious: translatedMeta("suspicious", ShieldAlert, "var(--color-danger)"),
};
