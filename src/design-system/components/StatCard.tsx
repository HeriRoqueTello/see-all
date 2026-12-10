import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Tilt } from "../effects/Tilt";
import { Card } from "./Card";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: LucideIcon;
  /** Color del ícono y del halo */
  color?: string;
  onClick?: () => void;
}

/** Métrica destacada con ícono, halo de color e inclinación 3D al pasar el mouse. */
export function StatCard({ label, value, hint, icon: Icon, color = "var(--color-accent-soft)", onClick }: StatCardProps) {
  return (
    <Tilt max={5}>
      <Card spotlight interactive={Boolean(onClick)} onClick={onClick} className="overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-12 -right-12 size-32 rounded-full opacity-25 blur-2xl"
          style={{ backgroundColor: color }}
        />
        <div className="flex items-start justify-between">
          <p className="text-[13px] text-muted">{label}</p>
          <div
            className="flex size-10 items-center justify-center rounded-2xl border"
            style={{
              color,
              backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
              borderColor: `color-mix(in srgb, ${color} 25%, transparent)`,
            }}
          >
            <Icon size={18} />
          </div>
        </div>
        <div className="mt-4 font-mono text-[28px] leading-none font-semibold tracking-tight tabular">{value}</div>
        {hint && <div className="mt-2 text-xs text-subtle">{hint}</div>}
      </Card>
    </Tilt>
  );
}
