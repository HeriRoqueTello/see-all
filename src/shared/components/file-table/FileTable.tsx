import { useVirtualizer } from "@tanstack/react-virtual";
import { Download, Keyboard, SearchX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, EmptyState, SkeletonRows } from "@/design-system";
import type { FileEntry, SortKey } from "../../api/types";
import { fileActions } from "../../file-actions/fileActionsStore";
import { exportQueryToCsv, moveToFolder } from "../../file-actions/operations";
import { useSelection } from "../../hooks/useSelection";
import { formatBytes, formatNumber } from "../../lib/format";
import { type DateColumn } from "./columns";
import { FileRow } from "./FileRow";
import { FileTableHeader } from "./FileTableHeader";
import { SelectionBar } from "./SelectionBar";
import { useFileQuery, type FileFilters } from "./useFileQuery";
import { useTableKeyboard } from "./useTableKeyboard";

const ROW_HEIGHT = 60;
const LOAD_MORE_THRESHOLD = 30;

interface FileTableProps {
  filters: FileFilters;
  defaultSort?: SortKey;
  defaultDescending?: boolean;
  dateColumn?: DateColumn;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Nombre sugerido para el archivo al exportar */
  exportName?: string;
}

const getPath = (file: FileEntry) => file.path;

/** Tabla de archivos virtualizada con orden, selección múltiple, atajos y acciones. */
export function FileTable({
  filters,
  defaultSort = "size",
  defaultDescending = true,
  dateColumn = "modified",
  emptyTitle,
  emptyDescription,
  exportName,
}: FileTableProps) {
  const { t } = useTranslation();
  const [sort, setSort] = useState<SortKey>(defaultSort);
  const [descending, setDescending] = useState(defaultDescending);
  const [focused, setFocused] = useState(0);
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

  const onKeyDown = useTableKeyboard({
    items,
    focused,
    setFocused,
    scrollTo: (index) => virtualizer.scrollToIndex(index, { align: "auto" }),
    selected: selection.items,
    selectAll: () => selection.setMany(items, true),
    clearSelection: selection.clear,
  });

  const moveSelection = async () => {
    if (await moveToFolder(selection.items.map(getPath))) selection.clear();
  };

  const selectedBytes = selection.items.reduce((sum, file) => sum + file.size, 0);
  const allVisibleSelected = items.length > 0 && items.every(selection.isSelected);

  return (
    <div
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="glass-panel relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      <div className="flex h-12 items-center gap-4 border-b border-line px-4 text-xs text-muted">
        <span>
          <span className="font-semibold text-fg tabular">{formatNumber(total)}</span> {t("fileTable.files")}
        </span>
        <span>
          {t("fileTable.total")} <span className="font-mono font-semibold text-fg tabular">{formatBytes(totalBytes)}</span>
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-subtle" title={t("fileTable.shortcutsHint")}>
          <Keyboard size={13} /> {t("fileTable.shortcuts")}
        </span>
        <Button
          size="sm"
          variant="ghost"
          icon={Download}
          disabled={total === 0}
          onClick={() => void exportQueryToCsv({ ...filters, sort, descending }, exportName ?? t("fileTable.exportName"))}
        >
          {t("fileTable.exportCsv")}
        </Button>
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
        {loading && items.length === 0 ? (
          <div className="p-4">
            <SkeletonRows rows={8} />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={error ?? emptyTitle ?? t("fileTable.emptyTitle")}
            description={error ? undefined : (emptyDescription ?? t("fileTable.emptyDescription"))}
          />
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
                    index={row.index}
                    selected={selection.isSelected(file)}
                    focused={row.index === focused}
                    dateColumn={dateColumn}
                    onToggle={selection.toggle}
                    onFocus={setFocused}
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
        onMove={() => void moveSelection()}
        onTrash={() => fileActions.trash(selection.items, selection.clear)}
      />
    </div>
  );
}
