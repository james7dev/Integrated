import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import UpdateEmployeeModal from "../EditEmployeeModal";
import { Employee } from "../types/employees";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";

// ---------------------------------------------------------------------------
// Mock @kivunova/kivufrontendcommon
// ---------------------------------------------------------------------------
jest.mock("@kivunova/kivufrontendcommon", () => {
  const React = jest.requireActual("react");
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    ALERT_BANNER_CODE: {
      INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
      SUCCESS: "SUCCESS"
    },
    ALERT_BANNER_CODE_SEVERITY: {
      ERROR: "error",
      SUCCESS: "success",
      WARNING: "warning",
      INFO: "info"
    },
    // Add INTERNAL_SERVER_ERROR so tests can reference it via API_RESPONSE_CODE
    API_RESPONSE_CODE: {
      OK: "OK",
      UPDATED: "UPDATED",
      ERROR: "ERROR",
      INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR"
    },
    AlertBannerContext: React.createContext({
      alert: undefined,
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    }),
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

// ---------------------------------------------------------------------------
// Mock hooks
// ---------------------------------------------------------------------------
const mockUpdateEmployee = jest.fn();
const mockUploadProfileImage = jest.fn();
let mockUpdatePending = false;
let mockUploadPending = false;

jest.mock("../../../hooks/api/useEmployee", () => ({
  useUpdateEmployee: () => ({
    mutateAsync: mockUpdateEmployee,
    isPending: mockUpdatePending
  })
}));

jest.mock("../../../hooks/api/useProfile", () => ({
  useUploadProfileImage: () => ({
    mutateAsync: mockUploadProfileImage,
    isPending: mockUploadPending
  })
}));

// ---------------------------------------------------------------------------
// Mock employee data
// ---------------------------------------------------------------------------
const mockEmployee: Employee = {
  id: "emp-123",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "+250788123456",
  profileImage: "https://example.com/avatar.jpg",
  role: UserRole.INVENTORY_CLERK,
  accountStatus: AccountStatus.ACTIVE,
  companyId: "company-123",
  storeId: "store-123"
};

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------
describe("UpdateEmployeeModal", () => {
  const mockSetAlert = jest.fn();
  const mockResetAlert = jest.fn();
  const mockOnClose = jest.fn();
  const mockHandleSuccess = jest.fn();

  const renderModal = (
    employee = mockEmployee,
    open = true,
    onClose = mockOnClose,
    handleSuccess = mockHandleSuccess
  ) => {
    return render(
      <AlertBannerContext.Provider
        value={{
          alert: undefined,
          setAlert: mockSetAlert,
          resetAlert: mockResetAlert
        }}
      >
        <UpdateEmployeeModal
          open={open}
          onClose={onClose}
          employee={employee}
          handleSuccess={handleSuccess}
        />
      </AlertBannerContext.Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Default success response — component calls options.onSuccess with this
    mockUpdateEmployee.mockImplementation((variables, options) => {
      const response = { updateUser: { code: API_RESPONSE_CODE.OK } };
      if (options?.onSuccess) {
        options.onSuccess(response);
      }
      return Promise.resolve(response);
    });

    // uploadProfileImage returns the shape the component actually reads:
    // uploadResult.uploadProfileImage?.user?.profileImage
    mockUploadProfileImage.mockResolvedValue({
      uploadProfileImage: {
        code: API_RESPONSE_CODE.OK,
        user: { profileImage: "https://example.com/new-avatar.jpg" }
      }
    });

    mockUpdatePending = false;
    mockUploadPending = false;
  });

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------
  describe("Rendering", () => {
    it("renders modal with all form fields and buttons", () => {
      renderModal();

      expect(
        screen.getByRole("heading", { name: "Update Employee" })
      ).toBeInTheDocument();
      expect(screen.getByLabelText("First Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Last Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByLabelText("Phone")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Update Employee" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Cancel" })
      ).toBeInTheDocument();
    });

    it("renders with initial employee values", () => {
      renderModal();

      expect(screen.getByDisplayValue("John")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Doe")).toBeInTheDocument();
      expect(
        screen.getByDisplayValue("john.doe@example.com")
      ).toBeInTheDocument();
      expect(screen.getByDisplayValue("+250788123456")).toBeInTheDocument();
    });

    it("displays employee avatar with image", () => {
      renderModal();

      const avatar = screen.getByAltText("John");
      expect(avatar).toBeInTheDocument();
      expect(avatar).toHaveAttribute("src", "https://example.com/avatar.jpg");
    });

    it("displays initials when no profile image exists", () => {
      const employeeWithoutImage = { ...mockEmployee, profileImage: "" };
      renderModal(employeeWithoutImage);

      expect(screen.getByText("JD")).toBeInTheDocument();
    });

    it("displays full name under avatar", () => {
      renderModal();

      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    it("displays upload prompt when firstName or lastName is empty", () => {
      const employeeWithoutName = {
        ...mockEmployee,
        firstName: "",
        lastName: ""
      };
      renderModal(employeeWithoutName);

      expect(
        screen.getByText("Click the camera icon to upload a photo")
      ).toBeInTheDocument();
    });

    it("does not render modal when open is false", () => {
      renderModal(mockEmployee, false);

      expect(screen.queryByText("Update Employee")).not.toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Form Validation
  // -------------------------------------------------------------------------
  describe("Form Validation", () => {
    it("shows validation error when first name is empty", async () => {
      renderModal();

      const firstNameInput = screen.getByLabelText("First Name");
      fireEvent.change(firstNameInput, { target: { value: "" } });
      fireEvent.blur(firstNameInput);

      await waitFor(() => {
        expect(screen.getByText("First name is required")).toBeInTheDocument();
      });
    });

    it("shows validation error when last name is empty", async () => {
      renderModal();

      const lastNameInput = screen.getByLabelText("Last Name");
      fireEvent.change(lastNameInput, { target: { value: "" } });
      fireEvent.blur(lastNameInput);

      await waitFor(() => {
        expect(screen.getByText("Last name is required")).toBeInTheDocument();
      });
    });

    it("shows validation error when email is empty", async () => {
      renderModal();

      const emailInput = screen.getByLabelText("Email");
      fireEvent.change(emailInput, { target: { value: "" } });
      fireEvent.blur(emailInput);

      await waitFor(() => {
        expect(screen.getByText("Email is required")).toBeInTheDocument();
      });
    });

    it("shows validation error for invalid email format", async () => {
      renderModal();

      const emailInput = screen.getByLabelText("Email");
      fireEvent.change(emailInput, { target: { value: "invalid-email" } });
      fireEvent.blur(emailInput);

      await waitFor(() => {
        expect(screen.getByText("Invalid email format")).toBeInTheDocument();
      });
    });

    it("shows validation error when phone is empty", async () => {
      renderModal();

      const phoneInput = screen.getByLabelText("Phone");
      fireEvent.change(phoneInput, { target: { value: "" } });
      fireEvent.blur(phoneInput);

      await waitFor(() => {
        expect(
          screen.getByText("Phone number is required")
        ).toBeInTheDocument();
      });
    });

    it("accepts valid email format", async () => {
      renderModal();

      const emailInput = screen.getByLabelText("Email");
      fireEvent.change(emailInput, { target: { value: "valid@example.com" } });
      fireEvent.blur(emailInput);

      await waitFor(() => {
        expect(
          screen.queryByText("Invalid email format")
        ).not.toBeInTheDocument();
      });
    });
  });

  // -------------------------------------------------------------------------
  // Image Upload
  // -------------------------------------------------------------------------
  describe("Image Upload", () => {
    it("displays image preview when file is selected", async () => {
      renderModal();

      const file = new File(["dummy content"], "test.jpg", {
        type: "image/jpeg"
      });
      const input = document.querySelector(
        "#employee-image-upload"
      ) as HTMLInputElement;

      Object.defineProperty(input, "files", {
        value: [file],
        writable: false
      });

      fireEvent.change(input);

      await waitFor(() => {
        const avatar = screen.getByAltText("John");
        expect(avatar).toHaveAttribute("src", expect.stringContaining("data:"));
      });
    });

    it("shows loading indicator when uploading image", () => {
      mockUploadPending = true;
      renderModal();

      // Two progressbars render: the avatar overlay (30px) and the loading button.
      // Find the avatar overlay one by its inline size style.
      const progressbars = screen.getAllByRole("progressbar");
      const avatarProgress = progressbars.find(
        (el) => el.style.width === "30px" && el.style.height === "30px"
      );
      expect(avatarProgress).toBeInTheDocument();

      mockUploadPending = false;
    });

    it("disables image upload button when loading", () => {
      mockUpdatePending = true;
      renderModal();

      const input = document.querySelector(
        "#employee-image-upload"
      ) as HTMLInputElement;
      expect(input).toBeDisabled();

      mockUpdatePending = false;
    });
  });

  // -------------------------------------------------------------------------
  // Form Submission
  // -------------------------------------------------------------------------
  describe("Form Submission", () => {
    it("calls updateEmployee with correct data on successful submit", async () => {
      renderModal();

      const firstNameInput = screen.getByLabelText("First Name");
      fireEvent.change(firstNameInput, { target: { value: "Jane" } });

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateEmployee).toHaveBeenCalledWith(
          {
            userId: "emp-123",
            updates: {
              firstName: "Jane",
              lastName: "Doe",
              email: "john.doe@example.com",
              phone: "+250788123456",
              profileImage: "https://example.com/avatar.jpg"
            }
          },
          expect.any(Object)
        );
      });
    });

    it("calls onClose and handleSuccess after successful update", async () => {
      renderModal();

      const firstNameInput = screen.getByLabelText("First Name");
      fireEvent.change(firstNameInput, { target: { value: "Jane" } });

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateEmployee).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
        expect(mockHandleSuccess).toHaveBeenCalled();
      });
    });

    it("uploads image before updating employee when file is selected", async () => {
      renderModal();

      const file = new File(["dummy content"], "test.jpg", {
        type: "image/jpeg"
      });
      const input = document.querySelector(
        "#employee-image-upload"
      ) as HTMLInputElement;

      Object.defineProperty(input, "files", {
        value: [file],
        writable: false
      });

      fireEvent.change(input);

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUploadProfileImage).toHaveBeenCalledWith(file);
        // profileImage is read from uploadResult.uploadProfileImage.user.profileImage
        expect(mockUpdateEmployee).toHaveBeenCalledWith(
          expect.objectContaining({
            updates: expect.objectContaining({
              profileImage: "https://example.com/new-avatar.jpg"
            })
          }),
          expect.any(Object)
        );
      });
    });

    it("shows error alert when image upload fails", async () => {
      // uploadProfileImage resolves but code is not OK → component calls setAlert
      mockUploadProfileImage.mockResolvedValue({
        uploadProfileImage: {
          code: "ERROR",
          user: null
        }
      });

      renderModal();

      const file = new File(["dummy content"], "test.jpg", {
        type: "image/jpeg"
      });
      const input = document.querySelector(
        "#employee-image-upload"
      ) as HTMLInputElement;

      Object.defineProperty(input, "files", {
        value: [file],
        writable: false
      });

      fireEvent.change(input);

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockSetAlert).toHaveBeenCalledWith({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
        });
      });
    });

    it("shows error alert when image upload throws error", async () => {
      mockUploadProfileImage.mockRejectedValue(new Error("Upload error"));

      renderModal();

      const file = new File(["dummy content"], "test.jpg", {
        type: "image/jpeg"
      });
      const input = document.querySelector(
        "#employee-image-upload"
      ) as HTMLInputElement;

      Object.defineProperty(input, "files", {
        value: [file],
        writable: false
      });

      fireEvent.change(input);

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockSetAlert).toHaveBeenCalledWith({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: "Upload error"
        });
      });
    });

    it("shows error alert when update fails with non-OK code", async () => {
      // Component checks code !== API_RESPONSE_CODE.OK inside onSuccess
      mockUpdateEmployee.mockImplementation((variables, options) => {
        const response = {
          updateUser: { code: API_RESPONSE_CODE.INTERNAL_SERVER_ERROR }
        };
        if (options?.onSuccess) {
          options.onSuccess(response);
        }
        return Promise.resolve(response);
      });

      renderModal();

      const firstNameInput = screen.getByLabelText("First Name");
      fireEvent.change(firstNameInput, { target: { value: "Jane" } });

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateEmployee).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(mockSetAlert).toHaveBeenCalledWith({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: API_RESPONSE_CODE.INTERNAL_SERVER_ERROR
        });
        expect(mockOnClose).not.toHaveBeenCalled();
      });
    });

    it("shows error alert when update throws error", async () => {
      // When mutateAsync rejects, the outer catch in onSubmit fires and calls
      // setAlert with ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
      mockUpdateEmployee.mockRejectedValue(new Error("Update failed"));

      renderModal();

      const firstNameInput = screen.getByLabelText("First Name");
      fireEvent.change(firstNameInput, { target: { value: "Jane" } });

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateEmployee).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(mockSetAlert).toHaveBeenCalledWith({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
        });
        expect(mockOnClose).not.toHaveBeenCalled();
      });
    });

    it("prevents double submission when loading", async () => {
      mockUpdatePending = true;
      renderModal();

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateEmployee).not.toHaveBeenCalled();
      });

      mockUpdatePending = false;
    });
  });

  // -------------------------------------------------------------------------
  // Cancel and Close
  // -------------------------------------------------------------------------
  describe("Cancel and Close", () => {
    it("calls onClose when Cancel button is clicked", () => {
      renderModal();

      const cancelButton = screen.getByRole("button", { name: "Cancel" });
      fireEvent.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it("calls onClose when close icon is clicked", () => {
      renderModal();

      const closeButton = screen.getByTestId("CloseIcon").closest("button");
      if (closeButton) {
        fireEvent.click(closeButton);
      }

      expect(mockOnClose).toHaveBeenCalled();
    });

    it("resets form when modal is reopened with new employee data", async () => {
      const { rerender } = renderModal();

      const firstNameInput = screen.getByLabelText("First Name");
      fireEvent.change(firstNameInput, { target: { value: "Changed" } });

      const newEmployee: Employee = {
        ...mockEmployee,
        id: "emp-456",
        firstName: "Alice",
        lastName: "Smith"
      };

      rerender(
        <AlertBannerContext.Provider
          value={{
            alert: undefined,
            setAlert: mockSetAlert,
            resetAlert: mockResetAlert
          }}
        >
          <UpdateEmployeeModal
            open={true}
            onClose={mockOnClose}
            employee={newEmployee}
            handleSuccess={mockHandleSuccess}
          />
        </AlertBannerContext.Provider>
      );

      await waitFor(() => {
        expect(screen.getByDisplayValue("Alice")).toBeInTheDocument();
        expect(screen.getByDisplayValue("Smith")).toBeInTheDocument();
      });
    });
  });

  // -------------------------------------------------------------------------
  // Loading States
  // -------------------------------------------------------------------------
  describe("Loading States", () => {
    it("disables all form fields when loading", () => {
      mockUpdatePending = true;
      renderModal();

      expect(screen.getByLabelText("First Name")).toBeDisabled();
      expect(screen.getByLabelText("Last Name")).toBeDisabled();
      expect(screen.getByLabelText("Email")).toBeDisabled();
      expect(screen.getByLabelText("Phone")).toBeDisabled();

      mockUpdatePending = false;
    });

    it("disables buttons when update is pending", () => {
      mockUpdatePending = true;
      renderModal();

      expect(
        screen.getByRole("button", { name: "Update Employee" })
      ).toBeDisabled();
      expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

      mockUpdatePending = false;
    });

    it("disables buttons when upload is pending", () => {
      mockUploadPending = true;
      renderModal();

      expect(
        screen.getByRole("button", { name: "Update Employee" })
      ).toBeDisabled();
      expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

      mockUploadPending = false;
    });

    it("shows loading button state during submission", () => {
      mockUpdatePending = true;
      renderModal();

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      expect(submitButton).toHaveClass("MuiButton-loading");

      mockUpdatePending = false;
    });
  });

  // -------------------------------------------------------------------------
  // Edge Cases
  // -------------------------------------------------------------------------
  describe("Edge Cases", () => {
    it("handles employee without optional handleSuccess callback", async () => {
      render(
        <AlertBannerContext.Provider
          value={{
            alert: undefined,
            setAlert: mockSetAlert,
            resetAlert: mockResetAlert
          }}
        >
          <UpdateEmployeeModal
            open={true}
            onClose={mockOnClose}
            employee={mockEmployee}
          />
        </AlertBannerContext.Provider>
      );

      const firstNameInput = screen.getByLabelText("First Name");
      fireEvent.change(firstNameInput, { target: { value: "Jane" } });

      const submitButton = screen.getByRole("button", {
        name: "Update Employee"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateEmployee).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("handles employee with null profileImage", () => {
      const employeeNoImage: Employee = {
        ...mockEmployee,
        profileImage: ""
      };
      renderModal(employeeNoImage);

      expect(screen.getByText("JD")).toBeInTheDocument();
    });

    it("handles file reader error gracefully", async () => {
      renderModal();

      const file = new File(["dummy content"], "test.jpg", {
        type: "image/jpeg"
      });
      const input = document.querySelector(
        "#employee-image-upload"
      ) as HTMLInputElement;

      const originalFileReader = global.FileReader;

      interface MockFileReader {
        readAsDataURL: jest.Mock;
        onerror?: ((error: Error) => void) | null;
      }

      global.FileReader = jest.fn().mockImplementation(function (
        this: MockFileReader
      ) {
        this.readAsDataURL = jest.fn(function (this: MockFileReader) {
          if (this.onerror) {
            this.onerror(new Error("Read failed"));
          }
        });
      }) as unknown as typeof FileReader;

      Object.defineProperty(input, "files", {
        value: [file],
        writable: false
      });

      fireEvent.change(input);

      global.FileReader = originalFileReader;
    });
  });
});
