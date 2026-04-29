import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import CompanyView from "../CompanyView";
import profileReducer from "../../../store/slices/profileSlice";
import { CompanyData } from "../../Profile/types/profileTypes";

// Mock translation
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({ t: (_: string, def: string) => def }),
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0"
}));

// Mock Material-UI icons
jest.mock("@mui/icons-material", () => ({
  EditOutlined: () => <span>Edit Icon</span>
}));

// Mock CompanyEditForm - properly simulate Modal behavior
jest.mock("../CompanyEditForm", () => {
  const MockCompanyEditForm = (props: {
    open: boolean;
    onClose: () => void;
  }) => {
    if (!props.open) return null;

    return (
      <div role="presentation">
        <div data-testid="company-edit-form">
          <button onClick={props.onClose} aria-label="Close">
            Close Icon
          </button>
          <button onClick={props.onClose}>Close Form</button>
        </div>
      </div>
    );
  };
  MockCompanyEditForm.displayName = "MockCompanyEditForm";
  return MockCompanyEditForm;
});

// Mock NoCompanyDetailFound
jest.mock("../NoCompanyDetailFound", () => {
  const MockNoCompanyDetailFound = () => (
    <div data-testid="no-company-detail">No Company Details Found</div>
  );
  MockNoCompanyDetailFound.displayName = "MockNoCompanyDetailFound";
  return MockNoCompanyDetailFound;
});

// Mock CommonLoader
jest.mock("../../common/CommonLoader/CommonLoader", () => {
  const MockCommonLoader = ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="common-loader">{loadingMessage}</div>
  );
  MockCommonLoader.displayName = "MockCommonLoader";
  return MockCommonLoader;
});

// Mock useGetCompanyDetails hook
const mockGetCompanyDetails = jest.fn();

jest.mock("../../../hooks/api/useCompany", () => ({
  useGetCompanyDetails: jest.fn()
}));

// Import the mocked module to get a reference to the mock
import * as useCompanyModule from "../../../hooks/api/useCompany";

// Set up the default mock implementation
beforeAll(() => {
  (useCompanyModule.useGetCompanyDetails as jest.Mock).mockReturnValue({
    mutate: mockGetCompanyDetails,
    isPending: false,
    isError: false
  });
});

// Helper: create test store with optional companyData
const makeStore = (companyData?: CompanyData) =>
  configureStore({
    reducer: { profile: profileReducer },
    preloadedState: {
      profile: {
        companyData,
        userData: null,
        loading: false,
        error: null
      }
    }
  });

// Mock company data
const mockCompany: CompanyData = {
  id: "company-123",
  name: "Kivunova Ltd",
  businessType: "Technology",
  currencyCode: "RWF",
  registrationNumber: "REG-123",
  description: "Leading software company",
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

describe("CompanyView", () => {
  beforeEach(() => {
    // Clear mock calls before each test
    mockGetCompanyDetails.mockClear();

    // Reset to default mock implementation
    (useCompanyModule.useGetCompanyDetails as jest.Mock).mockReturnValue({
      mutate: mockGetCompanyDetails,
      isPending: false,
      isError: false
    });
  });

  it("renders NoCompanyDetailFound when companyData is missing", () => {
    const store = makeStore(undefined);
    render(
      <Provider store={store}>
        <CompanyView />
      </Provider>
    );

    expect(screen.getByTestId("no-company-detail")).toBeInTheDocument();
  });

  it("renders all company fields correctly", () => {
    const store = makeStore(mockCompany);
    render(
      <Provider store={store}>
        <CompanyView />
      </Provider>
    );

    // Header
    expect(screen.getByText("Company Information")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /edit company/i })
    ).toBeInTheDocument();

    // Company Details Section
    expect(screen.getByText("Company Details")).toBeInTheDocument();
    expect(screen.getByText("Kivunova Ltd")).toBeInTheDocument();
    expect(screen.getByText("Technology")).toBeInTheDocument();
    expect(screen.getByText("RWF")).toBeInTheDocument();
    expect(screen.getByText("REG-123")).toBeInTheDocument();

    // Company Address Section
    expect(screen.getByText("Company Address")).toBeInTheDocument();
    expect(screen.getByText("Rwanda")).toBeInTheDocument();
    expect(screen.getByText("Northern")).toBeInTheDocument();
    expect(screen.getByText("Musanze")).toBeInTheDocument();
    expect(screen.getByText("Muhoza")).toBeInTheDocument();
    expect(screen.getByText("Kigali")).toBeInTheDocument();
    expect(screen.getByText("Nyirangarama")).toBeInTheDocument();
    expect(screen.getByText("Main Street 12")).toBeInTheDocument();

    // Description
    expect(screen.getByText("Leading software company")).toBeInTheDocument();
  });

  it("displays N/A for missing optional fields", () => {
    const incompleteCompany: CompanyData = {
      id: "company-456",
      name: "Test Company",
      businessType: "",
      currencyCode: "RWF",
      registrationNumber: "",
      description: "",
      address: {
        country: "Rwanda",
        province: "",
        district: "",
        sector: "",
        cell: "",
        village: "",
        streetAddress: ""
      }
    };

    const store = makeStore(incompleteCompany);
    render(
      <Provider store={store}>
        <CompanyView />
      </Provider>
    );

    expect(screen.getByText("Test Company")).toBeInTheDocument();
    // Should have multiple N/A values for empty fields
    const naElements = screen.getAllByText("N/A");
    expect(naElements.length).toBeGreaterThan(0);
  });

  it("opens modal when clicking Edit Company button", async () => {
    const store = makeStore(mockCompany);
    render(
      <Provider store={store}>
        <CompanyView />
      </Provider>
    );

    // Modal should not be visible initially
    expect(screen.queryByTestId("company-edit-form")).not.toBeInTheDocument();

    const editBtn = screen.getByRole("button", { name: /edit company/i });
    fireEvent.click(editBtn);

    // Modal should now be visible
    const editForm = await screen.findByTestId("company-edit-form");
    expect(editForm).toBeInTheDocument();
  });

  it("closes modal when clicking the close icon button", async () => {
    const store = makeStore(mockCompany);
    render(
      <Provider store={store}>
        <CompanyView />
      </Provider>
    );

    // Open modal
    const editBtn = screen.getByRole("button", { name: /edit company/i });
    fireEvent.click(editBtn);

    // Wait for modal to appear
    const editForm = await screen.findByTestId("company-edit-form");
    expect(editForm).toBeInTheDocument();

    // Find and click the close icon button
    const closeIconButton = screen.getByRole("button", { name: "Close" });
    fireEvent.click(closeIconButton);

    // Modal should close
    await waitFor(
      () => {
        expect(
          screen.queryByTestId("company-edit-form")
        ).not.toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it("closes modal when CompanyEditForm calls onClose", async () => {
    const store = makeStore(mockCompany);
    render(
      <Provider store={store}>
        <CompanyView />
      </Provider>
    );

    // Open modal
    const editBtn = screen.getByRole("button", { name: /edit company/i });
    fireEvent.click(editBtn);

    // Wait for modal to appear
    const editForm = await screen.findByTestId("company-edit-form");
    expect(editForm).toBeInTheDocument();

    // Click the "Close Form" button from the mocked CompanyEditForm
    const closeFormBtn = screen.getByText("Close Form");
    fireEvent.click(closeFormBtn);

    // Modal should close - use waitFor with explicit timeout
    await waitFor(
      () => {
        expect(
          screen.queryByTestId("company-edit-form")
        ).not.toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it("calls getCompanyDetails on component mount", () => {
    const store = makeStore(mockCompany);
    render(
      <Provider store={store}>
        <CompanyView />
      </Provider>
    );

    expect(mockGetCompanyDetails).toHaveBeenCalledTimes(1);
  });

  it("shows loading state when isPending is true", () => {
    // Mock isPending as true for this test
    (useCompanyModule.useGetCompanyDetails as jest.Mock).mockReturnValue({
      mutate: mockGetCompanyDetails,
      isPending: true,
      isError: false
    });

    const store = makeStore(mockCompany);
    render(
      <Provider store={store}>
        <CompanyView />
      </Provider>
    );

    expect(screen.getByTestId("common-loader")).toBeInTheDocument();
    expect(screen.getByText("Fetching company detail...")).toBeInTheDocument();
  });
});
