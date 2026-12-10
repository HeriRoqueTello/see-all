import { ArrowUp, FolderOpen, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, PageHeader, toast } from "@/design-system";
import { api, errorMessage } from "@/shared/api/commands";
import { fileActions } from "@/shared/file-actions";
import type { TreeLevel, TreeNode } from "@/shared/api/types";
import { CategoryIcon } from "@/shared/components/CategoryIcon";
import { PathContextIcon } from "@/shared/components/PathContextBadge";
import { Page } from "@/shared/components/Page";
import { RequireScan } from "@/shared/components/RequireScan";
import { formatBytes, formatNumber } from "@/shared/lib/format";
import { detectPathContext } from "@/shared/lib/pathContext";
import { useScanStore } from "@/shared/store/scanStore";
import { Breadcrumb } from "./components/Breadcrumb";
import { Treemap } from "./components/Treemap";

const SIDE_LIST_LIMIT = 14;

export function MapPage() {
  const { t } = useTranslation("map");
  return (
    <Page scroll={false}>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
      />
      <RequireScan>
        <MapContent />
      </RequireScan>
    </Page>
  );
}

function MapContent() {
  const { t } = useTranslation("map");
  const root = useScanStore((state) => state.summary!.root);
  const revision = useScanStore((state) => state.revision);
  const [trail, setTrail] = useState<string[]>([root]);
  const [level, setLevel] = useState<TreeLevel | null>(null);
  const current = trail[trail.length - 1];

  // Si cambia el escaneo se vuelve a la raíz
  useEffect(() => setTrail([root]), [root]);

  useEffect(() => {
    api
      .dirChildren(current)
      .then(setLevel)
      .catch((error) => toast.error(t("readError"), errorMessage(error)));
  }, [current, revision]);

  const open = useCallback((node: TreeNode) => {
    if (node.isRest) return;
    if (node.isDir) setTrail((previous) => [...previous, node.path]);
    else fileActions.preview(node);
  }, []);

  const [refreshing, setRefreshing] = useState(false);
  const rescanCurrent = async () => {
    setRefreshing(true);
    try {
      await useScanStore.getState().rescanFolder(current);
      toast.success(t("refreshed"), current);
    } catch (error) {
      toast.error(t("refreshError"), errorMessage(error));
    } finally {
      setRefreshing(false);
    }
  };

  const goUp = () => setTrail((previous) => (previous.length > 1 ? previous.slice(0, -1) : previous));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Breadcrumb trail={trail} onSelect={(index) => setTrail((previous) => previous.slice(0, index + 1))} />
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="ghost" icon={RefreshCw} loading={refreshing} onClick={() => void rescanCurrent()}>
            {t("refresh")}
          </Button>
          <Button size="sm" variant="ghost" icon={FolderOpen} onClick={() => void api.revealPath(current)}>
            {t("openFolder")}
          </Button>
          <Button size="sm" icon={ArrowUp} disabled={trail.length === 1} onClick={goUp}>
            {t("up")}
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-4">
        <Card padded={false} className="min-h-0 flex-1 p-2 [&>div]:h-full">
          <Treemap nodes={level?.nodes ?? []} onOpen={open} />
        </Card>
        <Card className="w-[300px] shrink-0 overflow-y-auto">
          <p className="text-xs text-muted">{t("totalHere")}</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular">{formatBytes(level?.size ?? 0)}</p>
          <ul className="mt-4 flex flex-col gap-0.5">
            {level?.nodes.slice(0, SIDE_LIST_LIMIT).map((node) => (
              <li key={node.path}>
                <button
                  type="button"
                  onClick={() => open(node)}
                  disabled={node.isRest}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-surface-2 disabled:cursor-default"
                >
                  <CategoryIcon category={node.category} size={24} />
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <p className="truncate text-[13px]">{node.name}</p>
                      <NodeContext path={node.path} isRest={node.isRest} />
                    </div>
                    {node.isDir && <p className="text-[11px] text-subtle">{t("files", { count: node.files, formatted: formatNumber(node.files) })}</p>}
                  </div>
                  <span className="font-mono text-xs text-muted tabular">{formatBytes(node.size)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/** Ícono de aviso si la carpeta es de un juego, del sistema, de desarrollo... */
function NodeContext({ path, isRest }: { path: string; isRest: boolean }) {
  const context = isRest ? null : detectPathContext(path);
  return context ? <PathContextIcon context={context} /> : null;
}
