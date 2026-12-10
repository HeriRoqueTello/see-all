import { motion } from "motion/react";
import { cn } from "../utils/cn";

interface CheckboxProps {
  checked: boolean;
  /** Estado intermedio cuando solo algunos elementos están marcados */
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
}

/** Casilla redondeada; la marca se dibuja con una animación de trazo. */
export function Checkbox({ checked, indeterminate = false, onChange, ariaLabel }: CheckboxProps) {
  const active = checked || indeterminate;

  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={ariaLabel}
      whileTap={{ scale: 0.85 }}
      onClick={(event) => {
        event.stopPropagation();
        onChange(!checked);
      }}
      className={cn(
        "flex size-[19px] shrink-0 cursor-pointer items-center justify-center rounded-[7px] border transition-[background,border-color,box-shadow] duration-200",
        active
          ? "border-transparent bg-[linear-gradient(135deg,var(--color-accent),#6d28d9)] text-white shadow-[0_4px_12px_-4px_rgb(139_92_246/0.9)]"
          : "border-line-strong bg-surface-2/60 hover:border-subtle",
      )}
    >
      <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round">
        {indeterminate ? (
          <motion.path d="M4 8h8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
        ) : (
          <motion.path
            d="M3.5 8.5l3 3 6-7"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          />
        )}
      </svg>
    </motion.button>
  );
}
