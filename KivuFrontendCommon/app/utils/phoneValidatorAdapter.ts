// phoneValidationAdapter.ts

import { CountryCode } from "libphonenumber-js";
import { PhoneCountryCodeMap } from "../constants/phoneCountryCodeMap";
import { isValidPhoneNumberForCountry } from "./phoneValidatorUtil";

export const validatePhoneWithCountrySelection = (
  phone: string | undefined,
  phoneCountryKey: string | undefined
): boolean => {
  if (!phone || !phoneCountryKey) {
    return false;
  }

  // Resolve "+250", "+254", etc.
  const phoneCountryCode = (
    PhoneCountryCodeMap as Record<string, { code: string }>
  )[phoneCountryKey]?.code;

  if (!phoneCountryCode) {
    return false;
  }

  return isValidPhoneNumberForCountry(
    phone,
    phoneCountryKey as CountryCode,
    phoneCountryCode
  );
};

export const getDefaultCountryCode = () => {
  const defaultKey = Object.keys(PhoneCountryCodeMap)[0];
  return defaultKey || "";
};
