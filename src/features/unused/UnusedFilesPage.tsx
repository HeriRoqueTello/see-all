import { Info } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader, SegmentedControl, type SegmentOption } from "@/design-system";
import { FileTable, type FileFilters } from "@/shared/components/file-table";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";

const PERIODS: SegmentOption<number>[] = [
  { value: 180, label: "6 meses" },
  { value: 365, label: "1 año" },
  { value: 730, label: "2 años" },
  { value: 1095, label: "3 años" },
];

export function UnusedFilesPage() {
  const [unusedDays, setUnusedDays] = useState(365);
  const filters = useMemo<FileFilters>(() => ({ unusedDays }), [unusedDays]);

  return (
    <Page scroll={false}>
      <PageHeader
        eyebrow="Sin usar"
        title="Archivos olvidados"
        description="Archivos que no abres ni modificas hace tiempo, de más pesado a más liviano."
        actions={<SegmentedControl options={PERIODS} value={unusedDays} onChange={setUnusedDays} />}
      />
      <p className="flex items-center gap-2 text-xs text-subtle">
        <Info size={13} />
        El último uso es la fecha más reciente entre la última modificación y el último acceso. Windows a veces no
        registra los accesos, por eso se combinan las dos.
      </p>
      <RequireScan>
        <FileTable
          filters={filters}
          defaultSort="size"
          dateColumn="lastUsed"
          exportName="see-all-sin-usar"
          emptyTitle="Todo se usó hace poco"
          emptyDescription="No hay archivos sin usar en ese periodo."
        />
      </RequireScan>
    </Page>
  );
}
