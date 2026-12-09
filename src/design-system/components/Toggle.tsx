import { motion } from "motion/react";
import { cn } from "../utils/cn";
import { springSnappy } from "../utils/motion";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, description, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group flex cursor-pointer items-center gap-3 text-left disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        className={cn(
          "relative flex h-[22px] w-[38px] shrink-0 items-center rounded-full border p-0.5 transition-colors duration-200",
          checked ? "border-accent/50 bg-accent" : "border-line-strong bg-surface-3",
        )}
      >
        <motion.span
          layout
          transition={springSnappy}
          className={cn("size-4 rounded-full bg-white shadow", checked ? "ml-auto" : "ml-0")}
        />
      </span>
      {(label || description) && (
        <span className="flex flex-col">
          {label && <span className="text-sm font-medium text-fg">{label}</span>}
          {description && <span className="text-xs text-muted">{description}</span>}
        </span>
      )}
    </button>
  );
}
