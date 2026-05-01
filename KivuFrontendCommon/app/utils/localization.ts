import i18n from "i18next";
import { LOCALE, SUPPORTED_LOCALE } from "../constants";

export const getCurrentLocale = (defaultLang: LOCALE): LOCALE => {
  const locale = localStorage.getItem("lang") || i18n.language || defaultLang;

  return locale as LOCALE;
};

export const localizedPath = (
  path: string,
  lang: LOCALE,
  defaultLang: LOCALE
): string => {
  // Normalize leading slash
  if (!path.startsWith("/")) path = `/${path}`;

  // Split into segments
  const segments = path.split("/").filter(Boolean);
  const first = segments[0];

  // Check if path already starts with a language prefix
  const hasLangPrefix = SUPPORTED_LOCALE.includes(first as LOCALE);

  // Remove any existing prefix
  const cleanPath = hasLangPrefix ? `/${segments.slice(1).join("/")}` : path;

  // If the current language is default, just return clean path
  if (lang === defaultLang) return cleanPath || "/";

  // Otherwise, prepend the language code
  return `/${lang}${cleanPath}`;
};
