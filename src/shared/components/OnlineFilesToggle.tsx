import { useTranslation } from "react-i18next";
import { Toggle } from "@/design-system";
import { useSettingsStore } from "@/shared/store/settingsStore";

/** Decide si las búsquedas que leen el contenido incluyen lo del celular vinculado y la nube. */
export function OnlineFilesToggle() {
  const { t } = useTranslation();
  const include = useSettingsStore((state) => state.settings.includeOnlineFiles);
  const update = useSettingsStore((state) => state.update);

  return (
    <Toggle
      checked={include}
      onChange={(includeOnlineFiles) => void update({ includeOnlineFiles })}
      label={t("onlineFiles.label")}
      description={t("onlineFiles.hint")}
    />
  );
}
