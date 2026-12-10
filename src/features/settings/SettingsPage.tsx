import { CloudDownload, FolderInput, HardDrive, ListChecks, Monitor, Palette, ScanSearch } from "lucide-react";
import { UpdatesSection } from "@/features/updates/UpdatesSection";
import { PageHeader, SegmentedControl, Toggle, type SegmentOption } from "@/design-system";
import { useTranslation } from "react-i18next";
import { LANGUAGES, type Language } from "@/i18n";
import type { Theme } from "@/shared/api/types";
import { Page } from "@/shared/components/Page";
import { useSettingsStore } from "@/shared/store/settingsStore";
import { ExcludedPaths } from "./components/ExcludedPaths";
import { OrganizeRulesEditor } from "./components/OrganizeRulesEditor";
import { SettingsSection } from "./components/SettingsSection";
import { ThumbnailCache } from "./components/ThumbnailCache";

const DISK_LIMITS: SegmentOption<number>[] = [
  { value: 80, label: "80%" },
  { value: 90, label: "90%" },
  { value: 95, label: "95%" },
];

const LANGUAGE_OPTIONS: SegmentOption<Language>[] = LANGUAGES.map(({ code, label }) => ({ value: code, label }));

const THEME_VALUES: Theme[] = ["dark", "light"];

export function SettingsPage() {
  const { t } = useTranslation("settings");
  const { settings, update } = useSettingsStore();
  const themes: SegmentOption<Theme>[] = THEME_VALUES.map((value) => ({ value, label: t(`themes.${value}`) }));

  return (
    <Page>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />

      <SettingsSection
        icon={CloudDownload}
        title={t("updates.title")}
        description={t("updates.description")}
      >
        <UpdatesSection />
      </SettingsSection>

      <SettingsSection icon={Palette} title={t("appearance.title")} description={t("appearance.description")}>
        <SegmentedControl options={themes} value={settings.theme} onChange={(theme) => void update({ theme })} />
        <SegmentedControl
          options={LANGUAGE_OPTIONS}
          value={(settings.language || "es") as Language}
          onChange={(language) => void update({ language })}
        />
      </SettingsSection>

      <SettingsSection
        icon={ScanSearch}
        title={t("scan.title")}
        description={t("scan.description")}
      >
        <ExcludedPaths paths={settings.excludedPaths} onChange={(excludedPaths) => void update({ excludedPaths })} />
      </SettingsSection>

      <SettingsSection
        icon={FolderInput}
        title={t("organize.title")}
        description={t("organize.description")}
      >
        <Toggle
          checked={settings.autoOrganizeDownloads}
          onChange={(autoOrganizeDownloads) => void update({ autoOrganizeDownloads })}
          label={t("organize.auto")}
          description={t("organize.autoHint")}
        />
        <Toggle
          checked={settings.organizeByDate}
          onChange={(organizeByDate) => void update({ organizeByDate })}
          label={t("organize.byDate")}
          description={t("organize.byDateHint")}
        />
      </SettingsSection>

      <SettingsSection
        icon={ListChecks}
        title={t("rules.title")}
        description={t("rules.description")}
      >
        <OrganizeRulesEditor rules={settings.organizeRules} onChange={(organizeRules) => void update({ organizeRules })} />
      </SettingsSection>

      <SettingsSection
        icon={Monitor}
        title={t("system.title")}
        description={t("system.description")}
      >
        <Toggle
          checked={settings.closeToTray}
          onChange={(closeToTray) => void update({ closeToTray })}
          label={t("system.closeToTray")}
          description={t("system.closeToTrayHint")}
        />
        <Toggle
          checked={settings.startWithWindows}
          onChange={(startWithWindows) => void update({ startWithWindows })}
          label={t("system.startWithWindows")}
          description={t("system.startWithWindowsHint")}
        />
        <Toggle
          checked={settings.explorerContextMenu}
          onChange={(explorerContextMenu) => void update({ explorerContextMenu })}
          label={t("system.contextMenu")}
          description={t("system.contextMenuHint")}
        />
        <Toggle
          checked={settings.diskAlerts}
          onChange={(diskAlerts) => void update({ diskAlerts })}
          label={t("system.diskAlerts")}
          description={t("system.diskAlertsHint")}
        />
        {settings.diskAlerts && (
          <div className="flex items-center gap-3 pl-[50px] text-sm text-muted">
            {t("system.alertAt")}
            <SegmentedControl
              size="sm"
              options={DISK_LIMITS}
              value={settings.diskAlertPercent}
              onChange={(diskAlertPercent) => void update({ diskAlertPercent })}
            />
          </div>
        )}
      </SettingsSection>

      <SettingsSection icon={HardDrive} title={t("storage.title")} description={t("storage.description")}>
        <ThumbnailCache />
      </SettingsSection>
    </Page>
  );
}
