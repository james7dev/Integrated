import { CountryCode } from "libphonenumber-js";
import {
  cleanPhoneNumber,
  isValidPhoneNumberForCountry,
  parsePhoneNumber,
  splitPhoneNumber,
  combinePhoneNumber
} from "../phoneValidatorUtil";

describe("phoneUtils", () => {
  describe("cleanPhoneNumber", () => {
    it("should strip leading zero", () => {
      expect(cleanPhoneNumber("0781234567", "+250")).toBe("+250781234567");
    });

    it("should not modify number without leading zero", () => {
      expect(cleanPhoneNumber("781234567", "+250")).toBe("+250781234567");
    });

    it("should handle empty string", () => {
      expect(cleanPhoneNumber("", "+250")).toBe("+250");
    });

    it("should leave number already starting with country code intact", () => {
      expect(cleanPhoneNumber("+250781234567", "+250")).toBe("+250781234567");
    });
  });

  describe("parsePhoneNumber", () => {
    it("should parse a valid phone number", () => {
      const phone = parsePhoneNumber("+14155552671", "US");
      expect(phone).toBeDefined();
      expect(phone?.country).toBe("US");
      expect(phone?.number).toBe("+14155552671");
    });

    it("should return undefined for invalid phone number without throwing", () => {
      const spy = jest.spyOn(console, "error").mockImplementation(() => {});
      const phone = parsePhoneNumber("not-a-number", "US");
      expect(phone).toBeUndefined();
      spy.mockRestore();
    });
  });

  describe("isValidPhoneNumberForCountry", () => {
    it("should validate a correct US number", () => {
      expect(isValidPhoneNumberForCountry("4155552671", "US", "+1")).toBe(true);
    });

    it("should fail if country does not match", () => {
      expect(isValidPhoneNumberForCountry("4155552671", "GB", "+44")).toBe(
        false
      );
    });

    it("should fail if country calling code does not match", () => {
      expect(isValidPhoneNumberForCountry("4155552671", "US", "+44")).toBe(
        false
      );
    });

    it("should fail on invalid number", () => {
      expect(isValidPhoneNumberForCountry("123", "US", "+1")).toBe(false);
    });

    it("should validate a Rwandan number with leading zero", () => {
      expect(
        isValidPhoneNumberForCountry("0781234567", "RW" as CountryCode, "+250")
      ).toBe(true);
    });

    it("should validate a Rwandan number without leading zero", () => {
      expect(
        isValidPhoneNumberForCountry("781234567", "RW" as CountryCode, "+250")
      ).toBe(true);
    });

    it("should return false if parsing fails", () => {
      const spy = jest.spyOn(console, "error").mockImplementation(() => {});
      expect(isValidPhoneNumberForCountry("invalid", "US", "+1")).toBe(false);
      spy.mockRestore();
    });

    it("should return false if phone number is undefined after cleaning", () => {
      expect(isValidPhoneNumberForCountry("", "US", "+1")).toBe(false);
    });
  });

  describe("splitPhoneNumber", () => {
    const map = { RW: { code: "+250" }, US: { code: "+1" } };

    it("should split full phone number correctly", () => {
      expect(splitPhoneNumber("+250781234567", map)).toEqual({
        code: "RW",
        number: "781234567"
      });
      expect(splitPhoneNumber("+14155552671", map)).toEqual({
        code: "US",
        number: "4155552671"
      });
    });

    it("should fallback to default if code not found", () => {
      expect(splitPhoneNumber("+999123456", map)).toEqual({
        code: "+250",
        number: "+999123456"
      });
    });

    it("should handle empty input", () => {
      expect(splitPhoneNumber("", map)).toEqual({ code: "+250", number: "" });
    });
  });

  describe("combinePhoneNumber", () => {
    const map = { RW: { code: "+250" }, US: { code: "+1" } };

    it("should combine country code and number correctly", () => {
      expect(combinePhoneNumber("RW", "781234567", map)).toBe("+250781234567");
      expect(combinePhoneNumber("US", "4155552671", map)).toBe("+14155552671");
    });

    it("should fallback to given country code if map missing", () => {
      expect(combinePhoneNumber("+999", "123456", map)).toBe("+999123456");
    });
  });
});
