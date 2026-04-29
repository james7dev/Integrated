import React, { useCallback, useState } from "react";
import i18n from "i18next";
import {
  KivuI18nContext,
  LOCALE,
  SUPPORTED_LOCALE
} from "@kivunova/kivufrontendcommon";

export const KivunovaI18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const DEFAULT_LANG =
    import.meta.env.VITE_S3_DEFAULT_LANG || SUPPORTED_LOCALE[0];

  // Determine the authoritative current language
  const cachedLang = localStorage.getItem("lang");

  const [language, setLanguageState] = useState<LOCALE>(
    cachedLang || i18n.language || DEFAULT_LANG
  );

  // Persist immediately so LanguageLayout (URL ↔ locale sync) never reads stale storage
  // on the same tick as a user-driven language change — fixes Electron and other cases
  // where effect order would otherwise reset the selection.
  const setLanguage = useCallback((lang: LOCALE) => {
    try {
      localStorage.setItem("lang", lang);
      localStorage.setItem("i18nextLng", lang);
    } catch {
      /* ignore quota / private mode */
    }
    setLanguageState(lang);
  }, []);

  return (
    <KivuI18nContext.Provider
      value={{ language, setLanguage, defaultLang: DEFAULT_LANG }}
    >
      {children}
    </KivuI18nContext.Provider>
  );
};
