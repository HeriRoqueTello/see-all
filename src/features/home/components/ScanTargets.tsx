import { ChevronRight, FolderPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, GlareHover, Stagger, StaggerItem } from "@/design-system";
import { api } from "@/shared/api/commands";
import type { Drive } from "@/shared/api/types";
import { useKnownFolders } from "@/shared/hooks/useKnownFolders";
import { KNOWN_FOLDER_META } from "@/shared/lib/knownFolders";
import { pickFolder } from "@/shared/lib/pickFolder";
import { DriveCard } from "./DriveCard";

interface ScanTargetsProps {
  onScan: (path: string) => void;
}

/** Discos y carpetas que el usuario puede elegir para escanear. */
export function ScanTargets({ onScan }: ScanTargetsProps) {
  const { t } = useTranslation("home");
  const [drives, setDrives] = useState<Drive[]>([]);
  const folders = useKnownFolders();

  useEffect(() => {
    void api.listDrives().then(setDrives);
  }, []);

  const chooseFolder = async () => {
    const path = await pickFolder(t("targets.chooseTitle"));
    if (path) onScan(path);
  };

  return (
    <div className="flex flex-col gap-8">
      <section>
        <SectionTitle>{t("targets.drives")}</SectionTitle>
        <Stagger className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
          {drives.map((drive) => (
            <StaggerItem key={drive.mountPoint}>
              <DriveCard drive={drive} onScan={onScan} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <SectionTitle>{t("targets.folders")}</SectionTitle>
          <Button size="sm" variant="ghost" icon={FolderPlus} onClick={chooseFolder}>
            {t("targets.chooseOther")}
          </Button>
        </div>
        <Stagger className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
          {folders.map((folder) => {
            const { label, icon: Icon } = KNOWN_FOLDER_META[folder.id];
            return (
              <StaggerItem key={folder.id}>
                <GlareHover
                  width="100%"
                  height="auto"
                  background="color-mix(in srgb, var(--color-surface) 70%, transparent)"
                  borderColor="var(--color-line)"
                  borderRadius="20px"
                  glareColor="#a78bfa"
                  glareOpacity={0.35}
                  className="group/card cursor-pointer backdrop-blur-xl"
                >
                  <button type="button" onClick={() => onScan(folder.path)} className="flex w-full cursor-pointer items-center gap-3 p-4 text-left">
                    <span className="flex size-9 items-center justify-center rounded-[35%] bg-accent/12 text-accent-soft">
                      <Icon size={17} />
                    </span>
                    <span className="flex-1 text-sm font-medium">{label}</span>
                    <ChevronRight size={16} className="text-subtle transition-transform duration-300 group-hover/card:translate-x-1" />
                  </button>
                </GlareHover>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-xs font-semibold tracking-[0.14em] text-subtle uppercase">{children}</h2>;
}
