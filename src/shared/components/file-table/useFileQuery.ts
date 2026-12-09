import { useCallback, useEffect, useRef, useState } from "react";
import { api, errorMessage } from "../../api/commands";
import type { FileEntry, FileQuery, SortKey } from "../../api/types";
import { useScanStore } from "../../store/scanStore";

const PAGE_SIZE = 300;

export type FileFilters = Omit<FileQuery, "sort" | "descending" | "offset" | "limit">;

interface QueryState {
  items: FileEntry[];
  total: number;
  totalBytes: number;
  loading: boolean;
  error: string | null;
}

const initialState: QueryState = { items: [], total: 0, totalBytes: 0, loading: true, error: null };

/** Consulta paginada al índice. Recarga sola cuando cambian filtros, orden o el índice. */
export function useFileQuery(filters: FileFilters, sort: SortKey, descending: boolean) {
  const revision = useScanStore((state) => state.revision);
  const [state, setState] = useState<QueryState>(initialState);
  const requestId = useRef(0);
  const loadingMore = useRef(false);

  // Clave estable para no repetir la consulta si los filtros son iguales
  const queryKey = JSON.stringify({ filters, sort, descending, revision });

  useEffect(() => {
    const id = ++requestId.current;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    api
      .queryFiles({ ...filters, sort, descending, offset: 0, limit: PAGE_SIZE })
      .then((page) => {
        if (id !== requestId.current) return;
        setState({ items: page.items, total: page.total, totalBytes: page.totalBytes, loading: false, error: null });
      })
      .catch((error) => {
        if (id !== requestId.current) return;
        setState({ ...initialState, loading: false, error: errorMessage(error) });
      });
  }, [queryKey]);

  const loadMore = useCallback(() => {
    if (loadingMore.current || state.loading || state.items.length >= state.total) return;
    loadingMore.current = true;
    const id = requestId.current;

    api
      .queryFiles({ ...filters, sort, descending, offset: state.items.length, limit: PAGE_SIZE })
      .then((page) => {
        if (id !== requestId.current) return;
        setState((previous) => ({ ...previous, items: [...previous.items, ...page.items] }));
      })
      .finally(() => {
        loadingMore.current = false;
      });
  }, [queryKey, state.items.length, state.total, state.loading]);

  return { ...state, loadMore };
}
