import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatedBytes, Button, EmptyState, GradientText, PageHeader, Stagger, StaggerItem, toast } from "@/design-system";
import { api, errorMessage } from "@/shared/api/commands";
import type { CleanupItem, CleanupReport } from "@/shared/api/types";
import { SelectionBar } from "@/shared/components/file-table";
import { fileActions } from "@/shared/file-actions";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { useSelection } from "@/shared/hooks/useSelection";
import { useScanStore } from "@/shared/store/scanStore";
import { AppCachesCard } from "./components/AppCachesCard";
import { CleanupGroupCard } from "./components/CleanupGroupCard";
import { RecycleBinCard } from "./components/RecycleBinCard";
import { SystemFilesCard } from "./components/SystemFilesCard";

const getPath = (item: CleanupItem) => item.path;

export function CleanupPage() {
  return (
    <Page>
      <RequireScan>
        <CleanupContent />
      </RequireScan>
    </Page>
  );
}

function CleanupContent() {
  const { t } = useTranslation("cleanup");
  const revision = useScanStore((state) => state.revision);
  const [report, setReport] = useState<CleanupReport | null>(null);
  const selection = useSelection(getPath);
  const selectedBytes = selection.items.reduce((sum, item) => sum + item.size, 0);

  // Se vuelve a analizar cada vez que cambia el índice
  useEffect(() => {
    api
      .analyzeCleanup()
      .then(setReport)
      .catch((error) => toast.error(t("analyzeError"), errorMessage(error)));
  }, [revision]);

  const selectEverything = () => selection.setMany(report?.groups.flatMap((group) => group.items) ?? [], true);

  return (
    <>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={
          <>
            {t("title")}{" "}
            <GradientText colors={["#a78bfa", "#22d3ee", "#f472b6", "#a78bfa"]} animationSpeed={6} className="font-mono">
              <AnimatedBytes bytes={report?.totalBytes ?? 0} />
            </GradientText>
          </>
        }
        description={t("description")}
        actions={
          <Button variant="secondary" icon={Sparkles} disabled={!report} onClick={selectEverything}>
            {t("selectAll")}
          </Button>
        }
      />

      {!report && (
        <div className="flex justify-center py-16 text-muted">
          <Loader2 className="animate-spin" />
        </div>
      )}

      {report && report.groups.length === 0 && (
        <EmptyState icon={CheckCircle2} title={t("clean.title")} description={t("clean.description")} />
      )}

      {report && report.groups.length > 0 && (
        <Stagger className="flex flex-col gap-3">
          {report.groups.map((group) => (
            <StaggerItem key={group.kind}>
              <CleanupGroupCard
                group={group}
                isSelected={selection.isSelected}
                onToggle={selection.toggle}
                onToggleAll={selection.setMany}
              />
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <h2 className="mt-2 text-xs font-semibold tracking-[0.14em] text-subtle uppercase">{t("beyondScan")}</h2>
      <AppCachesCard />
      <RecycleBinCard />
      <SystemFilesCard />

      <div className="sticky bottom-0 h-16">
        <SelectionBar
          count={selection.count}
          bytes={selectedBytes}
          onClear={selection.clear}
          onTrash={() => fileActions.trash(selection.items, selection.clear)}
        />
      </div>
    </>
  );
}
