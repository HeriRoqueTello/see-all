import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { springSoft } from "../utils/motion";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springSoft}
      className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
    >
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-accent/40 blur-2xl" />
        <div className="glass-panel relative flex size-16 items-center justify-center rounded-[35%] text-accent-soft">
          <Icon size={26} />
        </div>
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </motion.div>
  );
}
