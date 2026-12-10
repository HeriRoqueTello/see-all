import type { ReactNode } from "react";
import { Orb } from "../effects/Orb";

interface PageHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <header className="relative flex items-end justify-between gap-6 pt-2">
      <Orb className="absolute -top-16 -left-20 size-48 opacity-25" />
      <div className="relative min-w-0">
        {eyebrow && (
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-accent-soft uppercase">
            <span className="size-1.5 animate-pulse rounded-full bg-accent-2" />
            {eyebrow}
          </p>
        )}
        <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.035em]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="relative flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
