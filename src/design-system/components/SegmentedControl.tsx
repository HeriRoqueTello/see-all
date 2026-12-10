import { motion } from "motion/react";
import { useId } from "react";
import { cn } from "../utils/cn";
import { springSnappy } from "../utils/motion";

export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string | number> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
}

/** Opciones exclusivas en una píldora con un indicador que se desliza. */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  size = "md",
}: SegmentedControlProps<T>) {
  // Id único para que la pastilla animada no se cruce con otros controles
  const layoutId = useId();

  return (
    <div className="glass-panel inline-flex rounded-full p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "relative cursor-pointer rounded-full font-medium transition-colors duration-200",
              size === "sm" ? "h-7 px-3 text-xs" : "h-8 px-4 text-[13px]",
              active ? "text-white" : "text-muted hover:text-fg",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={springSnappy}
                className="absolute inset-0 rounded-full bg-[linear-gradient(135deg,var(--color-accent),#6d28d9)] shadow-[0_6px_20px_-6px_rgb(139_92_246/0.8)]"
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
