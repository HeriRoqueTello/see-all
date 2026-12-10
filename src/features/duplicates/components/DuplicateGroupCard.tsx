import { ExternalLink, Eye, FolderOpen } from "lucide-react";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Badge, Card, Checkbox, cn } from "@/design-system";
import { api } from "@/shared/api/commands";
import type { DuplicateGroup, FileEntry } from "@/shared/api/types";
import { FileThumbnail } from "@/shared/components/FileThumbnail";
import { fileActions } from "@/shared/file-actions";
import { formatBytes, formatDate, parentPath } from "@/shared/lib/format";

interface DuplicateGroupCardProps {
  group: DuplicateGroup;
  isSelected: (file: FileEntry) => boolean;
  onToggle: (file: FileEntry) => void;
}

/** Un grupo de copias idénticas. La primera es la más antigua y se marca como original. */
function DuplicateGroupCardComponent({ group, isSelected, onToggle }: DuplicateGroupCardProps) {
  const { t } = useTranslation("duplicates");
  const first = group.files[0];

  return (
    <Card padded={false}>
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <FileThumbnail path={first.path} category={first.category} online={first.online} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{first.name}</p>
          <p className="text-[11px] text-subtle">
            {t("group.copiesOf", { count: group.files.length })} <span className="font-mono">{formatBytes(group.size)}</span>
          </p>
        </div>
        <Badge tone="warning">{t("group.repeated", { size: formatBytes(group.wasted) })}</Badge>
      </div>
      <ul className="p-1.5">
        {group.files.map((file, index) => {
          const selected = isSelected(file);
          return (
            <li
              key={file.path}
              onClick={() => onToggle(file)}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-2.5 py-2 transition-colors",
                selected ? "bg-danger/8" : "hover:bg-surface-2",
              )}
            >
              <Checkbox checked={selected} onChange={() => onToggle(file)} ariaLabel={t("common:fileTable.select", { name: file.path })} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px]" title={file.path}>
                  {parentPath(file.path)}
                </p>
                <p className="text-[11px] text-subtle">
                  {file.name} · {formatDate(file.modified)}
                </p>
              </div>
              {index === 0 && <Badge tone="success">{t("group.oldest")}</Badge>}
              <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                <IconButton label={t("common:dropZone.preview")} onClick={() => fileActions.preview(file)}>
                  <Eye size={14} />
                </IconButton>
                <IconButton label={t("common:preview.open")} onClick={() => void api.openPath(file.path)}>
                  <ExternalLink size={14} />
                </IconButton>
                <IconButton label={t("common:common.reveal")} onClick={() => void api.revealPath(file.path)}>
                  <FolderOpen size={14} />
                </IconButton>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className="flex size-8 cursor-pointer items-center justify-center rounded-full text-subtle hover:bg-surface-3 hover:text-fg"
    >
      {children}
    </button>
  );
}

export const DuplicateGroupCard = memo(DuplicateGroupCardComponent);
