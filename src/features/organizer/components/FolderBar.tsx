import { FolderOpen, FolderPlus, ListChecks } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@/app/navigation";
import { Button, Card, cn, Toggle } from "@/design-system";
import type { KnownFolder, OrganizeOptions } from "@/shared/api/types";
import { KNOWN_FOLDER_META } from "@/shared/lib/knownFolders";
import { pickFolder } from "@/shared/lib/pickFolder";

const QUICK_FOLDERS = new Set(["downloads", "desktop", "documents"]);

interface FolderBarProps {
  folder: string | null;
  knownFolders: KnownFolder[];
  onFolderChange: (folder: string) => void;
  options: OrganizeOptions;
  onOptionsChange: (options: OrganizeOptions) => void;
}

/** Carpeta elegida, accesos rápidos y opciones de cómo ordenar. */
export function FolderBar({ folder, knownFolders, onFolderChange, options, onOptionsChange }: FolderBarProps) {
  const { t } = useTranslation("organizer");
  const navigate = useNavigation((state) => state.navigate);

  const chooseFolder = async () => {
    const path = await pickFolder(t("folderBar.chooseTitle"));
    if (path) onFolderChange(path);
  };

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <div className="flex size-11 items-center justify-center rounded-md bg-accent/12 text-accent-soft">
          <FolderOpen size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-subtle">{t("folderBar.label")}</p>
          <p className="truncate font-mono text-sm">{folder ?? t("folderBar.placeholder")}</p>
        </div>
        <div className="flex gap-1.5">
          {knownFolders
            .filter((known) => QUICK_FOLDERS.has(known.id))
            .map((known) => {
              const { label, icon: Icon } = KNOWN_FOLDER_META[known.id];
              const active = known.path === folder;
              return (
                <button
                  key={known.id}
                  type="button"
                  onClick={() => onFolderChange(known.path)}
                  className={cn(
                    "flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium transition-colors",
                    active
                      ? "border-accent/40 bg-accent/10 text-fg"
                      : "border-line text-muted hover:border-line-strong hover:text-fg",
                  )}
                >
                  <Icon size={13} />
                  {label}
                </button>
              );
            })}
          <Button size="sm" variant="ghost" icon={FolderPlus} onClick={chooseFolder}>
            {t("folderBar.other")}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-x-8 gap-y-4 border-t border-line pt-4">
        <Toggle
          checked={options.byDate}
          onChange={(byDate) => onOptionsChange({ ...options, byDate })}
          label={t("options.byDate")}
          description={t("options.byDateHint")}
        />
        <Toggle
          checked={options.recursive}
          onChange={(recursive) => onOptionsChange({ ...options, recursive })}
          label={t("options.recursive")}
          description={t("options.recursiveHint")}
        />
        <Toggle
          checked={options.includeFolders && !options.recursive}
          disabled={options.recursive}
          onChange={(includeFolders) => onOptionsChange({ ...options, includeFolders })}
          label={t("options.includeFolders")}
          description={t("options.includeFoldersHint")}
        />
        <Button size="sm" variant="ghost" icon={ListChecks} className="ml-auto" onClick={() => navigate("settings")}>
          {t("folderBar.rules")}
        </Button>
      </div>
    </Card>
  );
}
