import React from "react";
import { renderHook } from "@testing-library/react";
import { useKivunovaI18n } from "../useKivunovaI18n";
import { KivuI18nContext } from "../../context";
import { KivuI18nContextType } from "../../context/types/types";
import { LOCALE } from "../../constants";

describe("useKivunovaI18n", () => {
  it("returns the context value when inside provider", () => {
    const mockValue: KivuI18nContextType = {
      language: LOCALE.EN,
      setLanguage: jest.fn(),
      defaultLang: LOCALE.EN
    };

    const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
      <KivuI18nContext.Provider value={mockValue}>
        {children}
      </KivuI18nContext.Provider>
    );

    const { result } = renderHook(() => useKivunovaI18n(), { wrapper });

    expect(result.current).toBe(mockValue);
    expect(result.current.language).toBe("en");
    expect(typeof result.current.setLanguage).toBe("function");
  });

  it("use default context value", () => {
    const { result } = renderHook(() => useKivunovaI18n());
    expect(result.current).toBeDefined();
    expect(result.current.language).toBe(LOCALE.EN);
  });
});
