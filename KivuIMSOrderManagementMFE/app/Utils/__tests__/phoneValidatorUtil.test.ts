import { validatePhoneWithCountrySelection } from "../phoneValidatorUtil";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  PhoneCountryCodeMap: {
    RW: { code: "+250" },
    KE: { code: "+254" },
    UG: { code: "+256" }
  },
  isValidPhoneNumberForCountry: jest.fn()
}));

import { isValidPhoneNumberForCountry } from "@kivunova/kivufrontendcommon";

describe("phoneValidatorUtil", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("validatePhoneWithCountrySelection", () => {
    it("should return false when phone is undefined", () => {
      expect(validatePhoneWithCountrySelection(undefined, "RW")).toBe(false);
    });

    it("should return false when phone is empty string", () => {
      expect(validatePhoneWithCountrySelection("", "RW")).toBe(false);
    });

    it("should return false when phoneCountryKey is undefined", () => {
      expect(validatePhoneWithCountrySelection("1234567890", undefined)).toBe(
        false
      );
    });

    it("should return false when phoneCountryKey is not in PhoneCountryCodeMap", () => {
      expect(validatePhoneWithCountrySelection("1234567890", "XX")).toBe(false);
    });

    it("should call isValidPhoneNumberForCountry with correct parameters", async () => {
      (isValidPhoneNumberForCountry as jest.Mock).mockReturnValueOnce(true);

      const result = validatePhoneWithCountrySelection("1234567890", "RW");

      expect(isValidPhoneNumberForCountry).toHaveBeenCalledWith(
        "1234567890",
        "RW",
        "+250"
      );
      expect(result).toBe(true);
    });

    it("should return false when isValidPhoneNumberForCountry returns false", () => {
      (isValidPhoneNumberForCountry as jest.Mock).mockReturnValueOnce(false);

      const result = validatePhoneWithCountrySelection("1234567890", "RW");

      expect(result).toBe(false);
    });

    it("should work with different country codes", () => {
      (isValidPhoneNumberForCountry as jest.Mock).mockReturnValueOnce(true);

      validatePhoneWithCountrySelection("1234567890", "KE");
      expect(isValidPhoneNumberForCountry).toHaveBeenCalledWith(
        "1234567890",
        "KE",
        "+254"
      );
    });

    it("should work with Uganda country code", () => {
      (isValidPhoneNumberForCountry as jest.Mock).mockReturnValueOnce(true);

      validatePhoneWithCountrySelection("1234567890", "UG");
      expect(isValidPhoneNumberForCountry).toHaveBeenCalledWith(
        "1234567890",
        "UG",
        "+256"
      );
    });
  });
});
