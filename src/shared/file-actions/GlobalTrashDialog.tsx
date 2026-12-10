import { TrashDialog } from "../components/file-table/TrashDialog";
import { useFileActions } from "./fileActionsStore";

/** Diálogo de Papelera compartido por toda la app. */
export function GlobalTrashDialog() {
  const targets = useFileActions((state) => state.trashTargets);
  const onTrashed = useFileActions((state) => state.onTrashed);
  const close = useFileActions((state) => state.closeTrash);

  return (
    <TrashDialog
      files={targets}
      onClose={close}
      onDone={(trashed) => {
        onTrashed?.(trashed);
        const preview = useFileActions.getState().preview;
        if (preview && trashed.includes(preview.path)) useFileActions.getState().closePreview();
      }}
    />
  );
}
