import { motion } from "motion/react";
import { cn } from "../utils/cn";
import { springSoft } from "../utils/motion";

interface ProgressBarProps {
  /** Valor entre 0 y 1 */
  value: number;
  color?: string;
  className?: string;
}

export function ProgressBar({ value, color, className }: ProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, value));

  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-3", className)}>
      <motion.div
        className="h-full rounded-full"
        style={{
          background: color ?? "linear-gradient(90deg, var(--color-accent), var(--color-accent-2))",
        }}
        initial={{ width: 0 }}
        animate={{ width: `${clamped * 100}%` }}
        transition={springSoft}
      />
    </div>
  );
}
