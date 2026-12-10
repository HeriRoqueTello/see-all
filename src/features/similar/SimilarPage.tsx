import { CheckCircle2, Images, ScanSearch, Square } from "lucide-react";
import { useState } from "react";
import {
  AnimatedBytes,
  AnimatedNumber,
  Button,
  Card,
  EmptyState,
  HeroButton,
  PageHeader,
  ProgressBar,
  StatCard,
} from "@/design-system";
import type { FileEntry } from "@/shared/api/types";
import { SelectionBar } from "@/shared/components/file-table";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { fileActions, moveToFolder } from "@/shared/file-actions";
import { useSelection } from "@/shared/hooks/useSelection";
import { formatDuration, formatNumber } from "@/shared/lib/format";
import { SimilarGroupCard } from "./components/SimilarGroupCard";
import { removeSimilarFiles, useSimilarStore } from "./similarStore";

const PAGE_SIZE = 20;
const getPath = (file: FileEntry) => file.path;

export function SimilarPage() {
  const { status, start } = useSimilarStore();

  return (
    <Page>
      <PageHeader
        eyebrow="Fotos parecidas"
        title="Fotos casi iguales"
        description="Encuentra ráfagas, la misma foto en otro tamaño o con una edición leve. Compara cómo se ven, no los bytes."
        actions={
          <HeroButton icon={ScanSearch} loading={status === "running"} onClick={() => void start()}>
            Buscar parecidas
          </HeroButton>
        }
      />
      <RequireScan>
        <SimilarContent />
      </RequireScan>
    </Page>
  );
}

function SimilarContent() {
  const { status, report } = useSimilarStore();

  if (status === "running") return <SearchProgress />;
  if (!report) {
    return (
      <EmptyState
        icon={Images}
        title="Busca fotos repetidas a simple vista"
        description="Analizo cada imagen del escaneo (JPG, PNG, WebP, BMP, GIF de más de 20 KB). Con muchas fotos tarda unos minutos."
      />
    );
  }
  if (report.groups.length === 0) {
    return <EmptyState icon={CheckCircle2} title="No hay fotos parecidas" description={`Revisé ${formatNumber(report.analyzed)} imágenes.`} />;
  }
  return <SimilarResults />;
}

function SearchProgress() {
  const { progress, cancel } = useSimilarStore();
  const done = progress?.done ?? 0;
  const total = progress?.total ?? 0;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold">Mirando tus fotos</p>
          <p className="mt-1 font-mono text-xs text-muted">
            {formatNumber(done)} de {formatNumber(total)} imágenes
          </p>
        </div>
        <Button size="sm" icon={Square} onClick={() => void cancel()}>
          Cancelar
        </Button>
      </div>
      <ProgressBar value={total > 0 ? done / total : 0} className="h-2" />
    </Card>
  );
}

function SimilarResults() {
  const report = useSimilarStore((state) => state.report)!;
  const selection = useSelection(getPath);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const selectedBytes = selection.items.reduce((sum, file) => sum + file.size, 0);

  // Deja la de mejor calidad de cada grupo y marca el resto
  const selectLowerQuality = () => {
    selection.clear();
    selection.setMany(
      report.groups.flatMap((group) => group.images.slice(1).map((image) => image.file)),
      true,
    );
  };

  const afterRemoval = (paths: string[]) => {
    removeSimilarFiles(paths);
    selection.clear();
  };

  return (
    <>
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Espacio recuperable"
          icon={Images}
          color="var(--color-warning)"
          value={<AnimatedBytes bytes={report.reclaimable} />}
          hint="Dejando solo la mejor de cada grupo"
        />
        <StatCard
          label="Grupos"
          icon={Images}
          value={<AnimatedNumber value={report.groups.length} />}
          hint={`${formatNumber(report.analyzed)} imágenes revisadas en ${formatDuration(report.durationMs)}`}
        />
        <Card className="flex flex-col justify-between">
          <p className="text-[13px] text-muted">Selección rápida</p>
          <Button variant="secondary" onClick={selectLowerQuality}>
            Marcar las de menor calidad
          </Button>
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        {report.groups.slice(0, visible).map((group) => (
          <SimilarGroupCard key={group.id} group={group} isSelected={selection.isSelected} onToggle={selection.toggle} />
        ))}
      </div>
      {visible < report.groups.length && (
        <Button variant="ghost" className="self-center" onClick={() => setVisible((value) => value + PAGE_SIZE)}>
          Mostrar {Math.min(PAGE_SIZE, report.groups.length - visible)} grupos más
        </Button>
      )}

      <div className="sticky bottom-0 h-16">
        <SelectionBar
          count={selection.count}
          bytes={selectedBytes}
          onClear={selection.clear}
          onMove={() => {
            const paths = selection.items.map(getPath);
            void moveToFolder(paths).then((moved) => moved && afterRemoval(paths));
          }}
          onTrash={() => fileActions.trash(selection.items, afterRemoval)}
        />
      </div>
    </>
  );
}
