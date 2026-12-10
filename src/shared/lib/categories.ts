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
import { i18n } from "@/i18n";
import type { Category } from "../api/types";

interface CategoryMeta {
  label: string;
  color: string;
  icon: LucideIcon;
}

/** El nombre se lee en el idioma actual cada vez que se usa. Coincide con la carpeta que crea el motor. */
function translatedMeta(key: string, color: string, icon: LucideIcon): CategoryMeta {
  return {
    get label() {
      return i18n.t(`common:${key}`);
    },
    color,
    icon,
  };
}

/** Nombre, color e ícono de cada categoría. Única fuente para toda la interfaz. */
export const CATEGORY_META: Record<Category, CategoryMeta> = {
  image: translatedMeta("categories.image", "var(--color-cat-image)", Image),
  video: translatedMeta("categories.video", "var(--color-cat-video)", Film),
  audio: translatedMeta("categories.audio", "var(--color-cat-audio)", Music),
  document: translatedMeta("categories.document", "var(--color-cat-document)", FileText),
  sheet: translatedMeta("categories.sheet", "var(--color-cat-sheet)", FileSpreadsheet),
  archive: translatedMeta("categories.archive", "var(--color-cat-archive)", FileArchive),
  installer: translatedMeta("categories.installer", "var(--color-cat-installer)", AppWindow),
  code: translatedMeta("categories.code", "var(--color-cat-code)", Code2),
  font: translatedMeta("categories.font", "var(--color-cat-font)", Type),
  other: translatedMeta("categories.other", "var(--color-cat-other)", FileQuestion),
};

/** Meta para las carpetas que se mueven a "Carpetas" al ordenar. */
export const FOLDER_META: CategoryMeta = translatedMeta("categories.folders", "var(--color-cat-folder)", Folder);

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
