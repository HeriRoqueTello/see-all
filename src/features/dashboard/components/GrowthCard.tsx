import { ArrowDownRight, ArrowUpRight, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, cn } from "@/design-system";
import { api } from "@/shared/api/commands";
import type { DirChange, HistoryPoint, ScanComparison } from "@/shared/api/types";
import { AreaChart } from "@/shared/components/charts/AreaChart";
import { baseName, formatBytes, formatDate, formatNumber, parentPath } from "@/shared/lib/format";
import { useScanStore } from "@/shared/store/scanStore";

const CHANGES_SHOWN = 5;

/** Evolución del espacio entre escaneos y qué carpetas crecieron o bajaron desde el anterior. */
export function GrowthCard({ root }: { root: string }) {
  const revision = useScanStore((state) => state.revision);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [comparison, setComparison] = useState<ScanComparison | null>(null);

  useEffect(() => {
    void api.scanHistory(root).then(setHistory);
    void api.compareScans(root).then(setComparison);
  }, [root, revision]);

  return (
    <Card spotlight>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <TrendingUp size={16} className="text-accent-soft" /> Evolución del espacio
          </h2>
          <p className="mt-0.5 text-xs text-subtle">
            {history.length} escaneos guardados de esta carpeta
          </p>
        </div>
        {comparison && <DeltaBadge bytes={comparison.deltaBytes} files={comparison.deltaFiles} since={comparison.previousAt} />}
      </div>

      {history.length < 2 ? (
        <p className="mt-6 mb-2 text-sm text-muted">
          Vuelve a escanear esta carpeta otro día y aquí vas a ver cómo cambia y qué creció.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-[1.3fr_1fr] gap-6">
          <AreaChart
            label="Espacio ocupado"
            points={history.map((point) => ({ x: point.scannedAt, y: point.totalBytes }))}
            formatX={formatDate}
            formatY={formatBytes}
          />
          {comparison && <ChangesList grown={comparison.grown} shrunk={comparison.shrunk} />}
        </div>
      )}
    </Card>
  );
}

function DeltaBadge({ bytes, files, since }: { bytes: number; files: number; since: number }) {
  const grew = bytes >= 0;
  const Arrow = grew ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="text-right">
      <p className={cn("flex items-center justify-end gap-1 font-mono text-xl font-semibold tabular", grew ? "text-warning" : "text-success")}>
        <Arrow size={18} />
        {grew ? "+" : "−"}
        {formatBytes(Math.abs(bytes))}
      </p>
      <p className="text-[11px] text-subtle">
        {files >= 0 ? "+" : "−"}
        {formatNumber(Math.abs(files))} archivos desde el {formatDate(since)}
      </p>
    </div>
  );
}

function ChangesList({ grown, shrunk }: { grown: DirChange[]; shrunk: DirChange[] }) {
  const rows = [...grown.slice(0, CHANGES_SHOWN), ...shrunk.slice(0, 2)];
  if (rows.length === 0) return <p className="text-sm text-muted">Ninguna carpeta cambió de tamaño.</p>;

  return (
    <ul className="flex flex-col gap-1">
      {rows.map((change) => {
        const grew = change.delta > 0;
        const Arrow = grew ? ArrowUpRight : ArrowDownRight;
        return (
          <li
            key={change.path}
            onClick={() => void api.revealPath(change.path)}
            title={change.path}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-surface-2/70"
          >
            <Arrow size={14} className={grew ? "text-warning" : "text-success"} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px]">{baseName(change.path)}</p>
              <p className="truncate text-[10px] text-subtle">{parentPath(change.path)}</p>
            </div>
            <span className="font-mono text-xs text-fg tabular">
              {grew ? "+" : "−"}
              {formatBytes(Math.abs(change.delta))}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
