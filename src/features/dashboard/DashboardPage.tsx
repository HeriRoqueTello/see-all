import { AppWindow, Clock4, Files, HardDrive } from "lucide-react";
import { useNavigation } from "@/app/navigation";
import { Card, CountUp, PageHeader, StatCard, Stagger, StaggerItem } from "@/design-system";
import { DirectoryList } from "@/shared/components/DirectoryList";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { formatBytes, formatDuration, formatNumber, formatRelative } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";
import { openExplorerWithCategory } from "@/features/explorer/explorerStore";
import { CategoryBreakdown } from "./components/CategoryBreakdown";
import { LargestFilesCard } from "./components/LargestFilesCard";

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

  return (
    <>
      <PageHeader
        eyebrow="Resumen"
        title={summary.root}
        description={`Escaneado ${formatRelative(summary.scannedAt)} en ${formatDuration(summary.durationMs)} · ${formatNumber(summary.dirCount)} carpetas${summary.errors > 0 ? ` · ${formatNumber(summary.errors)} sin acceso` : ""}`}
      />

      <Stagger className="grid grid-cols-4 gap-4">
        <StaggerItem>
          <StatCard
            label="Espacio ocupado"
            icon={HardDrive}
            value={<CountUp value={summary.totalBytes} format={formatBytes} />}
            hint="Suma de todos los archivos"
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Archivos"
            icon={Files}
            color="var(--color-accent-2)"
            value={<CountUp value={summary.totalFiles} format={formatNumber} />}
            hint={`${formatNumber(summary.emptyFiles)} vacíos (0 bytes)`}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Sin usar hace más de 1 año"
            icon={Clock4}
            color="var(--color-warning)"
            value={<CountUp value={summary.unusedOverYear.bytes} format={formatBytes} />}
            hint={`${formatNumber(summary.unusedOverYear.count)} archivos · ver detalle`}
            onClick={() => navigate("unused")}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Instaladores"
            icon={AppWindow}
            color="var(--color-cat-installer)"
            value={<CountUp value={summary.installers.bytes} format={formatBytes} />}
            hint={`${formatNumber(summary.installers.count)} archivos .exe, .msi… · ver`}
            onClick={() => openExplorerWithCategory("installer")}
          />
        </StaggerItem>
      </Stagger>

      <CategoryBreakdown categories={summary.categories} totalBytes={summary.totalBytes} />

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
