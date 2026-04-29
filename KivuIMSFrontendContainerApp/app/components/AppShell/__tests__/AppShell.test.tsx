import React from "react";

// Create context outside mock to use ES6 import
const mockKivuI18nContext = React.createContext({
  language: "en",
  defaultLang: "en"
});

// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  KivuI18nContext: mockKivuI18nContext,
  LOCALE: {
    EN_RW: "en-RW",
    RW_RW: "rw-RW"
  },
  LOCAL_STORAGE_KEYS: {
    LANG: "lang"
  },
  getLocalStorageElement: jest.fn(() => "en"),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  captureSentryException: jest.fn()
}));
import { render, screen } from "@testing-library/react";
import AppShell from "../AppShell";
import "@testing-library/jest-dom";
import { KivuI18nContext, LOCALE } from "@kivunova/kivufrontendcommon";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import profileReducer from "../../../store/slices/profileSlice";
import userReducer from "../../../store/slices/userSlice";

// Mock the Sidebar and Topbar components to isolate AppShell testing
jest.mock("../../Navigation/Sidebar", () => ({
  __esModule: true,
  default: () => <div data-testid="sidebar">Sidebar</div>
}));

jest.mock("../../Navigation/Topbar", () => ({
  __esModule: true,
  default: () => <div data-testid="topbar">Topbar</div>
}));

// Mock useGetProfile hook
jest.mock("../../../hooks/api/useProfile", () => ({
  useGetProfile: jest.fn(() => ({
    mutateAsync: jest.fn(() => Promise.resolve({ getProfile: null }))
  }))
}));

// Mock useGetCompanyBasicInfo (uses AlertBannerContext internally)
jest.mock("../../../hooks/api/useGetCompanyBasicInfo", () => ({
  useGetCompanyBasicInfo: jest.fn(() => ({
    mutateAsync: jest.fn(() => Promise.resolve(null))
  }))
}));

jest.mock("@tanstack/react-query", () => ({
  useIsFetching: jest.fn(() => 0),
  useIsMutating: jest.fn(() => 0)
}));

const makeStore = () =>
  configureStore({
    reducer: {
      profile: profileReducer,
      user: userReducer
    }
  });

describe("AppShell Component", () => {
  const renderAppShell = (initialPath = "/portal") => {
    const store = makeStore();
    return render(
      <Provider store={store}>
        <KivuI18nContext.Provider
          value={{
            language: LOCALE.RW,
            defaultLang: LOCALE.RW,
            setLanguage: () => {}
          }}
        >
          <MemoryRouter initialEntries={[initialPath]}>
            <AppShell />
          </MemoryRouter>
        </KivuI18nContext.Provider>
      </Provider>
    );
  };

  test("matches snapshot", () => {
    const { asFragment } = renderAppShell();
    expect(asFragment()).toMatchSnapshot();
  });

  test("main content area has correct styling", () => {
    renderAppShell();

    // Main element: flexGrow, overflow; bg uses theme contentBg (#f8f7fc)
    const mainElement = screen.getByRole("main");
    expect(mainElement).toHaveStyle({
      flexGrow: 1,
      overflow: "auto"
    });
    expect(mainElement).toHaveStyle({ backgroundColor: "rgb(248, 247, 252)" });
  });
});
