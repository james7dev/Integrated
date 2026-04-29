// phoneValidationAdapter.ts

import { CountryCode } from "libphonenumber-js";
import {
  PhoneCountryCodeMap,
  isValidPhoneNumberForCountry,
} from "@kivunova/kivufrontendcommon";

export const validatePhoneWithCountrySelection = (
  phone: string | undefined,
  phoneCountryKey: string | undefined,
): boolean => {
  if (!phone || !phoneCountryKey) {
    return false;
  }

  // Resolve "+250", "+254", etc.
  const phoneCountryCode = PhoneCountryCodeMap[phoneCountryKey]?.code;

  if (!phoneCountryCode) {
    return false;
  }

  return isValidPhoneNumberForCountry(
    phone,
    phoneCountryKey as CountryCode,
    phoneCountryCode,
  );
};
