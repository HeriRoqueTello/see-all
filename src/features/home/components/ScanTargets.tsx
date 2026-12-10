import { ChevronRight, FolderPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Card, Stagger, StaggerItem } from "@/design-system";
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
  const [drives, setDrives] = useState<Drive[]>([]);
  const folders = useKnownFolders();

  useEffect(() => {
    void api.listDrives().then(setDrives);
  }, []);

  const chooseFolder = async () => {
    const path = await pickFolder("Elige la carpeta que quieres escanear");
    if (path) onScan(path);
  };

  return (
    <div className="flex flex-col gap-8">
      <section>
        <SectionTitle>Discos</SectionTitle>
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
          <SectionTitle>Carpetas</SectionTitle>
          <Button size="sm" variant="ghost" icon={FolderPlus} onClick={chooseFolder}>
            Elegir otra carpeta
          </Button>
        </div>
        <Stagger className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
          {folders.map((folder) => {
            const { label, icon: Icon } = KNOWN_FOLDER_META[folder.id];
            return (
              <StaggerItem key={folder.id}>
                <Card spotlight interactive padded={false} onClick={() => onScan(folder.path)}>
                  <div className="flex items-center gap-3 p-4">
                    <span className="flex size-9 items-center justify-center rounded-[35%] bg-accent/12 text-accent-soft">
                      <Icon size={17} />
                    </span>
                    <span className="flex-1 text-sm font-medium">{label}</span>
                    <ChevronRight size={16} className="text-subtle transition-transform duration-300 group-hover/card:translate-x-1" />
                  </div>
                </Card>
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
