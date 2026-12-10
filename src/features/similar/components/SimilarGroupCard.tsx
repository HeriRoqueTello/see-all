import { Eye } from "lucide-react";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Badge, Card, Checkbox, cn } from "@/design-system";
import type { FileEntry, SimilarGroup } from "@/shared/api/types";
import { fileActions } from "@/shared/file-actions";
import { thumbnailUrl } from "@/shared/components/FileThumbnail";
import { formatBytes } from "@/shared/lib/format";

interface SimilarGroupCardProps {
  group: SimilarGroup;
  isSelected: (file: FileEntry) => boolean;
  onToggle: (file: FileEntry) => void;
}

/** Un grupo de fotos que se ven casi iguales. La de mayor resolución va primero. */
function SimilarGroupCardComponent({ group, isSelected, onToggle }: SimilarGroupCardProps) {
  const { t } = useTranslation("similar");
  return (
    <Card padded={false} className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold">{t("group.count", { count: group.images.length })}</p>
        <Badge tone="warning">{t("group.reclaimable", { size: formatBytes(group.reclaimable) })}</Badge>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
        {group.images.map((image, index) => {
          const selected = isSelected(image.file);
          return (
            <div
              key={image.file.path}
              onClick={() => onToggle(image.file)}
              className={cn(
                "group relative cursor-pointer overflow-hidden rounded-2xl border transition-[border-color,box-shadow]",
                selected ? "border-danger/60 shadow-[0_0_0_3px_rgb(248_113_113/0.25)]" : "border-line hover:border-line-strong",
              )}
            >
              <img
                src={thumbnailUrl(image.file.path)}
                alt={image.file.name}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full object-cover"
              />
              <div className="absolute top-2 left-2">
                <Checkbox checked={selected} onChange={() => onToggle(image.file)} ariaLabel={t("common:fileTable.select", { name: image.file.name })} />
              </div>
              <button
                type="button"
                aria-label={t("common:dropZone.preview")}
                onClick={(event) => {
                  event.stopPropagation();
                  fileActions.preview(image.file);
                }}
                className="glass absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Eye size={13} />
              </button>
              <div className="glass absolute inset-x-0 bottom-0 px-2.5 py-1.5 text-[11px]">
                <p className="truncate font-medium">{image.file.name}</p>
                <p className="text-subtle tabular">
                  {image.width}×{image.height} · {formatBytes(image.file.size)}
                </p>
              </div>
              {index === 0 && (
                <div className="absolute top-2 left-9">
                  <Badge tone="success">{t("group.best")}</Badge>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export const SimilarGroupCard = memo(SimilarGroupCardComponent);
