import { CloudDownload, FolderInput, ListChecks, Monitor, Palette, ScanSearch } from "lucide-react";
import { UpdatesSection } from "@/features/updates/UpdatesSection";
import { PageHeader, SegmentedControl, Toggle, type SegmentOption } from "@/design-system";
import { LANGUAGES, type Language } from "@/i18n";
import type { Theme } from "@/shared/api/types";
import { Page } from "@/shared/components/Page";
import { useSettingsStore } from "@/shared/store/settingsStore";
import { ExcludedPaths } from "./components/ExcludedPaths";
import { OrganizeRulesEditor } from "./components/OrganizeRulesEditor";
import { SettingsSection } from "./components/SettingsSection";

const DISK_LIMITS: SegmentOption<number>[] = [
  { value: 80, label: "80%" },
  { value: 90, label: "90%" },
  { value: 95, label: "95%" },
];

const LANGUAGE_OPTIONS: SegmentOption<Language>[] = LANGUAGES.map(({ code, label }) => ({ value: code, label }));

const THEMES: SegmentOption<Theme>[] = [
  { value: "dark", label: "Oscuro" },
  { value: "light", label: "Claro" },
];

export function SettingsPage() {
  const { settings, update } = useSettingsStore();

  return (
    <Page>
      <PageHeader eyebrow="Ajustes" title="Preferencias" description="Los cambios se guardan solos." />

      <SettingsSection
        icon={CloudDownload}
        title="Actualizaciones"
        description="Las versiones nuevas se publican en GitHub y se instalan desde aquí."
      >
        <UpdatesSection />
      </SettingsSection>

      <SettingsSection icon={Palette} title="Apariencia" description="Tema de la interfaz.">
        <SegmentedControl options={THEMES} value={settings.theme} onChange={(theme) => void update({ theme })} />
        <SegmentedControl
          options={LANGUAGE_OPTIONS}
          value={(settings.language || "es") as Language}
          onChange={(language) => void update({ language })}
        />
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

      <SettingsSection
        icon={ListChecks}
        title="Reglas para ordenar"
        description="Tienen prioridad sobre la carpeta por tipo y se revisan en orden. Se usan en Ordenar carpeta y en el orden automático."
      >
        <OrganizeRulesEditor rules={settings.organizeRules} onChange={(organizeRules) => void update({ organizeRules })} />
      </SettingsSection>

      <SettingsSection
        icon={Monitor}
        title="Sistema"
        description="Cómo se integra See All con Windows."
      >
        <Toggle
          checked={settings.closeToTray}
          onChange={(closeToTray) => void update({ closeToTray })}
          label="Seguir en la bandeja al cerrar"
          description="La ventana se oculta y el orden automático sigue funcionando. Para salir del todo usa el ícono de la bandeja."
        />
        <Toggle
          checked={settings.startWithWindows}
          onChange={(startWithWindows) => void update({ startWithWindows })}
          label="Iniciar con Windows"
          description="Arranca oculto en la bandeja al encender el equipo."
        />
        <Toggle
          checked={settings.explorerContextMenu}
          onChange={(explorerContextMenu) => void update({ explorerContextMenu })}
          label="Opciones en el clic derecho del Explorador"
          description='Agrega "Analizar con See All" y "Ordenar con See All" a las carpetas. En Windows 11 aparecen en "Mostrar más opciones".'
        />
        <Toggle
          checked={settings.diskAlerts}
          onChange={(diskAlerts) => void update({ diskAlerts })}
          label="Avisar cuando un disco se llene"
          description="Notificación de Windows cuando un disco pasa el límite elegido."
        />
        {settings.diskAlerts && (
          <div className="flex items-center gap-3 pl-[50px] text-sm text-muted">
            Avisar al pasar
            <SegmentedControl
              size="sm"
              options={DISK_LIMITS}
              value={settings.diskAlertPercent}
              onChange={(diskAlertPercent) => void update({ diskAlertPercent })}
            />
          </div>
        )}
      </SettingsSection>
    </Page>
  );
}
