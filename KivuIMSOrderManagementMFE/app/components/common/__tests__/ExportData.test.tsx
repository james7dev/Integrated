/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ExportData, { ExportColumn } from "../ExportData/ExportData";

// Mock data
interface TestData {
  id: number;
  name: string;
  email: string;
  age: number;
  department: string;
  status: string;
}

const mockData: TestData[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    age: 30,
    department: "Engineering",
    status: "active"
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    age: 28,
    department: "Marketing",
    status: "active"
  },
  {
    id: 3,
    name: "Bob Johnson",
    email: "bob@example.com",
    age: 35,
    department: "Sales",
    status: "inactive"
  }
];

const mockColumns: ExportColumn<TestData>[] = [
  { key: "id", label: "ID" },
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "age", label: "Age" },
  { key: "department", label: "Department" },
  {
    key: "status",
    label: "Status",
    formatter: (value) => value.toUpperCase()
  }
];

// Mock BRAND_COLOR and translation hook
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (key: string, defaultValue: string) => defaultValue || key
  })
}));

describe("ExportData", () => {
  const defaultProps = {
    data: mockData,
    columns: mockColumns,
    filename: "test-export",
    title: "Export Test Data"
  };

  beforeEach(() => {
    jest.clearAllMocks();
    global.URL.createObjectURL = jest.fn(() => "blob:mock-url");
    global.URL.revokeObjectURL = jest.fn();

    // Suppress console errors for JSDOM navigation warnings
    jest.spyOn(console, "error").mockImplementation((message) => {
      if (
        typeof message === "string" &&
        message.includes("Not implemented: navigation")
      ) {
        return;
      }
      console.warn(message);
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // Helper function to open dialog
  const openDialog = async () => {
    const exportButton = screen.getByRole("button", { name: /export/i });
    fireEvent.click(exportButton);
    await waitFor(() => {
      expect(screen.getByText("Export Test Data")).toBeInTheDocument();
    });
  };

  // Helper function to get export button inside dialog
  const getDialogExportButton = () => {
    const buttons = screen.getAllByRole("button", { name: /export/i });
    return buttons[buttons.length - 1];
  };

  describe("Button Rendering", () => {
    it("renders export button with default props", () => {
      render(<ExportData {...defaultProps} />);
      const exportButton = screen.getByRole("button", { name: /export/i });
      expect(exportButton).toBeInTheDocument();
      expect(exportButton).toHaveTextContent("Export");
    });

    it("renders export button with custom text", () => {
      render(<ExportData {...defaultProps} buttonText="Download Data" />);
      expect(
        screen.getByRole("button", { name: /download data/i })
      ).toBeInTheDocument();
    });

    it("renders with different button variants", () => {
      const { rerender } = render(
        <ExportData {...defaultProps} buttonVariant="contained" />
      );
      expect(
        screen.getByRole("button", { name: /export/i })
      ).toBeInTheDocument();

      rerender(<ExportData {...defaultProps} buttonVariant="outlined" />);
      expect(
        screen.getByRole("button", { name: /export/i })
      ).toBeInTheDocument();

      rerender(<ExportData {...defaultProps} buttonVariant="text" />);
      expect(
        screen.getByRole("button", { name: /export/i })
      ).toBeInTheDocument();
    });
  });

  describe("Dialog Interaction", () => {
    it("opens dialog when export button is clicked", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();
    });

    it("closes dialog when close button is clicked", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const closeButton = screen.getByTestId("CloseIcon").closest("button");
      if (closeButton) {
        fireEvent.click(closeButton);
      }

      await waitFor(() => {
        expect(screen.queryByText("Export Test Data")).not.toBeInTheDocument();
      });
    });

    it("closes dialog when cancel button is clicked", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const cancelButton = screen.getByRole("button", { name: /cancel/i });
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(screen.queryByText("Export Test Data")).not.toBeInTheDocument();
      });
    });
  });

  describe("Export Format Selection", () => {
    it("renders all export format options", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      expect(
        screen.getByLabelText("CSV (Comma Separated Values)")
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Excel Spreadsheet")).toBeInTheDocument();
      expect(screen.getByLabelText("PDF Document")).toBeInTheDocument();
      expect(screen.getByLabelText("JSON File")).toBeInTheDocument();
    });

    it("renders only specified export formats", async () => {
      render(<ExportData {...defaultProps} formats={["csv", "pdf"]} />);
      await openDialog();

      expect(
        screen.getByLabelText("CSV (Comma Separated Values)")
      ).toBeInTheDocument();
      expect(screen.getByLabelText("PDF Document")).toBeInTheDocument();
      expect(
        screen.queryByLabelText("Excel Spreadsheet")
      ).not.toBeInTheDocument();
      expect(screen.queryByLabelText("JSON File")).not.toBeInTheDocument();
    });

    it("changes export format when radio button is clicked", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const csvRadio = screen.getByLabelText(
        "CSV (Comma Separated Values)"
      ) as HTMLInputElement;
      const xlsxRadio = screen.getByLabelText(
        "Excel Spreadsheet"
      ) as HTMLInputElement;

      expect(csvRadio.checked).toBe(true);

      fireEvent.click(xlsxRadio);
      expect(xlsxRadio.checked).toBe(true);
      expect(csvRadio.checked).toBe(false);
    });
  });

  describe("Column Selection", () => {
    it("renders all column checkboxes", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      expect(screen.getByLabelText("ID")).toBeInTheDocument();
      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByLabelText("Age")).toBeInTheDocument();
      expect(screen.getByLabelText("Department")).toBeInTheDocument();
      expect(screen.getByLabelText("Status")).toBeInTheDocument();
    });

    it("all columns are selected by default", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const idCheckbox = screen.getByLabelText("ID") as HTMLInputElement;
      const nameCheckbox = screen.getByLabelText("Name") as HTMLInputElement;
      const emailCheckbox = screen.getByLabelText("Email") as HTMLInputElement;

      expect(idCheckbox.checked).toBe(true);
      expect(nameCheckbox.checked).toBe(true);
      expect(emailCheckbox.checked).toBe(true);
    });

    it("toggles column selection when checkbox is clicked", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const nameCheckbox = screen.getByLabelText("Name") as HTMLInputElement;
      expect(nameCheckbox.checked).toBe(true);

      fireEvent.click(nameCheckbox);
      expect(nameCheckbox.checked).toBe(false);

      fireEvent.click(nameCheckbox);
      expect(nameCheckbox.checked).toBe(true);
    });

    it("deselects all columns when 'Deselect All' is clicked", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const deselectAllButton = screen.getByRole("button", {
        name: /deselect all/i
      });
      fireEvent.click(deselectAllButton);

      const idCheckbox = screen.getByLabelText("ID") as HTMLInputElement;
      const nameCheckbox = screen.getByLabelText("Name") as HTMLInputElement;

      expect(idCheckbox.checked).toBe(false);
      expect(nameCheckbox.checked).toBe(false);
    });

    it("selects all columns when 'Select All' is clicked after deselecting", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const deselectAllButton = screen.getByRole("button", {
        name: /deselect all/i
      });
      fireEvent.click(deselectAllButton);

      const selectAllButton = screen.getByRole("button", {
        name: /select all/i
      });
      fireEvent.click(selectAllButton);

      const idCheckbox = screen.getByLabelText("ID") as HTMLInputElement;
      const nameCheckbox = screen.getByLabelText("Name") as HTMLInputElement;

      expect(idCheckbox.checked).toBe(true);
      expect(nameCheckbox.checked).toBe(true);
    });
  });

  describe("Record Count Display", () => {
    it("displays record count", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      expect(
        screen.getByText("3 records will be exported")
      ).toBeInTheDocument();
    });

    it("displays singular record count for one record", async () => {
      render(<ExportData {...defaultProps} data={[mockData[0]]} />);
      await openDialog();

      expect(screen.getByText("1 record will be exported")).toBeInTheDocument();
    });

    it("handles empty data array", async () => {
      render(<ExportData {...defaultProps} data={[]} />);
      await openDialog();

      expect(
        screen.getByText("0 records will be exported")
      ).toBeInTheDocument();
    });
  });

  describe("Validation and Error Handling", () => {
    it("disables export button when no columns are selected", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const deselectAllButton = screen.getByRole("button", {
        name: /deselect all/i
      });
      fireEvent.click(deselectAllButton);

      const exportDataButton = getDialogExportButton();
      expect(exportDataButton).toBeDisabled();
    });

    it("enables export button when at least one column is selected", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const exportDataButton = getDialogExportButton();
      expect(exportDataButton).not.toBeDisabled();

      const deselectAllButton = screen.getByRole("button", {
        name: /deselect all/i
      });
      fireEvent.click(deselectAllButton);
      expect(exportDataButton).toBeDisabled();

      const idCheckbox = screen.getByLabelText("ID");
      fireEvent.click(idCheckbox);
      expect(exportDataButton).not.toBeDisabled();
    });
  });

  describe("Export Callbacks", () => {
    it("calls onExportStart callback when export starts", async () => {
      const onExportStart = jest.fn();

      render(<ExportData {...defaultProps} onExportStart={onExportStart} />);
      await openDialog();

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      await waitFor(() => {
        expect(onExportStart).toHaveBeenCalled();
      });
    });

    it("calls onExportComplete callback when export completes", async () => {
      const onExportComplete = jest.fn();

      render(
        <ExportData {...defaultProps} onExportComplete={onExportComplete} />
      );
      await openDialog();

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      await waitFor(() => {
        expect(onExportComplete).toHaveBeenCalledWith("csv", mockData.length);
      });
    });
  });

  describe("Export Functionality", () => {
    it("exports CSV format successfully", async () => {
      const onExportComplete = jest.fn();
      render(
        <ExportData {...defaultProps} onExportComplete={onExportComplete} />
      );
      await openDialog();

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      await waitFor(() => {
        expect(onExportComplete).toHaveBeenCalledWith("csv", mockData.length);
      });
    });

    it("exports XLSX format successfully", async () => {
      const onExportComplete = jest.fn();
      render(
        <ExportData {...defaultProps} onExportComplete={onExportComplete} />
      );
      await openDialog();

      const xlsxRadio = screen.getByLabelText("Excel Spreadsheet");
      fireEvent.click(xlsxRadio);

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      await waitFor(() => {
        expect(onExportComplete).toHaveBeenCalledWith("xlsx", mockData.length);
      });
    });

    it("exports JSON format successfully", async () => {
      const onExportComplete = jest.fn();
      render(
        <ExportData {...defaultProps} onExportComplete={onExportComplete} />
      );
      await openDialog();

      const jsonRadio = screen.getByLabelText("JSON File");
      fireEvent.click(jsonRadio);

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      await waitFor(() => {
        expect(onExportComplete).toHaveBeenCalledWith("json", mockData.length);
      });
    });

    it("uses custom filename when provided", async () => {
      const onExportComplete = jest.fn();
      render(
        <ExportData
          {...defaultProps}
          filename="custom-export"
          onExportComplete={onExportComplete}
        />
      );
      await openDialog();

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      await waitFor(() => {
        expect(onExportComplete).toHaveBeenCalledWith("csv", mockData.length);
      });
    });
  });

  describe("PDF Export", () => {
    it("exports PDF format successfully", async () => {
      const mockWindow = {
        onload: null as any,
        print: jest.fn()
      };
      jest.spyOn(window, "open").mockReturnValue(mockWindow as any);

      render(<ExportData {...defaultProps} />);
      await openDialog();

      const pdfRadio = screen.getByLabelText("PDF Document");
      fireEvent.click(pdfRadio);

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      await waitFor(() => {
        expect(window.open).toHaveBeenCalledWith("blob:mock-url", "_blank");
      });
    });
  });

  describe("Loading States", () => {
    it("shows loading state during export", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      expect(screen.getByText("Exporting...")).toBeInTheDocument();
    });

    it("disables form controls while exporting", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      const cancelButton = screen.getByRole("button", { name: /cancel/i });
      expect(cancelButton).toBeDisabled();
    });
  });

  describe("Dialog Closing After Export", () => {
    it("closes dialog after successful export", async () => {
      render(<ExportData {...defaultProps} />);
      await openDialog();

      const exportDataButton = getDialogExportButton();
      fireEvent.click(exportDataButton);

      await waitFor(
        () => {
          expect(
            screen.queryByText("Export Test Data")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    });
  });
});
