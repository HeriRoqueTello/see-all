import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/design-system";

interface SettingsSectionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
}

/** Bloque de ajustes con título, explicación y controles. */
export function SettingsSection({ icon: Icon, title, description, children }: SettingsSectionProps) {
  return (
    <Card className="grid grid-cols-[260px_1fr] gap-8">
      <div>
        <div className="flex items-center gap-2">
          <Icon size={16} className="text-accent-soft" />
          <h2 className="font-semibold">{title}</h2>
        </div>
        <p className="mt-1.5 text-xs text-muted">{description}</p>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </Card>
  );
}
