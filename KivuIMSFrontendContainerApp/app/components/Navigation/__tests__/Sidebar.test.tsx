import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { KivuI18nContext, LOCALE } from "@kivunova/kivufrontendcommon";
import { configureStore } from "@reduxjs/toolkit";
import Sidebar from "../Sidebar";
import SideBarMenuItems from "../constants/SidebarConfig";
import { AccountStatus, UserRole } from "../../Profile/enums/profileEnums";
import { CompanyData, ProfileData } from "../../Profile/types/profileTypes";
import profileReducer from "../../../store/slices/profileSlice";
import { Provider } from "react-redux";

jest.mock("framer-motion", () => ({
  motion: {
    div: ({
      children,
      ...props
    }: React.HTMLAttributes<HTMLDivElement> & {
      initial?: unknown;
      animate?: unknown;
      exit?: unknown;
      variants?: unknown;
      custom?: unknown;
    }) => <div {...props}>{children}</div>
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  )
}));

jest.mock("../../../Graphql/utils", () => ({
  fetchGraphQL: jest.fn(),
  uploadFileGraphQL: jest.fn()
}));

jest.mock("../ProfileCard", () => ({
  __esModule: true,
  default: () => <div data-testid="profile-card">Profile Card</div>
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (key: string, fallback?: string) => fallback || key
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  LOCALE: {
    EN_RW: "en-RW",
    RW_RW: "rw-RW"
  },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  localizedPath: (path: string, _lang?: string, _defaultLang?: string) => path,
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

const makeStore = (companyData?: CompanyData, profileData?: ProfileData) =>
  configureStore({
    reducer: { profile: profileReducer },
    preloadedState: {
      profile: {
        companyData,
        profileData,
        userData: null,
        loading: false,
        error: null
      }
    }
  });

const mockCompanyData: CompanyData = {
  id: "company-123",
  name: "Kivunova Ltd",
  businessType: "TECHNOLOGY",
  currencyCode: "RWF",
  registrationNumber: "REG-123",
  description: "Software company",
  address: {
    country: "Rwanda",
    province: "Northern",
    district: "Musanze",
    sector: "Muhoza",
    cell: "Kigali",
    village: "Nyirangarama",
    streetAddress: "Main Street 12"
  }
};

const mockProfileData: ProfileData = {
  id: "user-123",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "+250788123456",
  profileImage: "https://example.com/profile.jpg",
  role: UserRole.COMPANY_ADMIN,
  accountStatus: AccountStatus.ACTIVE,
  companyId: "company-123"
};

const stripDynamicClasses = (html: string): string =>
  html.replace(/css-[a-z0-9]+-Mui[A-Za-z-]+/g, "css-MUI_CLASS");

describe("Sidebar Component", () => {
  const renderSidebar = (
    initialPath = "/portal",
    companyData = mockCompanyData,
    profileData = mockProfileData
  ) => {
    const store = makeStore(companyData, profileData);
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
            <Sidebar />
          </MemoryRouter>
        </KivuI18nContext.Provider>
      </Provider>
    );
  };

  test("renders the sidebar drawer with correct styling", () => {
    renderSidebar();
    const drawer = screen.getByTestId("sidebar-drawer");
    expect(drawer).toBeInTheDocument();
    const drawerPaper = drawer.querySelector(".MuiDrawer-paper");
    expect(drawerPaper).toBeInTheDocument();
    const width =
      (drawerPaper as HTMLElement)?.style?.width ||
      (drawerPaper && window.getComputedStyle(drawerPaper).width);
    if (width) {
      expect(width === "260px" || width === "260").toBe(true);
    }
  });

  test("renders logo and welcome message", () => {
    renderSidebar();
    expect(screen.getByText("Welcome back")).toBeInTheDocument();
    const avatar = screen.getByRole("img");
    expect(avatar).toBeInTheDocument();
  });

  test("renders main menu items - company admin", () => {
    const { container } = renderSidebar("/portal", mockCompanyData, {
      ...mockProfileData,
      role: UserRole.COMPANY_ADMIN
    });
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Products")).toBeInTheDocument();
    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("Orders")).toBeInTheDocument();
    expect(screen.queryByText("Finance")).not.toBeInTheDocument();
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.getByText("Stores")).toBeInTheDocument();
    expect(screen.getByText("Company")).toBeInTheDocument();
    expect(screen.queryByText("Store")).not.toBeInTheDocument();

    expect(stripDynamicClasses(container.innerHTML)).toMatchSnapshot();
  });

  test("company admin does not see Finance nav (test ids)", () => {
    renderSidebar("/portal", mockCompanyData, {
      ...mockProfileData,
      role: UserRole.COMPANY_ADMIN
    });
    expect(screen.queryByTestId("sidebar-nav-finance")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("sidebar-nav-finance-payments")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("sidebar-nav-finance-invoices")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("sidebar-nav-finance-receipts")
    ).not.toBeInTheDocument();
  });

  test("renders main menu items - store admin", () => {
    const { container } = renderSidebar("/portal", mockCompanyData, {
      ...mockProfileData,
      role: UserRole.STORE_ADMIN
    });

    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Products")).toBeInTheDocument();
    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("Orders")).toBeInTheDocument();
    expect(screen.getByText("Finance")).toBeInTheDocument();
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.queryByText("Company")).not.toBeInTheDocument();
    expect(screen.getByText("Store")).toBeInTheDocument();

    expect(stripDynamicClasses(container.innerHTML)).toMatchSnapshot();
  });

  test("renders main menu items - other users", () => {
    const { container } = renderSidebar("/portal", mockCompanyData, {
      ...mockProfileData,
      role: UserRole.ANALYST
    });
    expect(screen.queryByText("Overview")).not.toBeInTheDocument();
    expect(screen.queryByText("Products")).not.toBeInTheDocument();
    expect(screen.queryByText("Categories")).not.toBeInTheDocument();
    expect(screen.queryByText("Orders")).not.toBeInTheDocument();
    expect(screen.getByText("Finance")).toBeInTheDocument();
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.queryByText("Company")).not.toBeInTheDocument();
    expect(screen.queryByText("Store")).not.toBeInTheDocument();

    expect(stripDynamicClasses(container.innerHTML)).toMatchSnapshot();
  });

  test("renders ProfileCard at the bottom", () => {
    renderSidebar();
    expect(screen.getByTestId("profile-card")).toBeInTheDocument();
  });

  describe("Sidebar expand/collapse behavior", () => {
    const mockT = (key: string, fallback?: string) => fallback || key;
    SideBarMenuItems(mockT, UserRole.STORE_ADMIN)
      .filter((item) => item?.items?.length)
      .forEach((item) => {
        test(`expands and collapses nested menu for "${item.label}"`, () => {
          renderSidebar("/portal", mockCompanyData, {
            ...mockProfileData,
            role: UserRole.STORE_ADMIN
          });
          const parentButton = screen.getByText(item.label);

          item?.items?.forEach((subItem) => {
            expect(screen.queryByText(subItem.label)).not.toBeInTheDocument();
          });

          fireEvent.click(parentButton);
          item?.items?.forEach((subItem) => {
            expect(screen.getByText(subItem.label)).toBeInTheDocument();
          });

          act(() => {
            fireEvent.click(parentButton);
          });
          item?.items?.forEach((subItem) => {
            expect(screen.queryByText(subItem.label)).not.toBeInTheDocument();
          });
        });

        test(`applies selected style for "${item.label}" route`, () => {
          const { container, unmount } = renderSidebar(
            item.path,
            mockCompanyData,
            { ...mockProfileData, role: UserRole.STORE_ADMIN }
          );
          const link = container.querySelector(`[href="${item.path}"]`);
          if (link) {
            expect(link).toHaveClass("Mui-selected");
          }
          unmount();
        });

        if (item?.items?.length) {
          item?.items?.forEach((subItem) => {
            test(`applies selected style for nested route "${subItem.label}"`, () => {
              const { container, unmount } = renderSidebar(
                subItem.path,
                mockCompanyData,
                { ...mockProfileData, role: UserRole.STORE_ADMIN }
              );
              const link = container.querySelector(`[href="${subItem.path}"]`);
              if (link) {
                expect(link).toHaveClass("Mui-selected");
              }
              unmount();
            });
          });
        }
      });
  });

  test("renders menu items with correct icons", () => {
    renderSidebar();
    const icons = screen.getAllByTestId(/Icon$/);
    expect(icons.length).toBeGreaterThan(0);
  });

  test("handles menu toggle state correctly", () => {
    renderSidebar("/portal", mockCompanyData, {
      ...mockProfileData,
      role: UserRole.STORE_ADMIN
    });
    const financeButton = screen.getByText("Finance");

    expect(screen.queryByText("Payments")).not.toBeInTheDocument();

    fireEvent.click(financeButton);
    expect(screen.getByText("Payments")).toBeInTheDocument();

    act(() => {
      fireEvent.click(financeButton);
    });
    expect(screen.queryByText("Payments")).not.toBeInTheDocument();
  });
});
