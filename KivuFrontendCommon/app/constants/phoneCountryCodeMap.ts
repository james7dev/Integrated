import { PhoneCountryCodeItem } from "../types";
import { COUNTRY_CODE } from "../enums";

export const PhoneCountryCodeMap: Record<COUNTRY_CODE, PhoneCountryCodeItem> = {
  [COUNTRY_CODE.RWANDA]: {
    code: "+250",
    countryCode: COUNTRY_CODE.RWANDA,
    flag: "🇷🇼"
  },
  [COUNTRY_CODE.UGANDA]: {
    code: "+256",
    countryCode: COUNTRY_CODE.UGANDA,
    flag: "🇺🇬"
  },
  [COUNTRY_CODE.KENYA]: {
    code: "+254",
    countryCode: COUNTRY_CODE.KENYA,
    flag: "🇰🇪"
  },
  [COUNTRY_CODE.TANZANIA]: {
    code: "+255",
    countryCode: COUNTRY_CODE.TANZANIA,
    flag: "🇹🇿"
  },
  [COUNTRY_CODE.BURUNDI]: {
    code: "+257",
    countryCode: COUNTRY_CODE.BURUNDI,
    flag: "🇧🇮"
  },
  [COUNTRY_CODE.DR_CONGO]: {
    code: "+243",
    countryCode: COUNTRY_CODE.DR_CONGO,
    flag: "🇨🇩"
  }
};
