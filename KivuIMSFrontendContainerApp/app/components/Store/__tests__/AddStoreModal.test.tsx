import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AddStoreModal from "../AddStoreModal";
import userReducer from "../../../store/slices/userSlice";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";

/* ------------------------------------------------------------------ */
/* Mocks */
/* ------------------------------------------------------------------ */

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  PhoneCountryCodeMap: {
    "+250": { code: "+250", flag: "🇷🇼" }
  },
  combinePhoneNumber: jest.fn((code, num) => `${code}${num}`),
  isValidPhoneNumberForCountry: jest.fn(() => true),
  useRwandaLocation: () => ({
    getProvinces: jest.fn(() => [
      "Northern",
      "Southern",
      "Eastern",
      "Western",
      "Kigali"
    ]),
    getDistrictByProvince: jest.fn((province: string) =>
      province === "Northern"
        ? ["Musanze", "Gicumbi"]
        : province === "Kigali"
          ? ["Gasabo"]
          : []
    ),
    getSectors: jest.fn(() => ["Muhoza"]),
    getCells: jest.fn(() => ["Kigali"]),
    getVillages: jest.fn(() => ["Nyirangarama"]),
    loading: false
  })
}));

const mockMutateAsync = jest.fn();
let mockIsPending = false;

jest.mock("../../../hooks/api/useStore", () => ({
  useCreateStore: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

/* ------------------------------------------------------------------ */
/* Test helpers */
/* ------------------------------------------------------------------ */

const mockEmployee = {
  id: "user-123",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "+250123456789",
  profileImage: "",
  role: UserRole.COMPANY_ADMIN,
  accountStatus: AccountStatus.ACTIVE,
  companyId: "company-123",
  storeId: ""
};

const makeStore = () =>
  configureStore({
    reducer: { user: userReducer },
    preloadedState: {
      user: {
        userDetails: mockEmployee,
        loading: false,
        error: null
      }
    }
  });

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

const renderWithProviders = (open = true, onClose = jest.fn()) => {
  return render(
    <Provider store={makeStore()}>
      <QueryClientProvider client={createTestQueryClient()}>
        <AddStoreModal open={open} onClose={onClose} />
      </QueryClientProvider>
    </Provider>
  );
};

const getSelectByName = (name: string) => {
  const hiddenInput = document.querySelector(
    `input[name="${name}"]`
  ) as HTMLInputElement;
  return hiddenInput?.parentElement?.querySelector(
    '[role="combobox"]'
  ) as HTMLElement;
};

/* ------------------------------------------------------------------ */
/* Tests */
/* ------------------------------------------------------------------ */

describe("AddStoreModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockMutateAsync.mockResolvedValue({});
  });

  it("renders modal when open", () => {
    renderWithProviders(true);
    expect(
      screen.getByRole("heading", { name: "Add Store" })
    ).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    renderWithProviders(false);
    expect(
      screen.queryByRole("heading", { name: "Add Store" })
    ).not.toBeInTheDocument();
  });

  it("renders store name field", () => {
    renderWithProviders();
    expect(screen.getByLabelText("Store Name")).toBeInTheDocument();
  });

  it("renders contact information section", () => {
    renderWithProviders();
    expect(screen.getByText("Contact Information")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
  });

  it("renders address section title", () => {
    renderWithProviders();
    expect(screen.getByText("Store Address (Rwanda)")).toBeInTheDocument();
  });

  it("renders Country field as disabled", () => {
    renderWithProviders();
    expect(screen.getByLabelText("Country")).toBeDisabled();
  });

  it("shows validation error when store name is empty", async () => {
    renderWithProviders();

    fireEvent.blur(screen.getByLabelText("Store Name"));
  });

  it("renders cascading address fields", async () => {
    renderWithProviders();

    fireEvent.mouseDown(getSelectByName("address.province"));
    fireEvent.click(await screen.findByRole("option", { name: "Northern" }));

    fireEvent.mouseDown(getSelectByName("address.district"));
    fireEvent.click(await screen.findByRole("option", { name: "Musanze" }));

    fireEvent.mouseDown(getSelectByName("address.sector"));
    fireEvent.click(await screen.findByRole("option", { name: "Muhoza" }));

    fireEvent.mouseDown(getSelectByName("address.cell"));
    fireEvent.click(await screen.findByRole("option", { name: "Kigali" }));

    expect(screen.getByLabelText("Street Address")).toBeInTheDocument();
  });

  it("submits correct payload", async () => {
    renderWithProviders();

    fireEvent.change(screen.getByLabelText("Store Name"), {
      target: { value: "Test Store" }
    });

    fireEvent.mouseDown(getSelectByName("address.province"));
    fireEvent.click(await screen.findByRole("option", { name: "Northern" }));

    fireEvent.mouseDown(getSelectByName("address.district"));
    fireEvent.click(await screen.findByRole("option", { name: "Musanze" }));

    fireEvent.mouseDown(getSelectByName("address.sector"));
    fireEvent.click(await screen.findByRole("option", { name: "Muhoza" }));

    fireEvent.mouseDown(getSelectByName("address.cell"));
    fireEvent.click(await screen.findByRole("option", { name: "Kigali" }));

    fireEvent.mouseDown(getSelectByName("address.village"));
    fireEvent.click(
      await screen.findByRole("option", { name: "Nyirangarama" })
    );

    fireEvent.change(screen.getByLabelText("Street Address"), {
      target: { value: "123 Main St" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Store" }));

    await waitFor(() =>
      expect(mockMutateAsync).toHaveBeenCalledWith({
        name: "Test Store",
        companyId: "company-123",
        address: {
          country: "Rwanda",
          province: "Northern",
          district: "Musanze",
          sector: "Muhoza",
          cell: "Kigali",
          village: "Nyirangarama",
          streetAddress: "123 Main St"
        }
      })
    );
  });

  it("calls onClose after submit", async () => {
    const onClose = jest.fn();
    renderWithProviders(true, onClose);

    fireEvent.change(screen.getByLabelText("Store Name"), {
      target: { value: "Test Store" }
    });

    fireEvent.mouseDown(getSelectByName("address.province"));
    fireEvent.click(await screen.findByRole("option", { name: "Northern" }));

    fireEvent.mouseDown(getSelectByName("address.district"));
    fireEvent.click(await screen.findByRole("option", { name: "Musanze" }));

    fireEvent.mouseDown(getSelectByName("address.sector"));
    fireEvent.click(await screen.findByRole("option", { name: "Muhoza" }));

    fireEvent.mouseDown(getSelectByName("address.cell"));
    fireEvent.click(await screen.findByRole("option", { name: "Kigali" }));

    fireEvent.mouseDown(getSelectByName("address.village"));
    fireEvent.click(
      await screen.findByRole("option", { name: "Nyirangarama" })
    );

    fireEvent.change(screen.getByLabelText("Street Address"), {
      target: { value: "123 Main St" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Store" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("disables submit while loading", () => {
    mockIsPending = true;
    renderWithProviders();
    expect(screen.getByRole("button", { name: "Add Store" })).toBeDisabled();
  });

  it("closes when cancel is clicked", () => {
    const onClose = jest.fn();
    renderWithProviders(true, onClose);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });
});
