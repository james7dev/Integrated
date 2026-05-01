import { stringFormatter } from "../stringFormatter";

describe("stringFormatter", () => {
  it("should return 'N/A' when input is undefined", () => {
    expect(stringFormatter()).toBe("N/A");
  });

  it("should format a single string with underscores", () => {
    expect(stringFormatter("HELLO_WORLD")).toBe("Hello World");
  });

  it("should format a single lowercase string", () => {
    expect(stringFormatter("status")).toBe("Status");
  });

  it("should format a string with multiple underscores", () => {
    expect(stringFormatter("VERY_LONG_STRING_NAME")).toBe(
      "Very Long String Name"
    );
  });

  it("should format an array of strings", () => {
    expect(stringFormatter(["HELLO_WORLD", "TEST_VALUE"])).toBe(
      "Hello World, Test Value"
    );
  });

  it("should handle an empty string", () => {
    expect(stringFormatter("")).toBe("N/A");
  });

  it("should handle array with empty strings", () => {
    expect(stringFormatter(["", "HELLO_WORLD"])).toBe(", Hello World");
  });

  it("should not break when string has no underscores", () => {
    expect(stringFormatter("hello")).toBe("Hello");
  });
});
