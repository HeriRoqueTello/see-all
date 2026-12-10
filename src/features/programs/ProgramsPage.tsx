import { AppWindow, Package, RefreshCw, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  CountUp,
  Dialog,
  Input,
  PageHeader,
  SegmentedControl,
  SkeletonRows,
  StatCard,
  toast,
  type SegmentOption,
} from "@/design-system";
import { api, errorMessage } from "@/shared/api/commands";
import type { InstalledProgram } from "@/shared/api/types";
import { Page } from "@/shared/components/Page";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import { ProgramRow } from "./components/ProgramRow";

type SortMode = "size" | "name" | "date";

const SORTS: SegmentOption<SortMode>[] = [
  { value: "size", label: "Tamaño" },
  { value: "name", label: "Nombre" },
  { value: "date", label: "Fecha" },
];

const COMPARE: Record<SortMode, (a: InstalledProgram, b: InstalledProgram) => number> = {
  size: (a, b) => b.size - a.size,
  name: (a, b) => a.name.localeCompare(b.name, "es"),
  date: (a, b) => b.installDate.localeCompare(a.installDate),
};

export function ProgramsPage() {
  const [programs, setPrograms] = useState<InstalledProgram[] | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortMode>("size");
  const [pending, setPending] = useState<InstalledProgram | null>(null);
  const debouncedSearch = useDebouncedValue(search);

  const load = useCallback(() => {
    setPrograms(null);
    void api.listPrograms().then(setPrograms);
  }, []);
  useEffect(load, [load]);

  const visible = useMemo(() => {
    const needle = debouncedSearch.trim().toLowerCase();
    return (programs ?? [])
      .filter((program) => `${program.name} ${program.publisher}`.toLowerCase().includes(needle))
      .sort(COMPARE[sort]);
  }, [programs, debouncedSearch, sort]);

  const totalSize = programs?.reduce((sum, program) => sum + program.size, 0) ?? 0;
  const maxSize = Math.max(1, ...(programs ?? []).map((program) => program.size));

  const uninstall = async () => {
    if (!pending) return;
    try {
      await api.uninstallProgram(pending.id);
      toast.info("Se abrió el desinstalador", "Sigue sus pasos y luego presiona Actualizar.");
    } catch (error) {
      toast.error("No se pudo desinstalar", errorMessage(error));
    } finally {
      setPending(null);
    }
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Programas"
        title="Programas instalados"
        description="Ordenados por lo que ocupan. El tamaño lo informa cada instalador, así que algunos no lo tienen."
        actions={
          <Button icon={RefreshCw} onClick={load}>
            Actualizar
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Programas"
          icon={Package}
          value={<CountUp value={programs?.length ?? 0} format={formatNumber} />}
        />
        <StatCard
          label="Espacio informado"
          icon={AppWindow}
          color="var(--color-cat-installer)"
          value={<CountUp value={totalSize} format={formatBytes} />}
        />
      </div>

      <div className="flex items-center gap-4">
        <Input
          icon={Search}
          placeholder="Buscar por nombre o fabricante…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="flex-1"
        />
        <SegmentedControl options={SORTS} value={sort} onChange={setSort} />
      </div>

      <Card padded={false} className="p-2">
        {programs === null ? (
          <div className="p-3">
            <SkeletonRows rows={8} />
          </div>
        ) : (
          <ul className="flex flex-col">
            {visible.map((program) => (
              <ProgramRow key={program.id} program={program} maxSize={maxSize} onUninstall={setPending} />
            ))}
          </ul>
        )}
      </Card>

      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        title={`¿Desinstalar ${pending?.name ?? ""}?`}
        description="Se abrirá el desinstalador del programa. Windows puede pedir permisos de administrador."
        footer={
          <>
            <Button variant="ghost" onClick={() => setPending(null)}>
              Cancelar
            </Button>
            <Button variant="danger" icon={Trash2} onClick={() => void uninstall()}>
              Abrir desinstalador
            </Button>
          </>
        }
      />
    </Page>
  );
}
