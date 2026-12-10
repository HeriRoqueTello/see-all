import { FolderOpen, FolderPlus, ListChecks } from "lucide-react";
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
  const navigate = useNavigation((state) => state.navigate);

  const chooseFolder = async () => {
    const path = await pickFolder("Elige la carpeta que quieres ordenar");
    if (path) onFolderChange(path);
  };

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <div className="flex size-11 items-center justify-center rounded-md bg-accent/12 text-accent-soft">
          <FolderOpen size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-subtle">Carpeta a ordenar</p>
          <p className="truncate font-mono text-sm">{folder ?? "Elige una carpeta"}</p>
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
            Otra
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-x-8 gap-y-4 border-t border-line pt-4">
        <Toggle
          checked={options.byDate}
          onChange={(byDate) => onOptionsChange({ ...options, byDate })}
          label="Subcarpetas por fecha"
          description="Por ejemplo Imágenes/2026/12"
        />
        <Toggle
          checked={options.recursive}
          onChange={(recursive) => onOptionsChange({ ...options, recursive })}
          label="Incluir subcarpetas"
          description="Ordena también los archivos de adentro; las carpetas vacías se borran"
        />
        <Toggle
          checked={options.includeFolders && !options.recursive}
          disabled={options.recursive}
          onChange={(includeFolders) => onOptionsChange({ ...options, includeFolders })}
          label="Mover también las carpetas"
          description='Las subcarpetas existentes van a "Carpetas"'
        />
        <Button size="sm" variant="ghost" icon={ListChecks} className="ml-auto" onClick={() => navigate("settings")}>
          Reglas propias
        </Button>
      </div>
    </Card>
  );
}
