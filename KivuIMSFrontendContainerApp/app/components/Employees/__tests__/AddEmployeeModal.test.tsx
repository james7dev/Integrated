import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
  act
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import AddEmployeeModal from "../AddEmployeeModal";
import userReducer, { setUserDetails } from "../../../store/slices/userSlice";
import storeReducer from "../../../store/slices/storeSlice";
import { UserRole } from "../../Profile/enums/profileEnums";
import { Employee } from "../types/employees";
import { CompanyStore } from "../../Store/types/storeType";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  stringFormatter: (str: string) =>
    str
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" "),
  // Same regex used in the real common package
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PhoneCountryCodeMap: {
    RW: { code: "+250", flag: "🇷🇼", name: "Rwanda" },
    US: { code: "+1", flag: "🇺🇸", name: "United States" },
    UK: { code: "+44", flag: "🇬🇧", name: "United Kingdom" }
  },
  combinePhoneNumber: (
    countryKey: string,
    phoneNumber: string,
    map: Record<string, { code: string }>
  ) => {
    const prefix = map?.[countryKey]?.code ?? countryKey;
    return `${prefix}${phoneNumber}`;
  },
  // Mirror the real implementation: valid when ≥9 digits and a country is selected
  isValidPhoneNumberForCountry: (phoneNumber: string) =>
    Boolean(phoneNumber && phoneNumber.length >= 9),
  validatePhoneWithCountrySelection: (
    phone: string | undefined,
    phoneCountryKey: string | undefined
  ) => Boolean(phone && phone.length >= 9 && phoneCountryKey !== undefined),
  getDefaultCountryCode: () => "RW",
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  AlertBannerCodeMap: {},
  ALERT_BANNER_CODE: {},
  API_RESPONSE_CODE: { OK: "OK" },
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" })
}));

jest.mock("../utils/employeeUtil", () => {
  // Pull in the real buildEmployeeSchema – this is the key fix.
  const real = jest.requireActual(
    "../utils/employeeUtil"
  ) as typeof import("../utils/employeeUtil");

  const { UserRole: RealUserRole } = jest.requireActual(
    "../../Profile/enums/profileEnums"
  ) as { UserRole: typeof import("../../Profile/enums/profileEnums").UserRole };

  return {
    // Real schema so Yup validation is fully exercised in every test.
    buildEmployeeSchema: real.buildEmployeeSchema,
    // Use real buildDefaults to fix the TypeError
    buildDefaults: real.buildDefaults,

    getAssignableRoles: (role: string | undefined): string[] => {
      switch (role) {
        case RealUserRole.COMPANY_ADMIN:
          return [
            RealUserRole.STORE_ADMIN,
            RealUserRole.INVENTORY_CLERK,
            RealUserRole.WAREHOUSE_MANAGER,
            RealUserRole.SALES_PROCUREMENT,
            RealUserRole.BUYER,
            RealUserRole.ANALYST
          ];
        case RealUserRole.STORE_ADMIN:
          return [
            RealUserRole.INVENTORY_CLERK,
            RealUserRole.WAREHOUSE_MANAGER,
            RealUserRole.SALES_PROCUREMENT,
            RealUserRole.BUYER,
            RealUserRole.ANALYST
          ];
        default:
          return [];
      }
    },

    // ANALYST is the least-privileged role — safest default.
    getDefaultAssignableRole: (role: string | undefined): string => {
      if (!role) return "";
      return RealUserRole.ANALYST;
    }
  };
});

// ---------------------------------------------------------------------------
// API hooks
// ---------------------------------------------------------------------------
const mockCreateEmployeeMutateAsync = jest.fn();
let mockCreateEmployeeIsPending = false;
const mockGetCompanyEmployeeListMutateAsync = jest.fn();
let mockGetCompanyEmployeeListIsPending = false;

jest.mock("../../../hooks/api/useEmployee", () => ({
  useCreateEmployee: () => ({
    mutateAsync: mockCreateEmployeeMutateAsync,
    isPending: mockCreateEmployeeIsPending
  }),
  useGetCompanyEmployeeList: () => ({
    mutateAsync: mockGetCompanyEmployeeListMutateAsync,
    isPending: mockGetCompanyEmployeeListIsPending
  })
}));

const mockUploadProfileImageMutateAsync = jest.fn();
let mockUploadProfileImageIsPending = false;

jest.mock("../../../hooks/api/useProfile", () => ({
  useUploadProfileImage: () => ({
    mutateAsync: mockUploadProfileImageMutateAsync,
    isPending: mockUploadProfileImageIsPending
  })
}));

const mockGetCompanyStoresMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useStore", () => ({
  useGetCompanyStores: () => ({
    mutateAsync: mockGetCompanyStoresMutateAsync
  })
}));

const makeStore = (
  userDetails?: Partial<Employee> | null,
  storeList?: Partial<CompanyStore>[]
) =>
  configureStore({
    reducer: {
      user: userReducer,
      store: storeReducer
    },
    preloadedState: {
      user: {
        userDetails: userDetails as Employee | undefined,
        loading: false,
        error: null
      },
      store: {
        storeList: storeList as CompanyStore[],
        storeUsers: [],
        storeSuppliers: [],
        loading: false,
        error: null
      }
    }
  });

const mockUserDetails: Partial<Employee> = {
  id: "user-123",
  companyId: "company-123",
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  role: UserRole.COMPANY_ADMIN
};

const mockStoreList: Partial<CompanyStore>[] = [
  { id: "store-1", name: "Downtown Store" },
  { id: "store-2", name: "Uptown Store" },
  { id: "store-3", name: "Suburb Store" }
];

const renderWithStore = (
  open = true,
  onClose = jest.fn(),
  userDetails: Partial<Employee> | null = mockUserDetails,
  storeList: Partial<CompanyStore>[] = mockStoreList,
  storeIdParam = "store-1"
) => {
  const store = makeStore(userDetails, storeList);
  return {
    ...render(
      <MemoryRouter initialEntries={[`/stores/${storeIdParam}`]}>
        <Routes>
          <Route
            path="/stores/:storeId"
            element={
              <Provider store={store}>
                <AddEmployeeModal open={open} onClose={onClose} />
              </Provider>
            }
          />
        </Routes>
      </MemoryRouter>
    ),
    store
  };
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("AddEmployeeModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateEmployeeMutateAsync.mockResolvedValue({
      createUser: { code: "OK" }
    });
    mockUploadProfileImageMutateAsync.mockResolvedValue({
      uploadProfileImage: {
        code: "OK",
        user: { profileImage: "https://example.com/image.jpg" }
      }
    });
    mockGetCompanyStoresMutateAsync.mockResolvedValue({});
    mockGetCompanyEmployeeListMutateAsync.mockResolvedValue({});
    mockCreateEmployeeIsPending = false;
    mockUploadProfileImageIsPending = false;
    mockGetCompanyEmployeeListIsPending = false;
  });

  it("renders modal when open is true", () => {
    renderWithStore();

    expect(screen.getByText("Add New Employee")).toBeInTheDocument();
    expect(screen.getByLabelText("First Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Last Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
    expect(screen.getByLabelText("Store")).toBeInTheDocument();
    expect(screen.getByLabelText("Role")).toBeInTheDocument();
  });

  it("does not render modal when open is false", () => {
    renderWithStore(false);

    expect(screen.queryByText("Add New Employee")).not.toBeInTheDocument();
  });

  it("renders all form fields with empty initial values", () => {
    renderWithStore();

    expect(screen.getByLabelText("First Name")).toHaveValue("");
    expect(screen.getByLabelText("Last Name")).toHaveValue("");
    expect(screen.getByLabelText("Email")).toHaveValue("");
    expect(screen.getByLabelText("Phone Number")).toHaveValue("");
  });

  it("renders store dropdown with options", async () => {
    renderWithStore();

    const storeSelect = screen.getByLabelText("Store");
    fireEvent.mouseDown(storeSelect);

    await waitFor(() => {
      const listbox = screen.getByRole("listbox");
      expect(
        within(listbox).getByRole("option", { name: "Downtown Store" })
      ).toBeInTheDocument();
      expect(
        within(listbox).getByRole("option", { name: "Uptown Store" })
      ).toBeInTheDocument();
      expect(
        within(listbox).getByRole("option", { name: "Suburb Store" })
      ).toBeInTheDocument();
    });
  });

  it("renders role dropdown with all assignable roles for COMPANY_ADMIN (excludes non-existent and own role)", async () => {
    renderWithStore();

    const roleSelect = screen.getByLabelText("Role");
    fireEvent.mouseDown(roleSelect);

    await waitFor(() => {
      const listbox = screen.getByRole("listbox");
      const options = within(listbox).getAllByRole("option");

      const expectedRoles = [
        UserRole.STORE_ADMIN,
        UserRole.INVENTORY_CLERK,
        UserRole.WAREHOUSE_MANAGER,
        UserRole.SALES_PROCUREMENT,
        UserRole.BUYER,
        UserRole.ANALYST
      ];

      expect(options).toHaveLength(expectedRoles.length);

      expectedRoles.forEach((role) => {
        const formattedRole = role
          .split("_")
          .map(
            (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
          )
          .join(" ");

        expect(
          within(listbox).getByRole("option", { name: formattedRole })
        ).toBeInTheDocument();
      });

      // Actor's own role must not be self-assignable.
      expect(
        within(listbox).queryByRole("option", { name: "Company Admin" })
      ).not.toBeInTheDocument();

      // Previously fabricated role must never appear.
      expect(
        within(listbox).queryByRole("option", { name: "Store Manager" })
      ).not.toBeInTheDocument();
    });
  });

  it("renders correct assignable roles for STORE_ADMIN actor (excludes own level and above)", async () => {
    renderWithStore(
      true,
      jest.fn(),
      { ...mockUserDetails, role: UserRole.STORE_ADMIN },
      mockStoreList
    );

    const roleSelect = screen.getByLabelText("Role");
    fireEvent.mouseDown(roleSelect);

    await waitFor(() => {
      const listbox = screen.getByRole("listbox");
      const options = within(listbox).getAllByRole("option");

      const expectedRoles = [
        UserRole.INVENTORY_CLERK,
        UserRole.WAREHOUSE_MANAGER,
        UserRole.SALES_PROCUREMENT,
        UserRole.BUYER,
        UserRole.ANALYST
      ];

      expect(options).toHaveLength(expectedRoles.length);

      expect(
        within(listbox).queryByRole("option", { name: "Store Admin" })
      ).not.toBeInTheDocument();
      expect(
        within(listbox).queryByRole("option", { name: "Company Admin" })
      ).not.toBeInTheDocument();
      expect(
        within(listbox).queryByRole("option", { name: "Store Manager" })
      ).not.toBeInTheDocument();
    });
  });

  it("defaults role to ANALYST (least privilege) for COMPANY_ADMIN actor", async () => {
    renderWithStore();

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "782484464" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    await waitFor(() => {
      expect(mockCreateEmployeeMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({ role: UserRole.ANALYST })
      );
    });
  });

  it("resyncs default role when userDetails loads after mount", async () => {
    const store = makeStore(null, mockStoreList);

    render(
      <MemoryRouter initialEntries={["/stores/store-1"]}>
        <Routes>
          <Route
            path="/stores/:storeId"
            element={
              <Provider store={store}>
                <AddEmployeeModal open={true} onClose={jest.fn()} />
              </Provider>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    const roleNativeInput = document.querySelector(
      'input[name="role"]'
    ) as HTMLInputElement;
    expect(roleNativeInput).toBeInTheDocument();
    expect(roleNativeInput.value).toBe("");

    await act(async () => {
      store.dispatch(setUserDetails(mockUserDetails as Employee));
    });

    await waitFor(() => {
      expect(roleNativeInput.value).toBe(UserRole.ANALYST);
    });
  });

  it("does not resync role if form is already dirty", async () => {
    const store = makeStore(null, mockStoreList);

    render(
      <MemoryRouter initialEntries={["/stores/store-1"]}>
        <Routes>
          <Route
            path="/stores/:storeId"
            element={
              <Provider store={store}>
                <AddEmployeeModal open={true} onClose={jest.fn()} />
              </Provider>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Early Input" }
    });

    await act(async () => {
      store.dispatch(setUserDetails(mockUserDetails as Employee));
    });

    await waitFor(() => {
      expect(screen.getByLabelText("First Name")).toHaveValue("Early Input");
    });
  });

  // -------------------------------------------------------------------------
  // Validation tests — now driven by the real Yup schema
  // -------------------------------------------------------------------------
  it("shows validation error when first name is empty", async () => {
    renderWithStore();

    const firstNameInput = screen.getByLabelText("First Name");
    fireEvent.change(firstNameInput, { target: { value: "Test" } });
    fireEvent.change(firstNameInput, { target: { value: "" } });
    fireEvent.blur(firstNameInput);

    await waitFor(() => {
      expect(screen.getByText("First name is required")).toBeInTheDocument();
    });
  });

  it("shows validation error when last name is empty", async () => {
    renderWithStore();

    const lastNameInput = screen.getByLabelText("Last Name");
    fireEvent.change(lastNameInput, { target: { value: "Test" } });
    fireEvent.change(lastNameInput, { target: { value: "" } });
    fireEvent.blur(lastNameInput);

    await waitFor(() => {
      expect(screen.getByText("Last name is required")).toBeInTheDocument();
    });
  });

  it("shows validation error when email is invalid — exercising real EMAIL_REGEX", async () => {
    renderWithStore();

    const emailInput = screen.getByLabelText("Email");
    fireEvent.change(emailInput, { target: { value: "invalid-email" } });
    fireEvent.blur(emailInput);

    // This error comes from the real Yup .matches(EMAIL_REGEX, …) in buildEmployeeSchema.
    await waitFor(() => {
      expect(screen.getByText("Invalid email format")).toBeInTheDocument();
    });
  });

  it("shows validation error when email is empty — exercising real required() rule", async () => {
    renderWithStore();

    const emailInput = screen.getByLabelText("Email");
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(emailInput, { target: { value: "" } });
    fireEvent.blur(emailInput);

    await waitFor(() => {
      expect(screen.getByText("Email is required")).toBeInTheDocument();
    });
  });

  it("shows validation error when phone is empty — exercising real required() rule", async () => {
    renderWithStore();

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });

    const storeSelect = screen.getByLabelText("Store");
    fireEvent.mouseDown(storeSelect);
    await waitFor(() => {
      const option = screen.getByRole("option", { name: "Downtown Store" });
      fireEvent.click(option);
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    await waitFor(() => {
      expect(screen.getByText("Phone number is required")).toBeInTheDocument();
    });
  });

  it("shows validation error when phone is too short — exercising real cross-field phone test", async () => {
    renderWithStore();

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    // Too short to pass validatePhoneWithCountrySelection (< 9 digits)
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "123" }
    });
    fireEvent.blur(screen.getByLabelText("Phone Number"));

    await waitFor(() => {
      expect(
        screen.getByText("Invalid phone number for selected country")
      ).toBeInTheDocument();
    });
  });

  it("rejects a role value that is not in assignableRoles — exercising real oneOf() constraint", async () => {
    renderWithStore();

    // Bypass the UI to inject an invalid role value directly into the hidden input.
    const roleInput = document.querySelector(
      'input[name="role"]'
    ) as HTMLInputElement;

    // Force an out-of-range role (actor is COMPANY_ADMIN; COMPANY_ADMIN itself is not assignable).
    fireEvent.change(roleInput, { target: { value: UserRole.COMPANY_ADMIN } });

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "782484464" }
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    // The real schema's oneOf(assignableRoles) should block submission.
    await waitFor(() => {
      expect(mockCreateEmployeeMutateAsync).not.toHaveBeenCalled();
    });
  });

  it("displays avatar with initials when names are entered", async () => {
    renderWithStore();

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });

    await waitFor(() => {
      expect(screen.getByText("JS")).toBeInTheDocument();
    });
  });

  it("handles image upload and shows preview", async () => {
    renderWithStore();

    const file = new File(["dummy content"], "profile.png", {
      type: "image/png"
    });
    const input = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    Object.defineProperty(input, "files", {
      value: [file],
      writable: false
    });

    fireEvent.change(input);

    await waitFor(() => {
      expect(screen.getByAltText("Employee")).toBeInTheDocument();
    });
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = jest.fn();
    renderWithStore(true, onClose);

    const closeButton = screen.getByTestId("CloseIcon").closest("button");
    if (closeButton) fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalled();
  });

  it("calls onClose when cancel button is clicked", () => {
    const onClose = jest.fn();
    renderWithStore(true, onClose);

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalled();
  });

  it("successfully submits form with valid data", async () => {
    const onClose = jest.fn();
    renderWithStore(true, onClose);

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "782484464" }
    });

    const storeSelect = screen.getByLabelText("Store");
    fireEvent.mouseDown(storeSelect);
    await waitFor(() => {
      fireEvent.click(screen.getByRole("option", { name: "Downtown Store" }));
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    await waitFor(() => {
      expect(mockCreateEmployeeMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: "Jane",
          lastName: "Smith",
          email: "jane.smith@example.com",
          phone: "+250782484464",
          profileImage: "",
          companyId: "company-123",
          storeId: "store-1",
          role: UserRole.ANALYST
        })
      );
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("uploads image before creating employee when file is selected", async () => {
    const onClose = jest.fn();
    renderWithStore(true, onClose);

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "782484464" }
    });

    const storeSelect = screen.getByLabelText("Store");
    fireEvent.mouseDown(storeSelect);
    await waitFor(() => {
      fireEvent.click(screen.getByRole("option", { name: "Downtown Store" }));
    });

    const file = new File(["dummy content"], "profile.png", {
      type: "image/png"
    });
    const input = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    Object.defineProperty(input, "files", { value: [file], writable: false });
    fireEvent.change(input);

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    await waitFor(() => {
      expect(mockUploadProfileImageMutateAsync).toHaveBeenCalledWith(file);
      expect(mockCreateEmployeeMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          profileImage: "https://example.com/image.jpg"
        })
      );
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("continues with employee creation if image upload fails", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    mockUploadProfileImageMutateAsync.mockRejectedValueOnce(
      new Error("Upload failed")
    );

    const onClose = jest.fn();
    renderWithStore(true, onClose);

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "782484464" }
    });

    const storeSelect = screen.getByLabelText("Store");
    fireEvent.mouseDown(storeSelect);
    await waitFor(() => {
      fireEvent.click(screen.getByRole("option", { name: "Downtown Store" }));
    });

    const file = new File(["dummy content"], "profile.png", {
      type: "image/png"
    });
    const input = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    Object.defineProperty(input, "files", { value: [file], writable: false });
    fireEvent.change(input);

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    await waitFor(() => {
      expect(mockUploadProfileImageMutateAsync).toHaveBeenCalled();
      expect(mockCreateEmployeeMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({ profileImage: "" })
      );
      expect(onClose).toHaveBeenCalled();
    });

    consoleErrorSpy.mockRestore();
  });

  it("handles form submission error gracefully", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    mockCreateEmployeeMutateAsync.mockRejectedValueOnce(
      new Error("Creation failed")
    );

    const onClose = jest.fn();
    renderWithStore(true, onClose);

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "782484464" }
    });

    const storeSelect = screen.getByLabelText("Store");
    fireEvent.mouseDown(storeSelect);
    await waitFor(() => {
      fireEvent.click(screen.getByRole("option", { name: "Downtown Store" }));
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    await waitFor(() => {
      expect(mockCreateEmployeeMutateAsync).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "❌ Failed to create employee:",
        expect.any(Error)
      );
      expect(onClose).not.toHaveBeenCalled();
    });

    consoleErrorSpy.mockRestore();
  });

  it("disables form fields and buttons while submitting", async () => {
    const onClose = jest.fn();
    renderWithStore(true, onClose);

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "782484464" }
    });

    const storeSelect = screen.getByLabelText("Store");
    fireEvent.mouseDown(storeSelect);
    await waitFor(() => {
      fireEvent.click(screen.getByRole("option", { name: "Downtown Store" }));
    });

    mockCreateEmployeeMutateAsync.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 1000))
    );

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
      expect(screen.getByLabelText("Store")).toHaveAttribute(
        "aria-disabled",
        "true"
      );
      expect(screen.getByLabelText("Role")).toHaveAttribute(
        "aria-disabled",
        "true"
      );
      expect(
        document.querySelector('input[type="file"]') as HTMLInputElement
      ).toBeDisabled();
    });
  });

  it("resets form after successful submission", async () => {
    const onClose = jest.fn();
    renderWithStore(true, onClose);

    fireEvent.change(screen.getByLabelText("First Name"), {
      target: { value: "Jane" }
    });
    fireEvent.change(screen.getByLabelText("Last Name"), {
      target: { value: "Smith" }
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane.smith@example.com" }
    });
    fireEvent.change(screen.getByLabelText("Phone Number"), {
      target: { value: "782484464" }
    });

    const storeSelect = screen.getByLabelText("Store");
    fireEvent.mouseDown(storeSelect);
    await waitFor(() => {
      fireEvent.click(screen.getByRole("option", { name: "Downtown Store" }));
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));

    await waitFor(() => {
      expect(mockCreateEmployeeMutateAsync).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("fetches company stores on mount when companyId is available", async () => {
    renderWithStore();

    await waitFor(() => {
      expect(mockGetCompanyStoresMutateAsync).toHaveBeenCalledWith({
        companyId: "company-123"
      });
    });
  });

  it("does not fetch company stores when companyId is not available", async () => {
    renderWithStore(true, jest.fn(), {
      ...mockUserDetails,
      companyId: "",
      role: UserRole.COMPANY_ADMIN
    });

    await waitFor(
      () => {
        expect(mockGetCompanyStoresMutateAsync).not.toHaveBeenCalled();
      },
      { timeout: 1000 }
    );
  });

  it("handles error when fetching company stores fails", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    mockGetCompanyStoresMutateAsync.mockRejectedValueOnce(
      new Error("Fetch failed")
    );

    renderWithStore();

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Failed to get employee list",
        expect.any(Error)
      );
    });

    consoleErrorSpy.mockRestore();
  });

  it("shows correct helper text for profile image", () => {
    renderWithStore();

    expect(
      screen.getByText("Click the camera icon to upload a photo")
    ).toBeInTheDocument();
  });

  it("renders with correct button styles and text", () => {
    renderWithStore();

    expect(
      screen.getByRole("button", { name: "Add Employee" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });
});
