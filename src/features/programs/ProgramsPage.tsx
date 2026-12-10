import { AppWindow, Package, RefreshCw, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Card,
  AnimatedBytes,
  AnimatedNumber,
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
import { ProgramRow } from "./components/ProgramRow";

type SortMode = "size" | "name" | "date";

const SORT_MODES: SortMode[] = ["size", "name", "date"];

const COMPARE: Record<SortMode, (a: InstalledProgram, b: InstalledProgram) => number> = {
  size: (a, b) => b.size - a.size,
  name: (a, b) => a.name.localeCompare(b.name, "es"),
  date: (a, b) => b.installDate.localeCompare(a.installDate),
};

export function ProgramsPage() {
  const { t } = useTranslation("programs");
  const sorts: SegmentOption<SortMode>[] = SORT_MODES.map((value) => ({ value, label: t(`sort.${value}`) }));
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
      toast.info(t("uninstall.opened"), t("uninstall.openedBody"));
    } catch (error) {
      toast.error(t("uninstall.error"), errorMessage(error));
    } finally {
      setPending(null);
    }
  };

  return (
    <Page>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        actions={
          <Button icon={RefreshCw} onClick={load}>
            {t("refresh")}
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label={t("stats.count")}
          icon={Package}
          value={<AnimatedNumber value={programs?.length ?? 0} />}
        />
        <StatCard
          label={t("stats.size")}
          icon={AppWindow}
          color="var(--color-cat-installer)"
          value={<AnimatedBytes bytes={totalSize} />}
        />
      </div>

      <div className="flex items-center gap-4">
        <Input
          icon={Search}
          placeholder={t("searchPlaceholder")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="flex-1"
        />
        <SegmentedControl options={sorts} value={sort} onChange={setSort} />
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
        title={t("uninstall.title", { name: pending?.name ?? "" })}
        description={t("uninstall.description")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setPending(null)}>
              {t("common:common.cancel")}
            </Button>
            <Button variant="danger" icon={Trash2} onClick={() => void uninstall()}>
              {t("uninstall.confirm")}
            </Button>
          </>
        }
      />
    </Page>
  );
}
