import { LOCALE } from "../../constants";
import { COUNTRY_CODE, STAGE } from "../../enums";

export interface KivuI18nContextType {
  language: LOCALE;
  setLanguage: (lng: LOCALE) => void;
  defaultLang: LOCALE;
}

export interface KivuIEnvConfigContextType {
  countryCode: COUNTRY_CODE;
  stage: STAGE;
}
