import React, { useContext, useEffect } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import i18n from "i18next";
import {
  getCurrentLocale,
  KivuI18nContext,
  LOCALE,
  SUPPORTED_LOCALE
} from "@kivunova/kivufrontendcommon";
import FirstVisitDownloadDialog from "./FirstVisitDownloadDialog/FirstVisitDownloadDialog";

const LanguageLayout: React.FC = () => {
  const { lang } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const showFirstVisitDialog =
    process.env.REACT_APP_SHOW_FIRST_VISIT_DIALOG === "true";

  const i18nContext = useContext(KivuI18nContext);
  const setLanguage = i18nContext?.setLanguage;
  const language = i18nContext?.language;
  const defaultLang = i18nContext?.defaultLang;

  const currentLocale = getCurrentLocale(defaultLang);

  /* ---------------------------------------------
   * 1. Sync URL → language state
   * ------------------------------------------- */
  useEffect(() => {
    if (!setLanguage) return;

    if (lang && SUPPORTED_LOCALE.includes(lang as LOCALE)) {
      setLanguage(lang as LOCALE);
    } else {
      setLanguage(currentLocale);
    }
  }, [lang, setLanguage, currentLocale]);

  /* ---------------------------------------------
   * 2. Sync language → i18n + storage
   * ------------------------------------------- */
  useEffect(() => {
    if (!language) return;

    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }

    localStorage.setItem("lang", language);
    localStorage.setItem("i18nextLng", language);
  }, [language]);

  /* ---------------------------------------------
   * 3. Normalize URL (ONLY place navigation happens)
   * ------------------------------------------- */
  useEffect(() => {
    if (!language) return;

    const parts = location.pathname.split("/").filter(Boolean);
    const first = parts[0];
    const hasLangPrefix = SUPPORTED_LOCALE.includes(first as LOCALE);

    const restPath = hasLangPrefix ? parts.slice(1).join("/") : parts.join("/");

    const nextPath =
      language === defaultLang ? `/${restPath}` : `/${language}/${restPath}`;

    const normalizedPath = nextPath === "//" ? "/" : nextPath;

    if (normalizedPath !== location.pathname) {
      navigate(
        {
          pathname: normalizedPath,
          search: location.search,
          hash: location.hash
        },
        { replace: true }
      );
    }
  }, [
    language,
    defaultLang,
    location.pathname,
    location.search,
    location.hash,
    navigate
  ]);

  return (
    <>
      {showFirstVisitDialog && <FirstVisitDownloadDialog />}
      <Outlet />
    </>
  );
};

export default LanguageLayout;
