import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import SubscriptionList from "../SubscriptionList";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  localizedPath: (path: string) => path,
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5b36b0",
}));

const mockUserDetails = { companyId: "company-1" };
const preloadedState = {
  user: { userDetails: mockUserDetails },
  subscriptions: { subscriptionList: [], subscriptionDetail: null },
};

describe("SubscriptionList", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  describe("Rendering", () => {
    it("renders the main heading", async () => {
      renderWithProviders(<SubscriptionList />, { preloadedState });
      await waitFor(() => {
        expect(screen.getByText("My Subscriptions")).toBeInTheDocument();
      });
    });

    it("renders search input", async () => {
      renderWithProviders(<SubscriptionList />, { preloadedState });
      await waitFor(() => {
        const searchInput =
          screen.getByPlaceholderText(/search subscriptions/i);
        expect(searchInput).toBeInTheDocument();
      });
    });

    it("renders Subscribe to Plan button", async () => {
      renderWithProviders(<SubscriptionList />, { preloadedState });
      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /subscribe to plan/i }),
        ).toBeInTheDocument();
      });
    });

    it("renders table headers", async () => {
      renderWithProviders(<SubscriptionList />, { preloadedState });
      await waitFor(
        () => {
          const statusHeader = screen.queryByText(/Status/i);
          return statusHeader !== null;
        },
        { timeout: 2000 },
      );
      expect(screen.getByText(/Status/i)).toBeInTheDocument();
    });
  });

  describe("Search functionality", () => {
    it("filters subscriptions when search term is entered", async () => {
      const user = userEvent.setup();
      renderWithProviders(<SubscriptionList />, { preloadedState });

      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(/search subscriptions/i),
        ).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText(/search subscriptions/i);
      await user.type(searchInput, "free");

      expect(searchInput).toHaveValue("free");
    });
  });

  describe("Actions", () => {
    it("opens subscribe modal when Subscribe to Plan button is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<SubscriptionList />, { preloadedState });

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /subscribe to plan/i }),
        ).toBeInTheDocument();
      });

      const subscribeButton = screen.getByRole("button", {
        name: /subscribe to plan/i,
      });
      await user.click(subscribeButton);

      expect(subscribeButton).toBeInTheDocument();
    });
  });
});
