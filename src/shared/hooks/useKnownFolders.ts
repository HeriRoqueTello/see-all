import { useEffect, useState } from "react";
import { api } from "../api/commands";
import type { KnownFolder } from "../api/types";

/** Carpetas personales del usuario (Descargas, Escritorio...). */
export function useKnownFolders(): KnownFolder[] {
  const [folders, setFolders] = useState<KnownFolder[]>([]);

  useEffect(() => {
    void api.knownFolders().then(setFolders);
  }, []);

  return folders;
}
