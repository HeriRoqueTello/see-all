import { CheckCircle2, CopyCheck, Search, Square } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AnimatedBytes,
  AnimatedNumber,
  Button,
  Card,
  EmptyState,
  HeroButton,
  PageHeader,
  ProgressBar,
  SegmentedControl,
  StatCard,
  type SegmentOption,
} from "@/design-system";
import type { FileEntry } from "@/shared/api/types";
import { SelectionBar } from "@/shared/components/file-table";
import { fileActions, moveToFolder } from "@/shared/file-actions";
import { OnlineFilesToggle } from "@/shared/components/OnlineFilesToggle";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { useSelection } from "@/shared/hooks/useSelection";
import { formatBytes, formatDuration, formatNumber } from "@/shared/lib/format";
import { DuplicateGroupCard } from "./components/DuplicateGroupCard";
import { removeDuplicateFiles, useDuplicatesStore } from "./duplicatesStore";

const MB = 1024 ** 2;
const PAGE_SIZE = 40;

const MIN_SIZES: SegmentOption<number>[] = [
  { value: 1, label: "" },
  { value: MB, label: "+1 MB" },
  { value: 10 * MB, label: "+10 MB" },
  { value: 100 * MB, label: "+100 MB" },
];

const getPath = (file: FileEntry) => file.path;

export function DuplicatesPage() {
  const { t } = useTranslation("duplicates");
  // La primera opción no es un tamaño sino "todos", así que se traduce
  const minSizes = MIN_SIZES.map((option) => (option.value === 1 ? { ...option, label: t("minSizeAll") } : option));
  const [minSize, setMinSize] = useState(MB);
  const { status, start } = useDuplicatesStore();

  return (
    <Page>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        actions={
          <>
            <OnlineFilesToggle />
            <SegmentedControl options={minSizes} value={minSize} onChange={setMinSize} />
            <HeroButton
              icon={Search}
              loading={status === "running"}
              onClick={() => void start(minSize)}
            >
              {t("search")}
            </HeroButton>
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
  const { t } = useTranslation("duplicates");
  const { status, report } = useDuplicatesStore();

  if (status === "running") return <SearchProgress />;
  if (!report) {
    return (
      <EmptyState
        icon={CopyCheck}
        title={t("intro.title")}
        description={t("intro.description")}
      />
    );
  }
  if (report.groups.length === 0) {
    return <EmptyState icon={CheckCircle2} title={t("none.title")} description={t("none.description")} />;
  }
  return <DuplicateResults />;
}

function SearchProgress() {
  const { t } = useTranslation("duplicates");
  const { progress, cancel } = useDuplicatesStore();
  const stage = progress?.stage === "full" ? t("progress.full") : t("progress.partial");
  const done = progress?.done ?? 0;
  const total = progress?.total ?? 0;
  const detail =
    progress?.stage === "full"
      ? t("progress.bytes", { done: formatBytes(done), total: formatBytes(total) })
      : t("progress.files", { done: formatNumber(done), total: formatNumber(total) });

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold">{stage}</p>
          <p className="mt-1 font-mono text-xs text-muted">{detail}</p>
        </div>
        <Button size="sm" icon={Square} onClick={() => void cancel()}>
          {t("common:common.cancel")}
        </Button>
      </div>
      <ProgressBar value={total > 0 ? done / total : 0} className="h-2" />
    </Card>
  );
}

function DuplicateResults() {
  const { t } = useTranslation("duplicates");
  const report = useDuplicatesStore((state) => state.report)!;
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
          label={t("results.wasted")}
          icon={CopyCheck}
          color="var(--color-warning)"
          value={<AnimatedBytes bytes={report.totalWasted} />}
          hint={t("results.wastedHint")}
        />
        <StatCard
          label={t("results.extraCopies")}
          icon={CopyCheck}
          value={<AnimatedNumber value={report.duplicateFiles} />}
          hint={t("results.groups", { count: report.groups.length, formatted: formatNumber(report.groups.length) })}
        />
        <Card className="flex flex-col justify-between">
          <p className="text-[13px] text-muted">{t("results.searchedIn", { duration: formatDuration(report.durationMs) })}</p>
          <Button variant="secondary" onClick={selectAllCopies}>
            {t("results.selectCopies")}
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
          {t("results.showMore", { count: Math.min(PAGE_SIZE, report.groups.length - visible) })}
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
              removeDuplicateFiles(selection.items.map(getPath));
              selection.clear();
            })
          }
          onTrash={() =>
            fileActions.trash(selection.items, (trashed) => {
              removeDuplicateFiles(trashed);
              selection.clear();
            })
          }
        />
      </div>
    </>
  );
}
