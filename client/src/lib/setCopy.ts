import { useLanguage } from "./LanguageContext";
import { words } from "./studioWords";

export function useSetText() {
  const { t } = useLanguage();
  return (key: keyof typeof words) => t("v4.studio." + key);
}
