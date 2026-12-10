import { convertFileSrc } from "@tauri-apps/api/core";
import { AnimatePresence, motion } from "motion/react";
import { Copy, ExternalLink, FileQuestion, Folder, FolderInput, FolderOpen, PencilLine, Trash2, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button, Skeleton, springSoft, toast } from "@/design-system";
import { api, errorMessage } from "../api/commands";
import type { PreviewInfo } from "../api/types";
import { CategoryIcon } from "../components/CategoryIcon";
import { PathContextNotice } from "../components/PathContextBadge";
import { detectPathContext } from "../lib/pathContext";
import { CATEGORY_META } from "../lib/categories";
import { formatBytes, formatDate, parentPath } from "../lib/format";
import { fileActions, useFileActions, type FileTarget } from "./fileActionsStore";
import { moveToFolder } from "./operations";

/** Panel lateral con la vista previa del archivo y todas sus acciones. */
export function PreviewPanel() {
  const target = useFileActions((state) => state.preview);
  const close = useFileActions((state) => state.closePreview);

  // Escape cierra el panel
  useEffect(() => {
    if (!target) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, close]);

  return (
    <AnimatePresence>
      {target && (
        <motion.aside
          key="preview"
          initial={{ x: 460, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 460, opacity: 0 }}
          transition={springSoft}
          className="glass-panel fixed top-12 right-3 bottom-3 z-40 flex w-[420px] flex-col overflow-hidden rounded-xl"
        >
          <PreviewContent key={target.path} target={target} onClose={close} />
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function PreviewContent({ target, onClose }: { target: FileTarget; onClose: () => void }) {
  const { t } = useTranslation();
  const [info, setInfo] = useState<PreviewInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Lo que vive en el celular o la nube se descarga al leerlo: solo se carga si el usuario lo pide
  const [loadOnline, setLoadOnline] = useState(false);
  const deferMedia = Boolean(target.online) && !loadOnline;
  const context = detectPathContext(target.path, target.online);

  useEffect(() => {
    api
      .getPreview(target.path)
      .then(setInfo)
      .catch((reason) => setError(errorMessage(reason)));
  }, [target.path]);

  const category = info?.kind === "folder" ? null : (info?.category ?? target.category ?? "other");

  return (
    <>
      <header className="flex items-center gap-3 border-b border-line p-4">
        <CategoryIcon category={category} size={38} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold" title={target.name}>
            {target.name}
          </p>
          <p className="text-xs text-subtle">{category ? CATEGORY_META[category].label : t("preview.folderKind")}</p>
        </div>
        <button
          type="button"
          aria-label={t("preview.close")}
          onClick={onClose}
          className="flex size-8 cursor-pointer items-center justify-center rounded-full text-subtle hover:bg-surface-3 hover:text-fg"
        >
          <X size={16} />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {context && (
          <div className="mb-4">
            <PathContextNotice context={context} />
          </div>
        )}
        <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-line bg-bg/60">
          {error ? (
            <p className="p-6 text-center text-sm text-danger">{error}</p>
          ) : deferMedia ? (
            <div className="flex flex-col items-center gap-3 p-6 text-center">
              <p className="text-sm text-muted">{t("preview.onlineDeferred")}</p>
              <Button size="sm" variant="secondary" onClick={() => setLoadOnline(true)}>
                {t("preview.loadOnline")}
              </Button>
            </div>
          ) : info ? (
            <PreviewMedia path={target.path} info={info} />
          ) : (
            <Skeleton className="absolute inset-0 rounded-2xl" />
          )}
        </div>

        {info && (
          <dl className="mt-5 grid grid-cols-[110px_1fr] gap-y-2.5 text-[13px]">
            {info.kind !== "folder" && <Detail label={t("preview.size")}>{formatBytes(info.size)}</Detail>}
            {info.photo?.takenAt && <Detail label={t("preview.taken")}>{formatDate(info.photo.takenAt)}</Detail>}
            {info.photo?.camera && <Detail label={t("preview.camera")}>{info.photo.camera}</Detail>}
            {info.photo?.width && info.photo.height && (
              <Detail label={t("preview.resolution")}>
                {info.photo.width}×{info.photo.height}
              </Detail>
            )}
            <Detail label={t("preview.modified")}>{formatDate(info.modified)}</Detail>
            <Detail label={t("preview.created")}>{formatDate(info.created)}</Detail>
            <Detail label={t("preview.folder")}>
              <span className="flex items-start gap-1.5">
                <span className="break-all">{parentPath(target.path)}</span>
                <CopyButton text={target.path} />
              </span>
            </Detail>
          </dl>
        )}
      </div>

      <footer className="flex flex-col gap-2 border-t border-line p-4">
        <Button variant="primary" size="lg" icon={ExternalLink} onClick={() => void api.openPath(target.path)}>
          {t("preview.open")}
        </Button>
        <div className="grid grid-cols-4 gap-2">
          <IconAction icon={FolderOpen} label={t("preview.explorer")} onClick={() => void api.revealPath(target.path)} />
          <IconAction icon={PencilLine} label={t("preview.rename")} onClick={() => fileActions.rename(target)} />
          <IconAction
            icon={FolderInput}
            label={t("preview.move")}
            onClick={() => void moveToFolder([target.path]).then((moved) => moved && onClose())}
          />
          <IconAction icon={Trash2} label={t("preview.trash")} danger onClick={() => fileActions.trash([target])} />
        </div>
      </footer>
    </>
  );
}

/** Muestra el contenido según el tipo: imagen, video, audio, PDF o texto. */
function PreviewMedia({ path, info }: { path: string; info: PreviewInfo }) {
  const { t } = useTranslation();
  const source = convertFileSrc(path);

  switch (info.kind) {
    case "image":
      return <img src={source} alt={info.name} className="max-h-[420px] w-full object-contain" />;
    case "video":
      return <video src={source} controls className="max-h-[420px] w-full" />;
    case "audio":
      return (
        <div className="flex w-full flex-col items-center gap-5 p-6">
          <CategoryIcon category="audio" size={88} />
          <audio src={source} controls className="w-full" />
        </div>
      );
    case "pdf":
      return <iframe src={source} title={info.name} className="h-[520px] w-full" />;
    case "text":
      return (
        <pre className="max-h-[520px] w-full overflow-auto p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-muted select-text">
          {info.text}
          {info.truncated && <span className="text-subtle">{`\n\n${t("preview.truncated")}`}</span>}
        </pre>
      );
    case "folder":
      return <Placeholder icon={<Folder size={44} />} text={t("preview.folderPlaceholder")} />;
    default:
      return <Placeholder icon={<FileQuestion size={44} />} text={t("preview.noPreview")} />;
  }
}

function Placeholder({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 p-8 text-center text-subtle">
      {icon}
      <p className="text-sm">{text}</p>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-subtle">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </>
  );
}

function CopyButton({ text }: { text: string }) {
  const { t } = useTranslation();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("preview.copied"));
    } catch (error) {
      toast.error(t("preview.copyFailed"), errorMessage(error));
    }
  };
  return (
    <button type="button" aria-label={t("preview.copyPath")} onClick={copy} className="shrink-0 cursor-pointer text-subtle hover:text-fg">
      <Copy size={13} />
    </button>
  );
}

interface IconActionProps {
  icon: typeof Copy;
  label: string;
  danger?: boolean;
  onClick: () => void;
}

function IconAction({ icon: Icon, label, danger, onClick }: IconActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        danger
          ? "flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-danger/20 bg-danger/8 py-2.5 text-[11px] text-danger transition-colors hover:bg-danger/15"
          : "flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-line bg-surface-2/60 py-2.5 text-[11px] text-muted transition-colors hover:border-line-strong hover:text-fg"
      }
    >
      <Icon size={16} />
      {label}
    </button>
  );
}
