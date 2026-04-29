// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import OtpVerification, { OtpVerificationProps } from "../OtpVerification";

// mock framer-motion wrapper
jest.mock("framer-motion", () => ({
  motion: {
    div: ({ children }) => <div>{children}</div>
  }
}));

const queryClient = new QueryClient();

const renderOtp = (props?: Partial<OtpVerificationProps>) =>
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <OtpVerification
          otpType="email"
          handleSubmitOtp={props?.handleSubmitOtp || jest.fn()}
          onBackToLogin={props?.onBackToLogin || jest.fn()}
        />
      </MemoryRouter>
    </QueryClientProvider>
  );

describe("OtpVerification (unit)", () => {
  beforeEach(() => jest.clearAllMocks());

  it("renders OTP verification UI", () => {
    const { asFragment } = renderOtp();
    expect(asFragment()).toMatchSnapshot();
  });

  it("shows error when submitting incomplete OTP", async () => {
    renderOtp();

    fireEvent.click(screen.getByText("Submit"));

    expect(
      await screen.findByText("Please fill in all 6 digits before submitting.")
    ).toBeInTheDocument();
  });

  it("submits OTP and calls handleSubmitOtp with correct value", async () => {
    const mockSubmit = jest.fn();

    renderOtp({ handleSubmitOtp: mockSubmit });

    const fields = screen.getAllByRole("textbox");

    fields.forEach((f, i) => {
      fireEvent.change(f, { target: { value: `${i + 1}` } });
    });

    fireEvent.click(screen.getByText("Submit"));

    expect(mockSubmit).toHaveBeenCalledTimes(1);
    expect(mockSubmit).toHaveBeenCalledWith("123456");
  });

  it("calls onBackToLogin when button is pressed", () => {
    const mockBack = jest.fn();

    renderOtp({ onBackToLogin: mockBack });

    fireEvent.click(screen.getByText("Back to Login"));

    expect(mockBack).toHaveBeenCalledTimes(1);
  });
});
