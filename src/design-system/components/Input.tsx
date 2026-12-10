import type { InputHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../utils/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon;
}

/** Campo de texto en forma de píldora con ícono y halo al enfocar. */
export function Input({ icon: Icon, className, ...props }: InputProps) {
  return (
    <label
      className={cn(
        "glass-panel flex h-11 items-center gap-2.5 rounded-full px-4",
        "transition-[border-color,box-shadow] duration-300",
        "focus-within:border-accent/60 focus-within:shadow-[0_0_0_4px_rgb(139_92_246/0.15),0_10px_30px_-12px_rgb(139_92_246/0.5)]",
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
