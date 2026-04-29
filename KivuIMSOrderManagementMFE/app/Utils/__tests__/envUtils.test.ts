import { isProd } from "../envUtils";

describe("envUtils", () => {
  const originalLocation = window.location;

  beforeEach(() => {
    // Reset window.location for each test
    Object.defineProperty(window, "location", {
      value: new URL("https://example.com"),
      writable: true
    });
  });

  afterEach(() => {
    // Restore original location
    Object.defineProperty(window, "location", {
      value: originalLocation,
      writable: true
    });
  });

  describe("isProd", () => {
    it("should return true for production URLs", () => {
      Object.defineProperty(window, "location", {
        value: new URL("https://app.kivunova.com"),
        writable: true
      });
      expect(isProd()).toBe(true);
    });

    it("should return false for staging URLs", () => {
      Object.defineProperty(window, "location", {
        value: new URL("https://staging.kivunova.com"),
        writable: true
      });
      expect(isProd()).toBe(false);
    });

    it("should return false for localhost URLs", () => {
      Object.defineProperty(window, "location", {
        value: new URL("http://localhost:3000"),
        writable: true
      });
      expect(isProd()).toBe(false);
    });

    it("should return false for localhost with any port", () => {
      Object.defineProperty(window, "location", {
        value: new URL("http://localhost:5173"),
        writable: true
      });
      expect(isProd()).toBe(false);
    });

    it("should return false for staging in URL path", () => {
      Object.defineProperty(window, "location", {
        value: new URL("https://app.kivunova.com/staging/dashboard"),
        writable: true
      });
      expect(isProd()).toBe(false);
    });

    it("should return false for localhost in URL path", () => {
      Object.defineProperty(window, "location", {
        value: new URL("https://example.com/localhost/dashboard"),
        writable: true
      });
      // This test shows the current implementation returns false because "localhost" is in the href
      expect(isProd()).toBe(false);
    });
  });
});
