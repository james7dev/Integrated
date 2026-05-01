import { isValidEmail, EMAIL_REGEX } from "../emailUtils";

describe("emailUtils", () => {
  describe("EMAIL_REGEX", () => {
    it("should match valid email addresses", () => {
      expect("test@example.com").toMatch(EMAIL_REGEX);
      expect("user.name@domain.org").toMatch(EMAIL_REGEX);
      expect("user+tag@example.co.uk").toMatch(EMAIL_REGEX);
    });

    it("should not match invalid email addresses", () => {
      expect("invalid").not.toMatch(EMAIL_REGEX);
      expect("@example.com").not.toMatch(EMAIL_REGEX);
      expect("test@").not.toMatch(EMAIL_REGEX);
      expect("test@.com").not.toMatch(EMAIL_REGEX);
    });
  });

  describe("isValidEmail", () => {
    it("should return true for valid email addresses", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
      expect(isValidEmail("user.name@domain.org")).toBe(true);
      expect(isValidEmail("user+tag@example.co.uk")).toBe(true);
      expect(isValidEmail("test@subdomain.example.com")).toBe(true);
    });

    it("should return false for invalid email addresses", () => {
      expect(isValidEmail("invalid")).toBe(false);
      expect(isValidEmail("")).toBe(false);
      expect(isValidEmail("@example.com")).toBe(false);
      expect(isValidEmail("test@")).toBe(false);
      expect(isValidEmail("test@.com")).toBe(false);
      expect(isValidEmail("test@com")).toBe(false);
      expect(isValidEmail("test@.com")).toBe(false);
      expect(isValidEmail("test@domain")).toBe(false);
    });
  });
});
