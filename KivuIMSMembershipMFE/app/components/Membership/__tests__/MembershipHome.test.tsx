import React from "react";
import { screen } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import { ROUTE_PLANS } from "../../../constants/routes";
import MembershipHome from "../MembershipHome";

const mockNavigate = jest.fn();
const mockMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useSubscription", () => ({
  useGetSubscriptionList: () => ({
    mutateAsync: (...args: unknown[]) => mockMutateAsync(...args),
    isPending: false,
  }),
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  localizedPath: (path: string) => path,
}));

jest.mock("../../common/AnimatedContainer", () => {
  return function AnimatedContainer({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return <div>{children}</div>;
  };
});

describe("MembershipHome", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockMutateAsync.mockReset();
  });

  describe("Rendering", () => {
    it("renders the main heading", () => {
      renderWithProviders(<MembershipHome />);
      expect(
        screen.getByText("Select the best plan for your needs"),
      ).toBeInTheDocument();
    });

    it("renders the description text", () => {
      renderWithProviders(<MembershipHome />);
      expect(
        screen.getByText(
          /To access all features of the system, you need to subscribe to a plan/i,
        ),
      ).toBeInTheDocument();
    });

    it("renders the Get Started button", () => {
      renderWithProviders(<MembershipHome />);
      const button = screen.getByRole("button", { name: /get started/i });
      expect(button).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("Get Started button navigates to plans page when clicked", async () => {
      const user = userEvent.setup();
      mockMutateAsync.mockResolvedValue({
        listSubscriptions: { subscriptionList: [] },
      });
      renderWithProviders(<MembershipHome />);
      const button = screen.getByRole("button", { name: /get started/i });
      await user.click(button);
      expect(mockNavigate).toHaveBeenCalledWith(ROUTE_PLANS);
    });
  });
});
