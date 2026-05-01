import { COUNTRY_CODE } from "../enums";
import { CurrencyCountryMap } from "../types/currency";

export const SupportedCurrencyCountryMap: CurrencyCountryMap = {
  [COUNTRY_CODE.RWANDA]: {
    code: "RWF",
    label: "Rwandan Franc",
    labelTranslationKey: "currency-rwandan-franc"
  },
  [COUNTRY_CODE.KENYA]: {
    code: "KES",
    label: "Kenyan Shilling",
    labelTranslationKey: "currency-kenyan-shilling"
  },
  [COUNTRY_CODE.UGANDA]: {
    code: "UGX",
    label: "Ugandan Shilling",
    labelTranslationKey: "currency-ugandan-shilling"
  },
  [COUNTRY_CODE.DR_CONGO]: {
    code: "CDS",
    label: "Congolese Franc",
    labelTranslationKey: "currency-congolese-franc"
  },
  [COUNTRY_CODE.BURUNDI]: {
    code: "BIF",
    label: "Burundi Franc",
    labelTranslationKey: "currency-burundi-franc"
  },
  [COUNTRY_CODE.TANZANIA]: {
    code: "TZS",
    label: "Tanzanian Shilling",
    labelTranslationKey: "currency-tanzanian-shilling"
  }
};
