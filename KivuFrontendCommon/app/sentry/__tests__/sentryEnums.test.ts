import { SENTRY_LOG_LEVEL } from "../sentryEnums";

describe("sentryEnums", () => {
  it("should export SENTRY_LOG_LEVEL enum with all expected values", () => {
    expect(SENTRY_LOG_LEVEL.FATAL).toBe("FATAL");
    expect(SENTRY_LOG_LEVEL.ERROR).toBe("ERROR");
    expect(SENTRY_LOG_LEVEL.WARNING).toBe("WARNING");
    expect(SENTRY_LOG_LEVEL.INFO).toBe("INFO");
    expect(SENTRY_LOG_LEVEL.TRACE).toBe("TRACE");
  });

  it("should have all expected log levels", () => {
    const expectedLevels = ["ERROR", "INFO", "WARNING", "TRACE", "FATAL"];
    // Object.values on enum returns the values (strings), not keys
    const actualLevels = Object.values(SENTRY_LOG_LEVEL).filter(
      (v) => typeof v === "string"
    ) as string[];

    expect(actualLevels.length).toBe(expectedLevels.length);
    expectedLevels.forEach((level) => {
      expect(actualLevels).toContain(level);
    });
  });
});
