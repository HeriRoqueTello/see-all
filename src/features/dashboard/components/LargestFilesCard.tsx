import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AnimatedList, Button, Card, useThemeMode } from "@/design-system";
import type { FileEntry } from "@/shared/api/types";
import { CategoryIcon } from "@/shared/components/CategoryIcon";
import { fileActions } from "@/shared/file-actions";
import { formatBytes, parentPath } from "@/shared/lib/format";

interface LargestFilesCardProps {
  files: FileEntry[];
  onSeeAll: () => void;
}

/** Los archivos más pesados en un AnimatedList de React Bits. Clic o Enter abre la vista previa. */
export function LargestFilesCard({ files, onSeeAll }: LargestFilesCardProps) {
  const { t } = useTranslation("dashboard");
  const theme = useThemeMode();
  const items = files.map((file) => ({
    id: file.path,
    icon: <CategoryIcon category={file.category} size={30} />,
    title: file.name,
    description: parentPath(file.path),
    meta: <span className="font-mono text-[13px] font-medium tabular">{formatBytes(file.size)}</span>,
  }));

  return (
    <Card className="h-full">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{t("largestFiles.title")}</h2>
        <Button size="sm" variant="ghost" onClick={onSeeAll}>
          {t("largestFiles.seeAll")} <ArrowRight size={14} />
        </Button>
      </div>
      <AnimatedList
        items={items}
        theme={theme}
        accentColor="#a78bfa"
        frame={false}
        showGradients
        enableArrowNavigation
        maxHeight={420}
        width="100%"
        className="mt-3"
        onItemSelect={(_, index) => fileActions.preview(files[index])}
      />
    </Card>
  );
}
