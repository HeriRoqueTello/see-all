import { CheckCircle2, CopyCheck, Search, Square } from "lucide-react";
import { useState } from "react";
import {
  Button,
  Card,
  CountUp,
  EmptyState,
  PageHeader,
  ProgressBar,
  SegmentedControl,
  StatCard,
  type SegmentOption,
} from "@/design-system";
import type { FileEntry } from "@/shared/api/types";
import { SelectionBar } from "@/shared/components/file-table";
import { fileActions, moveToFolder } from "@/shared/file-actions";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { useSelection } from "@/shared/hooks/useSelection";
import { formatBytes, formatDuration, formatNumber } from "@/shared/lib/format";
import { DuplicateGroupCard } from "./components/DuplicateGroupCard";
import { useDuplicatesStore } from "./duplicatesStore";

const MB = 1024 ** 2;
const PAGE_SIZE = 40;

const MIN_SIZES: SegmentOption<number>[] = [
  { value: 1, label: "Todos" },
  { value: MB, label: "+1 MB" },
  { value: 10 * MB, label: "+10 MB" },
  { value: 100 * MB, label: "+100 MB" },
];

const getPath = (file: FileEntry) => file.path;

export function DuplicatesPage() {
  const [minSize, setMinSize] = useState(MB);
  const { status, start } = useDuplicatesStore();

  return (
    <Page>
      <PageHeader
        eyebrow="Duplicados"
        title="Copias idénticas"
        description="Compara el contenido real de los archivos, no solo el nombre. Siempre se deja al menos una copia."
        actions={
          <>
            <SegmentedControl options={MIN_SIZES} value={minSize} onChange={setMinSize} />
            <Button
              variant="primary"
              icon={Search}
              loading={status === "running"}
              onClick={() => void start(minSize)}
            >
              Buscar duplicados
            </Button>
          </>
        }
      />
      <RequireScan>
        <DuplicatesContent />
      </RequireScan>
    </Page>
  );
}

function DuplicatesContent() {
  const { status, report } = useDuplicatesStore();

  if (status === "running") return <SearchProgress />;
  if (!report) {
    return (
      <EmptyState
        icon={CopyCheck}
        title="Busca archivos repetidos"
        description="Elige un tamaño mínimo y presiona Buscar duplicados. Los archivos grandes tardan más porque se lee su contenido."
      />
    );
  }
  if (report.groups.length === 0) {
    return <EmptyState icon={CheckCircle2} title="No hay duplicados" description="Cada archivo es único." />;
  }
  return <DuplicateResults />;
}

function SearchProgress() {
  const { progress, cancel } = useDuplicatesStore();
  const stage = progress?.stage === "full" ? "Comparando contenido completo" : "Comparando inicio y final";
  const done = progress?.done ?? 0;
  const total = progress?.total ?? 0;
  const detail =
    progress?.stage === "full"
      ? `${formatBytes(done)} de ${formatBytes(total)}`
      : `${formatNumber(done)} de ${formatNumber(total)} archivos`;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold">{stage}</p>
          <p className="mt-1 font-mono text-xs text-muted">{detail}</p>
        </div>
        <Button size="sm" icon={Square} onClick={() => void cancel()}>
          Cancelar
        </Button>
      </div>
      <ProgressBar value={total > 0 ? done / total : 0} className="h-2" />
    </Card>
  );
}

function DuplicateResults() {
  const report = useDuplicatesStore((state) => state.report)!;
  const removeFiles = useDuplicatesStore((state) => state.removeFiles);
  const selection = useSelection(getPath);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const selectedBytes = selection.items.reduce((sum, file) => sum + file.size, 0);

  // Marca todas las copias menos la más antigua de cada grupo
  const selectAllCopies = () => {
    selection.clear();
    selection.setMany(
      report.groups.flatMap((group) => group.files.slice(1)),
      true,
    );
  };

  return (
    <>
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Espacio repetido"
          icon={CopyCheck}
          color="var(--color-warning)"
          value={<CountUp value={report.totalWasted} format={formatBytes} />}
          hint="Lo que liberas dejando una sola copia"
        />
        <StatCard
          label="Copias de más"
          icon={CopyCheck}
          value={<CountUp value={report.duplicateFiles} format={formatNumber} />}
          hint={`${formatNumber(report.groups.length)} grupos`}
        />
        <Card className="flex flex-col justify-between">
          <p className="text-[13px] text-muted">Búsqueda en {formatDuration(report.durationMs)}</p>
          <Button variant="secondary" onClick={selectAllCopies}>
            Marcar copias (dejar la más antigua)
          </Button>
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        {report.groups.slice(0, visible).map((group) => (
          <DuplicateGroupCard key={group.id} group={group} isSelected={selection.isSelected} onToggle={selection.toggle} />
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
          onMove={() =>
            void moveToFolder(selection.items.map(getPath)).then((moved) => {
              if (!moved) return;
              removeFiles(selection.items.map(getPath));
              selection.clear();
            })
          }
          onTrash={() =>
            fileActions.trash(selection.items, (trashed) => {
              removeFiles(trashed);
              selection.clear();
            })
          }
        />
      </div>
    </>
  );
}
