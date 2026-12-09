import type { InputHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../utils/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon;
}

export function Input({ icon: Icon, className, ...props }: InputProps) {
  return (
    <label
      className={cn(
        "flex h-10 items-center gap-2 rounded-md border border-line bg-surface-2 px-3",
        "transition-[border-color,box-shadow] duration-200",
        "focus-within:border-accent/60 focus-within:shadow-[0_0_0_3px_rgb(139_92_246/0.15)]",
        className,
      )}
    >
      {Icon && <Icon size={16} className="shrink-0 text-subtle" />}
      <input
        className="h-full w-full bg-transparent text-sm text-fg outline-none placeholder:text-subtle"
        spellCheck={false}
        {...props}
      />
    </label>
  );
}
