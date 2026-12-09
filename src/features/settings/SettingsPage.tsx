import { FolderInput, Palette, ScanSearch } from "lucide-react";
import { PageHeader, SegmentedControl, Toggle, type SegmentOption } from "@/design-system";
import type { Theme } from "@/shared/api/types";
import { Page } from "@/shared/components/Page";
import { useSettingsStore } from "@/shared/store/settingsStore";
import { ExcludedPaths } from "./components/ExcludedPaths";
import { SettingsSection } from "./components/SettingsSection";

const THEMES: SegmentOption<Theme>[] = [
  { value: "dark", label: "Oscuro" },
  { value: "light", label: "Claro" },
];

export function SettingsPage() {
  const { settings, update } = useSettingsStore();

  return (
    <Page>
      <PageHeader eyebrow="Ajustes" title="Preferencias" description="Los cambios se guardan solos." />

      <SettingsSection icon={Palette} title="Apariencia" description="Tema de la interfaz.">
        <SegmentedControl options={THEMES} value={settings.theme} onChange={(theme) => void update({ theme })} />
      </SettingsSection>

      <SettingsSection
        icon={ScanSearch}
        title="Escaneo"
        description="Carpetas que no se recorren. Útil para discos de respaldo o carpetas enormes que no te interesan."
      >
        <ExcludedPaths paths={settings.excludedPaths} onChange={(excludedPaths) => void update({ excludedPaths })} />
      </SettingsSection>

      <SettingsSection
        icon={FolderInput}
        title="Ordenar"
        description="Cómo se ordenan las carpetas, y si Descargas se ordena sola."
      >
        <Toggle
          checked={settings.autoOrganizeDownloads}
          onChange={(autoOrganizeDownloads) => void update({ autoOrganizeDownloads })}
          label="Ordenar Descargas automáticamente"
          description="Cada archivo nuevo se mueve a su carpeta apenas termina de bajarse. Queda en el historial para deshacer."
        />
        <Toggle
          checked={settings.organizeByDate}
          onChange={(organizeByDate) => void update({ organizeByDate })}
          label="Subcarpetas por fecha por defecto"
          description="Por ejemplo Imágenes/2026/12. Se usa en el orden automático y como opción inicial al ordenar."
        />
      </SettingsSection>
    </Page>
  );
}
