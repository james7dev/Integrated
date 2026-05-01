import { buildSentryContext } from "../buildSentryContext";

describe("buildSentryContext", () => {
  it("should create context with module and operation", () => {
    const result = buildSentryContext("auth", "login");
    expect(result).toEqual({
      module: "auth",
      operation: "login"
    });
  });

  it("should include userId when provided", () => {
    const result = buildSentryContext("auth", "login", "user123");
    expect(result).toEqual({
      module: "auth",
      operation: "login",
      userId: "user123"
    });
  });

  it("should include companyId when provided", () => {
    const result = buildSentryContext("auth", "login", "user123", "company456");
    expect(result).toEqual({
      module: "auth",
      operation: "login",
      userId: "user123",
      companyId: "company456"
    });
  });

  it("should include storeId when provided", () => {
    const result = buildSentryContext(
      "auth",
      "login",
      "user123",
      "company456",
      "store789"
    );
    expect(result).toEqual({
      module: "auth",
      operation: "login",
      userId: "user123",
      companyId: "company456",
      storeId: "store789"
    });
  });

  it("should include extra fields when provided", () => {
    const result = buildSentryContext(
      "auth",
      "login",
      undefined,
      undefined,
      undefined,
      {
        extraField: "value"
      }
    );
    expect(result).toEqual({
      module: "auth",
      operation: "login",
      extraField: "value"
    });
  });

  it("should handle numeric IDs", () => {
    const result = buildSentryContext("api", "fetch", 123, 456, 789);
    expect(result).toEqual({
      module: "api",
      operation: "fetch",
      userId: "123",
      companyId: "456",
      storeId: "789"
    });
  });

  it("should omit undefined optional fields", () => {
    const result = buildSentryContext("auth", "login", undefined, "company456");
    expect(result).toEqual({
      module: "auth",
      operation: "login",
      companyId: "company456"
    });
    expect(result).not.toHaveProperty("userId");
  });
});
