import { buildSentryContext } from "../buildSentryContext";

describe("buildSentryContext", () => {
  it("should return basic context when only module and operation provided", () => {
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
      user_id: "user123"
    });
  });

  it("should include companyId when provided", () => {
    const result = buildSentryContext("auth", "login", "user123", "company456");
    expect(result).toEqual({
      module: "auth",
      operation: "login",
      user_id: "user123",
      company_id: "company456"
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
      user_id: "user123",
      company_id: "company456",
      store_id: "store789"
    });
  });

  it("should include extra attributes when provided", () => {
    const result = buildSentryContext("auth", "login", "user123", "company456", "store789", {
      apiCode: "SUCCESS",
      retryCount: 1
    });
    expect(result).toEqual({
      module: "auth",
      operation: "login",
      user_id: "user123",
      company_id: "company456",
      store_id: "store789",
      apiCode: "SUCCESS",
      retryCount: 1
    });
  });

  it("should handle numeric IDs", () => {
    const result = buildSentryContext("api", "fetch", 123, 456, 789);
    expect(result).toEqual({
      module: "api",
      operation: "fetch",
      user_id: "123",
      company_id: "456",
      store_id: "789"
    });
  });

  it("should omit undefined optional fields", () => {
    const result = buildSentryContext("auth", "login", undefined, "company456");
    expect(result).toEqual({
      module: "auth",
      operation: "login",
      company_id: "company456"
    });
  });
});
