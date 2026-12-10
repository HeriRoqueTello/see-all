import { convertFileSrc } from "@tauri-apps/api/core";
import { useState } from "react";
import type { Category } from "../api/types";
import { CategoryIcon } from "./CategoryIcon";

/** Formatos de imagen que el motor sabe achicar. */
const THUMBNAIL_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "bmp", "gif"]);

interface FileThumbnailProps {
  path: string;
  category: Category | null;
  /** Si vive en el celular o la nube no se pide miniatura, porque leerlo lo descarga */
  online?: boolean;
  size?: number;
}

/** URL de la miniatura que genera el motor por el protocolo `thumb`. */
export function thumbnailUrl(path: string): string {
  return convertFileSrc(path, "thumb");
}

/** Indica si el motor puede generar miniatura para este archivo. */
export function hasThumbnail(path: string, category: Category | null, online = false): boolean {
  const extension = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  return category === "image" && !online && THUMBNAIL_EXTENSIONS.has(extension);
}

/** Miniatura de la foto; si no es una foto o no se pudo generar, muestra el ícono de su categoría. */
export function FileThumbnail({ path, category, online, size = 32 }: FileThumbnailProps) {
  const [failed, setFailed] = useState(false);
  if (failed || !hasThumbnail(path, category, online)) {
    return <CategoryIcon category={category} size={size} />;
  }

  return (
    <img
      src={thumbnailUrl(path)}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="shrink-0 rounded-[30%] border border-line object-cover"
      style={{ width: size, height: size }}
    />
  );
}
