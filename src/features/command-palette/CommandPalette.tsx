import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { cn, springSoft } from "@/design-system";
import { CategoryIcon } from "@/shared/components/CategoryIcon";
import { formatBytes, parentPath } from "@/shared/lib/format";
import { usePalette } from "./paletteStore";
import { usePaletteResults, type PaletteResult } from "./usePaletteResults";

/** Abre y cierra la paleta con Ctrl+K desde cualquier pantalla. */
export function usePaletteShortcut() {
  const toggle = usePalette((state) => state.toggle);
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);
}

export function CommandPalette() {
  const { open, setOpen } = usePalette();

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-center pt-[14vh]">
          <motion.div
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={springSoft}
            className="relative h-fit w-full max-w-[640px] overflow-hidden rounded-xl border border-line-strong bg-surface shadow-2xl"
          >
            <PaletteBody onClose={() => setOpen(false)} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation("palette");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = usePaletteResults(query);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => setActive(0), [query]);

  // Mantiene visible el resultado activo al moverse con el teclado
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const run = (result: PaletteResult, openFile = false) => {
    if (result.kind === "page") result.run();
    else result.run(openFile);
    onClose();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && results[active]) {
      run(results[active], event.ctrlKey);
    } else if (event.key === "Escape") {
      onClose();
    }
  };

  return (
    <>
      <label className="flex h-14 items-center gap-3 border-b border-line px-5">
        <Search size={18} className="text-subtle" />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t("placeholder")}
          className="h-full flex-1 bg-transparent text-[15px] outline-none placeholder:text-subtle"
          spellCheck={false}
        />
        <kbd className="rounded-sm border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-subtle">ESC</kbd>
      </label>

      <ul ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
        {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-subtle">{t("noResults")}</li>}
        {results.map((result, index) => (
          <li key={result.id}>
            <button
              type="button"
              onMouseEnter={() => setActive(index)}
              onClick={() => run(result)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left",
                index === active ? "bg-surface-3" : "hover:bg-surface-2",
              )}
            >
              {result.kind === "page" ? <PageRow result={result} /> : <FileRow result={result} />}
              {index === active && <CornerDownLeft size={14} className="shrink-0 text-subtle" />}
            </button>
          </li>
        ))}
      </ul>

      <div className="flex gap-4 border-t border-line px-5 py-2.5 text-[11px] text-subtle">
        <span>{t("hints.move")}</span>
        <span>{t("hints.enter")}</span>
        <span>{t("hints.ctrlEnter")}</span>
      </div>
    </>
  );
}

function PageRow({ result }: { result: Extract<PaletteResult, { kind: "page" }> }) {
  const { t } = useTranslation("palette");
  const Icon = result.icon;
  return (
    <>
      <div className="flex size-8 items-center justify-center rounded-md bg-accent/12 text-accent-soft">
        <Icon size={16} />
      </div>
      <span className="flex-1 text-sm font-medium">{result.label}</span>
      <span className="text-[11px] text-subtle">{t("screen")}</span>
    </>
  );
}

function FileRow({ result }: { result: Extract<PaletteResult, { kind: "file" }> }) {
  const { file } = result;
  return (
    <>
      <CategoryIcon category={file.category} size={32} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{file.name}</p>
        <p className="truncate text-[11px] text-subtle">{parentPath(file.path)}</p>
      </div>
      <span className="font-mono text-xs text-muted tabular">{formatBytes(file.size)}</span>
    </>
  );
}
