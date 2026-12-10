import { useEffect, useMemo, useState } from "react";
import { Card, PageHeader, SegmentedControl, type SegmentOption } from "@/design-system";
import { api } from "@/shared/api/commands";
import type { DirStat } from "@/shared/api/types";
import { DirectoryList } from "@/shared/components/DirectoryList";
import { FileTable, type FileFilters } from "@/shared/components/file-table";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { useScanStore } from "@/shared/store/scanStore";

const MB = 1024 ** 2;
const GB = 1024 ** 3;
const TOP_DIRS_LIMIT = 60;

type View = "files" | "dirs";

const THRESHOLDS: SegmentOption<number>[] = [
  { value: 100 * MB, label: "+100 MB" },
  { value: 500 * MB, label: "+500 MB" },
  { value: GB, label: "+1 GB" },
  { value: 5 * GB, label: "+5 GB" },
];

const VIEWS: SegmentOption<View>[] = [
  { value: "files", label: "Archivos" },
  { value: "dirs", label: "Carpetas" },
];

export function HeavyFilesPage() {
  const [view, setView] = useState<View>("files");
  const [minSize, setMinSize] = useState(100 * MB);

  return (
    <Page scroll={false}>
      <PageHeader
        eyebrow="Pesados"
        title="Lo que más espacio ocupa"
        description="Archivos y carpetas ordenados por tamaño. Empieza por aquí si necesitas liberar espacio rápido."
        actions={
          <>
            {view === "files" && <SegmentedControl options={THRESHOLDS} value={minSize} onChange={setMinSize} />}
            <SegmentedControl options={VIEWS} value={view} onChange={setView} />
          </>
        }
      />
      <RequireScan>{view === "files" ? <HeavyFiles minSize={minSize} /> : <HeavyDirs />}</RequireScan>
    </Page>
  );
}

function HeavyFiles({ minSize }: { minSize: number }) {
  const filters = useMemo<FileFilters>(() => ({ minSize }), [minSize]);
  return (
    <FileTable
      filters={filters}
      defaultSort="size"
      exportName="see-all-pesados"
      emptyTitle="No hay archivos tan grandes"
      emptyDescription="Prueba con un umbral más bajo."
    />
  );
}

function HeavyDirs() {
  const revision = useScanStore((state) => state.revision);
  const [dirs, setDirs] = useState<DirStat[]>([]);

  useEffect(() => {
    void api.topDirs(TOP_DIRS_LIMIT).then(setDirs);
  }, [revision]);

  return (
    <Card className="min-h-0 flex-1 overflow-y-auto">
      <DirectoryList dirs={dirs} />
    </Card>
  );
}
