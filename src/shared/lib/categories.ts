import {
  AppWindow,
  Code2,
  FileArchive,
  FileQuestion,
  FileSpreadsheet,
  FileText,
  Film,
  Folder,
  Image,
  Music,
  Type,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "../api/types";

interface CategoryMeta {
  label: string;
  color: string;
  icon: LucideIcon;
}

/** Nombre, color e ícono de cada categoría. Única fuente para toda la interfaz. */
export const CATEGORY_META: Record<Category, CategoryMeta> = {
  image: { label: "Imágenes", color: "var(--color-cat-image)", icon: Image },
  video: { label: "Videos", color: "var(--color-cat-video)", icon: Film },
  audio: { label: "Audio", color: "var(--color-cat-audio)", icon: Music },
  document: { label: "Documentos", color: "var(--color-cat-document)", icon: FileText },
  sheet: { label: "Hojas y presentaciones", color: "var(--color-cat-sheet)", icon: FileSpreadsheet },
  archive: { label: "Comprimidos", color: "var(--color-cat-archive)", icon: FileArchive },
  installer: { label: "Instaladores", color: "var(--color-cat-installer)", icon: AppWindow },
  code: { label: "Código", color: "var(--color-cat-code)", icon: Code2 },
  font: { label: "Fuentes", color: "var(--color-cat-font)", icon: Type },
  other: { label: "Otros", color: "var(--color-cat-other)", icon: FileQuestion },
};

/** Meta para las carpetas que se mueven a "Carpetas" al ordenar. */
export const FOLDER_META: CategoryMeta = {
  label: "Carpetas",
  color: "var(--color-cat-folder)",
  icon: Folder,
};

export const ALL_CATEGORIES = Object.keys(CATEGORY_META) as Category[];

export function categoryMeta(category: Category | null): CategoryMeta {
  return category ? CATEGORY_META[category] : FOLDER_META;
}

/** Convierte "var(--color-x)" al color real del tema activo, para componentes que dibujan en canvas. */
export function resolveCssColor(value: string): string {
  const match = value.match(/^var\((--[^)]+)\)$/);
  if (!match) return value;
  return getComputedStyle(document.documentElement).getPropertyValue(match[1]).trim() || value;
}
