import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LoginChangePassword from "../LoginChangePassword";
import { useChangePassword } from "../../../hooks/api/useProfile";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, def?: string) => def
  }),
  API_RESPONSE_CODE: {
    OK: "OK",
    PASSWORD_INCORRECT: "PASSWORD_INCORRECT",
    INTERNAL_ERROR: "INTERNAL_ERROR",
    UNAUTHORIZED: "UNAUTHORIZED",
    NOT_FOUND: "NOT_FOUND",
    BAD_REQUEST: "BAD_REQUEST"
  },
  ALERT_BANNER_CODE: {
    INTERNAL_ERROR: "INTERNAL_ERROR",
    PASSWORD_INCORRECT: "PASSWORD_INCORRECT",
    PROFILE_UPDATED: "PROFILE_UPDATED",
    PASSWORD_CHANGED_SUCCESS: "PASSWORD_CHANGED_SUCCESS",
    IMAGE_UPLOAD_SUCCESS: "IMAGE_UPLOAD_SUCCESS",
    IMAGE_UPLOAD_FAILED: "IMAGE_UPLOAD_FAILED"
  },
  ALERT_BANNER_CODE_SEVERITY: {
    ERROR: "error",
    SUCCESS: "success",
    WARNING: "warning",
    INFO: "info"
  }
}));

jest.mock("../../../hooks/api/useProfile");
const mockUseChangePassword = useChangePassword as jest.Mock;

const setup = () => {
  const mockOnSuccess = jest.fn();

  const mockMutateAsync = jest.fn((_payload, opts) => {
    if (opts?.onSuccess) opts.onSuccess();
    return Promise.resolve({});
  });

  mockUseChangePassword.mockReturnValue({
    mutateAsync: mockMutateAsync,
    isPending: false
  });

  render(<LoginChangePassword onChangeSuccess={mockOnSuccess} />);

  return { mockOnSuccess, mockMutateAsync };
};

describe("LoginChangePassword", () => {
  test("renders all password fields", () => {
    setup();

    expect(screen.getByLabelText("Current Password")).toBeInTheDocument();
    expect(screen.getByLabelText("New Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm New Password")).toBeInTheDocument();
  });

  test("shows validation errors when submitting empty form", async () => {
    setup();

    fireEvent.click(screen.getByRole("button", { name: /change password/i }));

    expect(
      await screen.findByText("Current password is required")
    ).toBeInTheDocument();

    expect(
      await screen.findByText("New password is required")
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Please confirm your password")
    ).toBeInTheDocument();
  });

  test("shows mismatch error when passwords do not match", async () => {
    setup();

    fireEvent.change(screen.getByLabelText("Current Password"), {
      target: { value: "oldpass123" }
    });

    fireEvent.change(screen.getByLabelText("New Password"), {
      target: { value: "newpass123" }
    });

    fireEvent.change(screen.getByLabelText("Confirm New Password"), {
      target: { value: "different" }
    });

    fireEvent.click(screen.getByRole("button", { name: /change password/i }));

    expect(await screen.findByText("Passwords must match")).toBeInTheDocument();
  });

  test("submits form successfully and calls onChangeSuccess", async () => {
    const { mockOnSuccess, mockMutateAsync } = setup();

    fireEvent.change(screen.getByLabelText("Current Password"), {
      target: { value: "oldpass123" }
    });

    fireEvent.change(screen.getByLabelText("New Password"), {
      target: { value: "newpass123" }
    });

    fireEvent.change(screen.getByLabelText("Confirm New Password"), {
      target: { value: "newpass123" }
    });

    fireEvent.click(screen.getByRole("button", { name: /change password/i }));

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
      expect(mockOnSuccess).toHaveBeenCalledTimes(1);
    });
  });

  test("calls mutateAsync with correct payload", async () => {
    const { mockMutateAsync } = setup();

    fireEvent.change(screen.getByLabelText("Current Password"), {
      target: { value: "abc12345" }
    });

    fireEvent.change(screen.getByLabelText("New Password"), {
      target: { value: "newpass888" }
    });

    fireEvent.change(screen.getByLabelText("Confirm New Password"), {
      target: { value: "newpass888" }
    });

    fireEvent.click(screen.getByRole("button", { name: /change password/i }));

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        {
          currentPassword: "abc12345",
          newPassword: "newpass888"
        },
        expect.any(Object)
      );
    });
  });
});
