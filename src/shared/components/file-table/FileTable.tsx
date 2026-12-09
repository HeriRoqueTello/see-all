import { useVirtualizer } from "@tanstack/react-virtual";
import { SearchX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EmptyState } from "@/design-system";
import type { FileEntry, SortKey } from "../../api/types";
import { useSelection } from "../../hooks/useSelection";
import { formatBytes, formatNumber } from "../../lib/format";
import { type DateColumn } from "./columns";
import { FileRow } from "./FileRow";
import { FileTableHeader } from "./FileTableHeader";
import { SelectionBar } from "./SelectionBar";
import { TrashDialog } from "./TrashDialog";
import { useFileQuery, type FileFilters } from "./useFileQuery";

const ROW_HEIGHT = 56;
const LOAD_MORE_THRESHOLD = 30;

interface FileTableProps {
  filters: FileFilters;
  defaultSort?: SortKey;
  defaultDescending?: boolean;
  dateColumn?: DateColumn;
  emptyTitle?: string;
  emptyDescription?: string;
}

const getPath = (file: FileEntry) => file.path;

/** Tabla de archivos virtualizada con orden, selección múltiple y acciones. */
export function FileTable({
  filters,
  defaultSort = "size",
  defaultDescending = true,
  dateColumn = "modified",
  emptyTitle = "No hay archivos que coincidan",
  emptyDescription = "Prueba con otros filtros.",
}: FileTableProps) {
  const [sort, setSort] = useState<SortKey>(defaultSort);
  const [descending, setDescending] = useState(defaultDescending);
  const [pendingTrash, setPendingTrash] = useState<FileEntry[]>([]);
  const { items, total, totalBytes, loading, error, loadMore } = useFileQuery(filters, sort, descending);
  const selection = useSelection(getPath);
  const scrollRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 12,
  });
  const virtualRows = virtualizer.getVirtualItems();
  const lastVisibleIndex = virtualRows.at(-1)?.index ?? 0;

  // Pide la siguiente página cuando el usuario se acerca al final
  useEffect(() => {
    if (lastVisibleIndex >= items.length - LOAD_MORE_THRESHOLD) loadMore();
  }, [lastVisibleIndex, items.length, loadMore]);

  const handleSort = useCallback(
    (key: SortKey) => {
      if (key === sort) {
        setDescending((value) => !value);
      } else {
        setSort(key);
        setDescending(key === "size" || key === "modified" || key === "lastUsed");
      }
    },
    [sort],
  );

  const handleTrashOne = useCallback((file: FileEntry) => setPendingTrash([file]), []);
  const selectedBytes = selection.items.reduce((sum, file) => sum + file.size, 0);
  const allVisibleSelected = items.length > 0 && items.every(selection.isSelected);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex h-11 items-center justify-between border-b border-line px-4 text-xs text-muted">
        <span>
          <span className="font-semibold text-fg tabular">{formatNumber(total)}</span> archivos
        </span>
        <span>
          Total <span className="font-mono font-semibold text-fg tabular">{formatBytes(totalBytes)}</span>
        </span>
      </div>

      <FileTableHeader
        sort={sort}
        descending={descending}
        onSort={handleSort}
        dateColumn={dateColumn}
        allSelected={allVisibleSelected}
        someSelected={selection.count > 0}
        onToggleAll={(value) => selection.setMany(items, value)}
      />

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-20">
        {!loading && items.length === 0 ? (
          <EmptyState icon={SearchX} title={error ?? emptyTitle} description={error ? undefined : emptyDescription} />
        ) : (
          <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
            {virtualRows.map((row) => {
              const file = items[row.index];
              return (
                <div
                  key={file.path}
                  className="absolute top-0 left-0 w-full py-0.5"
                  style={{ height: row.size, transform: `translateY(${row.start}px)` }}
                >
                  <FileRow
                    file={file}
                    selected={selection.isSelected(file)}
                    dateColumn={dateColumn}
                    onToggle={selection.toggle}
                    onTrash={handleTrashOne}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <SelectionBar
        count={selection.count}
        bytes={selectedBytes}
        onClear={selection.clear}
        onTrash={() => setPendingTrash(selection.items)}
      />

      <TrashDialog files={pendingTrash} onClose={() => setPendingTrash([])} onDone={selection.clear} />
    </div>
  );
}
