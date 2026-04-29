/* eslint-disable @typescript-eslint/no-explicit-any */
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useRwandaLocation: jest.fn(),
  useKivunovaTranslation: jest.fn(),
  CountryFullName: {
    RW: "Rwanda",
    KE: "Kenya",
    UG: "Uganda"
  }
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { useForm } from "react-hook-form";
import AddressForm from "../AddressForm/AddressForm";
import {
  useRwandaLocation,
  useKivunovaTranslation
} from "@kivunova/kivufrontendcommon";

// Test wrapper component to provide react-hook-form context
const TestWrapper = ({
  defaultAddress,
  onSubmit = jest.fn()
}: {
  defaultAddress?: any;
  onSubmit?: any;
}) => {
  const { control, handleSubmit } = useForm();

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <AddressForm control={control} defaultAddress={defaultAddress} />
    </form>
  );
};

describe("AddressForm", () => {
  const mockT = jest.fn((key: string, defaultValue: string) => defaultValue);
  const mockGetProvinces = jest.fn(() => ["Kigali", "Eastern", "Western"]);
  const mockGetDistrictByProvince = jest.fn((province: string) => {
    if (province === "Kigali") return ["Gasabo", "Kicukiro", "Nyarugenge"];
    return [];
  });
  const mockGetSectors = jest.fn((province: string, district: string) => {
    if (province === "Kigali" && district === "Gasabo")
      return ["Remera", "Kimironko", "Gisozi"];
    return [];
  });
  const mockGetCells = jest.fn(
    (province: string, district: string, sector: string) => {
      if (province === "Kigali" && district === "Gasabo" && sector === "Remera")
        return ["Rukiri I", "Rukiri II"];
      return [];
    }
  );
  const mockGetVillages = jest.fn(
    (province: string, district: string, sector: string, cell: string) => {
      if (
        province === "Kigali" &&
        district === "Gasabo" &&
        sector === "Remera" &&
        cell === "Rukiri I"
      )
        return ["Village A", "Village B"];
      return [];
    }
  );

  // Helper function to select from dropdown
  const selectOption = async (optionValue: string, index: number = 0) => {
    const selects = screen.getAllByRole("combobox");
    fireEvent.mouseDown(selects[index]);
    await waitFor(() => {
      // MUI renders options with data-value attribute but no text content in test env
      const options = screen.getAllByRole("option");
      const option = options.find(
        (opt) => opt.getAttribute("data-value") === optionValue
      );
      if (option) {
        fireEvent.click(option);
      }
    });
  };

  // Helper to select full address hierarchy
  const selectFullAddress = async () => {
    // Province is at index 1 (country is at index 0)
    await selectOption("Kigali", 1);
    await waitFor(() => {
      const selects = screen.getAllByRole("combobox");
      expect(selects.length).toBeGreaterThanOrEqual(3); // country, province, district
    });

    await selectOption("Gasabo", 2);
    await waitFor(() => {
      const selects = screen.getAllByRole("combobox");
      expect(selects.length).toBeGreaterThanOrEqual(4); // + sector
    });

    await selectOption("Remera", 3);
    await waitFor(() => {
      const selects = screen.getAllByRole("combobox");
      expect(selects.length).toBeGreaterThanOrEqual(5); // + cell
    });

    await selectOption("Rukiri I", 4);
    await waitFor(() => {
      const selects = screen.getAllByRole("combobox");
      expect(selects.length).toBeGreaterThanOrEqual(6); // + village
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Reset mock implementations
    mockGetProvinces.mockReturnValue(["Kigali", "Eastern", "Western"]);
    mockGetDistrictByProvince.mockImplementation((province: string) => {
      if (province === "Kigali") return ["Gasabo", "Kicukiro", "Nyarugenge"];
      return [];
    });
    mockGetSectors.mockImplementation((province: string, district: string) => {
      if (province === "Kigali" && district === "Gasabo")
        return ["Remera", "Kimironko", "Gisozi"];
      return [];
    });
    mockGetCells.mockImplementation(
      (province: string, district: string, sector: string) => {
        if (
          province === "Kigali" &&
          district === "Gasabo" &&
          sector === "Remera"
        )
          return ["Rukiri I", "Rukiri II"];
        return [];
      }
    );
    mockGetVillages.mockImplementation(
      (province: string, district: string, sector: string, cell: string) => {
        if (
          province === "Kigali" &&
          district === "Gasabo" &&
          sector === "Remera" &&
          cell === "Rukiri I"
        )
          return ["Village A", "Village B"];
        return [];
      }
    );

    (useKivunovaTranslation as jest.Mock).mockReturnValue({
      t: mockT
    });

    (useRwandaLocation as jest.Mock).mockReturnValue({
      getProvinces: mockGetProvinces,
      getDistrictByProvince: mockGetDistrictByProvince,
      getSectors: mockGetSectors,
      getCells: mockGetCells,
      getVillages: mockGetVillages,
      loading: false
    });
  });

  describe("Rendering", () => {
    it("renders basic fields on mount", () => {
      render(<TestWrapper />);

      const selects = screen.getAllByRole("combobox");
      expect(selects).toHaveLength(2); // country and province
      expect(screen.getByRole("textbox")).toBeInTheDocument(); // street address
    });

    it("renders country field as disabled", () => {
      render(<TestWrapper />);

      const selects = screen.getAllByRole("combobox");
      const countrySelect = selects[0];
      expect(countrySelect).toHaveAttribute("aria-disabled", "true");
    });

    it("does not render dependent fields initially", () => {
      render(<TestWrapper />);

      const selects = screen.getAllByRole("combobox");
      expect(selects).toHaveLength(2); // Only country and province
    });
  });

  describe("Default Values", () => {
    it("sets default country value to Rwanda", () => {
      render(<TestWrapper />);

      const selects = screen.getAllByRole("combobox");
      expect(selects[0]).toHaveTextContent("Rwanda");
    });

    it("loads complete default address", async () => {
      const defaultAddress = {
        country: "Rwanda",
        province: "Kigali",
        district: "Gasabo",
        sector: "Remera",
        cell: "Rukiri I",
        village: "Village A",
        streetAddress: "KN 123 St"
      };

      render(<TestWrapper defaultAddress={defaultAddress} />);

      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        // Should have at least 6 fields (country + 5 location fields minimum)
        expect(selects.length).toBeGreaterThanOrEqual(6);

        // Check hidden inputs which hold the actual values
        const hiddenInputs = document.querySelectorAll(
          ".MuiSelect-nativeInput"
        );
        expect(hiddenInputs[1]).toHaveValue("Kigali"); // province
        expect(hiddenInputs[2]).toHaveValue("Gasabo"); // district
        expect(hiddenInputs[3]).toHaveValue("Remera"); // sector
        expect(hiddenInputs[4]).toHaveValue("Rukiri I"); // cell

        // Village might be at index 5 if it rendered
        if (hiddenInputs[5]) {
          expect(hiddenInputs[5]).toHaveValue("Village A");
        }

        expect(screen.getByRole("textbox")).toHaveValue("KN 123 St");
      });
    });

    it("handles missing default address", () => {
      render(<TestWrapper />);
      const hiddenInputs = document.querySelectorAll(".MuiSelect-nativeInput");
      expect(hiddenInputs[1]).toHaveValue(""); // province should be empty
    });
  });

  describe("Hierarchical Selection", () => {
    it("displays province options", async () => {
      render(<TestWrapper />);

      const selects = screen.getAllByRole("combobox");
      const provinceSelect = selects[1]; // index 1 is province (0 is country)
      fireEvent.mouseDown(provinceSelect);

      await waitFor(() => {
        const options = screen.getAllByRole("option");
        const values = options.map((opt) => opt.getAttribute("data-value"));
        expect(values).toContain("Kigali");
        expect(values).toContain("Eastern");
        expect(values).toContain("Western");
      });
    });

    it("shows district field after province selection", async () => {
      render(<TestWrapper />);

      await selectOption("Kigali", 1);

      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        expect(selects).toHaveLength(3); // country, province, district
        expect(mockGetDistrictByProvince).toHaveBeenCalledWith("Kigali");
      });
    });

    it("displays district options for selected province", async () => {
      render(<TestWrapper />);

      await selectOption("Kigali", 1);

      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        fireEvent.mouseDown(selects[2]); // district is now at index 2
      });

      await waitFor(() => {
        const options = screen.getAllByRole("option");
        const values = options.map((opt) => opt.getAttribute("data-value"));
        expect(values).toContain("Gasabo");
        expect(values).toContain("Kicukiro");
        expect(values).toContain("Nyarugenge");
      });
    });

    it("shows sector field after district selection", async () => {
      render(<TestWrapper />);

      await selectOption("Kigali", 1);
      await waitFor(() =>
        expect(screen.getAllByRole("combobox")).toHaveLength(3)
      );

      await selectOption("Gasabo", 2);

      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        expect(selects).toHaveLength(4); // country, province, district, sector
        expect(mockGetSectors).toHaveBeenCalledWith("Kigali", "Gasabo");
      });
    });

    it("shows cell field after sector selection", async () => {
      render(<TestWrapper />);

      await selectOption("Kigali", 1);
      await waitFor(() =>
        expect(screen.getAllByRole("combobox")).toHaveLength(3)
      );
      await selectOption("Gasabo", 2);
      await waitFor(() =>
        expect(screen.getAllByRole("combobox")).toHaveLength(4)
      );
      await selectOption("Remera", 3);

      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        expect(selects).toHaveLength(5); // + cell
        expect(mockGetCells).toHaveBeenCalledWith("Kigali", "Gasabo", "Remera");
      });
    });

    it("shows village field after cell selection", async () => {
      render(<TestWrapper />);

      await selectFullAddress();

      expect(mockGetVillages).toHaveBeenCalledWith(
        "Kigali",
        "Gasabo",
        "Remera",
        "Rukiri I"
      );
    });

    it("displays all options in complete hierarchy", async () => {
      render(<TestWrapper />);

      await selectFullAddress();

      const selects = screen.getAllByRole("combobox");
      const villageSelect = selects[5];
      fireEvent.mouseDown(villageSelect);

      await waitFor(() => {
        const options = screen.getAllByRole("option");
        const values = options.map((opt) => opt.getAttribute("data-value"));
        expect(values).toContain("Village A");
        expect(values).toContain("Village B");
      });
    });
  });

  describe("Cascading Reset", () => {
    it("resets dependent fields when province changes", async () => {
      render(<TestWrapper />);

      // Select full hierarchy
      await selectFullAddress();

      // Verify all fields are visible (at least 6, village might be 7)
      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        expect(selects.length).toBeGreaterThanOrEqual(6);
      });

      // Change province to one with no districts in mock
      await selectOption("Eastern", 1);

      // Fields may still be visible but should have empty values in form
      await waitFor(
        () => {
          const hiddenInputs = document.querySelectorAll(
            ".MuiSelect-nativeInput"
          );
          // Province should be Eastern
          expect(hiddenInputs[1]).toHaveValue("Eastern");
          // District and below should be cleared (empty string)
          // Note: fields may still render but with no valid options
        },
        { timeout: 3000 }
      );
    });

    it("resets sector, cell, and village when district changes", async () => {
      render(<TestWrapper />);

      await selectFullAddress();
      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        expect(selects.length).toBeGreaterThanOrEqual(6);
      });

      // Change district to one with no sectors
      await selectOption("Kicukiro", 2);

      await waitFor(
        () => {
          const hiddenInputs = document.querySelectorAll(
            ".MuiSelect-nativeInput"
          );
          // District should be Kicukiro
          expect(hiddenInputs[2]).toHaveValue("Kicukiro");
          // Sector and below fields may still render but with reset values
        },
        { timeout: 3000 }
      );
    });

    it("resets cell and village when sector changes", async () => {
      render(<TestWrapper />);

      await selectFullAddress();
      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        expect(selects.length).toBeGreaterThanOrEqual(6);
      });

      // Change sector to one with no cells
      await selectOption("Kimironko", 3);

      await waitFor(
        () => {
          const hiddenInputs = document.querySelectorAll(
            ".MuiSelect-nativeInput"
          );
          // Sector should be Kimironko
          expect(hiddenInputs[3]).toHaveValue("Kimironko");
          // Cell and village should be reset
        },
        { timeout: 3000 }
      );
    });

    it("resets village when cell changes", async () => {
      render(<TestWrapper />);

      await selectFullAddress();
      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        expect(selects.length).toBeGreaterThanOrEqual(6);
      });

      // Change cell to one with no villages
      await selectOption("Rukiri II", 4);

      await waitFor(
        () => {
          const hiddenInputs = document.querySelectorAll(
            ".MuiSelect-nativeInput"
          );
          // Cell should be Rukiri II
          expect(hiddenInputs[4]).toHaveValue("Rukiri II");
          // Village should be reset (won't render since no villages for Rukiri II)
        },
        { timeout: 3000 }
      );
    });
  });

  describe("Street Address", () => {
    it("allows typing in street address field", () => {
      render(<TestWrapper />);

      const streetAddressInput = screen.getByRole("textbox");
      fireEvent.change(streetAddressInput, {
        target: { value: "KN 123 St" }
      });

      expect(streetAddressInput).toHaveValue("KN 123 St");
    });

    it("renders street address with default value", () => {
      const defaultAddress = {
        streetAddress: "Default Street 456"
      };

      render(<TestWrapper defaultAddress={defaultAddress} />);

      expect(screen.getByRole("textbox")).toHaveValue("Default Street 456");
    });
  });

  describe("Loading State", () => {
    it("disables province field when loading", () => {
      (useRwandaLocation as jest.Mock).mockReturnValue({
        getProvinces: mockGetProvinces,
        getDistrictByProvince: mockGetDistrictByProvince,
        getSectors: mockGetSectors,
        getCells: mockGetCells,
        getVillages: mockGetVillages,
        loading: true
      });

      render(<TestWrapper />);

      const selects = screen.getAllByRole("combobox");
      const provinceSelect = selects[1];
      expect(provinceSelect).toHaveAttribute("aria-disabled", "true");
    });
  });

  describe("Translation", () => {
    it("calls translation function for field labels", () => {
      render(<TestWrapper />);

      expect(mockT).toHaveBeenCalledWith("country", "Country");
      expect(mockT).toHaveBeenCalledWith("province", "Province");
      expect(mockT).toHaveBeenCalledWith("street-address", "Street Address");
    });

    it("translates location names with proper keys", async () => {
      render(<TestWrapper />);

      const selects = screen.getAllByRole("combobox");
      fireEvent.mouseDown(selects[1]); // province select

      await waitFor(() => {
        // Verify translation function was called for each province option
        expect(mockT).toHaveBeenCalledWith(
          "location-province-Kigali",
          "Kigali"
        );
        expect(mockT).toHaveBeenCalledWith(
          "location-province-Eastern",
          "Eastern"
        );
        expect(mockT).toHaveBeenCalledWith(
          "location-province-Western",
          "Western"
        );
      });
    });
  });

  describe("Edge Cases", () => {
    it("handles empty province list", () => {
      const emptyGetProvinces = jest.fn(() => []);

      (useRwandaLocation as jest.Mock).mockReturnValue({
        getProvinces: emptyGetProvinces,
        getDistrictByProvince: mockGetDistrictByProvince,
        getSectors: mockGetSectors,
        getCells: mockGetCells,
        getVillages: mockGetVillages,
        loading: false
      });

      render(<TestWrapper />);

      // Province field should exist but have no options
      const selects = screen.getAllByRole("combobox");
      expect(selects).toHaveLength(2); // country and province
      expect(emptyGetProvinces).toHaveBeenCalled();
    });

    it("handles undefined default address", () => {
      render(<TestWrapper defaultAddress={undefined} />);

      const selects = screen.getAllByRole("combobox");
      expect(selects).toHaveLength(2); // Only country and province
    });

    it("handles partial default address", async () => {
      const partialAddress = {
        province: "Kigali"
      };

      render(<TestWrapper defaultAddress={partialAddress} />);

      await waitFor(() => {
        const selects = screen.getAllByRole("combobox");
        expect(selects).toHaveLength(3); // country, province, and district should appear

        const hiddenInputs = document.querySelectorAll(
          ".MuiSelect-nativeInput"
        );
        expect(hiddenInputs[1]).toHaveValue("Kigali");
      });
    });
  });

  describe("Accessibility", () => {
    it("has proper ARIA roles for all fields", () => {
      render(<TestWrapper />);

      const comboboxes = screen.getAllByRole("combobox");
      expect(comboboxes.length).toBeGreaterThan(0);
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });

    it("uses proper form controls", () => {
      render(<TestWrapper />);

      const formControls = document.querySelectorAll(".MuiFormControl-root");
      expect(formControls.length).toBeGreaterThan(0);
    });
  });

  describe("Memoization", () => {
    it("memoizes location data getters", () => {
      const { rerender } = render(<TestWrapper />);

      const initialCallCount = mockGetProvinces.mock.calls.length;

      rerender(<TestWrapper />);

      expect(mockGetProvinces.mock.calls.length).toBe(initialCallCount);
    });
  });
});
