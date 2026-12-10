import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Button, Input, Toggle } from "@/design-system";
import type { OrganizeRule } from "@/shared/api/types";

interface OrganizeRulesEditorProps {
  rules: OrganizeRule[];
  onChange: (rules: OrganizeRule[]) => void;
}

const newRule = (): OrganizeRule => ({
  id: crypto.randomUUID(),
  enabled: true,
  folder: "",
  contains: "",
  extensions: [],
});

/** Lista editable de reglas: "si el nombre contiene X y es .pdf, va a la carpeta Y". */
export function OrganizeRulesEditor({ rules, onChange }: OrganizeRulesEditorProps) {
  const { t } = useTranslation("settings");
  const update = (id: string, changes: Partial<OrganizeRule>) =>
    onChange(rules.map((rule) => (rule.id === id ? { ...rule, ...changes } : rule)));

  return (
    <div className="flex flex-col gap-3">
      {rules.length === 0 && (
        <p className="text-sm text-subtle">
          {t("rulesEditor.empty")}
        </p>
      )}
      <AnimatePresence initial={false}>
        {rules.map((rule) => (
          <motion.div
            key={rule.id}
            layout
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 16 }}
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface-2/50 p-3"
          >
            <Toggle checked={rule.enabled} onChange={(enabled) => update(rule.id, { enabled })} />
            <span className="text-xs text-subtle">{t("rulesEditor.ifContains")}</span>
            <Input
              value={rule.contains}
              placeholder={t("rulesEditor.containsPlaceholder")}
              onChange={(event) => update(rule.id, { contains: event.target.value })}
              className="h-9 w-36"
            />
            <span className="text-xs text-subtle">{t("rulesEditor.andIs")}</span>
            <Input
              defaultValue={rule.extensions.join(", ")}
              placeholder="pdf, docx"
              onBlur={(event) => update(rule.id, { extensions: parseExtensions(event.target.value) })}
              className="h-9 w-32"
            />
            <ArrowRight size={14} className="text-subtle" />
            <Input
              value={rule.folder}
              placeholder={t("rulesEditor.folderPlaceholder")}
              onChange={(event) => update(rule.id, { folder: event.target.value })}
              className="h-9 w-36"
            />
            <button
              type="button"
              aria-label={t("rulesEditor.delete")}
              onClick={() => onChange(rules.filter((item) => item.id !== rule.id))}
              className="ml-auto cursor-pointer rounded-full p-1.5 text-subtle hover:bg-danger/15 hover:text-danger"
            >
              <Trash2 size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
      <Button size="sm" variant="secondary" icon={Plus} className="self-start" onClick={() => onChange([...rules, newRule()])}>
        {t("rulesEditor.add")}
      </Button>
    </div>
  );
}

/** "pdf, .DOCX" -> ["pdf", "docx"] */
function parseExtensions(value: string): string[] {
  return value
    .split(/[,\s]+/)
    .map((ext) => ext.trim().replace(/^\./, "").toLowerCase())
    .filter(Boolean);
}
