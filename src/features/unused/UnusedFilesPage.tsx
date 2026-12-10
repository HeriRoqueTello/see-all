import { Info } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageHeader, SegmentedControl, type SegmentOption } from "@/design-system";
import { FileTable, type FileFilters } from "@/shared/components/file-table";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";

/** Días de cada periodo y la clave de su nombre. */
const PERIODS = [
  { value: 180, key: "sixMonths" },
  { value: 365, key: "oneYear" },
  { value: 730, key: "twoYears" },
  { value: 1095, key: "threeYears" },
] as const;

export function UnusedFilesPage() {
  const { t } = useTranslation("unused");
  const periods: SegmentOption<number>[] = PERIODS.map(({ value, key }) => ({ value, label: t(`periods.${key}`) }));
  const [unusedDays, setUnusedDays] = useState(365);
  const filters = useMemo<FileFilters>(() => ({ unusedDays }), [unusedDays]);

  return (
    <Page scroll={false}>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        actions={<SegmentedControl options={periods} value={unusedDays} onChange={setUnusedDays} />}
      />
      <p className="flex items-center gap-2 text-xs text-subtle">
        <Info size={13} />
        {t("note")}
      </p>
      <RequireScan>
        <FileTable
          filters={filters}
          defaultSort="size"
          dateColumn="lastUsed"
          exportName="see-all-sin-usar"
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyDescription")}
        />
      </RequireScan>
    </Page>
  );
}
