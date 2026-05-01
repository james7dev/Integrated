import i18n from "i18next";
import { LOCALE } from "../../constants";
import { getCurrentLocale, localizedPath } from "../localization";

jest.mock("i18next", () => ({
  language: "en"
}));

describe("getCurrentLocale", () => {
  const defaultLang: LOCALE = "en" as LOCALE;

  beforeEach(() => {
    localStorage.clear();
    i18n.language = "en";
  });

  it("should return the locale from localStorage if set", () => {
    localStorage.setItem("lang", "fr");
    const locale = getCurrentLocale(defaultLang);
    expect(locale).toBe("fr");
  });

  it("should return i18n.language if localStorage is not set", () => {
    i18n.language = "rw";
    const locale = getCurrentLocale(defaultLang);
    expect(locale).toBe("rw");
  });

  it("should return defaultLang if neither localStorage nor i18n.language is set", () => {
    localStorage.removeItem("lang");
    i18n.language = "";
    const locale = getCurrentLocale(defaultLang);
    expect(locale).toBe(defaultLang);
  });
});

describe("localizedPath", () => {
  it("should prepend locale if not default", () => {
    const result = localizedPath("/login", "fr" as LOCALE, "en" as LOCALE);
    expect(result).toBe("/fr/login");
  });

  it("should not prepend locale if it is the default", () => {
    const result = localizedPath("/login", "en" as LOCALE, "en" as LOCALE);
    expect(result).toBe("/login");
  });

  it("should handle missing leading slash", () => {
    const result = localizedPath("dashboard", "fr" as LOCALE, "en" as LOCALE);
    expect(result).toBe("/fr/dashboard");
  });

  it("should strip existing language prefix before adding new one", () => {
    const result = localizedPath(
      "/rw/dashboard",
      "fr" as LOCALE,
      "en" as LOCALE
    );
    expect(result).toBe("/fr/dashboard");
  });

  it("should remove existing prefix if language is default", () => {
    const result = localizedPath(
      "/fr/settings",
      "en" as LOCALE,
      "en" as LOCALE
    );
    expect(result).toBe("/settings");
  });

  it("should handle root path correctly", () => {
    const result = localizedPath("/", "fr" as LOCALE, "en" as LOCALE);
    expect(result).toBe("/fr/");
  });

  it("should return '/' for default language at root", () => {
    const result = localizedPath("/", "en" as LOCALE, "en" as LOCALE);
    expect(result).toBe("/");
  });
});
