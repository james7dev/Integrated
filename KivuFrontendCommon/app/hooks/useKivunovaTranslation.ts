import { useTranslation } from "react-i18next";
import { TOptions } from "i18next";
import { I18N_NAMESPACE } from "../constants";

export const useKivunovaTranslation = () => {
  const { t, i18n } = useTranslation(I18N_NAMESPACE);

  /**
   * Wrapper translate function
   * @param key - the i18n key (e.g., "welcome.message")
   * @param defaultValue - fallback if key missing in translations
   * @param options
   */
  const kt = (
    key: string,
    defaultValue: string,
    options?: Omit<TOptions, "defaultValue">
  ) => {
    const translated = t(key, {
      defaultValue,
      ...(options ?? {})
    });

    // If i18next just returns the key (missing translation), return defaultValue
    if (translated === key) {
      return defaultValue;
    }

    return translated;
  };

  return { t: kt, i18n };
};
