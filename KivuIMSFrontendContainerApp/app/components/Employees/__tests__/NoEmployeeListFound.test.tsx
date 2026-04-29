// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import NoEmployeeListFound from "../NoEmployeeListFound";

// Mock AddEmployeeModal
jest.mock("../AddEmployeeModal", () =>
  jest.fn(() => <div data-testid="add-employee-modal" />)
);
import AddEmployeeModal from "../AddEmployeeModal";

const mockAddEmployeeModal = AddEmployeeModal as jest.MockedFunction<
  typeof AddEmployeeModal
>;

describe("NoEmployeeListFound", () => {
  beforeEach(() => {
    mockAddEmployeeModal.mockClear();
  });

  it("renders correctly", () => {
    render(<NoEmployeeListFound />);

    expect(screen.getByText("No Employee Found")).toBeInTheDocument();
    expect(
      screen.getByText(/It looks like there are no employees/)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Add new employee/i })
    ).toBeInTheDocument();
    expect(mockAddEmployeeModal).toHaveBeenCalledWith(
      expect.objectContaining({ open: false }),
      expect.anything()
    );
  });

  it("opens add employee modal when button is clicked", () => {
    render(<NoEmployeeListFound />);

    fireEvent.click(screen.getByRole("button", { name: /Add new employee/i }));

    expect(mockAddEmployeeModal).toHaveBeenCalledWith(
      expect.objectContaining({ open: true }),
      expect.anything()
    );
  });
});
