import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NAV_ITEMS, SETTINGS_ITEM, useNavigation } from "@/app/navigation";
import { api } from "@/shared/api/commands";
import { fileActions } from "@/shared/file-actions";
import type { FileEntry } from "@/shared/api/types";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { useScanStore } from "@/shared/store/scanStore";

const FILE_RESULTS = 8;
const MIN_FILE_QUERY = 2;

/** Un resultado de la paleta: una pantalla o un archivo. */
export type PaletteResult =
  | { kind: "page"; id: string; label: string; icon: LucideIcon; run: () => void }
  | { kind: "file"; id: string; file: FileEntry; run: (openFile: boolean) => void };

/** Pantallas que coinciden con el texto y, si hay escaneo, los archivos más pesados que coinciden. */
export function usePaletteResults(query: string): PaletteResult[] {
  const hasIndex = useScanStore((state) => state.summary !== null);
  const navigate = useNavigation((state) => state.navigate);
  const debounced = useDebouncedValue(query.trim(), 150);
  const [files, setFiles] = useState<FileEntry[]>([]);

  useEffect(() => {
    if (!hasIndex || debounced.length < MIN_FILE_QUERY) {
      setFiles([]);
      return;
    }
    let cancelled = false;
    void api
      .queryFiles({ search: debounced, sort: "size", descending: true, limit: FILE_RESULTS, includeHidden: true })
      .then((page) => !cancelled && setFiles(page.items));
    return () => {
      cancelled = true;
    };
  }, [debounced, hasIndex]);

  return useMemo(() => {
    const needle = query.trim().toLowerCase();
    const pages: PaletteResult[] = [...NAV_ITEMS, SETTINGS_ITEM].filter((item) => item.label.toLowerCase().includes(needle)).map(
      (item) => ({
        kind: "page",
        id: `page:${item.id}`,
        label: item.label,
        icon: item.icon,
        run: () => navigate(item.id),
      }),
    );
    const fileResults: PaletteResult[] = files.map((file) => ({
      kind: "file",
      id: `file:${file.path}`,
      file,
      run: (openFile) => (openFile ? void api.openPath(file.path) : fileActions.preview(file)),
    }));
    return [...pages, ...fileResults];
  }, [query, files, navigate]);
}
