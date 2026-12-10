import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { create } from "zustand";
import { springSoft } from "../utils/motion";

type ToastTone = "success" | "error" | "info";

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  description?: string;
  action?: ToastAction;
}

interface ToastStore {
  toasts: Toast[];
  push: (toast: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
}

const TOAST_DURATION_MS = 5200;
let nextId = 1;

const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],
  push: (toast) => {
    const id = nextId++;
    set({ toasts: [...get().toasts, { ...toast, id }] });
    window.setTimeout(() => get().dismiss(id), TOAST_DURATION_MS);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

/** Muestra una notificación desde cualquier parte de la app. */
export const toast = {
  success: (title: string, description?: string, action?: ToastAction) =>
    useToastStore.getState().push({ tone: "success", title, description, action }),
  error: (title: string, description?: string) =>
    useToastStore.getState().push({ tone: "error", title, description }),
  info: (title: string, description?: string) =>
    useToastStore.getState().push({ tone: "info", title, description }),
};

const toneIcons = {
  success: { icon: CheckCircle2, color: "var(--color-success)" },
  error: { icon: AlertTriangle, color: "var(--color-danger)" },
  info: { icon: Info, color: "var(--color-accent-2)" },
} as const;

/** `closeLabel` es el texto accesible del botón de cerrar, en el idioma de la app. */
export function Toaster({ closeLabel = "Close" }: { closeLabel?: string }) {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div className="pointer-events-none fixed right-5 bottom-5 z-[60] flex w-[360px] flex-col gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((item) => {
          const { icon: Icon, color } = toneIcons[item.tone];
          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={springSoft}
              className="glass-panel pointer-events-auto relative flex gap-3 overflow-hidden rounded-lg p-4"
            >
              {/* Barra que se vacía hasta que el aviso se cierra solo */}
              <motion.span
                className="absolute bottom-0 left-0 h-[2px]"
                style={{ backgroundColor: color }}
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: TOAST_DURATION_MS / 1000, ease: "linear" }}
              />
              <Icon size={18} style={{ color }} className="mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{item.title}</p>
                {item.description && <p className="mt-0.5 text-xs break-words text-muted">{item.description}</p>}
                {item.action && (
                  <button
                    className="mt-2 cursor-pointer text-xs font-semibold text-accent-soft hover:text-fg"
                    onClick={() => {
                      item.action?.onClick();
                      dismiss(item.id);
                    }}
                  >
                    {item.action.label}
                  </button>
                )}
              </div>
              <button
                aria-label={closeLabel}
                className="h-fit cursor-pointer text-subtle hover:text-fg"
                onClick={() => dismiss(item.id)}
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
