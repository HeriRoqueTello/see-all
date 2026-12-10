import { GlobalTrashDialog } from "./GlobalTrashDialog";
import { PreviewPanel } from "./PreviewPanel";
import { RenameDialog } from "./RenameDialog";

/** Monta una sola vez los paneles y diálogos de acciones sobre archivos. */
export function FileActionsLayer() {
  return (
    <>
      <PreviewPanel />
      <RenameDialog />
      <GlobalTrashDialog />
    </>
  );
}
