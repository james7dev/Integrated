// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  KivuI18nContext: jest.requireActual("react").createContext({
    language: "en",
    defaultLang: "en"
  }),
  localizedPath: (p: string) => p,
  PORTAL_PREFIX: "portal",
  PAGE_PORTAL_COMPANY: "company",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import DeleteEmployeeModal from "../DeleteEmployeeModal";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";
import { KivuI18nContext } from "@kivunova/kivufrontendcommon";

const mockMutateAsync = jest.fn();
const mockNavigate = jest.fn();

jest.mock("../../../hooks/api/useEmployee", () => ({
  useDeleteEmployee: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false
  })
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

const mockEmployee = {
  id: "1",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  phone: "1234567890",
  profileImage: "",
  companyId: "COMP-001",
  storeId: "STORE-001",
  role: UserRole.ANALYST,
  accountStatus: AccountStatus.ACTIVE
};

const mockI18nContext = {
  language: "en",
  defaultLang: "en",
  setLanguage: jest.fn(),
  t: (key: string) => key
};

describe("DeleteEmployeeModal", () => {
  const setup = (open = true, onClose = jest.fn()) =>
    render(
      <BrowserRouter>
        <KivuI18nContext.Provider value={mockI18nContext}>
          <DeleteEmployeeModal
            open={open}
            onClose={onClose}
            employee={mockEmployee}
          />
        </KivuI18nContext.Provider>
      </BrowserRouter>
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders correctly", () => {
    setup();
    expect(screen.getByText("Delete Employee")).toBeInTheDocument();
    expect(
      screen.getByText(/Are you sure you want to delete/)
    ).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /No/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Yes, Delete/i })
    ).toBeInTheDocument();
  });

  it("calls onClose when clicking No", () => {
    const onClose = jest.fn();
    setup(true, onClose);

    fireEvent.click(screen.getByRole("button", { name: /No/i }));

    expect(onClose).toHaveBeenCalled();
  });

  it("deletes employee and calls onClose when clicking Yes, Delete", async () => {
    mockMutateAsync.mockResolvedValueOnce({});
    const onClose = jest.fn();
    setup(true, onClose);

    fireEvent.click(screen.getByRole("button", { name: /Yes, Delete/i }));

    await waitFor(() =>
      expect(mockMutateAsync).toHaveBeenCalledWith({ userId: "1" })
    );
    expect(onClose).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalled();
  });

  it("handles delete error", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    mockMutateAsync.mockRejectedValueOnce(new Error("Delete failed"));
    const onClose = jest.fn();
    setup(true, onClose);

    fireEvent.click(screen.getByRole("button", { name: /Yes, Delete/i }));

    await waitFor(() =>
      expect(mockMutateAsync).toHaveBeenCalledWith({ userId: "1" })
    );
    expect(consoleError).toHaveBeenCalledWith(
      "❌ Failed to delete employee:",
      expect.any(Error)
    );
    expect(onClose).not.toHaveBeenCalled();

    consoleError.mockRestore();
  });
});
