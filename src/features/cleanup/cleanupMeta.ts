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
import type { CleanupKind } from "@/shared/api/types";

interface CleanupMeta {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

/** Título, explicación, ícono y color de cada grupo de limpieza. */
export const CLEANUP_META: Record<CleanupKind, CleanupMeta> = {
  temp: {
    title: "Archivos temporales",
    description: "Restos de instalaciones y programas en la carpeta temporal, y bloqueos de Office (~$).",
    icon: ThermometerSnowflake,
    color: "var(--color-accent-2)",
  },
  logs: {
    title: "Logs viejos",
    description: "Registros .log que nadie toca hace más de un mes.",
    icon: ScrollText,
    color: "var(--color-cat-document)",
  },
  devArtifacts: {
    title: "Dependencias y compilados",
    description: "node_modules, target de Rust, .next y similares sin uso hace un mes. Se regeneran al volver al proyecto.",
    icon: Package,
    color: "var(--color-cat-code)",
  },
  oldInstallers: {
    title: "Instaladores viejos",
    description: "Archivos .exe y .msi en Descargas con más de un mes. Normalmente ya los instalaste.",
    icon: AppWindow,
    color: "var(--color-cat-installer)",
  },
  emptyFiles: {
    title: "Archivos vacíos",
    description: "Archivos de 0 bytes que no tienen contenido.",
    icon: FileX2,
    color: "var(--color-cat-other)",
  },
  emptyFolders: {
    title: "Carpetas vacías",
    description: "Carpetas sin nada adentro.",
    icon: FolderX,
    color: "var(--color-cat-folder)",
  },
  suspicious: {
    title: "Archivos sospechosos",
    description: "Ejecutables disfrazados (factura.pdf.exe) o salvapantallas .scr. Revísalos; no suman al espacio recuperable.",
    icon: ShieldAlert,
    color: "var(--color-danger)",
  },
};
