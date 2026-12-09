import { CheckCircle2, Loader2, Wand2 } from "lucide-react";
import { Button, EmptyState, PageHeader } from "@/design-system";
import { Page } from "@/shared/components/Page";
import { formatNumber } from "@/shared/lib/format";
import { FolderBar } from "./components/FolderBar";
import { GroupCards } from "./components/GroupCards";
import { HistoryPanel } from "./components/HistoryPanel";
import { MoveList } from "./components/MoveList";
import { SkippedList } from "./components/SkippedList";
import { useOrganizer } from "./hooks/useOrganizer";

export function OrganizerPage() {
  const organizer = useOrganizer();
  const { plan, groups, includedCount, loading, applying } = organizer;
  const isEmpty = plan !== null && plan.moves.length === 0;

  return (
    <Page>
      <PageHeader
        eyebrow="Ordenar carpeta"
        title="Pon orden en un clic"
        description="Separo los archivos sueltos en carpetas por tipo: Imágenes, Videos, Documentos, Comprimidos y más. Primero ves la vista previa, nada se mueve hasta que confirmes."
        actions={
          <Button
            variant="primary"
            size="lg"
            icon={Wand2}
            loading={applying}
            disabled={includedCount === 0 || loading}
            onClick={() => void organizer.apply()}
          >
            Ordenar {formatNumber(includedCount)} elementos
          </Button>
        }
      />

      <FolderBar
        folder={organizer.folder}
        knownFolders={organizer.knownFolders}
        onFolderChange={organizer.setFolder}
        options={organizer.options}
        onOptionsChange={organizer.setOptions}
      />

      {loading && !plan && (
        <div className="flex justify-center py-16 text-muted">
          <Loader2 className="animate-spin" />
        </div>
      )}

      {isEmpty && (
        <EmptyState
          icon={CheckCircle2}
          title="Esta carpeta ya está en orden"
          description="No hay archivos sueltos para mover."
        />
      )}

      {plan && !isEmpty && (
        <>
          <GroupCards groups={groups} />
          <SkippedList items={plan.skipped} />
          <MoveList
            groups={groups}
            onToggle={organizer.toggleMove}
            onToggleGroup={organizer.setGroupIncluded}
            onChangeCategory={organizer.changeCategory}
          />
        </>
      )}

      <HistoryPanel items={organizer.history} onUndo={organizer.undo} />
    </Page>
  );
}
