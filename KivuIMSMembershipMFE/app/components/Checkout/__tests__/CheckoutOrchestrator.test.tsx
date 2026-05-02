import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import {
  AlertBannerProvider,
  KivunovaI18nProvider,
} from "@kivunova/kivufrontendcommon";
import "@testing-library/jest-dom";
import CheckoutOrchestrator from "../CheckoutOrchestrator";

const mockStartCheckout = jest.fn();
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("../../../hooks/useIremboSubscriptionPaymentFlow", () => ({
  useIremboSubscriptionPaymentFlow: () => ({
    startCheckout: mockStartCheckout,
    isRunning: true,
  }),
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (_k: string, fallback: string) => fallback,
  }),
  localizedPath: (path: string) => path,
}));

const theme = createTheme();

function renderAtCheckout(path: string) {
  return render(
    <KivunovaI18nProvider>
      <AlertBannerProvider>
        <ThemeProvider theme={theme}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route
                path="checkout/:subscriptionId"
                element={<CheckoutOrchestrator />}
              />
            </Routes>
          </MemoryRouter>
        </ThemeProvider>
      </AlertBannerProvider>
    </KivunovaI18nProvider>,
  );
}

describe("CheckoutOrchestrator", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStartCheckout.mockResolvedValue(true);
  });

  it("starts checkout for the subscription in the URL", async () => {
    renderAtCheckout("/checkout/sub-xyz");
    await waitFor(() => {
      expect(mockStartCheckout).toHaveBeenCalledWith("sub-xyz");
    });
  });

  it("shows opening payment message while running", () => {
    renderAtCheckout("/checkout/sub-xyz");
    expect(screen.getByText("Opening payment…")).toBeInTheDocument();
  });

  it("redirects to subscriptions when checkout fails", async () => {
    mockStartCheckout.mockResolvedValueOnce(false);
    renderAtCheckout("/checkout/sub-fail");
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/membership/subscriptions", {
        replace: true,
      });
    });
  });
});
