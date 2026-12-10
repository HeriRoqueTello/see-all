import { ArrowDown, ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Checkbox, cn } from "@/design-system";
import type { SortKey } from "../../api/types";
import { dateColumnLabel, DATE_COLUMN_SORT, GRID_TEMPLATE, type DateColumn } from "./columns";

interface FileTableHeaderProps {
  sort: SortKey;
  descending: boolean;
  onSort: (key: SortKey) => void;
  dateColumn: DateColumn;
  allSelected: boolean;
  someSelected: boolean;
  onToggleAll: (value: boolean) => void;
}

export function FileTableHeader({
  sort,
  descending,
  onSort,
  dateColumn,
  allSelected,
  someSelected,
  onToggleAll,
}: FileTableHeaderProps) {
  const { t } = useTranslation();
  const sortable = (key: SortKey, label: string, align: "left" | "right" = "left") => {
    const active = sort === key;
    const Arrow = descending ? ArrowDown : ArrowUp;
    return (
      <button
        type="button"
        onClick={() => onSort(key)}
        className={cn(
          "flex cursor-pointer items-center gap-1 transition-colors hover:text-fg",
          align === "right" && "justify-end",
          active && "text-fg",
        )}
      >
        {label}
        {active && <Arrow size={12} />}
      </button>
    );
  };

  return (
    <div
      className="grid h-10 items-center border-b border-line px-3 text-[11px] font-medium tracking-wide text-subtle uppercase"
      style={{ gridTemplateColumns: GRID_TEMPLATE }}
    >
      <Checkbox
        checked={allSelected}
        indeterminate={!allSelected && someSelected}
        onChange={onToggleAll}
        ariaLabel={t("fileTable.selectAllVisible")}
      />
      {sortable("name", t("fileTable.columns.name"))}
      {sortable("category", t("fileTable.columns.type"))}
      {sortable(DATE_COLUMN_SORT[dateColumn], dateColumnLabel(dateColumn))}
      {sortable("size", t("fileTable.columns.size"), "right")}
      <span />
    </div>
  );
}
