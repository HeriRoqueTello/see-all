import { AppWindow, Cloud, Code2, Gamepad2, Save, Settings2, ShieldAlert, Wrench, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge, cn } from "@/design-system";
import type { PathContext, PathContextKind, PathRisk } from "../lib/pathContext";

const ICONS: Record<PathContextKind, LucideIcon> = {
  system: ShieldAlert,
  gameSave: Save,
  game: Gamepad2,
  devCritical: Code2,
  program: AppWindow,
  devRegenerable: Code2,
  devTool: Wrench,
  appData: Settings2,
  online: Cloud,
};

const TONES: Record<PathRisk, "danger" | "warning" | "accent"> = {
  high: "danger",
  medium: "warning",
  low: "accent",
};

const NOTICE_CLASSES: Record<PathRisk, string> = {
  high: "border-danger/30 bg-danger/8",
  medium: "border-warning/30 bg-warning/8",
  low: "border-accent/25 bg-accent/8",
};

const ICON_CLASSES: Record<PathRisk, string> = {
  high: "text-danger",
  medium: "text-warning",
  low: "text-accent-soft",
};

/** Textos del contexto: nombre corto y explicación de qué pasa si se borra. */
export function usePathContextText(context: PathContext) {
  const { t } = useTranslation();
  const values = { source: context.source ?? "" };
  const label = context.source
    ? t(`pathContext.${context.kind}.labelWithSource`, values)
    : t(`pathContext.${context.kind}.label`);
  return { label, hint: t(`pathContext.${context.kind}.hint`, values) };
}

/** Insignia chica para filas y listas. Al pasar el mouse explica el riesgo. */
export function PathContextBadge({ context, className }: { context: PathContext; className?: string }) {
  const { label, hint } = usePathContextText(context);
  const Icon = ICONS[context.kind];
  return (
    <span title={hint} className={cn("inline-flex", className)}>
      <Badge tone={TONES[context.risk]}>
        <Icon size={11} />
        {label}
      </Badge>
    </span>
  );
}

/** Solo el ícono, para filas donde no entra el texto. El texto completo aparece al pasar el mouse. */
export function PathContextIcon({ context }: { context: PathContext }) {
  const { label, hint } = usePathContextText(context);
  const Icon = ICONS[context.kind];
  return (
    <span
      title={`${label}: ${hint}`}
      aria-label={label}
      className={cn("inline-flex shrink-0 items-center", ICON_CLASSES[context.risk])}
    >
      <Icon size={13} />
    </span>
  );
}

/** Aviso completo para la vista previa y los diálogos. */
export function PathContextNotice({ context }: { context: PathContext }) {
  const { label, hint } = usePathContextText(context);
  const Icon = ICONS[context.kind];
  return (
    <div className={cn("flex gap-3 rounded-lg border p-3", NOTICE_CLASSES[context.risk])}>
      <Icon size={18} className={cn("mt-0.5 shrink-0", ICON_CLASSES[context.risk])} />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-fg">{label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p>
      </div>
    </div>
  );
}
