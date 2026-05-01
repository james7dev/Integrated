import React, { useState } from "react";
import i18n from "i18next";
import { KivuI18nContext } from "../context";
import { LOCALE, SUPPORTED_LOCALE } from "../constants";

/**
 * KivunovaI18nProvider
 *
 * Provides internationalization context for language management.
 * Manages current language state and default language configuration.
 */
export const KivunovaI18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  // Webpack uses process.env with REACT_APP_ prefix
  const DEFAULT_LANG: LOCALE =
    (process.env.REACT_APP_S3_DEFAULT_LANG as LOCALE | undefined) ||
    SUPPORTED_LOCALE[0];

  // Determine the authoritative current language
  const cachedLang = localStorage.getItem("lang");
  const isValidLocale = (lang: string | null): lang is LOCALE => {
    return lang !== null && Object.values(LOCALE).includes(lang as LOCALE);
  };

  const getInitialLanguage = (): LOCALE => {
    if (isValidLocale(cachedLang)) {
      return cachedLang;
    }
    if (isValidLocale(i18n.language)) {
      return i18n.language as LOCALE;
    }
    return DEFAULT_LANG;
  };

  const [language, setLanguage] = useState<LOCALE>(getInitialLanguage());

  return (
    <KivuI18nContext.Provider
      value={{ language, setLanguage, defaultLang: DEFAULT_LANG }}
    >
      {children}
    </KivuI18nContext.Provider>
  );
};
