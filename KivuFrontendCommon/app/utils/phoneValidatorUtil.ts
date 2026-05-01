// utils.ts

import {
  CountryCode,
  parsePhoneNumberWithError,
  PhoneNumber
} from "libphonenumber-js";

/**
 * Parses a phone number strictly (no extraction).
 */
export const parsePhoneNumber = (
  phoneNumberString: string,
  country: CountryCode
): PhoneNumber | undefined => {
  try {
    return parsePhoneNumberWithError(phoneNumberString, {
      defaultCountry: country,
      extract: false
    });
  } catch (e) {
    console.error(e);
    return undefined;
  }
};

/**
 * Removes leading zero and applies country code.
 */

export const cleanPhoneNumber = (
  phoneNumber: string,
  countryCode: string
): string => {
  // If the number already starts with the country code, return as-is
  if (phoneNumber.startsWith(countryCode)) {
    return phoneNumber;
  }

  // Remove leading zero if present
  const normalizedPhone = phoneNumber.startsWith("0")
    ? phoneNumber.slice(1)
    : phoneNumber;

  return `${countryCode}${normalizedPhone}`;
};

/**
 * Validates a full phone number for a specific country.
 */
export const isValidPhoneNumberForCountry = (
  phoneNumberString: string,
  country: CountryCode,
  phoneCountryCode: string
): boolean => {
  const cleanedPhone = cleanPhoneNumber(phoneNumberString, phoneCountryCode);
  const phoneNumber = parsePhoneNumber(cleanedPhone, country);

  if (!phoneNumber) return false;
  if (phoneNumber.country !== country) return false;
  if (`+${phoneNumber.countryCallingCode}` !== phoneCountryCode) return false;

  return phoneNumber.isValid();
};

/**
 * Splits a full phone number into:
 *  - country code key (e.g., "RW")
 *  - national number (e.g., "782484464")
 *
 * Requires PhoneCountryCodeMap injected for portability.
 */
export const splitPhoneNumber = (
  fullPhone: string,
  PhoneCountryCodeMap: Record<string, { code: string }>
): { code: string; number: string } => {
  if (!fullPhone) {
    return { code: "+250", number: "" };
  }

  for (const key in PhoneCountryCodeMap) {
    const mapCode = PhoneCountryCodeMap[key].code;
    if (fullPhone.startsWith(mapCode)) {
      return {
        code: key,
        number: fullPhone.substring(mapCode.length)
      };
    }
  }

  return { code: "+250", number: fullPhone };
};

/**
 * Combines a country code key + phone number into a full E.164 phone string.
 */
export const combinePhoneNumber = (
  phoneCountryCode: string,
  phoneNumber: string,
  PhoneCountryCodeMap: Record<string, { code: string }>
): string => {
  const countryCode =
    PhoneCountryCodeMap[phoneCountryCode]?.code || phoneCountryCode;

  return `${countryCode}${phoneNumber}`;
};
