import { createContext } from "react";
import { KivuI18nContextType } from "./types/types";
import { LOCALE } from "../constants";

export const defaultKivuI18nContext: KivuI18nContextType = {
  language: LOCALE.EN,
  setLanguage: () => undefined,
  defaultLang: LOCALE.EN
};
export const KivuI18nContext = createContext<KivuI18nContextType>(
  defaultKivuI18nContext
);
