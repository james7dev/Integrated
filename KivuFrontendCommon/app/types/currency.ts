import { COUNTRY_CODE } from "../enums";

export interface CurrencyItem {
  code: string;
  label: string;
  labelTranslationKey: string;
}

export type CurrencyCountryMap = { [key in COUNTRY_CODE]: CurrencyItem };
