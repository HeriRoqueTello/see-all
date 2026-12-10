import { FolderMinus, FolderPlus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Button } from "@/design-system";
import { pickFolder } from "@/shared/lib/pickFolder";

interface ExcludedPathsProps {
  paths: string[];
  onChange: (paths: string[]) => void;
}

/** Lista editable de carpetas que el escaneo no recorre. */
export function ExcludedPaths({ paths, onChange }: ExcludedPathsProps) {
  const { t } = useTranslation("settings");
  const add = async () => {
    const path = await pickFolder(t("excluded.chooseTitle"));
    if (path && !paths.includes(path)) onChange([...paths, path]);
  };

  return (
    <div className="flex flex-col gap-2">
      {paths.length === 0 && <p className="text-sm text-subtle">{t("excluded.none")}</p>}
      <ul className="flex flex-col gap-1.5">
        <AnimatePresence initial={false}>
          {paths.map((path) => (
            <motion.li
              key={path}
              layout
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 12 }}
              className="flex items-center gap-3 rounded-md border border-line bg-surface-2 px-3 py-2"
            >
              <FolderMinus size={15} className="shrink-0 text-subtle" />
              <span className="flex-1 truncate font-mono text-xs">{path}</span>
              <button
                type="button"
                aria-label={t("excluded.remove", { path })}
                onClick={() => onChange(paths.filter((item) => item !== path))}
                className="cursor-pointer rounded-sm p-1 text-subtle hover:bg-surface-3 hover:text-fg"
              >
                <X size={14} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <Button size="sm" variant="secondary" icon={FolderPlus} className="self-start" onClick={add}>
        {t("excluded.add")}
      </Button>
    </div>
  );
}
