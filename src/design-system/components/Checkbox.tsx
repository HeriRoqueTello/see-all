import { Check, Minus } from "lucide-react";
import { cn } from "../utils/cn";

interface CheckboxProps {
  checked: boolean;
  /** Estado intermedio cuando solo algunos elementos están marcados */
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
}

export function Checkbox({ checked, indeterminate = false, onChange, ariaLabel }: CheckboxProps) {
  const active = checked || indeterminate;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={ariaLabel}
      onClick={(event) => {
        event.stopPropagation();
        onChange(!checked);
      }}
      className={cn(
        "flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] border transition-colors duration-150",
        active ? "border-accent bg-accent text-white" : "border-line-strong bg-surface-2 hover:border-subtle",
      )}
    >
      {indeterminate ? <Minus size={12} strokeWidth={3} /> : checked && <Check size={12} strokeWidth={3} />}
    </button>
  );
}
