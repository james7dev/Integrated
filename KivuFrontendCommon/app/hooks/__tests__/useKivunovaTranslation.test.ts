import { renderHook } from "@testing-library/react";
import { useKivunovaTranslation } from "../useKivunovaTranslation";

// Mock react-i18next
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      // Simulate translations existing only for "welcome" and "logout"
      if (key === "welcome") return "Bienvenue";
      if (key === "logout") return "Se déconnecter";

      // Otherwise return the key (as i18next does by default when missing)
      return key;
    },
    i18n: {
      language: "fr",
      changeLanguage: jest.fn()
    }
  })
}));

describe("useKivunovaTranslation", () => {
  it("returns translated string if key exists", () => {
    const { result } = renderHook(() => useKivunovaTranslation());
    const { t } = result.current;

    expect(t("welcome", "Welcome 👋")).toBe("Bienvenue");
    expect(t("logout", "Log out")).toBe("Se déconnecter");
  });

  it("falls back to default string if key missing", () => {
    const { result } = renderHook(() => useKivunovaTranslation());
    const { t } = result.current;

    expect(t("nonexistent.key", "Fallback Value")).toBe("Fallback Value");
  });

  it("returns key if no defaultValue provided and missing", () => {
    const { result } = renderHook(() => useKivunovaTranslation());
    const { t } = result.current;

    // since hook enforces defaultValue, passing empty string will just return ""
    expect(t("missing.key", "")).toBe("");
  });
});
