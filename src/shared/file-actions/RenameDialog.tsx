import { PencilLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Dialog, Input, toast } from "@/design-system";
import { api, errorMessage } from "../api/commands";
import { useScanStore } from "../store/scanStore";
import { useFileActions } from "./fileActionsStore";

/** Diálogo para cambiar el nombre de un archivo o carpeta. */
export function RenameDialog() {
  const { t } = useTranslation();
  const target = useFileActions((state) => state.renameTarget);
  const close = useFileActions((state) => state.closeRename);
  const [name, setName] = useState("");
  const [working, setWorking] = useState(false);
  const inputRef = useRef<HTMLDivElement>(null);

  // Al abrir, propone el nombre actual y selecciona la parte sin extensión
  useEffect(() => {
    if (!target) return;
    setName(target.name);
    window.setTimeout(() => {
      const input = inputRef.current?.querySelector("input");
      const dot = target.name.lastIndexOf(".");
      input?.focus();
      input?.setSelectionRange(0, dot > 0 ? dot : target.name.length);
    }, 50);
  }, [target]);

  const confirm = async () => {
    if (!target || !name.trim() || name === target.name) return close();
    setWorking(true);
    try {
      await api.renamePath(target.path, name);
      toast.success(t("rename.success"), name);
      useScanStore.getState().markIndexChanged();
      const preview = useFileActions.getState().preview;
      if (preview?.path === target.path) useFileActions.getState().closePreview();
      close();
    } catch (error) {
      toast.error(t("rename.error"), errorMessage(error));
    } finally {
      setWorking(false);
    }
  };

  return (
    <Dialog
      open={target !== null}
      onClose={close}
      title={t("rename.title")}
      description={target?.path}
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            {t("common.cancel")}
          </Button>
          <Button variant="primary" icon={PencilLine} loading={working} onClick={confirm}>
            {t("rename.confirm")}
          </Button>
        </>
      }
    >
      <div ref={inputRef}>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && void confirm()}
        />
      </div>
    </Dialog>
  );
}
