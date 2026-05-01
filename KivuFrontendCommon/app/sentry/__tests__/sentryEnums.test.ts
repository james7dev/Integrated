import { SENTRY_LOG_LEVEL } from "../sentryEnums";

describe("sentryEnums", () => {
  it("should have all expected log levels", () => {
    const expectedLevels = ["ERROR", "INFO", "WARNING", "TRACE", "FATAL", "DEBUG"];
    const actualLevels = Object.values(SENTRY_LOG_LEVEL);

    expect(actualLevels.length).toBe(expectedLevels.length);
    expectedLevels.forEach((level) => {
      expect(actualLevels).toContain(level);
    });
  });
});
