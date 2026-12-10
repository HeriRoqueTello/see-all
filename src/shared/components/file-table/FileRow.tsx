import { Eye, ExternalLink, FolderOpen, Trash2, type LucideIcon } from "lucide-react";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Badge, Checkbox, cn } from "@/design-system";
import { api } from "../../api/commands";
import type { FileEntry } from "../../api/types";
import { fileActions } from "../../file-actions/fileActionsStore";
import { CATEGORY_META } from "../../lib/categories";
import { formatBytes, formatDate, formatRelative, lastUsed, parentPath } from "../../lib/format";
import { FileThumbnail } from "../FileThumbnail";
import { PathContextIcon } from "../PathContextBadge";
import { detectPathContext } from "../../lib/pathContext";
import { GRID_TEMPLATE, type DateColumn } from "./columns";

interface FileRowProps {
  file: FileEntry;
  index: number;
  selected: boolean;
  focused: boolean;
  dateColumn: DateColumn;
  onToggle: (file: FileEntry) => void;
  onFocus: (index: number) => void;
}

function FileRowComponent({ file, index, selected, focused, dateColumn, onToggle, onFocus }: FileRowProps) {
  const { t } = useTranslation();
  const meta = CATEGORY_META[file.category];
  const date = dateColumn === "lastUsed" ? lastUsed(file) : file.modified;
  const context = detectPathContext(file.path, file.online);

  return (
    <div
      onClick={() => {
        onFocus(index);
        onToggle(file);
      }}
      onDoubleClick={() => void api.openPath(file.path)}
      className={cn(
        "group grid h-full cursor-default items-center rounded-2xl px-3 transition-[background,box-shadow] duration-200",
        selected
          ? "bg-[linear-gradient(90deg,rgb(139_92_246/0.16),rgb(139_92_246/0.04))] shadow-[inset_0_0_0_1px_rgb(139_92_246/0.25)]"
          : "hover:bg-surface-2/70",
        focused && "ring-1 ring-accent-2/50",
      )}
      style={{ gridTemplateColumns: GRID_TEMPLATE }}
    >
      <Checkbox checked={selected} onChange={() => onToggle(file)} ariaLabel={t("fileTable.select", { name: file.name })} />

      <div className="flex min-w-0 items-center gap-3 pr-4">
        <FileThumbnail path={file.path} category={file.category} online={file.online} size={34} />
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-1.5">
            <p className="truncate text-sm font-medium" title={file.name}>
              {file.name}
            </p>
            {context && <PathContextIcon context={context} />}
          </div>
          <p className="truncate text-[11px] text-subtle" title={file.path}>
            {parentPath(file.path)}
          </p>
        </div>
      </div>

      <div>
        <Badge color={meta.color}>{meta.label}</Badge>
      </div>

      <div className="flex flex-col" title={formatDate(date)}>
        <span className="text-[13px] text-muted">{formatRelative(date)}</span>
        <span className="text-[11px] text-subtle">{formatDate(date)}</span>
      </div>

      <span className="text-right font-mono text-[13px] font-medium tabular">{formatBytes(file.size)}</span>

      <div className="flex justify-end gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        <RowAction icon={Eye} label={t("fileTable.preview")} onClick={() => fileActions.preview(file)} />
        <RowAction icon={ExternalLink} label={t("fileTable.open")} onClick={() => void api.openPath(file.path)} />
        <RowAction icon={FolderOpen} label={t("common.reveal")} onClick={() => void api.revealPath(file.path)} />
        <RowAction icon={Trash2} label={t("fileTable.trash")} danger onClick={() => fileActions.trash([file])} />
      </div>
    </div>
  );
}

interface RowActionProps {
  icon: LucideIcon;
  label: string;
  danger?: boolean;
  onClick: () => void;
}

function RowAction({ icon: Icon, label, danger, onClick }: RowActionProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={cn(
        "flex size-8 cursor-pointer items-center justify-center rounded-full text-subtle transition-colors",
        danger ? "hover:bg-danger/15 hover:text-danger" : "hover:bg-surface-3 hover:text-fg",
      )}
    >
      <Icon size={14} />
    </button>
  );
}

/** Fila memorizada: solo se redibuja si cambia su archivo, su selección o su foco. */
export const FileRow = memo(FileRowComponent);
