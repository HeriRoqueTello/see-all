import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "./Card";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: LucideIcon;
  /** Color del ícono */
  color?: string;
  onClick?: () => void;
}

export function StatCard({ label, value, hint, icon: Icon, color = "var(--color-accent-soft)", onClick }: StatCardProps) {
  return (
    <Card spotlight interactive={Boolean(onClick)} onClick={onClick}>
      <div className="flex items-start justify-between">
        <p className="text-[13px] text-muted">{label}</p>
        <div
          className="flex size-8 items-center justify-center rounded-md"
          style={{ color, backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)` }}
        >
          <Icon size={16} />
        </div>
      </div>
      <div className="mt-3 font-mono text-[26px] leading-none font-semibold tracking-tight tabular">{value}</div>
      {hint && <div className="mt-2 text-xs text-subtle">{hint}</div>}
    </Card>
  );
}
