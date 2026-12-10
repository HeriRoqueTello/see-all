import { useNavigation } from "@/app/navigation";
import { Card, PageHeader } from "@/design-system";
import { DirectoryList } from "@/shared/components/DirectoryList";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { formatDuration, formatNumber, formatRelative } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";
import { CategoryBreakdown } from "./components/CategoryBreakdown";
import { GrowthCard } from "./components/GrowthCard";
import { LargestFilesCard } from "./components/LargestFilesCard";
import { OverviewBento } from "./components/OverviewBento";

export function DashboardPage() {
  return (
    <Page>
      <RequireScan>
        <DashboardContent />
      </RequireScan>
    </Page>
  );
}

function DashboardContent() {
  const summary = useScanStore((state) => state.summary)!;
  const navigate = useNavigation((state) => state.navigate);
  const access = summary.errors > 0 ? ` · ${formatNumber(summary.errors)} sin acceso` : "";

  return (
    <>
      <PageHeader
        eyebrow="Resumen"
        title={summary.root}
        description={`Escaneado ${formatRelative(summary.scannedAt)} en ${formatDuration(summary.durationMs)} · ${formatNumber(summary.dirCount)} carpetas${access}`}
      />

      <OverviewBento summary={summary} />
      <CategoryBreakdown categories={summary.categories} totalBytes={summary.totalBytes} />
      <GrowthCard root={summary.root} />

      <div className="grid grid-cols-2 gap-4">
        <LargestFilesCard files={summary.largestFiles} onSeeAll={() => navigate("heavy")} />
        <Card className="h-full">
          <h2 className="mb-3 font-semibold">Carpetas más pesadas</h2>
          <DirectoryList dirs={summary.largestDirs} />
        </Card>
      </div>
    </>
  );
}
