import { HardDrive, Usb } from "lucide-react";
import { Card, ProgressBar } from "@/design-system";
import type { Drive } from "@/shared/api/types";
import { formatBytes } from "@/shared/lib/format";

const USAGE_WARNING = 0.85;

interface DriveCardProps {
  drive: Drive;
  onScan: (path: string) => void;
}

export function DriveCard({ drive, onScan }: DriveCardProps) {
  const used = drive.totalBytes - drive.freeBytes;
  const usage = drive.totalBytes > 0 ? used / drive.totalBytes : 0;
  const Icon = drive.removable ? Usb : HardDrive;
  const label = drive.name || "Disco local";

  return (
    <Card spotlight interactive onClick={() => onScan(drive.mountPoint)}>
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-md bg-surface-3 text-accent-soft">
          <Icon size={20} />
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {label} <span className="text-muted">({drive.mountPoint.replace(/\\$/, "")})</span>
          </p>
          <p className="text-xs text-subtle">{drive.fileSystem}</p>
        </div>
      </div>

      <ProgressBar
        value={usage}
        className="mt-5 h-2"
        color={usage > USAGE_WARNING ? "linear-gradient(90deg, var(--color-warning), var(--color-danger))" : undefined}
      />
      <div className="mt-2.5 flex justify-between text-xs">
        <span className="text-muted">
          <span className="font-mono font-medium text-fg tabular">{formatBytes(used)}</span> usados
        </span>
        <span className="text-subtle">
          <span className="font-mono tabular">{formatBytes(drive.freeBytes)}</span> libres de{" "}
          <span className="font-mono tabular">{formatBytes(drive.totalBytes)}</span>
        </span>
      </div>
    </Card>
  );
}
