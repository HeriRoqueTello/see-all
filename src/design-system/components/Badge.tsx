import type { CSSProperties, ReactNode } from "react";
import { cn } from "../utils/cn";

type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

interface BadgeProps {
  tone?: BadgeTone;
  /** Color personalizado (por ejemplo el de una categoría). Tiene prioridad sobre tone */
  color?: string;
  className?: string;
  children: ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-surface-3 text-muted border-line",
  accent: "bg-accent/12 text-accent-soft border-accent/25",
  success: "bg-success/10 text-success border-success/25",
  warning: "bg-warning/10 text-warning border-warning/25",
  danger: "bg-danger/10 text-danger border-danger/25",
};

export function Badge({ tone = "neutral", color, className, children }: BadgeProps) {
  const customStyle: CSSProperties | undefined = color
    ? {
        color,
        backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
        borderColor: `color-mix(in srgb, ${color} 28%, transparent)`,
      }
    : undefined;

  return (
    <span
      style={customStyle}
      className={cn(
        "inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-[11px] font-medium whitespace-nowrap",
        !color && toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
