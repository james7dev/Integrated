import { COUNTRY_CODE } from "../enums";

export const CountryFullName: { [key in COUNTRY_CODE]: string } = {
  [COUNTRY_CODE.UGANDA]: "Uganda",
  [COUNTRY_CODE.RWANDA]: "Rwanda",
  [COUNTRY_CODE.TANZANIA]: "Tanzania",
  [COUNTRY_CODE.BURUNDI]: "Burundi",
  [COUNTRY_CODE.KENYA]: "Kenya",
  [COUNTRY_CODE.DR_CONGO]: "DR Congo"
};
