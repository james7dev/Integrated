import { SENTRY_LOG_LEVEL } from "../sentryEnums";

// Simple test file for sentryLogs
// The actual Sentry functionality is hard to test in isolation

describe("sentryLogs", () => {
  describe("SENTRY_LOG_LEVEL enum", () => {
    it("should have ERROR level", () => {
      expect(SENTRY_LOG_LEVEL.ERROR).toBe("ERROR");
    });

    it("should have INFO level", () => {
      expect(SENTRY_LOG_LEVEL.INFO).toBe("INFO");
    });

    it("should have WARNING level", () => {
      expect(SENTRY_LOG_LEVEL.WARNING).toBe("WARNING");
    });

    it("should have TRACE level", () => {
      expect(SENTRY_LOG_LEVEL.TRACE).toBe("TRACE");
    });

    it("should have FATAL level", () => {
      expect(SENTRY_LOG_LEVEL.FATAL).toBe("FATAL");
    });
  });
});
